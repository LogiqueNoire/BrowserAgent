# Vista legible de los prompts de entrenamiento

El archivo `train.jsonl` guarda cada conversación en una sola línea. Esta vista muestra la instrucción y la acción objetivo de cada ejemplo.

## Ejemplo 1

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Abre el flujo «Para Llevar».

Acción esperada: `{"label": "+ Para Llevar+ Llevar", "target": "unknown", "targetDescriptor": {"ancestorContext": ["+ Para Llevar+ Llevar10:58:18 p. m.En Vivo", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar10:58:18 p. m.En Vivo", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar10:58:18 p. m.En VivoVentanillaClientes6VentasF", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar10:58:18 p. m.En VivoVentanillaClientes6VentasF"], "label": "+ Para Llevar+ Llevar", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+ Para Llevar+ Llevar", "type": "button"}, "text": "+ Para Llevar+ Llevar", "type": "click"}`

## Ejemplo 2

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Agrega 1 unidad de «1/4 Pollo a la Brasa».

Acción esperada: `{"label": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 351/2 Pollo a la Brasa1", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pap", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pap", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 35", "role": "div", "stableAttributes": {"data-testid": "producto-7"}, "tag": "div", "text": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 35"}, "text": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/", "type": "click"}`

## Ejemplo 3

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 1 a 2.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-1+S/ 21.90", "1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-1+S/ 21.90", "Productos Seleccionados en la Comanda (1 · 1 unid.):1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-1+S/ 21.90", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 21.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 4

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 2 a 3.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-2+S/ 43.80", "1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-2+S/ 43.80", "Productos Seleccionados en la Comanda (1 · 2 unid.):1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-2+S/ 43.80", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 43.80TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 5

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Pulsa «+» junto a «1/4 Pollo a la Brasa» para subir la cantidad de 3 a 4.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-3+S/ 65.70", "1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-3+S/ 65.70", "Productos Seleccionados en la Comanda (1 · 3 unid.):1/4 Pollo a la BrasaUnit: S/ 21.90Máx. 35Nota-3+S/ 65.70", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 65.70TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 6

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Agrega 1 unidad de «Mostrito Especial».

Acción esperada: `{"label": "Mostrito Especial1/4 de pollo a la brasa + chaufa especial + papas + huevo frito montado y plátano frito.S/ 27.50+ Añadi", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 311/2 Pollo a la Brasa1", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 87.60TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 87.60TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Mostrito Especial1/4 de pollo a la brasa + chaufa especial + papas + huevo frito montado y plátano frito.S/ 27.50+ Añadir · 38", "role": "div", "stableAttributes": {"data-testid": "producto-11"}, "tag": "div", "text": "Mostrito Especial1/4 de pollo a la brasa + chaufa especial + papas + huevo frito montado y plátano frito.S/ 27.50+ Añadir · 38"}, "text": "Mostrito Especial1/4 de pollo a la brasa + chaufa especial + papas + huevo frito montado y plátano frito.S/ 27.50+ Añadi", "type": "click"}`

## Ejemplo 7

Instrucción: Objetivo: Registra para llevar 4 unidades de 1/4 Pollo a la Brasa y 1 Mostrito Especial; total S/ 115.10; envía el pedido a cocina.
Acción para este paso: Confirma el pedido para enviarlo a cocina.

Acción esperada: `{"label": "Confirmar y Enviar a Cocina", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar y Enviar a Cocina", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 115.10TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con p", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 115.10TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con p", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Confirmar y Enviar a Cocina", "role": "button", "stableAttributes": {"data-testid": "enviar-cocina-btn", "type": "button"}, "tag": "button", "text": "Confirmar y Enviar a Cocina", "type": "button"}, "text": "Confirmar y Enviar a Cocina", "type": "click"}`

## Ejemplo 8

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Abre la comanda de la mesa 2 con «Tomar Pedido».

Acción esperada: `{"label": "Tomar Pedido", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Mesa 2Aforo 2LibreMesa DisponibleToca para tomar comandaTomar Pedido", "Mesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 2Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 3Aforo 4LibreMesa D", "Filtrar Salón:Todas (13)Disponibles (13)Ocupadas (0)Cocina: Recibido Preparando ServidoMesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa ", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar12:13:30 p. m.En VivoMesasSalón de Mesas0/13Beb"], "label": "Tomar Pedido", "role": "button", "stableAttributes": {"data-testid": "tomar-pedido-mesa-2", "type": "button"}, "tag": "button", "text": "Tomar Pedido", "type": "button"}, "text": "Tomar Pedido", "type": "click"}`

## Ejemplo 9

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Agrega 1 unidad de «1/2 Pollo a la Brasa».

Acción esperada: `{"label": "1/2 Pollo a la Brasa1/2 pollo a la brasa jugoso con papas fritas familiares, ensalada y cremas.S/ 39.90+ Añadir · 39", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 111/2 Pollo a la Brasa1", "Comanda de Salón — Mesa 2Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas cr", "Comanda de Salón — Mesa 2Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas cr", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "1/2 Pollo a la Brasa1/2 pollo a la brasa jugoso con papas fritas familiares, ensalada y cremas.S/ 39.90+ Añadir · 39", "role": "div", "stableAttributes": {"data-testid": "producto-8"}, "tag": "div", "text": "1/2 Pollo a la Brasa1/2 pollo a la brasa jugoso con papas fritas familiares, ensalada y cremas.S/ 39.90+ Añadir · 39"}, "text": "1/2 Pollo a la Brasa1/2 pollo a la brasa jugoso con papas fritas familiares, ensalada y cremas.S/ 39.90+ Añadir · 39", "type": "click"}`

## Ejemplo 10

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Agrega 1 porción de «Arroz Chaufa de Pollo».

Acción esperada: `{"label": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadi", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 111/2 Pollo a la Brasa1", "Comanda de Salón — Mesa 2Total: S/ 39.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "Comanda de Salón — Mesa 2Total: S/ 39.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadir · 47", "role": "div", "stableAttributes": {"data-testid": "producto-14"}, "tag": "div", "text": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadir · 47"}, "text": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadi", "type": "click"}`

## Ejemplo 11

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Pulsa «+» junto a «Arroz Chaufa de Pollo» para subir la cantidad de 1 a 2.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-1+S/ 14.00", "Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 47Nota-1+S/ 14.00", "1/2 Pollo a la BrasaUnit: S/ 39.90Máx. 39Nota-1+S/ 39.90Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 47Nota-1+S/ 14.00", "Productos Seleccionados en la Comanda (2 · 2 unid.):1/2 Pollo a la BrasaUnit: S/ 39.90Máx. 39Nota-1+S/ 39.90Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 4"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 12

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Pulsa «+» junto a «Arroz Chaufa de Pollo» para subir la cantidad de 2 a 3.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-2+S/ 28.00", "Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 47Nota-2+S/ 28.00", "1/2 Pollo a la BrasaUnit: S/ 39.90Máx. 39Nota-1+S/ 39.90Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 47Nota-2+S/ 28.00", "Productos Seleccionados en la Comanda (2 · 3 unid.):1/2 Pollo a la BrasaUnit: S/ 39.90Máx. 39Nota-1+S/ 39.90Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 4"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 13

Instrucción: Objetivo: En la mesa 2 registra 1 unidad de 1/2 Pollo a la Brasa y 3 porciones de Arroz Chaufa de Pollo; confirma el pedido para enviarlo a cocina.
Acción para este paso: Confirma el pedido de la mesa 2 para enviarlo a cocina.

