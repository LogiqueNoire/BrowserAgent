from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

path = r'D:\Modelos\BrowserAgent\Informe_IEEE_BrowserAgent_ISIA119.docx'
d = Document(path)

def add_before(title, blocks):
    anchor = next(p for p in d.paragraphs if p.text == title)
    for text in blocks:
        anchor.insert_paragraph_before(text, style='Normal')

abstract = d.paragraphs[3]
abstract.text = abstract.text.replace('Se analizan sus límites de datos, seguridad y reproducibilidad, y se propone una evaluación controlada antes de uso empresarial.', 'Se analizan sus límites de datos, seguridad y reproducibilidad, y se propone una evaluación controlada antes de uso empresarial. El trabajo diferencia la evidencia de implementación de la evidencia de desempeño y define condiciones de éxito observables para una comparación posterior con el modelo base.')

add_before('II. FUNDAMENTO Y TRABAJOS RELACIONADOS', [
    'El caso empresarial considerado es una organización comercial que opera mediante ERP, CRM y formularios internos. Una misma intención —por ejemplo, registrar un pedido— exige localizar controles, introducir cantidades, confirmar selecciones y comprobar que el resultado persistió. Los scripts basados en coordenadas o selectores fijos se vuelven frágiles cuando cambia el diseño. Un agente condicionado por el estado del DOM ofrece una alternativa adaptable, siempre que cada acción sea verificable antes y después de ejecutarse.',
    'La pregunta técnica central es si el ajuste fino mejora la elección de acciones en los sistemas de prueba del equipo y si esa mejora se mantiene en tareas nuevas. La pregunta empresarial es distinta: si una solución supervisada reduce tiempo o errores de operación sin aumentar el riesgo de cambios incorrectos. La implementación del prototipo responde a la primera parte como prueba de concepto; la segunda requiere una evaluación de campo que aún no se ha realizado.'
])

add_before('III. METODOLOGÍA E IMPLEMENTACIÓN', [
    'El entrenamiento supervisado toma la acción demostrada como referencia y minimiza la pérdida de predicción de sus tokens. Esta optimización no equivale a optimizar el éxito de una tarea completa. Una acción textual distinta puede ser funcionalmente equivalente y una acción idéntica puede fallar si el estado de la página cambió. Por ello, la evaluación debe combinar comparación offline con reproducción en navegador y comprobación del estado final.',
    'La cuantización y LoRA responden a una restricción operativa concreta: el modelo de 7.61 mil millones de parámetros no es razonable para entrenamiento completo en la GPU gratuita prevista. Las matrices entrenables reducen el costo del ajuste y permiten conservar el modelo base separado. La contrapartida es que la inferencia necesita la base compatible con el adaptador, sus versiones de librerías y memoria suficiente; publicar solo el adaptador no garantiza que otra persona pueda reproducir la ejecución.',
    'En agentes web, la robustez depende también de la observación. El nombre accesible de un botón comunica su función, mientras que el contexto del ancestro ayuda a distinguir controles repetidos como “Guardar” o “Editar”. El ejecutor debe rechazar candidatos múltiples y comprobar que el elemento siga visible y habilitado en el momento de actuar. Esta comprobación evita que una predicción plausible se transforme automáticamente en una interacción con otro registro.'
])

add_before('IV. RESULTADOS Y EVALUACIÓN', [
    'H. Flujo de extremo a extremo. La extensión captura una tarea indicada por el usuario y construye una observación de los elementos interactivos. El servicio local convierte la entrada al formato esperado por el modelo, genera una acción y devuelve un objeto JSON. La extensión resuelve el objetivo, aplica las reglas de seguridad y solicita confirmación cuando procede. Tras ejecutar una acción, vuelve a observar el DOM y registra el resultado. El ciclo termina por éxito, error, detención del usuario o límite de pasos.',
    'I. Separación de responsabilidades. El modelo decide qué acción proponer; no recibe permiso para ejecutar JavaScript arbitrario en la página. El servicio y la extensión validan el esquema, la pertenencia al origen autorizado, la disponibilidad del control y las restricciones de seguridad. Esta división facilita localizar errores: una falla puede originarse en la predicción, en el anclaje del objetivo, en el cambio de interfaz o en la verificación del resultado.',
    'J. Escenarios de prueba. Las grabaciones actuales cubren pedidos, cobros y operaciones de registro en sistemas de demostración del equipo. Son útiles para enseñar el formato de acción y probar el flujo, pero representan pocos procesos y pocos diseños DOM. Un plan de ampliación debe incluir controles duplicados, formularios con validaciones, carga asíncrona, tablas paginadas y mensajes de error. Cada escenario necesita un estado inicial reproducible y un criterio de éxito independiente de la secuencia de clics.',
    'K. Costos y restricciones. Una iteración implica capturar el DOM, compactarlo, realizar inferencia y verificar una acción. El límite de 20 pasos evita bucles indefinidos, aunque puede cortar tareas largas legítimas. Para despliegue se deben medir tiempo por paso, tiempo por tarea, memoria GPU, proporción de acciones que requieren intervención y fallas de recuperación. Sin esas medidas no es posible estimar el ahorro operativo ni la capacidad del servicio para varios usuarios.'
])

