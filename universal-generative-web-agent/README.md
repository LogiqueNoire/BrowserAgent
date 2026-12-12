# Universal Generative Web Agent

## Entregables 1 y 2

Extensión Chrome Manifest V3 para registrar interacciones humanas y reproducir trayectorias guardadas, sin LLM ni ejecución de código proveniente del JSON.

### Recorder
- Captura click, escritura, select, submit y scroll.
- Serializa controles interactivos y sus nombres accesibles.
- Persiste sesiones en `chrome.storage.local` y exporta JSON.
- Incluye una descripción semántica del objetivo para nuevas grabaciones.

### Browser Executor
- Importa trayectorias JSON, conserva una biblioteca local y permite borrar la trayectoria seleccionada.
- Resuelve objetivos por atributos estables, rol/nombre accesible, etiquetas, placeholder y texto; los IDs temporales solo se consideran si el snapshot actual coincide.
- Reproduce click, fill/input, select y scroll; valida el valor, la conectividad y cambios observables.
- Permite Play, Pause, Resume, Stop y reintentar un paso fallido.
- Se detiene ante objetivos ausentes o ambiguos y no informa que la tarea terminó sin evidencia.
- Si una trayectoria antigua no distingue controles repetidos, muestra candidatos con contexto cercano y espera la selección explícita del usuario en vez de pulsar uno arbitrariamente.
- Tolera contadores variables como el stock de un botón usando el contexto de la tarjeta para distinguirlo de otros controles iguales.
- Las nuevas grabaciones agregan contexto textual de los ancestros para separar controles repetidos en filas o tarjetas después de recargar.
- También captura clicks humanos en objetivos personalizados como tarjetas `div` sin semántica; en replay solo los ejecuta cuando texto y contexto identifican un único elemento, y requiere observar el cambio registrado.
- Requiere autorización explícita para el origen activo. Una trayectoria con URL de origen solo puede ejecutarse en ese mismo origen.
- Bloquea por defecto acciones con señales de eliminación, pago, transferencia o emisión definitiva; una autorización manual de un solo paso es necesaria para continuar.
- No permite completar contraseñas ni campos sensibles, y nunca evalúa código del archivo JSON.

### Desarrollo y pruebas
Desde `extension/`:
```bash
npm install
npm test
npx tsc --noEmit
npm run build
```

### Preparar el dataset de entrenamiento
El entorno virtual del modelo está en `model/.venv/` para mantener separadas las dependencias Python de la extensión. Créalo y activa el entorno desde la raíz del proyecto:
```powershell
py -m venv model/.venv
model/.venv/Scripts/Activate.ps1
python -m pip install -r model/requirements.txt
```

1. Las copias de las trayectorias fuente usadas por el proyecto se guardan en `model/data/raw/`. Cada sesión debe incluir los pasos grabados y sus observaciones DOM.
2. Desde la carpeta `universal-generative-web-agent`, ejecuta:
   ```bash
   python model/prepare_dataset.py --input model/data/raw --output model/dataset
   ```
3. El preparador admite JSON completo, listas JSON y JSONL. Convierte cada paso en un ejemplo conversacional, usa las acciones anteriores como historial y asigna sesiones completas a train/validation/test para evitar fugas entre pasos.

El entrenamiento local usa las particiones de `model/dataset/` (actualmente 164 train, 12 validation y 7 test). La RTX 2060 de 6 GB no alcanza para ajustar el BrowserAgent-SFT de 7.6B; `model/config.yaml` usa Qwen2.5-0.5B-Instruct con QLoRA y 5 épocas. Las ejecuciones locales van en `model/runs/`.

### Entrenar el modelo

**Opción A: BrowserAgent-SFT en Colab (la usada para el adaptador de 5 épocas).**

