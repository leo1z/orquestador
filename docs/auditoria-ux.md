# Auditoría UX y de diseño instruccional · módulos 00, 01, 02, 03 y 06

Fecha: 3 de diciembre de 2026. Foco único: que una persona sin experiencia técnica aprenda tocando, no leyendo.
Método: lectura de `src/modules/m00…m06`, `src/modules/shared.tsx`, `src/pages/Modulo.tsx`, `src/styles.css`, `docs/labs.md` y `docs/diseno.md`; recorrido con Playwright de los 5 pasos de cada módulo a 1280px y 390px (capturas en `/tmp/audit/`, por ejemplo `06-3-m.png`, `01-3-d.png`, `i-06-run.png`, `i-01-window.png`).

## Diagnóstico general

1. **Un solo molde visual para todo.** Casi todo es `chip()` + tarjeta `rounded-[14px] bg-panel-sunk` + texto. En el Lab del 01, parte 2, hay 6 tarjetas × 8 chips idénticos (48 botones iguales); en el Refuerzo del 06, 18 opciones apiladas. Nada distingue «decidir» de «leer».
2. **Los Ejemplos, Refuerzos y Aplicar son el mismo componente en los 5 módulos.** `PairPicker` con el mismo texto («En cada par, elige cuál está bien hecho antes de ver por qué.»), `ScenarioList` + `Quiz` y chips + `<pre>` de Markdown. El paso 2, 4 y 5 del módulo 00 se sienten igual que los del 06.
3. **Los conceptos que tienen movimiento se muestran quietos.** La ventana de contexto, el recorrido de un pedido por el flujo, la escalera de capacidades, el viaje de un dato a JSON: todos cambian de estado de golpe y el cambio se explica con una frase en coral («Salieron de la ventana: …») en vez de verse ocurrir.
4. **No hay causa-efecto visible en celular.** En el Lab 06 a 390px el flujo queda ~1000px arriba de «Pruebas con datos»; el texto «El recorrido está marcado en el flujo» señala algo que no se ve. En el Lab 01 la respuesta de la IA aparece debajo de 4 botones y la ventana sale de pantalla.
5. **No hay progreso ni recompensa dentro del módulo.** Las pastillas de pasos solo ganan un «✓» al guardar; los retos son listas con círculos; el cierre es un texto y `capa.webp`. No hay sensación de avance entre pasos ni de que el caso de Valeria crezca.

## Hallazgos transversales (afectan a todos los módulos)

| Dónde | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| `Modulo.tsx`, nav de pasos | 5 pastillas que en 390px se parten en 2 filas; no dicen cuánto falta ni qué se ganó | `ProgresoModulo`: una sola fila de 5 segmentos (como órbita lineal) con estado hecho/actual/pendiente por forma y texto, más contador «Retos 3 / 8» del lab | asset nuevo | medio | S |
| `shared.tsx` `PairPicker` | Mismo formato y misma frase en los 5 módulos; se responde en 2 clics sin pensar | Rotar formatos según módulo: «Encuentra el error» (marcar la línea mala dentro de un texto), «Ordena» (secuencia), «Antes/después» con deslizador. Ver componentes abajo | juego | alto | M |
| `shared.tsx` `Quiz` + `ScenarioList` | Opción múltiple en lista larga; en Refuerzo 06 hay 3 ejercicios con 34 botones apilados (captura `06-4-d.png`) | Mostrar una situación a la vez en formato tarjeta con avance «3 de 6» y respuesta inmediata; el check final queda igual pero corto | recorte de texto / juego | alto | S |
| `Deliverable` | El entregable es un `<pre>` oscuro con Markdown crudo; no se ve como algo de Valeria | Vista doble: «Así lo lee una persona» (render con `MarkdownPreview` de `m02/format.tsx`) y «Markdown» en pestaña; al guardar, la hoja «entra» al expediente (traslación de 200ms) | animación | medio | S |
| Todos los labs salvo 06 | Labs 01, 02 y 03 no tienen deshacer, reiniciar ni historial (estándar 5 de `docs/labs.md`) y los retos están arriba (01, 02, 03), a la derecha (00) o abajo (06) | Extraer `LabShell` con objeto visual, constructor, retos e historial en el mismo lugar siempre | asset nuevo | medio | M |
| Botones violeta | En Refuerzo hay «Revisar respuestas» y «Siguiente» violetas en la misma vista; en el Lab 06, «Aplicar cambio» y «Ejecutar las 6 pruebas» | Una sola acción violeta por vista (regla de `docs/diseno.md`): las secundarias con borde | recorte | bajo | S |

