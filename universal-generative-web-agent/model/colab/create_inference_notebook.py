import json
from pathlib import Path

root = Path(__file__).resolve().parent
cells = []

def md(source):
    cells.append({'cell_type': 'markdown', 'metadata': {}, 'source': source.splitlines(True)})

def code(source):
    cells.append({'cell_type': 'code', 'execution_count': None, 'metadata': {}, 'outputs': [], 'source': source.splitlines(True)})

md('''# BrowserAgent-SFT: solo inferencia en Colab

Este notebook carga un adaptador ya entrenado; no vuelve a entrenar. Usa un runtime con GPU. Antes de ejecutar la primera celda, sube `BrowserAgent_SFT_Inference_input.zip` a `/content` mediante **Colab: Contents** en VS Code. Si la corrida anterior ya no está en `/content/LLM_training`, sube también `BrowserAgent_SFT_adapter.zip` allí. La URL temporal del túnel cambia al reiniciar Colab. No compartas la URL ni la clave de acceso.
''')
code('''from pathlib import Path
import zipfile
content = Path('/content')
needed = [name for name in ('BrowserAgent_SFT_Inference_input.zip',) if not (content / name).exists()]
if needed:
    raise FileNotFoundError('Sube ' + ', '.join(needed) + ' a /content desde el panel Colab: Contents de VS Code y vuelve a ejecutar esta celda.')
package = content / 'BrowserAgent_SFT_Inference_input.zip'
with zipfile.ZipFile(package) as archive:
    for name in ('serve_local.py', 'prompt_format.py', 'config.yaml'):
        archive.extract(name, content)

adapters = list((content / 'LLM_training').glob('*/final_adapter')) if (content / 'LLM_training').exists() else []
if not adapters:
    if not (content / 'BrowserAgent_SFT_adapter.zip').exists():
        raise FileNotFoundError('Sube BrowserAgent_SFT_adapter.zip a /content desde el panel Colab: Contents de VS Code y vuelve a ejecutar esta celda.')
    with zipfile.ZipFile(content / 'BrowserAgent_SFT_adapter.zip') as archive:
        archive.extractall(content / 'adapter_extracted')
    adapters = list((content / 'adapter_extracted').rglob('adapter_config.json'))
    adapters = [path.parent for path in adapters]
if not adapters:
    raise FileNotFoundError('No se encontró adapter_config.json en el adaptador.')
ADAPTER = sorted(adapters, key=lambda path: path.stat().st_mtime)[-1]
print('Adaptador:', ADAPTER)
''')
code('''%pip -q install -U transformers accelerate bitsandbytes peft pyyaml
!nvidia-smi
''')
md('''## API de inferencia

La API se inicia en `127.0.0.1:8765` dentro de Colab. Conserva este runtime activo mientras usas la extensión.
''')
code('''import os, secrets, socket, subprocess, time, urllib.request

if 'server' in globals() and server.poll() is None:
    server.terminate()
    server.wait(timeout=15)
try:
    socket.create_connection(('127.0.0.1', 8765), timeout=2).close()
except OSError:
    pass
else:
    subprocess.run(['fuser', '-k', '8765/tcp'], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2)
    try:
        socket.create_connection(('127.0.0.1', 8765), timeout=2).close()
    except OSError:
        pass
    else:
        raise RuntimeError('No se pudo liberar el puerto 8765; revisa el proceso que lo utiliza.')

API_TOKEN = secrets.token_urlsafe(32)
server_env = os.environ.copy()
server_env.update({
    'AGENT_ADAPTER_PATH': str(ADAPTER),
    'AGENT_API_TOKEN': API_TOKEN,
    'AGENT_GPU_LAYERS': '18',
    'AGENT_HOST': '127.0.0.1',
    'AGENT_PORT': '8765',
})
server_log = open('/content/browseragent_server.log', 'w')
server = subprocess.Popen(['python', '/content/serve_local.py'], cwd='/content', env=server_env,
                          stdout=server_log, stderr=subprocess.STDOUT)
for _ in range(180):
    if server.poll() is not None:
        raise RuntimeError(Path('/content/browseragent_server.log').read_text()[-4000:])
    try:
        request = urllib.request.Request('http://127.0.0.1:8765/health', headers={'Authorization': f'Bearer {API_TOKEN}'})
        urllib.request.urlopen(request, timeout=2)
        print('API lista en Colab; PID:', server.pid)
        print('Clave de acceso para la extensión:', API_TOKEN)
        break
    except Exception:
        time.sleep(2)
else:
    raise TimeoutError(Path('/content/browseragent_server.log').read_text()[-4000:])
''')
md('''## URL HTTPS temporal

Cloudflare Quick Tunnel crea una URL pública temporal hacia la API local. La API requiere la clave generada arriba para `/generate` y `/transcribe`. Copia URL y clave en la configuración de la extensión.
''')
code('''import re, subprocess, time
from pathlib import Path
import urllib.request

binary = Path('/content/cloudflared')
if not binary.exists():
    urllib.request.urlretrieve('https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64', binary)
    binary.chmod(0o755)
TUNNEL_URL = None
for attempt in range(3):
    tunnel_log = open('/content/cloudflared.log', 'w')
    tunnel = subprocess.Popen([str(binary), 'tunnel', '--url', 'http://127.0.0.1:8765', '--no-autoupdate'],
                              stdout=tunnel_log, stderr=subprocess.STDOUT)
    for _ in range(30):
        log = Path('/content/cloudflared.log').read_text(errors='replace')
        match = re.search(r'https://[a-z0-9-]+\\.trycloudflare\\.com', log)
        if match:
            TUNNEL_URL = match.group(0)
            break
        if tunnel.poll() is not None:
            break
        time.sleep(2)
    if TUNNEL_URL:
        print('URL para la extensión:', TUNNEL_URL)
        print('Clave de acceso:', API_TOKEN)
        break
    if tunnel.poll() is None:
        tunnel.terminate()
    log = Path('/content/cloudflared.log').read_text(errors='replace')
    if 'status 429' not in log:
        raise RuntimeError(log[-3000:])
    if attempt < 2:
        pause = 20 * (attempt + 1)
        print(f'Cloudflare respondió 429. Reintento en {pause} s...')
        time.sleep(pause)
if not TUNNEL_URL:
    print('Cloudflare sigue limitando el túnel. Usa la celda alternativa de ngrok de abajo.')
''')
md('''### Alternativa si Cloudflare devuelve 429

La siguiente celda usa ngrok. Necesitas una cuenta y tu *authtoken* de ngrok. Ejecútala cuando quieras crear una URL ngrok, aunque `TUNNEL_URL` contenga una URL anterior. La clave de la API sigue siendo `API_TOKEN`.
''')
code('''import getpass, sys
subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'pyngrok'])
from pyngrok import ngrok
ngrok.set_auth_token(getpass.getpass('Authtoken de ngrok: '))
request = urllib.request.Request('http://127.0.0.1:8765/health', headers={'Authorization': f'Bearer {API_TOKEN}'})
with urllib.request.urlopen(request, timeout=5) as response:
    print('API activa:', response.status)
ngrok.kill()  # cierra un túnel anterior que podría apuntar a localhost IPv6
TUNNEL_URL = ngrok.connect(addr='127.0.0.1:8765').public_url
print('URL para la extensión:', TUNNEL_URL)
print('Clave de acceso:', API_TOKEN)
''')
code('''# Diagnóstico si la API o el túnel no arrancan
print(Path('/content/browseragent_server.log').read_text(errors='replace')[-3000:])
print(Path('/content/cloudflared.log').read_text(errors='replace')[-1000:])
''')

notebook = {'cells': cells, 'metadata': {'kernelspec': {'display_name': 'Python 3', 'language': 'python', 'name': 'python3'}}, 'nbformat': 4, 'nbformat_minor': 5}
(root / 'Inferencia_BrowserAgent_SFT_Colab.ipynb').write_text(json.dumps(notebook, ensure_ascii=False, indent=1), encoding='utf-8')
print(root / 'Inferencia_BrowserAgent_SFT_Colab.ipynb')