1. Abre `model/colab/Entrenar_BrowserAgent_SFT_Colab.ipynb` en VS Code con kernel de Colab y GPU, o súbelo a Colab.
2. Sube `model/colab/BrowserAgent_SFT_Colab_input.zip` a `/content` y ejecuta todas las celdas en orden. El ZIP incluye la configuración de Colab para `TIGER-Lab/BrowserAgent-SFT`; no uses el `model/config.yaml` local para esa corrida.
3. Al terminar, descarga `/content/BrowserAgent_SFT_adapter.zip` antes de cerrar el runtime. El adaptador original se encuentra en `/content/LLM_training/<fecha_hora>/final_adapter`.
4. Descomprime el adaptador en una carpeta local que contenga directamente `adapter_config.json`, `adapter_model.safetensors` y los archivos del tokenizer. Por ejemplo: `model/runs/browseragent_colab/5_epochs/`.

**Opción B: modelo compacto en Windows.** Desde la raíz del repositorio, prepara el dataset como se indica arriba y ejecuta `./entrenar.bat` en PowerShell. También puedes usar `model/.venv/Scripts/python.exe model/train_timestamped.py`. Requiere PyTorch con CUDA y las dependencias de `model/requirements.txt`; el adaptador queda en `model/runs/<fecha_hora>/final_adapter`.

Para evaluar un adaptador descargado, ejecuta desde la raíz:

```powershell
model/.venv/Scripts/python.exe model/evaluate_model.py --adapter "model/runs/browseragent_colab/5_epochs" --test "model/dataset/test.jsonl" --output "model/runs/browseragent_colab/5_epochs/test_metrics.json"
```

Esto mide formato JSON, tipo de acción, anclaje y objetivo DOM, valores y coherencia de la acción en el test reservado. El éxito de tareas completas y la latencia requieren pruebas de reproducción en el navegador.

### Estructura principal
- `extension/`: código fuente, configuración npm, demo, pruebas y `dist/` de la extensión Chrome.
- `model/`: código, datos y configuración del modelo generativo.
- `model/.venv/`: entorno virtual Python del modelo, excluido de Git.
- `model/data/raw/`: grabaciones originales usadas como fuente.
- `model/dataset/`: archivos JSONL preparados para entrenamiento.
- `model/colab/`: notebook de Colab y paquete de entrada.
- `model/runs/` y `model/adapters/`: checkpoints y adaptadores, excluidos de Git.
- `extension/demo/`, `extension/scripts/` y `extension/tests/`: demo local, utilidades y pruebas.

Los valores de campos identificados como sensibles y los correos detectados en texto se redactan en los ejemplos procesados; los archivos fuente no se modifican. Graba solo con datos ficticios y no guardes credenciales en las trayectorias.

### Activar la inferencia y usar la extensión

1. Verifica que el adaptador descargado tenga `adapter_config.json` en su carpeta raíz y que `model/.venv/Scripts/python.exe` exista. Desde PowerShell, en la raíz del repositorio, inicia el servidor con el adaptador de 5 épocas:

   ```powershell
   $env:AGENT_ADAPTER_PATH = (Resolve-Path "model/runs/browseragent_colab/5_epochs").Path
   .\model\start_local_agent.bat
   ```

   Mantén la ventana abierta hasta ver `BrowserAgent listo en http://127.0.0.1:8765`. La primera carga del modelo base puede tardar varios minutos. Si el adaptador está en otra carpeta, cambia la ruta de `AGENT_ADAPTER_PATH`. Sin esa variable, el servidor solo busca automáticamente `model/runs/*/final_adapter`.
2. Desde `extension/`, ejecuta `npm install` si aún no lo hiciste y `npm run build`. En `chrome://extensions`, activa **Modo desarrollador** y carga o recarga `extension/dist`.
3. Abre una página de prueba. En **IA**, elige **BrowserAgent local entrenado**, escribe la tarea y pulsa **Enviar** para preparar la primera acción o **Ejecutar tarea** para repetir el ciclo observar → generar → reproducir → comprobar en la misma pestaña. El ciclo termina por éxito, error, detención manual o límite de 20 pasos. Las acciones sensibles y los objetivos ambiguos requieren revisión en **Trayectorias**.
4. Para dictado, configura `GROQ_API_KEY` en `extension/.env.local` y reconstruye la extensión. Para usar Gemini, configura `GEMINI_API_KEY` en `model/.env.local` y selecciónalo en **IA**. Ninguna de estas claves es necesaria para la inferencia local por texto.