add_before('V. IMPACTO ÉTICO Y CUMPLIMIENTO', [
    'La evaluación reproducible propuesta fija tres condiciones: el mismo conjunto reservado, las mismas instrucciones y el mismo presupuesto de pasos y tiempo para el modelo base y el adaptado. La comparación debe ejecutarse primero en modo offline y después en un navegador de prueba con datos ficticios. Para cada tarea se debe conservar identificador, estado inicial, criterio de éxito, predicción, decisión del validador, resultado de la acción y estado final. Con ello se pueden auditar fallos sin depender de una valoración subjetiva del demostrador.',
    'La métrica principal para la prueba en navegador es la tasa de tareas completadas: tareas que cumplen su condición final divididas entre tareas intentadas. Como métricas secundarias se calculan tasa de JSON válido, exactitud del tipo de acción, anclaje y corrección de objetivo, exactitud de valores, errores por intento, pasos hasta el éxito, latencia mediana y percentil 95. Los intentos interrumpidos por aprobación humana se reportan aparte. Cada tasa debe acompañarse de su numerador, denominador e intervalo de confianza cuando el tamaño de muestra lo permita.',
    'El conjunto de prueba actual tiene siete decisiones, por lo que una diferencia de un solo caso equivale a aproximadamente 14.3 puntos porcentuales. Esa granularidad impide inferir una mejora estable. Las cifras que sí constan son 10 trayectorias y 183 ejemplos, divididos en 164, 12 y 7. Son estadísticas del dataset, no métricas de calidad del modelo. El evaluador ya implementado puede producir las métricas offline tras descargar el adaptador de la corrida de cinco épocas; no hay aún un archivo de resultados verificable para incluir tasas en esta versión.',
    'La comparación con una línea base debe incluir BrowserAgent-SFT sin LoRA y, si se desea, una regla determinista sencilla que elija controles por coincidencia exacta de etiqueta. Todos deben usar la misma observación y el mismo criterio de evaluación. El análisis no debe limitarse a un promedio: se deben agrupar errores por tipo de acción y causa, como JSON mal formado, objetivo ausente, control ambiguo, valor incorrecto o fallo de verificación. Solo un aumento del éxito final sin deterioro material de seguridad y latencia sustentaría valor práctico.'
])

add_before('VI. CONCLUSIONES Y TRABAJO FUTURO', [
    'D1. Sesgos. La concentración de ejemplos en pocas trayectorias puede favorecer los controles, vocabulario y diseños observados. Una evaluación de equidad pertinente al caso compara la tasa de éxito entre grupos de tareas y diseños, no categorías personales inferidas de los usuarios. Deben construirse grupos con tamaños suficientes —por ejemplo, formularios frente a tablas, español frente a inglés y páginas con etiquetas claras frente a ambiguas— y medir la brecha de éxito antes y después de ampliar los datos o ajustar el anclaje. Esa medición todavía no existe.',
    'D2. Privacidad. El inventario mínimo de datos distingue instrucciones del usuario, capturas DOM, valores de formularios, historial de acciones, registros originales y ejemplos redactados. Las grabaciones pueden contener identificadores de clientes, importes u otros datos personales. Para uso real se necesita identificar titular, finalidad, base de legitimación, acceso permitido, plazo de conservación y mecanismo de eliminación conforme a la Ley N.º 29733 [4]. El bloqueo de contraseñas y la redacción de ejemplos procesados reducen exposición, pero los originales aún requieren protección y revisión.',
    'D3. Transparencia. El panel debe indicar de forma visible que la acción proviene de un modelo de IA y mostrar antes de ejecutarla el tipo de operación, el elemento objetivo y el valor que se introducirá. La técnica de explicación operativa del prototipo es el anclaje de la propuesta al control DOM y el registro del resultado observable. Esto permite reconstruir la decisión ejecutada, aunque no explica por qué el modelo asignó determinada probabilidad a cada token. La comprensión de esta explicación por usuarios reales queda pendiente de evaluación.',
    'D4. Gobernanza. La supervisión humana se coloca antes de acciones sensibles y cuando hay ambigüedad o un fallo de verificación. El operador conserva capacidad de pausar o detener la tarea. Esa decisión corresponde a los principios de autonomía y control humano de UNESCO [5] y al enfoque de diseño centrado en personas de IEEE [6]. Para despliegue se requiere además asignar responsables de incidentes, documentar la procedencia y licencia del modelo, auditar permisos de la extensión y establecer revisión periódica del comportamiento.',
    'Las consecuencias residuales incluyen propuestas erróneas pero sintácticamente válidas, fuga de datos por capturas demasiado amplias y exceso de confianza del operador ante un flujo automatizado. La mitigación combina minimización de datos, límites de origen y pasos, validación del DOM, aprobación puntual y bitácora protegida. Ningún control aislado elimina el riesgo: el uso empresarial debe quedar condicionado a métricas de éxito, pruebas de privacidad, revisión legal y procedimientos de recuperación.'
])

