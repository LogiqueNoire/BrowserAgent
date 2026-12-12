"""Build an isolated all-GPU Colab inference notebook and its input ZIP."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent
model = root.parent
source = json.loads((root / 'Inferencia_BrowserAgent_SFT_Colab.ipynb').read_text(encoding='utf-8'))
cells = json.loads(json.dumps(source['cells'][:7]))

def put(index: int, source_text: str) -> None:
    cells[index]['source'] = source_text.splitlines(True)
    if cells[index]['cell_type'] == 'code':
        cells[index]['execution_count'] = None
        cells[index]['outputs'] = []

put(0, '''# BrowserAgent-SFT: inferencia completa en GPU T4

Este notebook prueba una carga **aislada** del modelo base y el adaptador en 4 bits, íntegramente en la GPU. No entrena. Usa una T4 con al menos 10 GiB libres. Sube `BrowserAgent_SFT_T4_GPU_input.zip` a `/content` mediante **Colab: Contents**. Si el adaptador no está en `/content/LLM_training`, sube también `BrowserAgent_SFT_adapter.zip`. Ejecuta las celdas en orden y realiza la prueba local antes de abrir un túnel.
''')
put(1, ''.join(cells[1]['source']).replace('BrowserAgent_SFT_Inference_input.zip', 'BrowserAgent_SFT_T4_GPU_input.zip'))
put(2, '''%pip -q install transformers accelerate bitsandbytes peft pyyaml
import torch
if not torch.cuda.is_available():
    raise RuntimeError('Selecciona un runtime con GPU en Colab.')
free, total = torch.cuda.mem_get_info()
print('GPU:', torch.cuda.get_device_name(0))
print(f'VRAM libre: {free / 2**30:.1f} / {total / 2**30:.1f} GiB')
if free < 10 * 2**30:
    raise RuntimeError('Libera memoria GPU o reinicia el runtime: se requieren al menos 10 GiB libres para esta prueba.')
''')
put(3, '''## API con modelo completo en GPU

La API inicia en `127.0.0.1:8765`. Esta variante usa `AGENT_DEVICE_MODE=full_gpu`; no descarga capas a CPU. Espera el mensaje **API lista en Colab** y verifica el uso de VRAM antes de continuar.
''')
server = ''.join(cells[4]['source'])
server = server.replace("'AGENT_GPU_LAYERS': '18',", "'AGENT_DEVICE_MODE': 'full_gpu',")
put(4, server)

def cell(source_text: str) -> dict:
    return {'cell_type': 'code', 'execution_count': None, 'metadata': {}, 'outputs': [], 'source': source_text.splitlines(True)}

def markdown(source_text: str) -> dict:
    return {'cell_type': 'markdown', 'metadata': {}, 'source': source_text.splitlines(True)}

cells.insert(5, markdown('''## Prueba local antes del túnel

Esta prueba hace una generación real directamente contra `127.0.0.1`. Si devuelve HTTP 500, revisa el registro y no abras el túnel. Una respuesta 200 confirma el camino de inferencia; la calidad de la acción se evalúa después en la página.
'''))
cells.insert(6, cell('''import json, time
from urllib.error import HTTPError

payload = {
    'instruction': 'Haz clic en Nuevo cliente',
    'model': 'browseragent-local',
    'snapshot': {
        'page': {'url': 'http://localhost:8000/extension/demo/', 'title': 'Demo'},
        'elements': [{'id': 'e1', 'tag': 'button', 'role': 'button', 'label': 'Nuevo cliente',
                      'accessibleName': 'Nuevo cliente', 'visible': True, 'enabled': True}]
    },
    'history': []
}
request = urllib.request.Request('http://127.0.0.1:8765/generate',
    data=json.dumps(payload).encode('utf-8'), method='POST',
    headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {API_TOKEN}'})
started = time.perf_counter()
try:
    with urllib.request.urlopen(request, timeout=300) as response:
        result = json.loads(response.read().decode('utf-8'))
        print('HTTP:', response.status, 'Tiempo:', round(time.perf_counter() - started, 1), 's')
        print(json.dumps(result, ensure_ascii=False, indent=2)[:2000])
except HTTPError as error:
    detail = error.read().decode('utf-8', errors='replace')
    print('HTTP:', error.code, 'Tiempo:', round(time.perf_counter() - started, 1), 's')
    print(detail[:3000])
    raise
'''))
cells.insert(7, cell('''!nvidia-smi
from pathlib import Path
print(Path('/content/browseragent_server.log').read_text(errors='replace')[-1200:])
'''))
cells.append(markdown('''### Alternativa ngrok

Si Cloudflare limita la conexión, usa ngrok. Requiere que el authtoken ya esté configurado en la cuenta ngrok de este runtime. La API sigue protegida por `API_TOKEN`.
'''))
cells.append(cell('''import sys, subprocess
subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pyngrok'])
from pyngrok import ngrok
ngrok.kill()
TUNNEL_URL = ngrok.connect(upstream={'url': 'http://127.0.0.1:8765'}, bindings=['public']).public_url
print('URL para la extensión:', TUNNEL_URL)
print('Clave de acceso:', API_TOKEN)
'''))

notebook = {'cells': cells, 'metadata': source['metadata'], 'nbformat': 4, 'nbformat_minor': 5}
(root / 'Inferencia_BrowserAgent_SFT_T4_GPU_Colab.ipynb').write_text(
    json.dumps(notebook, ensure_ascii=False, indent=1), encoding='utf-8')
with ZipFile(root / 'BrowserAgent_SFT_T4_GPU_input.zip', 'w', compression=ZIP_DEFLATED) as archive:
    archive.write(model / 'serve_local.py', 'serve_local.py')
    archive.write(model / 'prompt_format.py', 'prompt_format.py')
    archive.write(root / 'config_tiger.yaml', 'config.yaml')
print(root / 'Inferencia_BrowserAgent_SFT_T4_GPU_Colab.ipynb')