## Módulo 00 · El orquestador y el kit gratis

| Paso | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| Concepto | «Un orquestador no toca todos los instrumentos…» es una metáfora solo en texto; las 7 familias (`FAMILIES`) son 7 tarjetas iguales que al tocarse agregan 2 líneas | **«Arma la tienda de Valeria»**: un `MockupTelefono` vacío con 7 huecos (catálogo, pedidos, aviso, dirección web, historial, diseño, fotos). La persona arrastra (o toca y luego toca el hueco) cada familia al hueco correcto y la pieza aparece en el teléfono: Deploy hace aparecer la barra de dirección, Datos llena la lista de pedidos, Automatización hace vibrar un aviso de Telegram. El orquestador se ve como el centro de un diagrama de 7 líneas que se encienden | juego + asset nuevo | alto | M |
| Concepto | `DIFFS` (4 tarjetas de texto sobre gratis/pago) | **Medidor de límite**: un contador de mensajes de Claude gratis que baja al tocar «Enviar» hasta bloquearse y muestra «espera o cambia de herramienta»; un interruptor «tus datos» muestra a dónde viaja un mensaje en el nivel gratis. 2 interacciones en lugar de 4 párrafos | simulación | medio | M |
| Ejemplos | 3 `PairPicker` («Dónde llevar los pedidos», «Dónde guardar una clave de API», «Cuándo pagar») | Par 1 como simulación: un chat con 12 pedidos donde la IA responde «tienes 9 pendientes» y la hoja de cálculo al lado cuenta 11; la persona encuentra la diferencia. Par 2 como «encuentra el error»: un repo de GitHub con un archivo `config.js` donde hay que tocar la línea con la clave | juego | alto | M |
| Lab | Acordeón de 7 tarjetas con texto («Para qué sirve», «Alternativas»), toggle Gratis/Pago y checkboxes (captura `00-3-d.png`). Es un checklist: nada reacciona salvo una barra de 2px | **Llavero que se arma**: a la izquierda un objeto visual «Tu kit» (el teléfono o una bóveda de Bitwarden con 7 ranuras). Cada cuenta marcada aparece como llave dentro de la bóveda; las de 2FA llevan candado; si se marca una cuenta antes del gestor, la llave queda fuera de la bóveda en coral y `estrellado` explica el reto r1. Mantener los pasos reales y el enlace «Abrir bitwarden.com ↗» | asset nuevo + animación | alto | M |
| Lab | Se marca «hecho» sin evidencia; no se verifica nada | Microverificación sin datos sensibles: para GitHub, pegar la URL del perfil (`github.com/usuario`) y el lab muestra el avatar público; para Cloudflare, pegar el subdominio `*.workers.dev`; para la 2FA, una pregunta visual «¿qué ves al entrar?» con 3 capturas (pantalla de código, SMS, nada). Nunca pedir contraseñas | simulación | medio | M |
| Lab | «Pago» solo cambia un párrafo | Comparador como dos columnas de capacidades con una barra «uso del curso» encima: muestra que el curso entero cabe en la columna Gratis | animación | bajo | S |
| Refuerzo | 6 + 4 situaciones en lista y check de 4 (captura `00-4-d.png`, 3569px) | «Despacho de pedidos»: llegan tarjetas de trabajo de la tienda («avisar a Valeria de cada pedido») y se sueltan en una de las 7 bandejas (familias). Puntaje y 3 vidas; con teclado, número 1–7 por bandeja | juego | alto | M |
| Aplicar | 7 filas de chips + Markdown crudo | Reutilizar el `MockupTelefono` del Concepto con las herramientas elegidas por la persona; el entregable sale del teléfono armado | asset nuevo | medio | S |

## Módulo 01 · Cómo funciona una IA