Acción esperada: `{"label": "Confirmar y Enviar a Cocina", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar y Enviar a Cocina", "Comanda de Salón — Mesa 2Total: S/ 81.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "Comanda de Salón — Mesa 2Total: S/ 81.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Confirmar y Enviar a Cocina", "role": "button", "stableAttributes": {"data-testid": "enviar-cocina-btn", "type": "button"}, "tag": "button", "text": "Confirmar y Enviar a Cocina", "type": "button"}, "text": "Confirmar y Enviar a Cocina", "type": "click"}`

## Ejemplo 14

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Abre el formulario para crear un asiento contable nuevo.

Acción esperada: `{"label": "Nuevo", "target": "unknown", "targetDescriptor": {"ancestorContext": ["NuevoExportar XLSX", "Asientos / Libro DiarioRegistro y consulta de asientos del periodoNuevoExportar XLSX", "Asientos / Libro DiarioRegistro y consulta de asientos del periodoNuevoExportar XLSXTodos los diarios (359)Caja y bancos (126)Compras (91)Diario de prueba (20)O", "Asientos / Libro DiarioRegistro y consulta de asientos del periodoNuevoExportar XLSXTodos los diarios (359)Caja y bancos (126)Compras (91)Diario de prueba (20)O"], "label": "Nuevo", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Nuevo", "type": "button"}, "text": "Nuevo", "type": "click"}`

## Ejemplo 15

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Escribe exactamente «Ejemplo número 0» en el campo Concepto (glosa).

Acción esperada: `{"label": "Ejemplo número 0", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "ancestorContext": ["Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "entry-description", "label": "Concepto (glosa)", "placeholder": "Ej. Ajuste por diferencia de caja del mes", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "type": "text"}, "text": "Ejemplo número 0", "type": "input", "value": "Ejemplo número 0"}`

## Ejemplo 16

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: En la línea 1, busca la cuenta contable con código 40.

Acción esperada: `{"label": "Cuenta de la línea 1", "target": "unknown", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_97_", "label": "Cuenta de la línea 1", "placeholder": "Seleccionar cuenta", "role": "combobox", "stableAttributes": {"autocomplete": "off", "id": "base-ui-_r_97_"}, "tag": "input"}, "text": "Cuenta de la línea 1", "type": "input", "value": "40"}`

## Ejemplo 17

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Selecciona «40 Tributos por Pagar - IGV» para la línea 1.

Acción esperada: `{"label": "40Tributos por Pagar - IGV", "target": "unknown", "targetDescriptor": {"ancestorContext": ["40Tributos por Pagar - IGV401Tributos por Pagar - IGV401001Ventas de prueba40111IGV - Cuenta Fiscal4017Impuesto a la Renta de Quinta Categoría por Pagar4031EsSa", "40Tributos por Pagar - IGV401Tributos por Pagar - IGV401001Ventas de prueba40111IGV - Cuenta Fiscal4017Impuesto a la Renta de Quinta Categoría por Pagar4031EsSa", "40Tributos por Pagar - IGV401Tributos por Pagar - IGV401001Ventas de prueba40111IGV - Cuenta Fiscal4017Impuesto a la Renta de Quinta Categoría por Pagar4031EsSa", "40Tributos por Pagar - IGV401Tributos por Pagar - IGV401001Ventas de prueba40111IGV - Cuenta Fiscal4017Impuesto a la Renta de Quinta Categoría por Pagar4031EsSa"], "id": "base-ui-_r_97_-0", "label": "40Tributos por Pagar - IGV", "role": "option", "stableAttributes": {"id": "base-ui-_r_97_-0"}, "tag": "div", "text": "40Tributos por Pagar - IGV"}, "text": "40Tributos por Pagar - IGV", "type": "click"}`

## Ejemplo 18

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: En la línea 2, busca la cuenta contable con código 50.

Acción esperada: `{"label": "Cuenta de la línea 2", "target": "unknown", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_9f_", "label": "Cuenta de la línea 2", "placeholder": "Seleccionar cuenta", "role": "combobox", "stableAttributes": {"autocomplete": "off", "id": "base-ui-_r_9f_"}, "tag": "input"}, "text": "Cuenta de la línea 2", "type": "input", "value": "50"}`

## Ejemplo 19

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Selecciona «50 Capital» para la línea 2.

Acción esperada: `{"label": "50Capital", "target": "unknown", "targetDescriptor": {"ancestorContext": ["50Capital501Capital509001Cuenta de activo de prueba del mes 56214Gratificaciones y Bonificación Extraordinaria6215Vacaciones625Compensación por Tiempo de Servic", "50Capital501Capital509001Cuenta de activo de prueba del mes 56214Gratificaciones y Bonificación Extraordinaria6215Vacaciones625Compensación por Tiempo de Servic", "50Capital501Capital509001Cuenta de activo de prueba del mes 56214Gratificaciones y Bonificación Extraordinaria6215Vacaciones625Compensación por Tiempo de Servic", "50Capital501Capital509001Cuenta de activo de prueba del mes 56214Gratificaciones y Bonificación Extraordinaria6215Vacaciones625Compensación por Tiempo de Servic"], "id": "base-ui-_r_9f_-0", "label": "50Capital", "role": "option", "stableAttributes": {"id": "base-ui-_r_9f_-0"}, "tag": "div", "text": "50Capital"}, "text": "50Capital", "type": "click"}`

## Ejemplo 20

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Agrega una tercera línea al asiento.

Acción esperada: `{"label": "Agregar línea", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Líneas del asiento (2)Agregar línea", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "label": "Agregar línea", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Agregar línea", "type": "button"}, "text": "Agregar línea", "type": "click"}`

## Ejemplo 21

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: En la línea 3, busca la cuenta contable con código 60.

Acción esperada: `{"label": "Cuenta de la línea 3", "target": "unknown", "targetDescriptor": {"accessibleName": "Cuenta de la línea 3", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_9p_", "label": "Cuenta de la línea 3", "placeholder": "Seleccionar cuenta", "role": "combobox", "stableAttributes": {"autocomplete": "off", "id": "base-ui-_r_9p_"}, "tag": "input"}, "text": "Cuenta de la línea 3", "type": "input", "value": "60"}`

## Ejemplo 22

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Selecciona «60 Compras» para la línea 3.

Acción esperada: `{"label": "60Compras", "target": "unknown", "targetDescriptor": {"ancestorContext": ["60Compras601Cuenta 601609001Cuenta de activo de prueba del mes 6", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a", "Pollería ERP[data-sonner-toaster][dir=ltr],html[dir=ltr]{--toast-icon-margin-start:-3px;--toast-icon-margin-end:4px;--toast-svg-margin-start:-1px;--toast-svg-ma"], "id": "base-ui-_r_9p_-0", "label": "60Compras", "role": "option", "stableAttributes": {"id": "base-ui-_r_9p_-0"}, "tag": "div", "text": "60Compras"}, "text": "60Compras", "type": "click"}`

## Ejemplo 23

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Escribe 8 en el Debe de la línea 1 (cuenta 40 Tributos por Pagar - IGV).

Acción esperada: `{"label": "Debe de la línea 1", "target": "unknown", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_9d_", "label": "Debe de la línea 1", "placeholder": "0.00", "role": "spinbutton", "stableAttributes": {"id": "base-ui-_r_9d_", "type": "number"}, "tag": "input", "type": "number"}, "text": "Debe de la línea 1", "type": "input", "value": "8"}`

## Ejemplo 24

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Escribe 2 en el Debe de la línea 2 (cuenta 50 Capital).

Acción esperada: `{"label": "Debe de la línea 2", "target": "unknown", "targetDescriptor": {"accessibleName": "Debe de la línea 2", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_9l_", "label": "Debe de la línea 2", "placeholder": "0.00", "role": "spinbutton", "stableAttributes": {"id": "base-ui-_r_9l_", "type": "number"}, "tag": "input", "type": "number"}, "text": "Debe de la línea 2", "type": "input", "value": "2"}`

