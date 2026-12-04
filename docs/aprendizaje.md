# Sistema de aprendizaje

Reglas de cómo se enseña en Orquestador IA 101. Aprobado por Leo el 4 de diciembre de 2026. Fuente: docs «UX móvil y cómo enseñamos» y «Sistema de aprendizaje» (claude.ai/artifact/DYQPBVfcg4qDrURLek7Fjn y claude.ai/artifact/34f26XBJYYrVfNbwNsLH85).

## Para quién

Personas sin experiencia técnica que aprenden **procedimientos** (pedirle bien a una IA, armar un flujo, desplegar), no solo datos. Por eso se combinan ejemplo resuelto, ayuda que se retira y práctica de recuperación.

## Las 7 reglas

1. **De lo concreto a lo abstracto.** Cada concepto empieza con el caso (un pedido de Valeria) y después recibe su nombre técnico.
2. **Primero hacer, después nombrar.** Explorar o predecir antes de leer. La explicación guía la atención; no es un sandbox vacío.
3. **Ejemplo resuelto, luego ayuda que se retira.** Completo, con huecos, sin ayuda (fading).
4. **Una idea por pantalla, en partes que avanza la persona.** Las animaciones van por pasos, no corren solas.
5. **Palabra junto a imagen.** El texto va pegado a la parte del dibujo que explica; se resalta lo esencial y se quita lo decorativo.
6. **Recordar, no releer.** Preguntas cortas en cada lección, lo fallado se repite al final, repaso espaciado y mezclado.
7. **Equivocarse enseña.** Cada error trae su porqué y permite corregir en el momento; nunca se pierde progreso.

## Arco del módulo

Los 5 pasos internos se mantienen; la persona ve otro nombre. Cada paso es una lección de 6 a 12 pantallas (5 a 10 minutos).

| Paso interno | Nombre visible | Arco |
| --- | --- | --- |
| Concepto | Descubre | Explora → Predice → Explica → Comprueba |
| Ejemplos | Compara | Ejemplo resuelto → Bien o mal → Encuentra el error |
| Lab | Experimenta | Reto con objeto que reacciona; ayuda que se retira |
| Refuerzo | Practica | 5 a 8 preguntas mezcladas, con una del módulo anterior |
| Aplicar al caso | Construye | Junta lo que se fue armando en las lecciones y guarda el entregable |

Cada lección sigue el ritmo **introducir (sin castigo) → desarrollar → giro → cierre**.

## Tipos de pantalla

| Tipo | La persona | Regla |
| --- | --- | --- |
| Explora | Toca, arrastra o mueve y ve qué cambia | Va antes de cualquier explicación |
| Predice | Elige qué cree que pasará | El error no cuesta nada: abre la explicación |
| Explica | Lee una idea con su visual | Unas 40 palabras como máximo; término en inglés con su significado |
| Ejemplo resuelto | Ve a alguien del caso hacerlo paso a paso | Cada paso se revela al tocar |
| Completa | Llena el hueco de un ejemplo a medias | Cada vez faltan más partes |
| Elige | Una pregunta de 2 a 4 opciones | «Comprobar» se activa al elegir |
| Encuentra el error | Toca la parte que está mal | Cuenta cuántos faltan |
| Ordena o clasifica | Arrastra o toca para ubicar | Máximo 6 elementos; arrastrar siempre tiene alternativa de tocar |
| Construye | Escribe o elige una parte de su entregable | Se guarda y aparece en el expediente |

**Respuesta:** hoja inferior. «Comprobar» inactivo hasta elegir; luego verde («Correcto») o coral («Casi») con explicación y «Continuar». Lo fallado se repite al final de la lección.

## Reglas de diseño móvil

1. Se diseña a 390 px primero; en computadora la lección es una columna centrada de unos 600 px.
2. La lección es pantalla completa: cerrar, barra de avance (56 px máximo) y botón del proyecto. Sin logo ni menú.
3. Cada pantalla cabe sin scroll en 390×844; si no, se parte en dos.
4. Acciones en el tercio inferior: un botón ancho de 52 px, fijo abajo, con espacio para la barra del sistema.
5. Opciones a todo el ancho, de 52 px o más, apiladas.
6. Un solo fondo en la lección (sin panel dentro de la página).
7. Unas 40 palabras por pantalla; párrafos de 1 o 2 oraciones.
8. El personaje aparece pequeño junto a su globo en Explica y Ejemplo resuelto; uno por pantalla.
9. Los gestos son atajos, nunca la única forma.
10. Contraste 4.5:1, estado nunca solo por color, `prefers-reduced-motion`.

## Heurísticas de UX para aprender

Se revisan al cerrar cada lección y se anotan en `docs/auditoria-ux.md`. Una persona sin experiencia prueba cada módulo en su celular antes de darlo por terminado.

| # | Heurística | Prueba rápida |
| --- | --- | --- |
| 1 | Sé dónde estoy y cuánto falta | Barra visible y pieza a ganar a la vista |
| 2 | Una idea por pantalla | Se dice en una frase; cabe sin scroll |
| 3 | Hago algo en cada pantalla | Una acción al menos cada 2 pantallas |
| 4 | Lo concreto va antes que el término | El término aparece después del ejemplo |
| 5 | Respuesta inmediata y útil | Cada intento responde; el error explica |
| 6 | Nada sobra | Si se quita y nadie lo extraña, sobra |
| 7 | Palabra pegada a la imagen | El texto está junto a la parte que explica |
| 8 | Yo controlo el ritmo | Animaciones por pasos, pausables, repetibles |
| 9 | Puedo deshacer y reintentar | Deshacer o reiniciar sin perder lo hecho |
| 10 | El pulgar alcanza | Acción principal abajo; toques de 44 px o más |
| 11 | Funciona con cuentas gratis | Nada obligatorio pide pagar |
| 12 | Está vigente | Dato volátil con fuente y fecha sin vencer (`docs/contenido.md`) |
| 13 | Se usa sin ver colores ni movimiento | Ícono y texto; 4.5:1; reduced motion |
| 14 | Lo aprendido me sirve en mi caso | Conecta con el entregable o el proyecto |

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

**Herramientas:** SVG propio + Motion como base; React Flow (`@xyflow/react`, MIT) para diagramas de nodos (06, 14, 20); Rive más adelante (sus exportaciones gratis muestran su pantalla de inicio). Cada módulo dibuja los objetos que necesita con una librería propia de piezas SVG del mismo trazo; los personajes de Antimateria no son el límite.