| Paso | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| Concepto 1 · Tokens | Los tokens pares usan `bg-panel-sunk` sobre `bg-panel`: en la captura «Los», «eles», «Vale» no se distinguen como piezas (contraste casi nulo) | Tokens con borde 1px y alternancia violeta-soft / panel-ink; al escribir, cada token nuevo entra con un desplazamiento corto. Mostrar debajo el «costo» en una ventana de 20 tokens que se llena | animación | medio | S |
| Concepto 2 · Temperatura | Bien resuelto (slider + barras + «Generar»), pero cada clic da una palabra suelta | «Genera 10»: 10 frases salen una por una en columna y se cuentan las absurdas; a temperatura 2.0 aparecen «azules» y «voladores» seguido. Ver la frecuencia enseña más que un caso | simulación | alto | S |
| Concepto 3 · Errores | 3 tarjetas estáticas (Context window, Hallucination, Knowledge cutoff) | Cada término con una micro-escena de 3 segundos: ventana que se corre, frase segura con dato falso subrayado, calendario con una línea de corte. Pausa con botón | animación | medio | M |
| Concepto 4 · Modelos | 3 tarjetas de texto («ChatGPT gratis», …) | **Carrera rápido vs pensar**: el mismo cálculo del costo de un pastel con 9 ingredientes; el modelo rápido responde en 1s con un total equivocado, el que piensa muestra 4 pasos y acierta. La persona elige cuál usar | simulación | alto | M |
| Concepto 5 · Funciones | 9 chips + 3 tarjetas por app + párrafo de fuentes | Pasar a una matriz 9 × 3 visible de una vez (filas = funciones, columnas = apps) con estado por texto («Gratis», «Límite», «Pago»); tocar celda abre el ejemplo. Mover «Buenas prácticas» al final del Lab como reglas que la persona adopta | recorte de texto | medio | S |
| Ejemplos | 3 pares A/B | Par 2 («precios de la competencia») como `ChatSimulado` con interruptor «Web search»: sin búsqueda responde «L 400» sin fuente; con búsqueda aparecen 3 citas | simulación | alto | S |
| Lab 1 · Ventana | La «ventana» es una caja punteada de alto fijo; 9 de 12 y 2 de 12 se ven iguales; los bloques no tienen altura según tokens; la salida es instantánea y se explica con texto coral (captura `i-01-window.png`) | **Ventana de contexto animada**: un marco de 12 ranuras; cada bloque ocupa sus ranuras (alto proporcional). Al agregar, los bloques empujan desde abajo y los de arriba salen del marco con un fundido hacia un «fuera de vista» gris. La IA responde en un `ChatSimulado` pegado al marco (en celular, marco y respuesta en el mismo viewport, con el constructor en una hoja inferior) | animación + asset nuevo | alto | M |
| Lab 2 · Selector | 6 tareas × 8 chips iguales: 48 botones (captura `01-3-d.png`) | Una tarea a la vez como tarjeta, con dos diales (Modo: Rápido/Pensar; Función: 6 íconos con nombre) y botón «Enviar»; el `ChatSimulado` muestra la consecuencia («sin búsqueda: L 400 inventado», «Deep Research: 4 min, 12 fuentes»). Puntaje 6/6 | juego | alto | M |
| Lab 3 · Prueba real | Bien orientado (cuentas reales), pero la rúbrica es 36 botones «1 2 3» | La persona pega las 3 respuestas; el lab marca automáticamente lo verificable (¿3 ítems numerados?, ¿menciona «72 horas» y «L 50»?) con subrayado en el texto; la persona solo califica tono y «la usaría». Resultado como 3 barras | simulación | alto | M |
| Refuerzo | «¿Qué modo o función?» repite el Lab 2; V/F en lista | «¿Verdad o alucinación?»: 6 respuestas de una IA sobre la tienda; tocar la frase inventada (precio en dólares, fecha imposible) | juego | medio | S |
| Aplicar | 6 tareas × 3 grupos de chips = 66 botones | Prellenar con lo elegido en el Lab 2 y pedir solo ajustes; el resto se muestra como tabla editable | recorte | medio | S |

## Módulo 02 · Pedirle bien a una IA