## Ejemplo 25

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Escribe 10 en el Haber de la línea 3 (cuenta 60 Compras).

Acción esperada: `{"label": "Haber de la línea 3", "target": "unknown", "targetDescriptor": {"accessibleName": "Haber de la línea 3", "ancestorContext": ["Cuenta contableDescripciónDebe (S/)Haber (S/)", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "id": "base-ui-_r_a0_", "label": "Haber de la línea 3", "placeholder": "0.00", "role": "spinbutton", "stableAttributes": {"id": "base-ui-_r_a0_", "type": "number"}, "tag": "input", "type": "number"}, "text": "Haber de la línea 3", "type": "input", "value": "10"}`

## Ejemplo 26

Instrucción: Objetivo: Registra un asiento contable con concepto «Ejemplo número 0»: cuenta 40 Tributos por Pagar - IGV con debe 8, cuenta 50 Capital con debe 2 y cuenta 60 Compras con haber 10.
Acción para este paso: Registra el asiento contable.

Acción esperada: `{"label": "Registrar asiento", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarRegistrar asiento", "Fecha contableDiarioOperaciones varias▼Responsable (opcional)Concepto (glosa)Observación (opcional)NúmeroSe genera automáticamente al registrar · referencia MIS", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari", "Nuevo asiento contableRegistra un asiento manual: completa el encabezado y las partidas de debe y haber. El número se asigna automáticamente.Fecha contableDiari"], "label": "Registrar asiento", "role": "button", "stableAttributes": {"type": "submit"}, "tag": "button", "text": "Registrar asiento", "type": "submit"}, "text": "Registrar asiento", "type": "click"}`

## Ejemplo 27

Instrucción: Objetivo: En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.
Acción para este paso: Abre la comanda de la mesa 1 con «Tomar Pedido».

Acción esperada: `{"label": "Tomar Pedido", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Mesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar Pedido", "Mesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 2Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 3Aforo 4LibreMesa D", "Filtrar Salón:Todas (14)Disponibles (14)Ocupadas (0)Cocina: Recibido Preparando ServidoMesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa ", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar05:58:27 p. m.En VivoMesasSalón de Mesas0/14Beb"], "label": "Tomar Pedido", "role": "button", "stableAttributes": {"data-testid": "tomar-pedido-mesa-1", "type": "button"}, "tag": "button", "text": "Tomar Pedido", "type": "button"}, "text": "Tomar Pedido", "type": "click"}`

## Ejemplo 28

Instrucción: Objetivo: En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.
Acción para este paso: Agrega 1 unidad de «Tequeños Brasa (8 unidades)» (S/ 16.00).

Acción esperada: `{"label": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir ", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 111/2 Pollo a la Brasa1", "Comanda de Salón — Mesa 1Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas cr", "Comanda de Salón — Mesa 1Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas cr", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir · 34", "role": "div", "stableAttributes": {"data-testid": "producto-13"}, "tag": "div", "text": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir · 34"}, "text": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir ", "type": "click"}`

## Ejemplo 29

Instrucción: Objetivo: En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.
Acción para este paso: Pulsa «+» junto a «Tequeños Brasa (8 unidades)» para subir de 1 a 2 unidades.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-1+S/ 16.00", "Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 34Nota-1+S/ 16.00", "Productos Seleccionados en la Comanda (1 · 1 unid.):Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 34Nota-1+S/ 16.00", "Comanda de Salón — Mesa 1Total: S/ 16.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 30

Instrucción: Objetivo: En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.
Acción para este paso: Pulsa «+» junto a «Tequeños Brasa (8 unidades)» para subir de 2 a 3 unidades.

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-2+S/ 32.00", "Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 34Nota-2+S/ 32.00", "Productos Seleccionados en la Comanda (1 · 2 unid.):Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 34Nota-2+S/ 32.00", "Comanda de Salón — Mesa 1Total: S/ 32.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 31

Instrucción: Objetivo: En la mesa 1 pide 3 unidades de Tequeños Brasa (8 unidades), a S/ 16.00 cada una; total S/ 48.00; envía la comanda a cocina.
Acción para este paso: Confirma la comanda de 3 Tequeños Brasa para enviarla a cocina.

Acción esperada: `{"label": "Confirmar y Enviar a Cocina", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar y Enviar a Cocina", "Comanda de Salón — Mesa 1Total: S/ 48.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "Comanda de Salón — Mesa 1Total: S/ 48.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Confirmar y Enviar a Cocina", "role": "button", "stableAttributes": {"data-testid": "enviar-cocina-btn", "type": "button"}, "tag": "button", "text": "Confirmar y Enviar a Cocina", "type": "button"}, "text": "Confirmar y Enviar a Cocina", "type": "click"}`

## Ejemplo 32

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 1 por S/ 48.00 y libera la mesa.
Acción para este paso: Abre «Cobrar en Mesa (Mozo)» para cobrar la mesa 1, cuyo total es S/ 48.00.

Acción esperada: `{"label": "Cobrar en Mesa (Mozo)", "target": "unknown", "targetDescriptor": {"ancestorContext": ["+ Adicionar / Agregar PlatosCobrar en Mesa (Mozo)Ver DetalleA VentanillaCancelar Comanda", "Mesa 1Aforo 2OcupadaPED-7286948106:00 p. m.Cocina:Recibido → Iniciar3xTequeños Brasa (8 unidades)S/ 48.00Total Cuenta:S/ 48.00+ Adicionar / Agregar PlatosCobrar", "Mesa 1Aforo 2OcupadaPED-7286948106:00 p. m.Cocina:Recibido → Iniciar3xTequeños Brasa (8 unidades)S/ 48.00Total Cuenta:S/ 48.00+ Adicionar / Agregar PlatosCobrar", "Filtrar Salón:Todas (14)Disponibles (13)Ocupadas (1)Cocina: Recibido Preparando ServidoMesa 1Aforo 2OcupadaPED-7286948106:00 p. m.Cocina:Recibido → Iniciar3xTeq"], "label": "Cobrar en Mesa (Mozo)", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Cobrar en Mesa (Mozo)", "type": "button"}, "text": "Cobrar en Mesa (Mozo)", "type": "click"}`

## Ejemplo 33

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 1 por S/ 48.00 y libera la mesa.
Acción para este paso: Selecciona «Efectivo» como medio de pago de los S/ 48.00 de la mesa 1.

Acción esperada: `{"label": "Efectivo", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Tarjeta POSYape QREfectivoEn Partes", "Selecciona Medio de Pago en Mesa:Tarjeta POSYape QREfectivoEn Partes", "Selecciona Medio de Pago en Mesa:Tarjeta POSYape QREfectivoEn PartesChip EMVVISA / MASTERCARD•••• •••• •••• 4242TitularCLIENTE RESTAURANTETotal a CobrarS/ 48.00", "Total a Cobrar en MesaS/ 48.00PED-72869481•1 productoDetalle de Consumo:Subtotal3xTequeños Brasa (8 unidades)S/ 48.00Tipo de Comprobante en Mesa:Boleta de Venta"], "label": "Efectivo", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Efectivo", "type": "button"}, "text": "Efectivo", "type": "click"}`

## Ejemplo 34

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 1 por S/ 48.00 y libera la mesa.
Acción para este paso: Confirma el cobro en efectivo de S/ 48.00 y libera la mesa 1.