add_before('REFERENCIAS', [
    'El prototipo demuestra la integración de captura, ajuste fino, inferencia y ejecución supervisada. La contribución verificable es un flujo reproducible de preparación y entrenamiento y un mecanismo que ancla las propuestas del modelo al DOM antes de actuar. El hallazgo principal de la revisión es la brecha entre disponer de un adaptador funcional y demostrar una mejora cuantitativa en tareas completas.',
    'El trabajo inmediato consiste en ejecutar el conjunto de prueba reservado, conservar test_metrics.json, comparar contra la base sin adaptar y construir un banco de tareas completas con estados iniciales repetibles. En paralelo, se debe ampliar la cobertura de trayectorias, registrar la revisión exacta de BrowserAgent-SFT, medir brechas entre grupos de tareas y completar el inventario de datos y la revisión de licencia. Esos resultados determinarán si el sistema puede pasar de demostración académica a piloto controlado.'
])

# Reemplaza la matriz abreviada por la matriz exigida, conservando la tabla dentro del documento.
t = d.tables[0]
for row in list(t.rows)[1:]:
    t._tbl.remove(row._tr)
t.rows[0].cells[0].text = 'Dimensión y riesgo'
t.rows[0].cells[1].text = 'Probabilidad / impacto; mitigación'
t.rows[0].cells[2].text = 'Marco y evidencia'
risks = [
('Sesgo: vocabulario de pedidos visto en entrenamiento','Alta / media; ampliar y equilibrar ejemplos por operación','UNESCO; 10 sesiones, medición por grupo pendiente'),
('Sesgo: controles con etiquetas ambiguas','Media / alta; exigir contexto y detener candidatos múltiples','IEEE; validador DOM, prueba comparativa pendiente'),
('Sesgo: menor desempeño en diseños o idiomas nuevos','Alta / media; evaluar por sitio e idioma y reentrenar según brechas','UNESCO; grupos de prueba aún no definidos'),
('Privacidad: datos personales en grabaciones originales','Alta / alta; acceso restringido y plazo de conservación','Ley 29733; archivos raw, inventario formal pendiente'),
('Privacidad: captura de valores sensibles','Media / alta; bloquear campos y redactar datos procesados','Ley 29733; preparador y política de seguridad'),
('Privacidad: exposición de bitácoras o adaptador','Media / alta; permisos mínimos y revisión de artefactos','Ley 29733; controles de acceso pendientes de auditoría'),
('Transparencia: usuario confunde predicción con certeza','Media / media; aviso de IA y revisión de la acción','UNESCO; aviso visible pendiente de evidencia'),
('Transparencia: objetivo elegido difícil de explicar','Media / media; mostrar descriptor DOM y resultado','IEEE; panel de acciones y verificación observable'),
('Transparencia: error sin causa recuperable','Media / alta; registro de decisión, bloqueo y resultado','IEEE; bitácora, estudio de comprensión pendiente'),
('Cumplimiento: ejecución en origen no autorizado','Media / alta; autorización por origen y bloqueo cruzado','IEEE; política de origen implementada'),
('Cumplimiento: operación irreversible sin revisión','Media / alta; aprobación humana de un paso','UNESCO/IEEE; política de seguridad implementada'),
('Cumplimiento: licencia o tratamiento sin verificar','Alta / alta; revisar licencia, base legal y responsables','Ley 29733/IEEE; revisión jurídica pendiente')]
for a,b,c in risks:
    row=t.add_row().cells
    row[0].text=a; row[1].text=b; row[2].text=c

for p in d.paragraphs:
    if 'GitHub' in p.text and 'https://' in p.text:
        break
else:
    anchor = next(p for p in d.paragraphs if p.text == 'REFERENCIAS')
    anchor.insert_paragraph_before('Repositorio y reproducción: https://github.com/LogiqueNoire/Proyecto. El README del proyecto describe los componentes y la preparación de datos; la revisión exacta del modelo base y los resultados cuantitativos de la nueva corrida siguen pendientes de conservarse.', style='Normal')

d.save(path)
print(path)