| Paso | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| Concepto 1 · Piezas | 6 tarjetas de texto con «Ej.:» (`PIECES`) | Mostrar un pedido real coloreado por piezas (subrayado con etiqueta Role, Task…); tocar una etiqueta resalta su fragmento. Es leer el mismo texto con rayos X, no 6 definiciones | animación | medio | S |
| Concepto 2 · Markdown | Editor + vista previa en vivo: bien | Agregar 3 retos de un toque («haz negrita "Chocolate"», «agrega una fila Fresa», «convierte en lista») que se marcan solos al editar | juego | medio | S |
| Concepto 3 · JSON | 7 botones con un `<pre>` aria-hidden al lado; tocar un botón no resalta nada en el código | El `<pre>` se vuelve interactivo: cada parte del código es un botón que se resalta y muestra su explicación. Añadir **«Del pedido al JSON»**: el pedido de Valeria (texto) se transforma en el objeto JSON campo por campo, y una app ficticia (mockup de catálogo) lo lee y muestra la tarjeta; si el precio va como `"L 450"`, la tarjeta no puede sumar el total | animación + simulación | alto | M |
| Ejemplos | 3 pares A/B | Par 3 («Datos que leerá una app») como simulación: dos JSON alimentan el mismo `MockupTelefono`; uno rompe la tarjeta («precio: NaN») | simulación | alto | S |
| Lab 1 · Armador | El armador funciona y la respuesta cambia, pero cada pieza tiene una sola opción (solo Formato tiene 3): es un interruptor, no una decisión. Las notas son una lista coral | Piezas como fichas que se arrastran a un «sobre» (el pedido); 2–3 variantes por pieza (rol bueno/vago, restricción con y sin precios). La respuesta se reescribe con efecto de escritura en `ChatSimulado` y un medidor «qué tan usable es» de 0 a 6 marcado por criterios (precios reales, formato, largo) | juego + animación | alto | M |
| Lab 2 y 3 · Con tu IA | Correcto y real. El validador es una lista de errores en coral | Validador que marca la línea del error en el propio textarea (número de línea y subrayado) y ofrece «Ver arreglo» que anima el cambio de `'Fresa'` a `"Fresa"` | animación | medio | M |
| Refuerzo | «¿Markdown o JSON?» en lista de 6 | Clasificador de dos bandejas «Lo lee una persona» / «Lo lee una máquina» con tarjetas que se sueltan; el JSON roto ya es bueno, mantenerlo | juego | medio | S |
| Aplicar | 6 textareas con sugerencias; el prompt final solo se ve en el `<pre>` | Botón «Probar con Gemini» opcional con la clave propia del navegador (ya prevista en `CLAUDE.md`); si no hay clave, `ChatSimulado` con la respuesta tipo del armador | simulación | alto | M |

## Módulo 03 · Lo que puedes construir con IA

| Paso | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| Concepto | «Escalera» de 5 niveles que en realidad es una fila de 5 tarjetas planas iguales (captura `03-1-d.png`); al tocar, cambian tarjetas de texto | **Escalera SVG real** con 5 escalones ascendentes; en cada escalón el mismo pedido de Valeria («calcular el precio de un pastel») muestra qué produce ese nivel: 1 un texto en chat, 2 una calculadora funcionando (mini-Artifact embebido), 3 un asistente que ya sabe las 48 horas, 4 un aviso que llega solo cada lunes (reloj que avanza), 5 una barra de Claude Code personalizada. Una sola tarea, cinco resultados | asset nuevo + animación | alto | M |
| Ejemplos | 3 pares A/B | Par 1 como dos paneles en vivo: chat que recalcula y da L 812 y luego L 790 con los mismos datos, frente a la calculadora que siempre da lo mismo | simulación | medio | S |
| Lab | Acordeón de 6 pruebas con pedido para copiar, pasos numerados y «¿Cómo te fue?» (autoevaluación pura). Debajo, 3 tarjetas de pago con texto | **Álbum de pruebas**: cada prueba es una ranura vacía con la silueta del resultado esperado (calculadora, foto, informe con citas). Al terminar, la persona pega la evidencia que ya tiene: el enlace público del Artifact, una captura de la imagen generada (se muestra solo en su navegador) o 2 URLs de fuentes de Deep Research; la ranura se llena con esa miniatura. Para «no me salió», un diagnóstico de 2 preguntas con `estrellado` en vez de un párrafo | asset nuevo + simulación | alto | M |
| Lab | 6 pruebas abiertas a la vez; no hay orden sugerido ni tiempo | Contador de 5 minutos opcional por prueba y orden recomendado (Artifact → Proyecto → imagen) para la primera vez | juego | bajo | S |
| Refuerzo | 6 situaciones con 3 opciones | «¿En qué escalón?»: soltar cada situación en la escalera del Concepto | juego | medio | S |
| Aplicar | 6 grupos de chips multiselección | Mapa del caso: las partes del proyecto (pensar, prototipo, clientes, redes, resumen, app) en línea de tiempo F1→F6; la persona coloca capacidades en cada parte; así ve el recorrido del curso | asset nuevo | medio | M |