Acción esperada: `{"label": "Confirmar Cobro y Liberar Mesa", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar Cobro y Liberar Mesa", "Total a Cobrar en MesaS/ 48.00PED-72869481•1 productoDetalle de Consumo:Subtotal3xTequeños Brasa (8 unidades)S/ 48.00Tipo de Comprobante en Mesa:Boleta de Venta", "Cobro Móvil / Mozo• Facturación y Cierre de MesaMesa 1Total a Cobrar en MesaS/ 48.00PED-72869481•1 productoDetalle de Consumo:Subtotal3xTequeños Brasa (8 unidad", "Cobro Móvil / Mozo• Facturación y Cierre de MesaMesa 1Total a Cobrar en MesaS/ 48.00PED-72869481•1 productoDetalle de Consumo:Subtotal3xTequeños Brasa (8 unidad"], "label": "Confirmar Cobro y Liberar Mesa", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Confirmar Cobro y Liberar Mesa", "type": "button"}, "text": "Confirmar Cobro y Liberar Mesa", "type": "click"}`

## Ejemplo 35

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Abre el flujo «Para Llevar».

Acción esperada: `{"label": "+ Para Llevar+ Llevar", "target": "unknown", "targetDescriptor": {"ancestorContext": ["+ Para Llevar+ Llevar06:19:25 p. m.En Vivo", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar06:19:25 p. m.En Vivo", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar06:19:25 p. m.En VivoMesasSalón de Mesas0/14Beb", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar06:19:25 p. m.En VivoMesasSalón de Mesas0/14Beb"], "label": "+ Para Llevar+ Llevar", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+ Para Llevar+ Llevar", "type": "button"}, "text": "+ Para Llevar+ Llevar", "type": "click"}`

## Ejemplo 36

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Agrega 1 unidad de «1/4 Pollo a la Brasa» (S/ 21.90).

Acción esperada: `{"label": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 751/2 Pollo a la Brasa1", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pap", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pap", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 75", "role": "div", "stableAttributes": {"data-testid": "producto-7"}, "tag": "div", "text": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 75"}, "text": "1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/", "type": "click"}`

## Ejemplo 37

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Abre la categoría «Bebidas» para añadir la Inca Kola al pedido.

Acción esperada: `{"label": "Bebidas", "target": "unknown", "targetDescriptor": {"ancestorContext": ["TodosPollos a la BrasaGuarnicionesBebidasOtros", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 21.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 21.90TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con pa", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Bebidas", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Bebidas", "type": "button"}, "text": "Bebidas", "type": "click"}`

## Ejemplo 38

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Agrega 1 botella de «Inca Kola 1.5L» (S/ 10.00).

Acción esperada: `{"label": "Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 47", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 47Coca Cola 1.5LGaseosa Coca Cola en botella no retornable.S/ 10.00+ Añadir · 50Jarr", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 21.90TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 21.90TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 47", "role": "div", "stableAttributes": {"data-testid": "producto-16"}, "tag": "div", "text": "Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 47"}, "text": "Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 47", "type": "click"}`

## Ejemplo 39

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Selecciona la opción «Refrigerada / bien fría» para la Inca Kola 1.5L.

Acción esperada: `{"label": "❄️RefrigeradaHELADABien fría de refrigerador", "target": "unknown", "targetDescriptor": {"ancestorContext": ["❄️RefrigeradaHELADABien fría de refrigerador🥤Al TiempoSIN HELARTemperatura ambiente", "Seleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤Al TiempoSIN HELARTemperatura ambienteObser", "¿Cómo desea la bebida?Inca Kola 1.5LSeleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤Al Tiem", "¿Cómo desea la bebida?Inca Kola 1.5LSeleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤Al Tiem"], "label": "❄️RefrigeradaHELADABien fría de refrigerador", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "❄️RefrigeradaHELADABien fría de refrigerador", "type": "button"}, "text": "❄️RefrigeradaHELADABien fría de refrigerador", "type": "click"}`

## Ejemplo 40

Instrucción: Objetivo: Prepara para llevar 1 unidad de 1/4 Pollo a la Brasa (S/ 21.90) y 1 Inca Kola 1.5L (S/ 10.00), bien fría; total S/ 31.90; envía a cocina.
Acción para este paso: Confirma el pedido para llevar de S/ 31.90 y envíalo a cocina.

Acción esperada: `{"label": "Confirmar y Enviar a Cocina", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar y Enviar a Cocina", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 31.90TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10", "Nuevo Pedido Para Llevar (Ventanilla)Total: S/ 31.90TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Confirmar y Enviar a Cocina", "role": "button", "stableAttributes": {"data-testid": "enviar-cocina-btn", "type": "button"}, "tag": "button", "text": "Confirmar y Enviar a Cocina", "type": "button"}, "text": "Confirmar y Enviar a Cocina", "type": "click"}`

## Ejemplo 41

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Desplázate para dejar visible «Tomar Pedido» de la mesa 11.

Acción esperada: `{"label": "Page scroll", "scrollPosition": {"x": 0, "y": 500}, "target": "unknown", "targetDescriptor": {"label": "Page scroll", "role": "scroll area", "tag": "html"}, "text": "Page scroll", "type": "scroll"}`

## Ejemplo 42

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Abre la comanda de la mesa 11 con «Tomar Pedido».

Acción esperada: `{"label": "Tomar Pedido", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Mesa 11Aforo 8LibreMesa DisponibleToca para tomar comandaTomar Pedido", "Mesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 2Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 3Aforo 4LibreMesa D", "Filtrar Salón:Todas (14)Disponibles (14)Ocupadas (0)Cocina: Recibido Preparando ServidoMesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa ", "Módulo de Ventas & SalónERP PolleríaMesas, Clientes, Ventas Diarias, Cobro Mozo & Ventanilla+ Para Llevar+ Llevar06:23:08 p. m.En VivoMesasSalón de Mesas0/14Beb"], "label": "Tomar Pedido", "role": "button", "stableAttributes": {"data-testid": "tomar-pedido-mesa-11", "type": "button"}, "tag": "button", "text": "Tomar Pedido", "type": "button"}, "text": "Tomar Pedido", "type": "click"}`

## Ejemplo 43

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Desplázate por la comanda de la mesa 11 para mostrar la lista de productos.

Acción esperada: `{"label": "Page scroll", "scrollPosition": {"x": 0, "y": 500}, "target": "unknown", "targetDescriptor": {"label": "Page scroll", "role": "scroll area", "tag": "html"}, "text": "Page scroll", "type": "scroll"}`

## Ejemplo 44

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Agrega 1 porción de «Arroz Chaufa de Pollo» (S/ 14.00).

Acción esperada: `{"label": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadi", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 731/2 Pollo a la Brasa1", "Comanda de Salón — Mesa 11Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "Comanda de Salón — Mesa 11Total: S/ 0.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas c", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadir · 38", "role": "div", "stableAttributes": {"data-testid": "producto-14"}, "tag": "div", "text": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadir · 38"}, "text": "Porción de Arroz Chaufa de PolloArroz chaufa salteado al wok con trozos de pollo, cebolla china y sillao.S/ 14.00+ Añadi", "type": "click"}`

## Ejemplo 45

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Agrega 1 «Tequeños Brasa (8 unidades)» (S/ 16.00).

Acción esperada: `{"label": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir ", "target": "unknown", "targetDescriptor": {"ancestorContext": ["1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas crocantes, ensalada clásica y cremas caseras.S/ 21.90+ Añadir · 731/2 Pollo a la Brasa1", "Comanda de Salón — Mesa 11Total: S/ 14.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas ", "Comanda de Salón — Mesa 11Total: S/ 14.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas ", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir · 13", "role": "div", "stableAttributes": {"data-testid": "producto-13"}, "tag": "div", "text": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir · 13"}, "text": "Tequeños Brasa (8 unidades)Tequeños rellenos de pollo a la brasa y queso, con crema de palta artesanal.S/ 16.00+ Añadir ", "type": "click"}`

