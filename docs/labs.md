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

### Módulo 04 · Lógica y flujos (construido, `src/modules/m04/`)
- Objetivo: convertir una idea en reglas que una máquina pueda seguir, incluido qué pasa cuando algo sale mal.
- Concepto: la frase "Cuando [trigger], si [condición], entonces [acción]; si no, [otra acción]" y 6 términos que se abren con un ejemplo del pasaporte: Trigger, Condition (IF), ELSE, Action, State, Edge case.
- Ejercicios (feedback inmediato, se puede reintentar): clasificar trigger/condición/acción con ejemplos de correo y facturas · encontrar el edge case de "cuando alguien paga, enviar recibo" · ordenar el flujo de préstamo de libros · completar el ELSE de un taller con cupos.
- Lab: el flujo del QR arranca roto (solo "Otorgar pin", sin condiciones, compra sin acción). Constructor pieza → qué cambiar → valor, que escribe la instrucción en palabras. Piezas: condiciones (¿hay conexión?, ¿el código es del evento?, ¿primera vez en este stand?) con su ELSE, acción final y regla de compra. Pseudocódigo visible. 5 pruebas con datos (primera vez, mismo stand, QR de otro evento, sin señal, compra) que marcan el recorrido en el flujo y muestran lo que ve la persona y por qué falla. El orden importa: revisar el código sin revisar antes la conexión deja la app cargando.
- Retos (7, se marcan solos): QR falso no da pin · doble escaneo no da doble pin · sin señal no se pierde · comprar desbloquea personalización · ninguna condición en silencio · la acción actualiza el progreso · las 5 pruebas pasan. Deshacer, reiniciar e historial de instrucciones; el estado se guarda en `lab_states`.
- Aplicar al caso: toma el flujo final del lab y el lienzo; la persona escribe qué desbloquea una compra, elige estados y al menos 3 edge cases (o los suyos). Entregable en Markdown: guardar en expediente, descargar y copiar.
- Check: 4 preguntas, 3 correctas habilitan "Completar módulo".
- Personajes: `lupa` (concepto, ejercicios, lab) con la pista "Cada IF necesita su ELSE"; `estrellado` reemplaza a `lupa` en el lab cuando una prueba falla; `pensativo` en aplicar; `capa` al completar.

Las demás fichas se escriben al empezar cada módulo. El contenido base de 02 a 05 y 13 viene del OPSA AI Lab (Problem Solving Studio y Case Studio).