## Módulo 06 · Lógica y flujos

| Paso | Problema observado | Propuesta | Tipo | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| Concepto | Plantilla «Cuando [trigger], si [condición]…» y 9 términos como tarjetas de texto (`TERMS`) | **Frase que se convierte en nodos**: la persona completa la frase con 3 menús y debajo se dibujan los nodos conectados (Trigger → IF → Action, con rama ELSE). Cada término (Loop, Router, Error handler) se ve con un mini-flujo animado de 3 nodos en vez de una definición | animación + asset nuevo | alto | M |
| Ejemplos | Pares A/B y luego 6 preguntas en tarjetas | Par 2 (orden de condiciones) como simulación de 5 segundos: el pedido intenta pasar por «¿Hay stock?» sin señal y se queda girando, frente al orden correcto. Las 6 preguntas como «ruleta de edge cases» que se aplica a un flujo de ejemplo | simulación | alto | M |
| Lab · objeto | El mejor lab del curso (constructor pieza → cambio → valor, pruebas, retos, historial). Pero el flujo es una lista vertical de cajas sin líneas, el ELSE es una caja punteada al lado y el recorrido se pinta todo violeta de golpe (captura `i-06-run.png`) | **Animador de flujo**: nodos con conectores SVG y rama ELSE dibujada como salida lateral. Al ejecutar una prueba, un pedido (ficha con «Ana · chocolate · sábado») viaja nodo por nodo (250ms por nodo); en el IF que da NO baja por la rama ELSE; si la rama está vacía, la ficha se detiene y aparece `estrellado`. «Ejecutar las 6» lanza las fichas en secuencia | animación | alto | M |
| Lab · celular | A 390px el flujo queda ~1000px arriba de las pruebas (captura `06-3-m.png`); «El recorrido está marcado en el flujo» no se puede ver | En celular, al elegir una prueba se muestra una versión compacta del flujo con el recorrido dentro de la misma tarjeta del resultado; el constructor pasa a una hoja inferior plegable | recorte / layout | alto | S |
| Lab · vista del cliente | «Lo que ve el cliente» es una frase en negrita | `MockupTelefono` con la pantalla real que ve Ana («Ya recibimos tu pedido. Este es tu enlace de seguimiento») y, cuando la regla de pago es buena, el mensaje de Telegram que le llega a Valeria | asset nuevo | alto | S |
| Refuerzo 1 | «¿Trigger, condición o acción?» con 18 botones | Armar un flujo con 6 fichas: soltar cada una en la ranura Trigger / IF / Action de un esqueleto de nodos; al completarlo, el flujo corre | juego | medio | S |
| Refuerzo 2 | Cazador de edge cases: 6 bloques × 3 opciones en lista (captura `06-4-d.png`) | **Rompe el flujo**: la persona tiene el flujo de «registrar un pago» y 6 cartas de pregunta; elige una carta, ve el caso raro correr por el flujo y romperlo, y elige el arreglo; el flujo se repara. Puntaje por flujos rotos y arreglados | juego | alto | M |
| Aplicar | Chips de estados y de edge cases; los estados no tienen orden visible | **Tablero de estados**: los estados del pedido como columnas ordenables (Nuevo → Confirmado → …) y un pedido de ejemplo que se mueve entre columnas al pulsar «Siguiente evento»; las flechas que faltan se marcan en coral | simulación + asset nuevo | medio | M |