## Ejemplo 46

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Pulsa «+» junto a los Tequeños Brasa para subir de 1 a 2 unidades (S/ 32.00 en total).

Acción esperada: `{"label": "+", "target": "unknown", "targetDescriptor": {"ancestorContext": ["-1+S/ 16.00", "Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 13Nota-1+S/ 16.00", "Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 38Nota-1+S/ 14.00Tequeños Brasa (8 unidades)Unit: S/ 16.00Máx. 13Nota-1+S/ 16.00", "Productos Seleccionados en la Comanda (2 · 2 unid.):Porción de Arroz Chaufa de PolloUnit: S/ 14.00Máx. 38Nota-1+S/ 14.00Tequeños Brasa (8 unidades)Unit: S/ 16.0"], "label": "+", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "+", "type": "button"}, "text": "+", "type": "click"}`

## Ejemplo 47

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Abre la categoría «Bebidas» para la comanda de la mesa 11.

Acción esperada: `{"label": "Bebidas", "target": "unknown", "targetDescriptor": {"ancestorContext": ["TodosPollos a la BrasaGuarnicionesBebidasOtros", "Comanda de Salón — Mesa 11Total: S/ 46.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas ", "Comanda de Salón — Mesa 11Total: S/ 46.00TodosPollos a la BrasaGuarnicionesBebidasOtros1/4 Pollo a la Brasa1/4 de pollo a la brasa tradicional con papas fritas ", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Bebidas", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Bebidas", "type": "button"}, "text": "Bebidas", "type": "click"}`

## Ejemplo 48

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Desplázate por la lista de bebidas hasta mostrar «Jarra de Maracuyá 1L».

Acción esperada: `{"label": "Page scroll", "scrollPosition": {"x": 0, "y": 500}, "target": "unknown", "targetDescriptor": {"label": "Page scroll", "role": "scroll area", "tag": "html"}, "text": "Page scroll", "type": "scroll"}`

## Ejemplo 49

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Agrega 1 «Jarra de Maracuyá 1L» (S/ 12.00).

Acción esperada: `{"label": "Jarra de Maracuyá 1LRefresco natural de maracuyá helada.S/ 12.00+ Añadir · 46", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Inca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir · 45Coca Cola 1.5LGaseosa Coca Cola en botella no retornable.S/ 10.00+ Añadir · 50Jarr", "Comanda de Salón — Mesa 11Total: S/ 46.00TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir", "Comanda de Salón — Mesa 11Total: S/ 46.00TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "customClickTarget": true, "label": "Jarra de Maracuyá 1LRefresco natural de maracuyá helada.S/ 12.00+ Añadir · 46", "role": "div", "stableAttributes": {"data-testid": "producto-19"}, "tag": "div", "text": "Jarra de Maracuyá 1LRefresco natural de maracuyá helada.S/ 12.00+ Añadir · 46"}, "text": "Jarra de Maracuyá 1LRefresco natural de maracuyá helada.S/ 12.00+ Añadir · 46", "type": "click"}`

## Ejemplo 50

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Selecciona «Refrigerada / bien fría» para la jarra de maracuyá.

Acción esperada: `{"label": "❄️RefrigeradaHELADABien fría de refrigerador", "target": "unknown", "targetDescriptor": {"ancestorContext": ["❄️RefrigeradaHELADABien fría de refrigerador🥤Al TiempoSIN HELARTemperatura ambiente", "Seleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤Al TiempoSIN HELARTemperatura ambienteObser", "¿Cómo desea la bebida?Jarra de Maracuyá 1LSeleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤A", "¿Cómo desea la bebida?Jarra de Maracuyá 1LSeleccione la preferencia para el despacho del mozo y servicio de mesa:❄️RefrigeradaHELADABien fría de refrigerador🥤A"], "label": "❄️RefrigeradaHELADABien fría de refrigerador", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "❄️RefrigeradaHELADABien fría de refrigerador", "type": "button"}, "text": "❄️RefrigeradaHELADABien fría de refrigerador", "type": "click"}`

## Ejemplo 51

Instrucción: Objetivo: En la mesa 11 pide 1 Arroz Chaufa de Pollo (S/ 14.00), 2 Tequeños Brasa de 8 unidades (S/ 16.00 cada uno) y 1 Jarra de Maracuyá 1L (S/ 12.00), bien fría; total S/ 58.00.
Acción para este paso: Confirma y envía a cocina la comanda de la mesa 11 por S/ 58.00.

Acción esperada: `{"label": "Confirmar y Enviar a Cocina", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar y Enviar a Cocina", "Comanda de Salón — Mesa 11Total: S/ 58.00TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir", "Comanda de Salón — Mesa 11Total: S/ 58.00TodosPollos a la BrasaGuarnicionesBebidasOtrosInca Kola 1.5LGaseosa Inca Kola en botella no retornable.S/ 10.00+ Añadir", "((a,b,c,d,e,f,g,h)=>{let i=document.documentElement,j=[\"light\",\"dark\"];function k(b){var c;(Array.isArray(a)?a:[a]).forEach(a=>{let c=\"class\"===a,d=c&&f?e.map(a"], "label": "Confirmar y Enviar a Cocina", "role": "button", "stableAttributes": {"data-testid": "enviar-cocina-btn", "type": "button"}, "tag": "button", "text": "Confirmar y Enviar a Cocina", "type": "button"}, "text": "Confirmar y Enviar a Cocina", "type": "click"}`

## Ejemplo 52

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.
Acción para este paso: Desplázate para dejar visible la opción de cobro de la mesa 11.

Acción esperada: `{"label": "Page scroll", "scrollPosition": {"x": 0, "y": 600}, "target": "unknown", "targetDescriptor": {"label": "Page scroll", "role": "scroll area", "tag": "html"}, "text": "Page scroll", "type": "scroll"}`

## Ejemplo 53

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.
Acción para este paso: Abre «Cobrar en Mesa (Mozo)» para cobrar el total de S/ 58.00 de la mesa 11.

Acción esperada: `{"label": "Cobrar en Mesa (Mozo)", "target": "unknown", "targetDescriptor": {"ancestorContext": ["+ Adicionar / Agregar PlatosCobrar en Mesa (Mozo)Ver DetalleA VentanillaCancelar Comanda", "Mesa 11Aforo 8OcupadaPED-1287240006:23 p. m.Cocina:Recibido → Iniciar1xPorción de Arroz Chaufa de PolloS/ 14.002xTequeños Brasa (8 unidades)S/ 32.001xJarra de M", "Mesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 2Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa 3Aforo 4LibreMesa D", "Filtrar Salón:Todas (14)Disponibles (13)Ocupadas (1)Cocina: Recibido Preparando ServidoMesa 1Aforo 2LibreMesa DisponibleToca para tomar comandaTomar PedidoMesa "], "label": "Cobrar en Mesa (Mozo)", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Cobrar en Mesa (Mozo)", "type": "button"}, "text": "Cobrar en Mesa (Mozo)", "type": "click"}`

## Ejemplo 54

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.
Acción para este paso: Selecciona «Efectivo» como medio de pago de la mesa 11.

Acción esperada: `{"label": "Efectivo", "target": "unknown", "targetDescriptor": {"ancestorContext": ["Tarjeta POSYape QREfectivoEn Partes", "Selecciona Medio de Pago en Mesa:Tarjeta POSYape QREfectivoEn Partes", "Selecciona Medio de Pago en Mesa:Tarjeta POSYape QREfectivoEn PartesChip EMVVISA / MASTERCARD•••• •••• •••• 4242TitularCLIENTE RESTAURANTETotal a CobrarS/ 58.00", "Total a Cobrar en MesaS/ 58.00PED-12872400•3 productosDetalle de Consumo:Subtotal1xPorción de Arroz Chaufa de PolloS/ 14.002xTequeños Brasa (8 unidades)S/ 32.00"], "label": "Efectivo", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Efectivo", "type": "button"}, "text": "Efectivo", "type": "click"}`

