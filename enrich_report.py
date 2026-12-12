from docx import Document
from docx.shared import Pt

PATH = r'D:\Modelos\BrowserAgent\Informe_IEEE_BrowserAgent_ISIA119.docx'
doc = Document(PATH)

def before(heading, paragraphs):
    anchor = next(p for p in doc.paragraphs if p.text == heading)
    for text in paragraphs:
        anchor.insert_paragraph_before(text, style='Normal')

for p in doc.paragraphs:
    if 'La configuración establece cuatro épocas' in p.text:
        p.text = p.text.replace('La configuración establece cuatro épocas', 'La configuración actual establece cinco épocas')

before('II. FUNDAMENTO Y TRABAJOS RELACIONADOS', [
    'El problema se formula como una política de decisión secuencial. En cada paso, el agente recibe la meta expresada por el usuario, una representación de los controles visibles y un historial resumido de acciones. Produce una sola acción estructurada; después de ejecutarla, debe observar de nuevo la página. Este diseño evita asumir que la interfaz permanece igual tras una navegación, un formulario o una carga asíncrona.',
    'El alcance del prototipo es deliberadamente supervisado. Una predicción correcta sobre una captura del DOM no garantiza que la tarea completa termine bien: pueden cambiar los elementos, aparecer diálogos o requerirse una decisión del usuario. Por ello se distinguen la calidad de la siguiente acción, la estabilidad de la ejecución y el éxito final de la tarea.'
])

before('III. METODOLOGÍA E IMPLEMENTACIÓN', [
    'La adaptación mediante LoRA modifica un número reducido de parámetros entrenables sin reescribir todos los pesos del modelo base [2]. En el proyecto, la cuantización NF4 reduce la memoria necesaria para cargar la base y permite entrenar el adaptador en un entorno GPU de Colab. Esta elección facilita la experimentación, pero no elimina la necesidad de comparar el resultado con la base sin adaptar ni de conservar la versión exacta del modelo y del conjunto de datos.',
    'El DOM ofrece identificadores, etiquetas y nombres accesibles más útiles para seleccionar controles que una captura de pantalla aislada. Aun así, una etiqueta puede repetirse en varias secciones; por eso el contexto del ancestro y la comprobación de visibilidad forman parte del anclaje del objetivo. La generación del modelo queda separada de la comprobación determinista antes de interactuar con la página.'
])

before('IV. RESULTADOS Y EVALUACIÓN', [
    'E. Preparación de ejemplos. Cada paso de una trayectoria se transforma en un intercambio compuesto por instrucción, observación DOM, historial y acción esperada. La separación por sesión completa reduce la fuga de información entre entrenamiento y prueba: dos pasos casi idénticos de una misma operación no deben aparecer en ambos conjuntos. Esta precaución no resuelve la limitada diversidad de sitios y tareas; los resultados de prueba siguen siendo exploratorios.',
    'F. Inferencia y control. El modelo genera una única propuesta por iteración. Antes de ejecutarla, el servicio comprueba la estructura JSON, el tipo de acción y la posibilidad de resolver el objetivo en el DOM actual. Un identificador transitorio puede ser insuficiente después de una actualización de la página; el descriptor semántico permite buscar un control compatible por etiqueta, tipo y contexto. Si hay varios candidatos o ninguno, la ejecución debe detenerse y solicitar intervención.',
    'G. Reproducibilidad. Una corrida comparable debe registrar base y revisión del modelo, versión del adaptador, semilla, particiones, configuración de entrenamiento, hardware, fecha, duración y archivos de salida. El ZIP de entrada de Colab reúne código, configuración y particiones; el adaptador final se empaqueta aparte. Dado que el entorno de Colab es temporal, las métricas y el registro de entrenamiento deben descargarse junto con el adaptador.'
])

before('V. IMPACTO ÉTICO Y CUMPLIMIENTO', [
    'Para una evaluación offline, cada ejemplo de prueba se presenta sin la acción de referencia. Se mide la proporción de JSON válido; la exactitud del tipo de acción; la proporción de objetivos que pueden anclarse a un elemento del DOM; la coincidencia del objetivo con la referencia; la exactitud del valor introducido cuando corresponde; y la coherencia conjunta de tipo y objetivo. Conviene reportar numeradores y denominadores, no solo porcentajes, porque siete ejemplos de prueba hacen que cada caso altere mucho la tasa.',
    'La evaluación en navegador debe emplear tareas completas no vistas y una condición de éxito observable para cada una, por ejemplo, un registro presente en la tabla o un producto con cantidad correcta en el carrito. Se recomienda comparar el modelo base y el adaptado con el mismo conjunto, el mismo límite de pasos y las mismas condiciones de inicio. Para cada intento se registran éxito final, errores de ejecución, intervenciones humanas, pasos, latencia y consumo de recursos. Las acciones alternativas válidas deben aceptarse si alcanzan el mismo estado final.',
    'Los resultados deberían desglosarse por tipo de acción, sitio, idioma y complejidad de la tarea. Una tabla de casos fallidos debe indicar la instrucción, el control esperado, la predicción, la causa observable y la consecuencia. El análisis de errores permitiría decidir si hacen falta más demostraciones, mejores descriptores DOM o reglas de ejecución más estrictas. En ausencia de esas mediciones, el informe no puede afirmar mejora frente al modelo base.'
])

before('VI. CONCLUSIONES Y TRABAJO FUTURO', [
    'La privacidad requiere atención desde la captura, no únicamente durante el entrenamiento. Una trayectoria puede incluir nombres, identificadores de clientes, importes y datos operativos. El procesamiento debe minimizar esos valores, separar las grabaciones originales de los ejemplos de entrenamiento y limitar quién puede acceder a ambos. La redacción automática es una mitigación técnica que necesita revisión humana sobre una muestra de casos; no demuestra por sí sola que se hayan eliminado todos los datos personales.',
    'La supervisión efectiva exige que el usuario comprenda qué acción se ejecutará y sobre qué elemento. Para acciones con consecuencias económicas, cambios irreversibles o divulgación de información, el sistema debe mostrar el destino y el efecto previsto antes de proceder. La bitácora de acciones ayuda a auditar fallos, pero también contiene información que debe protegerse y conservarse solo el tiempo necesario.'
])

doc.save(PATH)
print(PATH)