## Componentes reutilizables (crear una vez)

Todos en `src/components/sim/`, sin dependencias nuevas (SVG + CSS), con `prefers-reduced-motion` y estado final siempre visible sin animación.

1. **`ChatSimulado`** — `<ChatSimulado messages={[{from:'user'|'ia', text, tag?}]} typing? speed="normal|off" onDone?/>`. Muestra la conversación con burbujas, escritura opcional y etiquetas («inventado», «con fuente»). Lo usan 01 (ventana, selector, web search), 02 (armador) y 03.
2. **`MockupTelefono`** — `<MockupTelefono screen="catalogo|pedido|aviso|vacio" data={…} highlight?="precio">`. Marco de teléfono en SVG con las pantallas de la tienda de Valeria (catálogo, confirmación, seguimiento, mensaje de Telegram). Lo usan 00, 02 (JSON que alimenta la tarjeta), 06 y luego 09, 10, 17.
3. **`VentanaContexto`** — `<VentanaContexto capacity={12} blocks={[{id,label,size,kind}]} pinned?={block} onEvict?/>`. Marco de ranuras con bloques de alto proporcional y salida animada. 01 y 15 (context engineering).
4. **`FlujoNodos`** — `<FlujoNodos nodes={[{id,kind,label}]} edges={[{from,to,branch?:'si'|'no'}]} run?={{path, stopAt?}} onNodeClick/>`. Dibuja nodos y conectores, y anima una ficha por `run.path`. 06, 12 (viaje de un clic), 14, 19, 20 (Make).
5. **`SoltarEn` (drag and drop accesible)** — `<SoltarEn items={[{id,label}]} targets={[{id,label}]} check={(item,target)=>boolean} onChange/>`. Arrastrar con puntero; con teclado o toque, «tocar ficha → tocar bandeja» y atajos numéricos; `aria-live` anuncia «Movido a Acción». 00, 02, 03, 06.
6. **`Secuencia`** — `<Secuencia items={…} correctOrder={ids} onSolved/>`. «Arma la secuencia» con botones subir/bajar además de arrastrar. 06 (orden de condiciones), 07, 16.
7. **`EncuentraElError`** — `<EncuentraElError text|lines={…} faults={[{range, why}]} onFound/>`. El texto es una lista de segmentos-botón; tocar el segmento malo lo marca y explica. Reemplaza varios `PairPicker`.
8. **`LabShell`** — `<LabShell objeto={…} constructor={…} retos={[{text,hint,ok}]} historial={…} onUndo onReset>`. Fija el orden de pantalla de `docs/labs.md` y, en celular, mantiene el objeto visible arriba con el constructor en hoja inferior.
9. **`ProgresoModulo`** — `<ProgresoModulo steps={5} current done={[…]} retos={{hechos,total}}/>`. Barra de 5 segmentos con texto («Paso 3 de 5 · Retos 4 de 8») y un pequeño destello de borde (no glow) al cerrar un reto.
10. **`RondaTarjetas`** — `<RondaTarjetas items={Scenario[]} mode="una-a-la-vez" lives?={3} onScore/>`. Sustituye `ScenarioList` cuando hay más de 3 situaciones.

## Las 10 mejoras con más impacto por esfuerzo

1. **Layout móvil del Lab 06** (recorrido visible junto al resultado de la prueba) — S, alto.
2. **`ChatSimulado`** y su uso en Ejemplos 01 (web search) y armador del 02 — S/M, alto, se reutiliza en 4 módulos.
3. **`FlujoNodos` con la ficha del pedido que viaja** en el Lab 06 — M, alto; es el modelo de lo que Leo llama «simulación».
4. **`VentanaContexto` animada** en el Lab 01 parte 1 — M, alto; el concepto más abstracto del curso se vuelve visible.
5. **`MockupTelefono`** con «Lo que ve el cliente» (06) y la tarjeta que se rompe con un JSON mal hecho (02) — S/M, alto.
6. **`RondaTarjetas`** para todos los Refuerzos (una situación a la vez, puntaje) — S, alto; acorta páginas de 3500–4500px.
7. **Escalera SVG con la misma tarea en 5 niveles** (Concepto 03) — M, alto.
8. **«Arma la tienda de Valeria»** en el Concepto 00 con `SoltarEn` — M, alto; primer contacto del curso.
9. **Lab 01 parte 2 una tarea a la vez con consecuencia en el chat** — M, alto; elimina los 48 chips.
10. **`ProgresoModulo` + una acción violeta por vista** — S, medio; da sensación de avance en todos los módulos.