## Ejemplo 55

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.
Acción para este paso: Indica que recibiste S/ 200.00 en efectivo para cobrar los S/ 58.00.

Acción esperada: `{"label": "S/ 200", "target": "unknown", "targetDescriptor": {"ancestorContext": ["S/ 20S/ 50S/ 100S/ 200Exacto", "Monto entregado por el comensal:S/ 20S/ 50S/ 100S/ 200ExactoVuelto a devolver:Entregado: S/ 0.00S/ 0.00", "Selecciona Medio de Pago en Mesa:Tarjeta POSYape QREfectivoEn PartesMonto entregado por el comensal:S/ 20S/ 50S/ 100S/ 200ExactoVuelto a devolver:Entregado: S/ ", "Total a Cobrar en MesaS/ 58.00PED-12872400•3 productosDetalle de Consumo:Subtotal1xPorción de Arroz Chaufa de PolloS/ 14.002xTequeños Brasa (8 unidades)S/ 32.00"], "label": "S/ 200", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "S/ 200", "type": "button"}, "text": "S/ 200", "type": "click"}`

## Ejemplo 56

Instrucción: Objetivo: Cobra en efectivo el consumo de la mesa 11 por S/ 58.00; registra S/ 200.00 recibidos y libera la mesa.
Acción para este paso: Confirma el cobro en efectivo y libera la mesa 11.

Acción esperada: `{"label": "Confirmar Cobro y Liberar Mesa", "target": "unknown", "targetDescriptor": {"ancestorContext": ["CancelarConfirmar Cobro y Liberar Mesa", "Total a Cobrar en MesaS/ 58.00PED-12872400•3 productosDetalle de Consumo:Subtotal1xPorción de Arroz Chaufa de PolloS/ 14.002xTequeños Brasa (8 unidades)S/ 32.00", "Cobro Móvil / Mozo• Facturación y Cierre de MesaMesa 11Total a Cobrar en MesaS/ 58.00PED-12872400•3 productosDetalle de Consumo:Subtotal1xPorción de Arroz Chauf", "Cobro Móvil / Mozo• Facturación y Cierre de MesaMesa 11Total a Cobrar en MesaS/ 58.00PED-12872400•3 productosDetalle de Consumo:Subtotal1xPorción de Arroz Chauf"], "label": "Confirmar Cobro y Liberar Mesa", "role": "button", "stableAttributes": {"type": "button"}, "tag": "button", "text": "Confirmar Cobro y Liberar Mesa", "type": "button"}, "text": "Confirmar Cobro y Liberar Mesa", "type": "click"}`

## Ejemplo 57

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 58

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: escribe exactamente «Reposición de caja chica» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Reposición de caja chica", "value": "Reposición de caja chica"}`

## Ejemplo 59

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: en la línea 1, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 60

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: selecciona la opción «101 Caja» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 61

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: en la línea 2, busca el código 104 para seleccionar 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "104", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 62

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: selecciona la opción «104 Bancos - Cuentas Corrientes» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "104 Bancos - Cuentas Corrientes", "text": "104 Bancos - Cuentas Corrientes", "targetDescriptor": {"accessibleName": "104 Bancos - Cuentas Corrientes", "id": "account-option-104", "label": "104 Bancos - Cuentas Corrientes", "role": "option", "stableAttributes": {"id": "account-option-104"}, "tag": "div"}}`

## Ejemplo 63

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: escribe 350.00 en el Debe de la línea 1 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "350.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 64

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: escribe 350.00 en el Haber de la línea 2 para la cuenta 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "350.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 65

Instrucción: Objetivo: Registra un asiento contable por «Reposición de caja chica»: Retiro S/ 350.00 del banco para reponer caja chica. Debe: cuenta 101 Caja, S/ 350.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 350.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 66

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 67

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: escribe exactamente «Traslado de efectivo a Yape» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Traslado de efectivo a Yape", "value": "Traslado de efectivo a Yape"}`

## Ejemplo 68

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: en la línea 1, busca el código 102 para seleccionar 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "102", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 69

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: selecciona la opción «102 Billeteras Digitales (Yape)» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "102 Billeteras Digitales (Yape)", "text": "102 Billeteras Digitales (Yape)", "targetDescriptor": {"accessibleName": "102 Billeteras Digitales (Yape)", "id": "account-option-102", "label": "102 Billeteras Digitales (Yape)", "role": "option", "stableAttributes": {"id": "account-option-102"}, "tag": "div"}}`

## Ejemplo 70

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: en la línea 2, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 71

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: selecciona la opción «101 Caja» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 72

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: escribe 86.50 en el Debe de la línea 1 para la cuenta 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "86.50", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 73

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: escribe 86.50 en el Haber de la línea 2 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "86.50", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 74

Instrucción: Objetivo: Registra un asiento contable por «Traslado de efectivo a Yape»: Traslado S/ 86.50 de Caja a la billetera Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 86.50; haber: cuenta 101 Caja, S/ 86.50.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 75

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 76

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: escribe exactamente «Transferencia de Yape al banco» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Transferencia de Yape al banco", "value": "Transferencia de Yape al banco"}`

## Ejemplo 77

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: en la línea 1, busca el código 104 para seleccionar 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "104", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 78

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: selecciona la opción «104 Bancos - Cuentas Corrientes» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "104 Bancos - Cuentas Corrientes", "text": "104 Bancos - Cuentas Corrientes", "targetDescriptor": {"accessibleName": "104 Bancos - Cuentas Corrientes", "id": "account-option-104", "label": "104 Bancos - Cuentas Corrientes", "role": "option", "stableAttributes": {"id": "account-option-104"}, "tag": "div"}}`

## Ejemplo 79

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: en la línea 2, busca el código 102 para seleccionar 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "102", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 80

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: selecciona la opción «102 Billeteras Digitales (Yape)» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "102 Billeteras Digitales (Yape)", "text": "102 Billeteras Digitales (Yape)", "targetDescriptor": {"accessibleName": "102 Billeteras Digitales (Yape)", "id": "account-option-102", "label": "102 Billeteras Digitales (Yape)", "role": "option", "stableAttributes": {"id": "account-option-102"}, "tag": "div"}}`

## Ejemplo 81

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: escribe 1240.75 en el Debe de la línea 1 para la cuenta 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "1240.75", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 82

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: escribe 1240.75 en el Haber de la línea 2 para la cuenta 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "1240.75", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 83

Instrucción: Objetivo: Registra un asiento contable por «Transferencia de Yape al banco»: Transferencia de S/ 1,240.75 desde Yape a la cuenta bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1240.75; haber: cuenta 102 Billeteras Digitales (Yape), S/ 1240.75.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 84

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 85

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: escribe exactamente «Cobro de factura por banco» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Cobro de factura por banco", "value": "Cobro de factura por banco"}`

## Ejemplo 86

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: en la línea 1, busca el código 104 para seleccionar 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "104", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 87

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: selecciona la opción «104 Bancos - Cuentas Corrientes» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "104 Bancos - Cuentas Corrientes", "text": "104 Bancos - Cuentas Corrientes", "targetDescriptor": {"accessibleName": "104 Bancos - Cuentas Corrientes", "id": "account-option-104", "label": "104 Bancos - Cuentas Corrientes", "role": "option", "stableAttributes": {"id": "account-option-104"}, "tag": "div"}}`

## Ejemplo 88

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: en la línea 2, busca el código 121 para seleccionar 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "121", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 89

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: selecciona la opción «121 Cuentas por Cobrar Comerciales - Terceros» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "text": "121 Cuentas por Cobrar Comerciales - Terceros", "targetDescriptor": {"accessibleName": "121 Cuentas por Cobrar Comerciales - Terceros", "id": "account-option-121", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "role": "option", "stableAttributes": {"id": "account-option-121"}, "tag": "div"}}`

