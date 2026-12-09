# Sistema de aprendizaje y UX

Reglas de cómo se enseña en Orquestador IA 101. Versión 2, 9 dic 2026 (fase B del Brief). Reemplaza la versión del 4 dic.

Fuentes: [investigación de aprendizaje guiado](https://claude.ai/artifact/Emxpyt8ob2QJvzThcQiypW) (Duolingo, Babbel, Mimo, Sololearn, Codecademy, Khan Academy, Brilliant, Uxcel; aprendizaje anclado, aprendizaje cognitivo de oficios, práctica de recuerdo, autoexplicación, pistas por niveles) y el método de [Game-Anything](https://github.com/HKUDS/Game-Anything) (reglas que deciden, error tentador, verificación).

## Qué corrige esta versión

Los ejercicios preguntaban antes de enseñar y se respondían de memoria, sin la situación a la vista ni dónde consultar. Desde ahora: **nada se pregunta sin escena y sin haberse mostrado antes, y siempre hay ayuda a mano.**

## Las 10 reglas

1. **La escena va primero y no se va.** Cada lección ocurre dentro de una situación del caso (quién, qué pasa, qué está en juego) que queda visible arriba toda la lección.
2. **Cada concepto es una regla que decide.** La persona actúa sobre un objeto, ve la consecuencia y el error tentador falla de verdad. Se aprende decidiendo, no memorizando.
3. **Ver, probar, hacer.** Ver a alguien del caso resolverlo, probar con ayuda visible, hacerlo sin ayuda. La ayuda se retira de a poco.
4. **Ninguna pregunta sin antes mostrar.** Cada pregunta apunta a la pantalla que la enseña. Predecir antes de la explicación se permite, pero no cuenta y abre la explicación.
5. **Ayuda siempre a mano.** Pistas por niveles, términos que se tocan, guía del módulo. Pedir ayuda no castiga.
6. **La respuesta enseña, aciertes o no.** Siempre el porqué; «por qué las otras no» a un toque.
7. **Recordar después de entender.** Preguntas cortas en cada lección, lo fallado se repite al final, repaso espaciado y mezclado, siempre con su escena.
8. **Verificar lo que entrega la IA.** Cada módulo enseña una forma de comprobar sin leer código: criterios probados a mano, datos trampa, vista previa en el celular, una segunda IA que revisa con rúbrica, prueba con personas, y cuándo pedir a un experto.
9. **Hacerlo de verdad.** Además de las simulaciones, cada módulo de F1 a F3 tiene un paso donde la IA de la academia genera un borrador real del entregable y la persona lo juzga, lo corrige y explica qué cambió. Cada lección tiene al menos una pantalla donde se escribe.
10. **Explicar con tus palabras.** Después de acertar, de vez en cuando: «¿por qué funcionó?» con razones para elegir. Al cerrar el lab: qué decisiones funcionaron y por qué.

## La regla que decide (unidad de diseño)

Todo módulo se diseña a partir de 3 a 6 reglas. Cada regla es una fila de la ficha del módulo:

| Campo | Qué es | Ejemplo (módulo 13, caso 1) |
| --- | --- | --- |
| Regla | Condición y lo que sigue, en una frase | Cada dato que se busca o se cuenta va en su propia columna |
| Fuente | De dónde sale y su fecha si es volátil | Documentación de Google Sheets; práctica común de datos |
| Alcance | Exacta, simplificada (qué se omitió) o inventada para el caso | Simplificada: sin tipos ni índices |
| Error tentador | Lo que una persona haría y la creencia detrás | Escribir todo el pedido en una celda «porque así se lee completo» |
| Mecánica | Acción sobre un objeto → consecuencia visible | La persona arma la hoja; al pedir «¿cuántos pedidos de pastel de chocolate?», la versión en una celda no puede contar |
| Se verifica con | Prueba que demuestra que la regla decide el resultado | Jugar con el error tentador falla; aplicar la regla pasa |

Una regla que no tiene error tentador creíble o cuya consecuencia no se ve todavía no está lista para enseñarse.

## Arco del módulo

Los 5 pasos internos se mantienen. Cada paso es una lección de 6 a 12 pantallas (5 a 10 minutos).

| Paso interno | Nombre visible | Arco |
| --- | --- | --- |
| Concepto | Descubre | Escena → explora o predice (no cuenta) → la regla con su objeto → ejemplo resuelto |
| Ejemplos | Compara | Error tentador frente a la regla, con la consecuencia de cada uno a la vista |
| Lab | Experimenta | Reto con objeto que reacciona; la ayuda se retira; cierra con «qué funcionó y por qué» |
| Refuerzo | Practica | 5 a 8 preguntas con escena, mezcladas, una del módulo anterior y una autoexplicación |
| Aplicar al caso | Construye | Lo armado en las lecciones se junta en el entregable del caso |

Cada lección sigue el ritmo **introducir sin castigo → desarrollar → giro (combinar con otra regla) → cierre**.

## Ayudas siempre a mano

| Ayuda | Cómo se ve | Regla |
| --- | --- | --- |
| Traducir pantalla | En los pasos con herramientas en inglés, «¿Qué dice aquí?» explica en español la pantalla o el error que la persona ve | Con la IA de la academia o con la ficha de la herramienta |
| Escena | Franja compacta arriba; se toca para ampliarla | Toda lección y todo ítem de repaso la tienen |
| Pistas | Botón «Pista» junto a «Comprobar», con contador (1 de 3) | 1: recordar la idea · 2: ejemplo parecido · 3: la respuesta con su porqué. Usar la 3 manda la pregunta al repaso |
| Términos | Palabra subrayada; abre una hoja con definición y ejemplo del caso | Ligado a `GLOSARIO`; se muestra aunque el término no esté desbloqueado |
| Guía del módulo | Ícono en la barra; las ideas clave vistas hasta ahora | Cada pantalla Explica aporta su idea clave; queda disponible en Repaso |
| Volver a ver la idea | En la respuesta de un error | Abre la pantalla que enseñó esa regla, sin perder el lugar |

## Tipos de pantalla

| Tipo | La persona | Regla |
| --- | --- | --- |
| Escena | Conoce la situación y qué está en juego | Abre cada lección; 2 o 3 frases y la imagen del caso |
| Explora | Toca, arrastra o mueve y ve qué cambia | Va antes de nombrar el concepto |
| Predice | Elige qué cree que pasará | No cuenta; abre la explicación |
| Explica | Lee una regla con su visual | Unas 40 palabras; término en inglés con su significado; aporta una idea a la guía |
| Ejemplo resuelto | Ve a alguien del caso hacerlo paso a paso | Cada paso se revela al tocar; va antes de la primera pregunta de esa regla |
| Historia | Lee un diálogo corto del caso y responde 1 o 2 preguntas de comprensión | Las preguntas se responden con lo que pasó en el diálogo |
| Completa | Llena el hueco de un ejemplo a medias | Cada vez faltan más partes |
| Elige | Una pregunta de 2 a 4 opciones | Cada opción incorrecta es un error tentador real con su porqué |
| Encuentra el error | Toca la parte que está mal | Cuenta cuántos faltan |
| Ordena o clasifica | Arrastra o toca para ubicar | Máximo 6 elementos; arrastrar siempre tiene alternativa de tocar |
| Por qué | Elige la razón de algo que acaba de acertar | 2 o 3 razones; no cuenta para la barra |
| Hazlo de verdad | Pide un borrador a la IA (con su clave), lo revisa con una rúbrica y lo corrige | Solo datos inventados; sin clave, copia el pedido a su IA y pega la respuesta |
| Verifica | Comprueba un resultado con una técnica concreta (datos trampa, criterio, vista previa, segunda IA) | Dice qué encontró y qué cambia |
| Construye | Escribe o elige una parte de su entregable | Se guarda y aparece en el expediente |

**Respuesta:** hoja inferior. «Comprobar» inactivo hasta elegir; luego verde («Correcto») o coral («Casi») con el porqué de la elegida, «Por qué las otras no» y «Continuar». Lo fallado se repite al final de la lección.

## Reglas que revisa `check:content`

- Cada pregunta tiene `ensena` (la pantalla que la enseña) y esa pantalla va antes.
- Cada lección abre con escena y tiene un ejemplo resuelto antes de su primera pregunta.
- Cada pregunta de elegir, completar o predecir tiene 3 pistas y `porque` en todas las opciones.
- Cada ítem del repaso tiene escena y módulo de origen, y pregunta por una decisión en esa escena, no por una definición.
- Cada término marcado en el texto existe en el glosario.

## Reglas de diseño móvil

1. Se diseña a 390 px primero; en computadora la lección es una columna centrada de unos 600 px.
2. La lección es pantalla completa: cerrar, barra de avance, guía y escena. Sin logo ni menú.
3. Cada pantalla cabe sin scroll en 390×844 junto con la escena compacta; si no, se parte en dos.
4. Acciones en el tercio inferior: un botón ancho de 52 px, fijo abajo, con «Pista» al lado.
5. Opciones a todo el ancho, de 52 px o más, apiladas.
6. Un solo fondo en la lección.
7. Unas 40 palabras por pantalla; párrafos de 1 o 2 oraciones.
8. Un personaje por pantalla como máximo, pequeño, junto a su globo.
9. Los gestos son atajos, nunca la única forma.
10. Divulgación de dos niveles como máximo: lo esencial visible, el detalle a un toque.
11. Contraste 4.5:1, estado con color, ícono y texto, foco al panel de respuesta, `prefers-reduced-motion`.

## Heurísticas de UX para aprender

Se revisan al cerrar cada lección y se anotan en `docs/auditoria-ux.md`.

| # | Heurística | Prueba rápida |
| --- | --- | --- |
| 1 | Sé dónde estoy y cuánto falta | Barra visible y pieza a ganar a la vista |
| 2 | Tengo la situación a la vista | La escena está arriba en todas las pantallas |
| 3 | Nada se pregunta sin enseñarse | Cada pregunta tiene su pantalla de origen antes |
| 4 | Tengo ayuda sin salir | Pista, término y guía a un toque |
| 5 | Una idea por pantalla | Se dice en una frase; cabe sin scroll |
| 6 | Hago algo en cada pantalla | Una acción al menos cada 2 pantallas |
| 7 | Lo concreto va antes que el término | El término aparece después del ejemplo |
| 8 | La respuesta enseña | Porqué al acertar y al fallar; las otras opciones explicadas |
| 9 | El error tentador falla a la vista | La consecuencia se ve en el objeto, no solo en un texto |
| 10 | Nada sobra | Si se quita y nadie lo extraña, sobra |
| 11 | Yo controlo el ritmo | Animaciones por pasos, pausables, repetibles |
| 12 | Puedo deshacer y reintentar | Sin perder lo hecho |
| 13 | El pulgar alcanza | Acción principal abajo; toques de 44 px o más |
| 14 | Funciona con cuentas gratis | Nada obligatorio pide pagar |
| 15 | Está vigente | Dato volátil con fuente y fecha sin vencer (`docs/contenido.md`) |
| 16 | Se usa sin ver colores ni movimiento | Ícono y texto; 4.5:1; reduced motion |
| 17 | Lo aprendido sirve en mi caso | Conecta con el entregable o el proyecto |

## Metas

Una meta dice qué puede **hacer** la persona, de forma observable, en su caso: verbo + qué + condición. «Arma la hoja de pedidos con una columna por dato y cuenta los pedidos de un producto», no «entiende las bases de datos».

Cada habilidad tiene 4 niveles (`docs/estructura.md`): 1 Lo reconozco, 2 Lo hago con guía, 3 Lo hago solo, 4 Lo adapto. Cada módulo declara qué metas cubre y a qué nivel; el mapa de la fase C las completa para los 8 casos.

### Metas del caso 1 por fase (landing de pedidos de Navidad de Valeria)

| Fase | Al terminar, la persona |
| --- | --- |
| F0 Arranque | Tiene su kit gratis listo; pide a una IA una sección de la landing en Markdown y valida un JSON de productos; eligió su caso y publicó una v0 de su landing |
| F1 Pensar y definir | Escribe a quién le vende y qué problema resuelve; define el flujo formulario → hoja → confirmación con al menos 3 edge cases (fecha límite, producto agotado, pedido duplicado); fija el alcance v1 y un PRD corto con cómo medirá |
| F2 Diseñar | Hace el wireframe de la landing en celular, nombra sus componentes y define su guía visual |
| F3 Entender la técnica | Explica el viaje de un pedido del formulario a la hoja; diseña las columnas de la hoja; dibuja la arquitectura |
| F4 Construir y entregar | Construye la landing con IA, la tiene en GitHub, la prueba en local, conecta el formulario, envía la confirmación automática, la publica y recibe un aviso si el formulario falla |
| F5 IA en el producto | La IA confirma cada pedido con un mensaje personalizado y responde preguntas con la información de los productos; lo evalúa con 10 casos y conoce su costo |
| F6 Lanzar | Lanza una campaña de 2 semanas y mide visitas, pedidos y conversión; escribe el backlog de la versión 2 |

## Cómo se prueba un módulo

Antes de darlo por terminado:

1. **Abre y se completa** en celular y computadora, sin errores en consola.
2. **Una persona nueva lo entiende:** 5 minutos observando a alguien que no lo ha visto, pensando en voz alta, sin ayudarle. Se anota dónde se trabó y se cambia una cosa por cada traba; se vuelve a probar con otra persona.
3. **Se ve como Órbita** (`docs/diseno.md`).
4. **Es justo:** la mayoría acierta en la primera vuelta con una pista como máximo; si una pregunta falla mucho, se revisa cómo se enseña, no la pregunta.
5. **La regla decide el resultado:** una prueba automática juega con el error tentador y debe fallar; juega aplicando la regla y debe pasar.
6. **Se repite igual:** el mismo recorrido da el mismo resultado.

Prototipo antes de pulir: cada lab se juega primero en gris (sin estilo) durante sus dos primeros minutos con una persona; se pule solo lo que pasó esa prueba.

## Explicaciones animadas de sistemas

Componentes reutilizables, pausables, por pasos y tocables. Detalle por habilidad en `docs/simulaciones.md`.

| Patrón | Qué explica |
| --- | --- |
| Viaje del paquete | Un dato que viaja entre piezas y dónde se transforma o se rompe |
| Capas que se abren | Un sistema de partes apiladas que se separan al tocar |
| Antes y después | El mismo resultado con un cambio, comparado con un deslizador |
| Línea de tiempo arrastrable | Un proceso que se recorre con el dedo |
| Ventana que se llena | Límites: tokens, cuota gratis, contexto |
| Romperlo a propósito | Llevar un control demasiado lejos, ver la falla y volver |
| Construye la pieza | Arrastrar partes para armar algo que funciona |

**Herramientas:** SVG propio + Motion como base; React Flow (`@xyflow/react`, MIT) para diagramas de nodos; Rive más adelante. Cada módulo dibuja los objetos que necesita con una librería propia de piezas SVG del mismo trazo.