## Riesgos de accesibilidad y rendimiento, y cómo evitarlos

- **Arrastrar y soltar:** nunca como única vía. `SoltarEn` y `Secuencia` deben funcionar con «tocar ficha → tocar destino», con teclado (Tab, Enter/Espacio para tomar, flechas o números para elegir destino, Escape para soltar) y anunciar cada movimiento por `aria-live="polite"`. Las fichas y bandejas son `button` reales de mínimo 44×44px.
- **Movimiento reducido:** `styles.css` ya anula animaciones con `prefers-reduced-motion`; además, cada animación debe tener estado final con sentido sin movimiento (la ficha del flujo aparece directamente en el nodo final con el recorrido marcado; la ventana muestra los bloques expulsados en la zona «fuera de vista»). Usar un hook `useReducedMotion()` para saltar los `setTimeout` de secuencias, no solo el CSS. Dar botón «Pausar» a toda animación de más de 5 segundos (WCAG 2.2.2).
- **Estado no solo por color:** ruta del flujo, bloques expulsados y respuestas incorrectas llevan además texto o forma («NO →», tachado, «fuera de la ventana»). Ojo con el contraste actual de los tokens pares del 01 (`bg-panel-sunk` sobre `bg-panel`).
- **Lectores de pantalla en simulaciones:** el SVG de `FlujoNodos` y `MockupTelefono` lleva `role="img"` con descripción, y el resultado de cada ejecución se anuncia en texto («La prueba 2 se detuvo en la condición 1: ELSE vacío»). El objeto visual no reemplaza el texto del resultado: lo acompaña.
- **Rendimiento en celular de gama baja:** animar solo `transform` y `opacity`; nada de librerías de animación ni canvas; SVG en línea pequeño (menos de 30 nodos). Cargar los componentes de simulación con `React.lazy` por módulo para no engordar el bundle inicial. Personajes `.webp` con `loading="lazy"` y `width/height` fijos para evitar saltos de layout.
- **Ritmo:** los efectos de escritura de `ChatSimulado` deben poder saltarse con un toque y nunca bloquear el siguiente clic; una animación que hace esperar más de 1,5 s a quien ya entendió es castigo, no juego.
- **Regla de personajes:** al sumar mockups y diagramas, sigue habiendo un solo personaje por pantalla; si el resultado del lab ya muestra `estrellado`, la columna del `Guide` no debe mostrar otro.
- **Privacidad en evidencias del 03 y 00:** las miniaturas o capturas que pegue la persona se quedan en su navegador; al servidor solo va el enlace público o el texto que ella decida. No pedir correos, contraseñas ni datos de clientes.
- **Sin slop visual:** nada de degradados, glows ni confeti al completar; la recompensa es funcional (la tienda de Valeria gana una pieza, el pedido llega al final del flujo, el entregable entra al expediente).

## Estado de implementación (3 dic 2026)

Hecho: `ChatSimulado`, `Telefono`/`Aviso`, `ProgresoModulo`, `useStepper`/`useReducedMotion`, `SoltarEn` (arrastrar o tocar), `EncuentraElError`, `RetosLab` con reinicio; Refuerzo una situación a la vez; una acción violeta por vista. 00: «Arma la tienda de Valeria», errores del setup de Valeria, bóveda de llaves, despacho de encargos. 01: tokens legibles, «Generar 10», búsqueda con y sin Web search, ventana de contexto animada, selector de una tarea a la vez con chat. 02: errores de un pedido, respuesta del armador en chat, teléfono que lee el JSON. 03: escalera con la misma tarea en 5 niveles, álbum de evidencias. 06: ficha que viaja nodo por nodo con conectores SVG, recorrido y teléfono junto al resultado, clasificar arrastrando.

Pendiente: `Secuencia` (ordenar pasos) para los módulos que vienen y la parte en Make del 06.