## Ejemplo 90

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: escribe 1850.00 en el Debe de la línea 1 para la cuenta 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "1850.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 91

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: escribe 1850.00 en el Haber de la línea 2 para la cuenta 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "1850.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 92

Instrucción: Objetivo: Registra un asiento contable por «Cobro de factura por banco»: Cliente paga S/ 1,850.00 de su deuda mediante transferencia bancaria. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 1850.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 1850.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 93

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 94

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: escribe exactamente «Cobro de cliente en efectivo» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Cobro de cliente en efectivo", "value": "Cobro de cliente en efectivo"}`

## Ejemplo 95

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: en la línea 1, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 96

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: selecciona la opción «101 Caja» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 97

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: en la línea 2, busca el código 121 para seleccionar 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "121", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 98

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: selecciona la opción «121 Cuentas por Cobrar Comerciales - Terceros» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "text": "121 Cuentas por Cobrar Comerciales - Terceros", "targetDescriptor": {"accessibleName": "121 Cuentas por Cobrar Comerciales - Terceros", "id": "account-option-121", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "role": "option", "stableAttributes": {"id": "account-option-121"}, "tag": "div"}}`

## Ejemplo 99

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: escribe 275.50 en el Debe de la línea 1 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "275.50", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 100

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: escribe 275.50 en el Haber de la línea 2 para la cuenta 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "275.50", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 101

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente en efectivo»: Cliente paga S/ 275.50 de su deuda en efectivo. Debe: cuenta 101 Caja, S/ 275.50; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 275.50.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 102

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 103

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: escribe exactamente «Adelanto de remuneración en efectivo» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Adelanto de remuneración en efectivo", "value": "Adelanto de remuneración en efectivo"}`

## Ejemplo 104

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: en la línea 1, busca el código 141 para seleccionar 141 Adelantos de Remuneraciones al Personal.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "141", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 105

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: selecciona la opción «141 Adelantos de Remuneraciones al Personal» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "141 Adelantos de Remuneraciones al Personal", "text": "141 Adelantos de Remuneraciones al Personal", "targetDescriptor": {"accessibleName": "141 Adelantos de Remuneraciones al Personal", "id": "account-option-141", "label": "141 Adelantos de Remuneraciones al Personal", "role": "option", "stableAttributes": {"id": "account-option-141"}, "tag": "div"}}`

## Ejemplo 106

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: en la línea 2, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 107

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: selecciona la opción «101 Caja» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 108

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: escribe 420.00 en el Debe de la línea 1 para la cuenta 141 Adelantos de Remuneraciones al Personal.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "420.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 109

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: escribe 420.00 en el Haber de la línea 2 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "420.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 110

Instrucción: Objetivo: Registra un asiento contable por «Adelanto de remuneración en efectivo»: Entrega S/ 420.00 en efectivo como adelanto de remuneración al personal. Debe: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 420.00; haber: cuenta 101 Caja, S/ 420.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 111

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 112

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: escribe exactamente «Devolución parcial de adelanto» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Devolución parcial de adelanto", "value": "Devolución parcial de adelanto"}`

## Ejemplo 113

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: en la línea 1, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 114

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: selecciona la opción «101 Caja» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 115

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: en la línea 2, busca el código 141 para seleccionar 141 Adelantos de Remuneraciones al Personal.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "141", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 116

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: selecciona la opción «141 Adelantos de Remuneraciones al Personal» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "141 Adelantos de Remuneraciones al Personal", "text": "141 Adelantos de Remuneraciones al Personal", "targetDescriptor": {"accessibleName": "141 Adelantos de Remuneraciones al Personal", "id": "account-option-141", "label": "141 Adelantos de Remuneraciones al Personal", "role": "option", "stableAttributes": {"id": "account-option-141"}, "tag": "div"}}`

## Ejemplo 117

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: escribe 120.00 en el Debe de la línea 1 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "120.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 118

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: escribe 120.00 en el Haber de la línea 2 para la cuenta 141 Adelantos de Remuneraciones al Personal.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "120.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 119

Instrucción: Objetivo: Registra un asiento contable por «Devolución parcial de adelanto»: Registra la devolución en efectivo de S/ 120.00 de un adelanto al personal. Debe: cuenta 101 Caja, S/ 120.00; haber: cuenta 141 Adelantos de Remuneraciones al Personal, S/ 120.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 120

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 121

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: escribe exactamente «Compra de mercaderías pagada en efectivo» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Compra de mercaderías pagada en efectivo", "value": "Compra de mercaderías pagada en efectivo"}`

## Ejemplo 122

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: en la línea 1, busca el código 20 para seleccionar 20 Mercaderías.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "20", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 123

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: selecciona la opción «20 Mercaderías» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "20 Mercaderías", "text": "20 Mercaderías", "targetDescriptor": {"accessibleName": "20 Mercaderías", "id": "account-option-20", "label": "20 Mercaderías", "role": "option", "stableAttributes": {"id": "account-option-20"}, "tag": "div"}}`

## Ejemplo 124

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: en la línea 2, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 125

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: selecciona la opción «101 Caja» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 126

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: escribe 968.40 en el Debe de la línea 1 para la cuenta 20 Mercaderías.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "968.40", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 127

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: escribe 968.40 en el Haber de la línea 2 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "968.40", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 128

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada en efectivo»: Compra mercaderías por S/ 968.40 y paga desde Caja. Debe: cuenta 20 Mercaderías, S/ 968.40; haber: cuenta 101 Caja, S/ 968.40.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 129

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 130

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: escribe exactamente «Compra de mercaderías pagada por banco» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Compra de mercaderías pagada por banco", "value": "Compra de mercaderías pagada por banco"}`

## Ejemplo 131

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: en la línea 1, busca el código 20 para seleccionar 20 Mercaderías.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "20", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 132

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: selecciona la opción «20 Mercaderías» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "20 Mercaderías", "text": "20 Mercaderías", "targetDescriptor": {"accessibleName": "20 Mercaderías", "id": "account-option-20", "label": "20 Mercaderías", "role": "option", "stableAttributes": {"id": "account-option-20"}, "tag": "div"}}`

## Ejemplo 133

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: en la línea 2, busca el código 104 para seleccionar 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "104", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 134

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: selecciona la opción «104 Bancos - Cuentas Corrientes» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "104 Bancos - Cuentas Corrientes", "text": "104 Bancos - Cuentas Corrientes", "targetDescriptor": {"accessibleName": "104 Bancos - Cuentas Corrientes", "id": "account-option-104", "label": "104 Bancos - Cuentas Corrientes", "role": "option", "stableAttributes": {"id": "account-option-104"}, "tag": "div"}}`

## Ejemplo 135

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: escribe 2450.00 en el Debe de la línea 1 para la cuenta 20 Mercaderías.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "2450.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 136

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: escribe 2450.00 en el Haber de la línea 2 para la cuenta 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "2450.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 137

Instrucción: Objetivo: Registra un asiento contable por «Compra de mercaderías pagada por banco»: Compra mercaderías por S/ 2,450.00 y paga desde la cuenta corriente. Debe: cuenta 20 Mercaderías, S/ 2450.00; haber: cuenta 104 Bancos - Cuentas Corrientes, S/ 2450.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 138

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 139

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: escribe exactamente «Pago de IGV acreditable en efectivo» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Pago de IGV acreditable en efectivo", "value": "Pago de IGV acreditable en efectivo"}`

