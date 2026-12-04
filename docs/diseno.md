# Diseño · sistema Órbita

Fuente completa (tokens, guía de marca, personajes): [Orquestador IA 101 — Design System](https://claude.ai/artifact/DQKkAauu4RjG64y2jWmSfP). Pantallas de referencia: [lienzo, página Pantallas clave](https://claude.ai/artifact/G9ErEsGrKJPbdSAaUoVPUA). Los tokens viven en `src/styles.css` (`@theme`); si cambian en el sistema, se cambian ahí.

## Esencia

- Espacio oscuro y neutro (`space-950`), contenido en paneles crema (`panel`) y el violeta de Antimateria (`violet`) como único color líder.
- Una sola acción violeta por vista. El coral (`coral`) solo avisa que falta algo o está en curso.
- Tipografía: Sora (títulos y pistas), Manrope (lectura), JetBrains Mono (etiquetas tipo especificación en mayúsculas, clase `.eyebrow`).
- Panel principal con radio 22px, bloques internos 14px, botones y pasos en píldora. Bordes de 1px, sin sombras.
- La navegación por fases es una órbita. El planeta solo aparece en el mapa de inicio.

## Cero relleno, cero slop

Cada palabra y cada elemento tiene que hacer trabajo. Si se quita y nadie lo extraña, sobra.

**Texto:** nada de lorem ipsum ni frases que podrían ir en cualquier producto ("Descubre el poder de…", "Desbloquea tu potencial"). Nada de cifras inventadas; un número solo aparece si viene de datos reales. Los títulos dicen qué hay o qué hacer, no un eslogan. Los estados vacíos dicen qué falta y ofrecen la acción.

**Visual:** sin degradados de fondo, glows, glassmorphism, sombras decorativas, tarjetas con borde izquierdo de color, emoji, íconos que solo decoran, badges sin motivo ni tarjetas que repiten el título. El planeta es la única licencia decorativa y vive solo en el inicio.

## Personajes (`public/characters/*.webp`)

Uno por pantalla como máximo, siempre con su globo de texto, nunca tapando contenido.

| Archivo | Rol |
| --- | --- |
| `lupa` | Pistas del lab, "Revisa mi respuesta" |
| `senala`, `senala-arriba` | Explicar un concepto, marcar el siguiente paso o la fase actual |
| `pensativo` | Revisar el expediente y lo que falta |
| `corazon` | Guardado, entregable aprobado |
| `capa`, `capa-arriba` | Logros, módulo completado, demo day |
| `estrellado` | Errores y pruebas fallidas |
| `frontal`, `snack`, `sentado` | Estados vacíos y pausas |

## Voz

Tuteo, frases cortas, verbo primero en botones ("Ejecutar", "Guardar en expediente"). Español para explicar, inglés para nombrar términos técnicos. Sin "por favor", sin signos de exclamación, sin emoji. Las pistas preguntan antes de responder.

## Capa de juego (dic 2026)

Las reglas vigentes de juego están en `docs/juego.md` y las de aprendizaje y diseño móvil en `docs/aprendizaje.md`; esta sección describe lo ya construido.

Decisión de Leo: la experiencia se siente como un journey de aprendizaje tipo Duolingo, pero el progreso se mide con **la tienda de Valeria que se arma** (una pieza por módulo, `src/game/Tienda.tsx`), no con XP ni rachas.

- **Lección:** barra de 5 pasos arriba que se llena con resorte, una lección a la vez dentro de cada paso (`Secuencia`), y un solo botón abajo (Continuar). Una lección con ejercicio no deja seguir hasta resolverlo (el modo revisión sí).
- **Respuesta inmediata:** `Respuesta` en verde (acierto) o coral (casi), siempre con ícono y título además del color; se desplaza a la vista, suena si el sonido está encendido y vibra al fallar.
- **Cierre de módulo:** pantalla con confeti (solo aquí) y la pieza que entra a la tienda.
- **Camino:** el inicio es un recorrido de nodos por fase, con la tienda al lado.
- **Botones con profundidad:** borde inferior que se hunde al tocar.
- **Sonido:** Web Audio sin archivos, apagado por defecto (`src/game/sfx.ts`).
- Se sigue sin emoji (íconos propios en `src/game/Icon.tsx`), sin degradados ni glows, con contraste 4.5:1, 44 px y `prefers-reduced-motion`.
- Librerías: `motion` (movimiento) y `canvas-confetti`. Skills de proyecto en `.claude/skills/`: micro-interaction, accessible-animation y svg-animation.