**Evaluación en inferencia.** Al finalizar cada ejecución de **Ejecutar tarea**, el panel muestra el tiempo total y los pasos registrados. Comprueba el resultado en la página y pulsa **Cumplió objetivo** o **No cumplió**; la respuesta del modelo por sí sola no cuenta como éxito. El botón **Exportar evaluaciones JSON** descarga hasta las últimas 100 ejecuciones, con instrucción, modelo, estado, duración, latencia por paso, verificación del reproductor y juicio humano. Usa tareas y estados iniciales repetibles, separados de las trayectorias de entrenamiento, para calcular la tasa de éxito real.

**Inferencia en Colab.** Abre `model/colab/Inferencia_BrowserAgent_SFT_Colab.ipynb` en un runtime con GPU y sube `model/colab/BrowserAgent_SFT_Inference_input.zip`. Si el adaptador no sigue en `/content/LLM_training`, sube también `BrowserAgent_SFT_adapter.zip`. Ejecuta las celdas en orden: el notebook carga el adaptador, inicia la API con una clave de acceso y muestra una URL HTTPS temporal. Recarga la extensión compilada, pulsa **Configurar Colab** en **IA** e introduce la URL y la clave. Para volver al modelo local, deja la URL vacía en ese diálogo. Mantén Colab activo durante la prueba; el enlace cambia cuando reinicias la sesión.

**Prueba de inferencia completa en T4.** Usa `model/colab/Inferencia_BrowserAgent_SFT_T4_GPU_Colab.ipynb` y sube `model/colab/BrowserAgent_SFT_T4_GPU_input.zip` a `/content`. Esta variante carga en 4 bits todas las capas y la cabeza de salida en GPU, exige al menos 10 GiB libres y ejecuta una generación local de prueba antes de abrir el túnel. Conserva el notebook anterior como alternativa. Si la prueba local falla, revisa el registro de la API antes de conectar la extensión.

Whisper usa `whisper-large-v3-turbo` de Groq. El micrófono agrega la transcripción al cuadro para revisarla antes de enviarla al modelo. El botón **Claro/Oscuro** guarda la preferencia en el navegador.

### Probar en Chrome
1. Ejecuta `npm run build`.
2. Abre `chrome://extensions`, activa **Modo desarrollador** y carga sin empaquetar la carpeta `extension/dist`. Si ya estaba instalada, pulsa **Recargar**.
3. Abre la demo. Si el servidor se inicia desde la raíz del repositorio:
   ```powershell
   python -m http.server 8000
   ```
   Usa `http://localhost:8000/extension/demo/` desde la raíz del proyecto, o `http://localhost:8000/demo/` si inicias el servidor dentro de `extension/`.
4. Haz click en el icono de la extensión para abrir el panel lateral y pulsa **Start Recording**.
5. En la demo pulsa **Nuevo cliente**, completa nombre y correo, selecciona categoría y pulsa **Guardar cliente**.
6. En el panel lateral pulsa **Stop Recording**. La sesión queda en la biblioteca local y se puede exportar.
7. Recarga la demo, selecciona/importa la trayectoria, marca **Autorizo reproducirla en esta pestaña y origen** y pulsa **Play**.

El panel lateral también acepta trayectorias antiguas con `target: "unknown"`: utiliza el snapshot previo y las etiquetas semánticas para resolver sus objetivos. La demo conserva los controles País y Enviar para facilitar la repetición de trayectorias antiguas. En aplicaciones de pedidos, haz click en el control explícito **Añadir** del producto; clicks sobre el fondo o el contenedor del modal se ignoran porque no identifican una acción reproducible.