## Ejemplo 140

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: en la línea 1, busca el código 167 para seleccionar 167 Tributos por Acreditar - IGV.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "167", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 141

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: selecciona la opción «167 Tributos por Acreditar - IGV» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "167 Tributos por Acreditar - IGV", "text": "167 Tributos por Acreditar - IGV", "targetDescriptor": {"accessibleName": "167 Tributos por Acreditar - IGV", "id": "account-option-167", "label": "167 Tributos por Acreditar - IGV", "role": "option", "stableAttributes": {"id": "account-option-167"}, "tag": "div"}}`

## Ejemplo 142

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: en la línea 2, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 143

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: selecciona la opción «101 Caja» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 144

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: escribe 154.80 en el Debe de la línea 1 para la cuenta 167 Tributos por Acreditar - IGV.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "154.80", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 145

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: escribe 154.80 en el Haber de la línea 2 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "154.80", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 146

Instrucción: Objetivo: Registra un asiento contable por «Pago de IGV acreditable en efectivo»: Registra el pago en efectivo de S/ 154.80 de IGV acreditable. Debe: cuenta 167 Tributos por Acreditar - IGV, S/ 154.80; haber: cuenta 101 Caja, S/ 154.80.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 147

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 148

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: escribe exactamente «Cobro de cliente por Yape» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Cobro de cliente por Yape", "value": "Cobro de cliente por Yape"}`

## Ejemplo 149

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: en la línea 1, busca el código 102 para seleccionar 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "102", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 150

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: selecciona la opción «102 Billeteras Digitales (Yape)» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "102 Billeteras Digitales (Yape)", "text": "102 Billeteras Digitales (Yape)", "targetDescriptor": {"accessibleName": "102 Billeteras Digitales (Yape)", "id": "account-option-102", "label": "102 Billeteras Digitales (Yape)", "role": "option", "stableAttributes": {"id": "account-option-102"}, "tag": "div"}}`

## Ejemplo 151

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: en la línea 2, busca el código 121 para seleccionar 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "121", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 152

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: selecciona la opción «121 Cuentas por Cobrar Comerciales - Terceros» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "text": "121 Cuentas por Cobrar Comerciales - Terceros", "targetDescriptor": {"accessibleName": "121 Cuentas por Cobrar Comerciales - Terceros", "id": "account-option-121", "label": "121 Cuentas por Cobrar Comerciales - Terceros", "role": "option", "stableAttributes": {"id": "account-option-121"}, "tag": "div"}}`

## Ejemplo 153

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: escribe 90.00 en el Debe de la línea 1 para la cuenta 102 Billeteras Digitales (Yape).

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "90.00", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 154

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: escribe 90.00 en el Haber de la línea 2 para la cuenta 121 Cuentas por Cobrar Comerciales - Terceros.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "90.00", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 155

Instrucción: Objetivo: Registra un asiento contable por «Cobro de cliente por Yape»: Cliente paga S/ 90.00 de su deuda mediante Yape. Debe: cuenta 102 Billeteras Digitales (Yape), S/ 90.00; haber: cuenta 121 Cuentas por Cobrar Comerciales - Terceros, S/ 90.00.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`

## Ejemplo 156

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: abre el formulario de asiento nuevo con «Nuevo».

Acción esperada: `{"type": "click", "target": "unknown", "targetDescriptor": {"accessibleName": "Nuevo", "id": "new-entry", "label": "Nuevo", "role": "button", "stableAttributes": {"id": "new-entry", "type": "button"}, "tag": "button", "type": "button"}, "label": "Nuevo", "text": "Nuevo"}`

## Ejemplo 157

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: escribe exactamente «Depósito de efectivo en banco» en Concepto (glosa).

Acción esperada: `{"type": "input", "target": "unknown", "targetDescriptor": {"accessibleName": "Concepto (glosa)", "id": "entry-description", "label": "Concepto (glosa)", "role": "textbox", "stableAttributes": {"id": "entry-description", "type": "text"}, "tag": "input", "placeholder": "Ej. Ajuste contable", "type": "text"}, "label": "Concepto (glosa)", "text": "Depósito de efectivo en banco", "value": "Depósito de efectivo en banco"}`

## Ejemplo 158

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: en la línea 1, busca el código 104 para seleccionar 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 1", "text": "Cuenta de la línea 1", "value": "104", "targetDescriptor": {"accessibleName": "Cuenta de la línea 1", "id": "entry-account-1", "label": "Cuenta de la línea 1", "role": "combobox", "stableAttributes": {"id": "entry-account-1", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 159

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: selecciona la opción «104 Bancos - Cuentas Corrientes» para la línea 1.

Acción esperada: `{"type": "click", "target": "unknown", "label": "104 Bancos - Cuentas Corrientes", "text": "104 Bancos - Cuentas Corrientes", "targetDescriptor": {"accessibleName": "104 Bancos - Cuentas Corrientes", "id": "account-option-104", "label": "104 Bancos - Cuentas Corrientes", "role": "option", "stableAttributes": {"id": "account-option-104"}, "tag": "div"}}`

## Ejemplo 160

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: en la línea 2, busca el código 101 para seleccionar 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Cuenta de la línea 2", "text": "Cuenta de la línea 2", "value": "101", "targetDescriptor": {"accessibleName": "Cuenta de la línea 2", "id": "entry-account-2", "label": "Cuenta de la línea 2", "role": "combobox", "stableAttributes": {"id": "entry-account-2", "type": "text"}, "tag": "input", "placeholder": "Seleccionar cuenta", "type": "text"}}`

## Ejemplo 161

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: selecciona la opción «101 Caja» para la línea 2.

Acción esperada: `{"type": "click", "target": "unknown", "label": "101 Caja", "text": "101 Caja", "targetDescriptor": {"accessibleName": "101 Caja", "id": "account-option-101", "label": "101 Caja", "role": "option", "stableAttributes": {"id": "account-option-101"}, "tag": "div"}}`

## Ejemplo 162

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: escribe 3075.25 en el Debe de la línea 1 para la cuenta 104 Bancos - Cuentas Corrientes.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Debe de la línea 1", "text": "Debe de la línea 1", "value": "3075.25", "targetDescriptor": {"accessibleName": "Debe de la línea 1", "id": "entry-debit-1", "label": "Debe de la línea 1", "role": "spinbutton", "stableAttributes": {"id": "entry-debit-1", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 163

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: escribe 3075.25 en el Haber de la línea 2 para la cuenta 101 Caja.

Acción esperada: `{"type": "input", "target": "unknown", "label": "Haber de la línea 2", "text": "Haber de la línea 2", "value": "3075.25", "targetDescriptor": {"accessibleName": "Haber de la línea 2", "id": "entry-credit-2", "label": "Haber de la línea 2", "role": "spinbutton", "stableAttributes": {"id": "entry-credit-2", "type": "number"}, "tag": "input", "placeholder": "0.00", "type": "number"}}`

## Ejemplo 164

Instrucción: Objetivo: Registra un asiento contable por «Depósito de efectivo en banco»: Deposita S/ 3,075.25 de Caja en la cuenta corriente del banco. Debe: cuenta 104 Bancos - Cuentas Corrientes, S/ 3075.25; haber: cuenta 101 Caja, S/ 3075.25.
Acción para este paso: registra el asiento contable equilibrado.

Acción esperada: `{"type": "click", "target": "unknown", "label": "Registrar asiento", "text": "Registrar asiento", "targetDescriptor": {"accessibleName": "Registrar asiento", "id": "register-entry", "label": "Registrar asiento", "role": "button", "stableAttributes": {"id": "register-entry", "type": "submit"}, "tag": "button", "type": "submit"}}`
