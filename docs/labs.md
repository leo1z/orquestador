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
