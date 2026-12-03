# Labs · estándar y fichas por módulo

Cada módulo tiene un lab tan interactivo y visual como el de UI 101, "Arregla la pantalla Tu pedido" ([referencia](https://claude.ai/artifact/WqrcVGHz7pUzUfP2Y7AL1Q), sección Laboratorio). Un lab que solo se lee o es un formulario no cuenta.

## Estándar obligatorio

1. **Algo que se ve y cambia.** El centro del lab es un objeto visual (una pantalla, un flujo, un schema, un árbol de commits, un loop de agente) que reacciona al instante.
2. **Elegir antes que memorizar.** La persona arma su acción eligiendo: qué pieza → qué propiedad → qué valor. El lab muestra la instrucción que eso produce (el prompt, la consulta SQL, el request).
3. **Ejecutar y ver el resultado.** Un botón aplica la acción ("Enviar al LLM", "Ejecutar", "Hacer commit") con un breve estado de carga, y el objeto cambia.
4. **Retos que se marcan solos.** De 5 a 8 retos que se validan contra el estado del lab, con pista opcional; algunos piden más de un cambio.
5. **Deshacer, reiniciar e historial.** El historial guarda lo que hizo la persona para copiarlo o revisarlo con el instructor.
6. **Errores que enseñan.** Cuando algo falla, aparece el personaje `estrellado` y explica qué pasó y cómo arreglarlo.

Estructura de pantalla: objeto visual a la izquierda o al centro; a su lado el constructor (pasos 1, 2 y 3) y la instrucción generada; debajo los retos y el historial. En celular, todo en una columna: objeto, constructor, retos.

### Cómo se implementa

- Estado del lab = un objeto plano; cada acción es `{pieza, propiedad, valorAnterior, valorNuevo, instruccion}` y se guarda en el historial (eso da el deshacer).
- Retos = funciones puras `(estado) => boolean` con texto y pista.
- El estado y el historial del lab se guardan por persona (para que el instructor los vea).

## Plantilla de ficha (copiar antes de programar un módulo)

```markdown
### Módulo NN · Título
- Objetivo: qué podrá hacer la persona al terminar (1 frase)
- Conceptos: 3–6 términos con su nombre en inglés
- Ejercicios: 3–6 micro-ejercicios independientes del caso
- Lab: objeto visual · piezas · propiedades · valores · qué instrucción genera
- Retos: 5–8, cada uno con su condición de éxito
- Aplicar al caso: qué builder guía y qué entregable produce
- Check: 3–5 preguntas
- Personaje y pista principal
```

## Fichas

## Simular, animar o jugar primero

Desde la auditoría UX de diciembre de 2026 (`docs/auditoria-ux.md`): antes de escribir un párrafo, pregunta si el concepto se puede ver ocurrir (simulación), verse moverse (animación) o practicarse con reglas y puntaje (juego). Si se puede, se hace así. Componentes disponibles en `src/components/sim.tsx`: `ChatSimulado`, `Telefono` y `Aviso`, `ProgresoModulo`, `useStepper` y `useReducedMotion`. Las situaciones de Refuerzo se muestran una a la vez (`ScenarioList`). Pendientes de la auditoría: `FlujoNodos` con conectores SVG, `SoltarEn` (arrastrar accesible), `Secuencia`, `EncuentraElError` y `LabShell`.

### Módulo 00 · El orquestador y el kit gratis (`src/modules/m00/`)
- Objetivo: entender qué hace un orquestador y dejar listo el kit base, sabiendo para qué sirve cada herramienta, sus alternativas y qué cambia entre gratis y pago.
- Concepto: orquestar = decidir qué pedir, a qué herramienta y verificar lo que vuelve. Las 7 familias de herramientas (chat con IA, construir con IA, diseño, código y versiones, deploy, automatización, datos), que se abren con su herramienta del kit y un ejemplo de la tienda. Las 4 diferencias entre gratis y pago: límites de uso, modelos, funciones y qué se hace con tus datos.
- Ejemplos: 3 pares bien/mal hecho (dónde llevar los pedidos, dónde guardar una clave, cuándo pagar).
- Lab (resolver): setup guiado del kit base, una tarjeta por herramienta en orden: gestor de contraseñas, cuenta de Google, Claude, ChatGPT, Gemini, GitHub y Cloudflare. Cada tarjeta dice para qué sirve, alternativas, comparador Gratis/Pago (qué incluye, qué agrega pagar y cuándo valdría la pena) y un checklist de pasos que se marca y se guarda. Las herramientas que se crean después (Make, Telegram, Figma, Canva, clave de Gemini) aparecen con el módulo donde se usan. Retos que se marcan solos: gestor creado antes que las demás cuentas · verificación en dos pasos en Google, GitHub y Cloudflare · las 7 cuentas listas · ninguna tarjeta agregada · comparar gratis y pago en al menos 3 herramientas.
- Refuerzo: «¿qué herramienta usarías?» (6 situaciones de la tienda), «¿necesitas pagar?» (4 situaciones) y check de 4 preguntas (3 correctas).
- Aplicar al caso: el kit de Mi emprendimiento: para cada necesidad del negocio elige la herramienta y el lab sugiere la del kit; sale un Markdown con el kit y el estado de las cuentas.
- Datos de planes: del doc «Kit de herramientas» verificado el 23 de noviembre de 2026; se revisan antes de cada cohorte y se muestra la fecha en pantalla.
- Personajes: `senala` (concepto y lab), `lupa` (ejemplos y refuerzo), `pensativo` (aplicar), `capa` al completar.

### Módulo 01 · Cómo funciona una IA (`src/modules/m01/`)
- Objetivo: entender qué pasa por dentro de un LLM y elegir app, modo de esfuerzo y función según la tarea.
- Concepto: tokens (contador que parte una frase en tokens aproximados), predicción de la siguiente palabra con un control de temperatura que muestra por qué las respuestas cambian y por qué puede inventar, ventana de contexto, fecha de corte; modelos rápidos frente a modelos que piensan y niveles de esfuerzo; las funciones de ChatGPT, Gemini y Claude en una matriz que se toca (búsqueda web, investigación profunda, proyectos, memoria, canvas o artifacts, imágenes, voz, asistentes propios) con qué trae cada una gratis.
- Ejemplos: 3 pares bien/mal hecho (modo rápido o pensar para calcular costos, preguntar precios actuales sin y con búsqueda, un chat con todo mezclado o un proyecto por tema).
- Lab (experimentar), 3 partes: (1) ventana de contexto: se agregan mensajes de la tienda, los más viejos salen cuando se llena y la IA «olvida» las instrucciones; se arregla guardándolas en el Proyecto; (2) selector: 6 tareas de la tienda, se elige modo y función y el lab explica si conviene; (3) prueba real: el mismo pedido en las 3 apps, calificado con una rúbrica de 4 criterios. Retos que se marcan solos.
- Refuerzo: situaciones de qué modo y función usar, verdadero o falso sobre cómo funciona y check de 4 preguntas (3 correctas).
- Aplicar al caso: mi guía de uso de IA para el emprendimiento: para cada tarea frecuente del negocio, app, modo y función, más las reglas de uso que adopta. Markdown.
- Datos de modelos y funciones en `src/modules/m01/apps.ts` con fecha de verificación; los nombres de modelos cambian seguido y no se enseñan de memoria.
- Personajes: `senala` (concepto), `lupa` (ejemplos y refuerzo), `estrellado` en el lab cuando la IA olvida, `pensativo` (aplicar).

### Módulo 02 · Pedirle bien a una IA (`src/modules/m02/`)
- Objetivo: estructurar pedidos con buenas prácticas y pedir la respuesta en el formato que sirve: Markdown para leer y pegar, JSON para que otra máquina lo use.
- Concepto: las 6 piezas de un pedido (rol, tarea, contexto, formato, ejemplos, restricciones) con su ejemplo de la tienda; Markdown con editor y vista previa en vivo; JSON (claves, valores, listas, objetos, tipos) con un ejemplo que se toca; iterar y verificar.
- Ejemplos: 3 pares bien/mal hecho (pedido vago o estructurado, respuesta en párrafo o en tabla, JSON sin campos definidos o con campos y tipos).
- Lab (experimentar y resolver), 3 partes: (1) armador por piezas que muestra cómo cambia la respuesta simulada al sumar cada pieza; (2) tabla en Markdown: copia el pedido a su IA, pega la respuesta y el lab revisa que haya una tabla con las columnas pedidas; (3) JSON: copia el pedido del catálogo, pega la respuesta y el validador explica en español cada error (comillas, comas, campos, tipos). Retos que se marcan solos.
- Refuerzo: «¿Markdown o JSON?» en 6 situaciones, arreglar un JSON roto con el validador en vivo y check de 4 preguntas (3 correctas).
- Aplicar al caso: plantilla de pedido para una tarea frecuente del negocio con las 6 piezas, más el JSON del catálogo validado. Markdown.
- Personajes: `senala` (concepto), `lupa` (ejemplos y refuerzo), `estrellado` en el validador cuando hay error, `pensativo` (aplicar).

### Módulo 03 · Lo que puedes construir con IA (`src/modules/m03/`)
- Objetivo: ver con ejemplos reales todo lo que se puede lograr con IA más allá del chat, probarlo en su propia cuenta y elegir el caso con eso en la cabeza. Es el puente entre la F0 y el proyecto.
- Concepto: una escalera de 5 niveles que se toca (respuestas → piezas que se usan → asistentes que conocen tu trabajo → trabajo que corre solo → personalizar la herramienta). Cada capacidad trae su nombre en inglés, qué es en español, en qué app está, si es gratis o de pago y un ejemplo real con su fuente: Artifacts, Canvas, Sites, Projects y Gems, Skills, Connectors, Deep Research, NotebookLM, tareas programadas, Claude Code, mods y hooks.
- Ejemplos: 3 pares bien/mal hecho (calculadora en texto o en un Artifact, recordar a mano o con una tarea programada, repetir instrucciones o guardarlas en un Proyecto o Skill).
- Lab (experimentar): galería de 6 pruebas cortas con cuentas gratis (Artifact o Canvas, Proyecto o Gem, Deep Research, imagen de producto, NotebookLM, conector), cada una con su pedido para copiar, pasos y «¿cómo te fue?» con ayuda si falló. Las capacidades de pago se muestran con lo que hace la gente, sin pedir que las paguen. Retos: 4 pruebas hechas, al menos 2 apps distintas y una nota de lo aprendido.
- Refuerzo: «¿qué capacidad usarías?» en 6 situaciones y check de 4 preguntas (3 correctas).
- Aplicar al caso: qué capacidades usaría Mi emprendimiento y en qué parte, más la elección del caso (enlace al lienzo). Completar pide haber elegido caso. Markdown con las pruebas hechas, lo aprendido y las ideas para el caso.
- Datos y fuentes en `src/modules/m03/capabilities.ts`, verificados el 3 de diciembre de 2026.
- Personajes: `senala` (concepto), `lupa` (ejemplos y refuerzo), `estrellado` cuando una prueba no salió, `pensativo` (aplicar), `capa` al completar.

### Módulo 06 · Lógica y flujos (construido, `src/modules/m06/`)
- Objetivo: convertir una idea en reglas que una máquina pueda seguir, pensando en nodos, incluido qué pasa cuando algo sale mal.
- Concepto: la frase "Cuando [trigger], si [condición], entonces [acción]; si no, [otra acción]", qué son los nodos, y 9 términos que se abren con un ejemplo de la tienda: Trigger, Condition (IF), ELSE, Router, Action, Loop, Error handler, State, Edge case.
- Ejemplos: 3 pares bien/mal hecho que se eligen antes de ver la explicación (una regla, el orden de las condiciones, la lista de edge cases) y las 6 preguntas fijas para encontrar edge cases.
- Lab (resolver): el flujo "el cliente confirma su pedido" arranca aceptando todo. Constructor pieza → qué cambiar → valor que escribe la instrucción; condiciones (¿hay conexión?, ¿hay stock?, ¿la fecha deja 48 horas?, ¿es la primera vez que llega?) con su ELSE, acción final y regla de pago (24 horas sin pago). Pseudocódigo visible. 6 pruebas con datos que marcan el recorrido. El orden importa: revisar stock o duplicados sin revisar antes la conexión deja la app cargando. 8 retos que se marcan solos; deshacer, reiniciar e historial; estado en `lab_states`.
- Refuerzo: clasificar trigger/condición/acción, cazador de edge cases (las 6 preguntas sobre el flujo de registrar un pago) y check de 4 preguntas (3 correctas).
- Aplicar al caso: toma el flujo del lab y el lienzo; la persona define el tiempo mínimo de su negocio, los estados del pedido y al menos 3 edge cases. Markdown: guardar, descargar y copiar. Completar el módulo pide el entregable guardado.
- Pendiente: la parte en Make (el mismo flujo con router y filtros y datos de prueba), después de verificar el plan gratis vigente.
- Personajes: `lupa` (concepto, ejemplos, refuerzo y lab), `estrellado` en el lab cuando una prueba falla, `pensativo` en aplicar, `capa` al completar.

Las demás fichas se escriben al empezar cada módulo. El contenido base de 04 a 07 y 15 viene del OPSA AI Lab (Problem Solving Studio y Case Studio).
