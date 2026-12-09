# Estructura: habilidades, casos, taller y repaso

Aprobado por Leo el 4 de diciembre de 2026. Fuente: doc «Casos, taller y repaso» (claude.ai/artifact/LnXBzUhKbMy6datGDmtbVN).

## Tres capas separadas

| Capa | Qué es | Cambia por caso | Dónde vive |
| --- | --- | --- | --- |
| Habilidades del orquestador | Lo que la persona sabe hacer | No | Mapa «Lo que sé» |
| Casos | El proyecto donde se practican | Sí | Camino |
| Herramientas | Gemini, Sheets, GitHub, Make… | No | Taller |

Agregar un caso es **solo contenido** en `shared/content.ts`: historia, datos, piezas de «tu proyecto», lienzo, giros y entregables.

## Habilidades

Cada pantalla y cada reto se etiqueta con la habilidad que practica. Niveles: 1 Lo reconozco, 2 Lo hago con guía, 3 Lo hago solo, 4 Lo adapto.

| Habilidad | Módulos |
| --- | --- |
| Pedirle bien a una IA | 01, 02, 15 |
| Definir el problema | 04, 05, 07, 08 |
| Diseñar la lógica | 06 |
| Diseñar la experiencia | 09, 10, 11 |
| Modelar datos | 13 |
| Construir con IA | 14 a 17 |
| Conectar y automatizar | 20, 21 |
| Publicar | 12, 22 |
| Entregar y operar | 18, 19, 22, 23 (y el ciclo de cambio desde el 19) |
| IA dentro del producto | 24, 25, 26 |
| Lanzar y medir | 27, 28 |
| Verificar y revisar | Todos: cada módulo enseña una forma de comprobar lo que entrega la IA; a fondo en 02, 07, 19 y 26 |

Ciclo de entrega, simulaciones por módulo y plan de medición: `docs/simulaciones.md`.

## Casos en espiral

Los 8 casos y su detalle están en `docs/brief.md`. Mismos módulos, otro producto; cada caso recorre los 29 módulos con distinta profundidad.

- La persona elige por cuál caso inicial empezar (1 Landing, 2 Automatización, 3 Website). Los intermedios (4 Dashboard, 5 Web app) se abren al terminar un caso inicial; los avanzados (6 App, 7 Agente, 8 Juego), al terminar uno intermedio. Es la única puerta: dentro de un caso nada se bloquea.
- Al entrar a cada módulo de un caso nuevo: «¿Ya lo sabes?» (3 preguntas con la escena del caso). Si aprueba, repaso de 5 minutos y salta al lab y a construir.
- Cada caso tiene 2 o 3 módulos de giro que enseñan algo nuevo; se fijan en la fase C (`docs/casos.md`).

**Tu proyecto:** cada caso define sus piezas en `shared/content.ts`; el componente es uno solo.

## Taller

Una página por herramienta, siempre abierta, con 4 pestañas:

| Pestaña | Contenido |
| --- | --- |
| Ficha | Qué es, límites gratis, cómo crear la cuenta, fecha de verificación, nivel de dominio (Equipado, Usado, Combinado, Automatizado) |
| Aprende | Micro-lecciones de la herramienta independientes del caso (básico, intermedio, trucos) |
| Conexiones | Mapa animado de con qué se conecta y recetas que combinan herramientas |
| Mis plantillas | Plantillas propias: desde cero, desde una base o «Guardar como plantilla» desde un caso; se exportan |

| Familia | Plantilla | Exporta |
| --- | --- | --- |
| Chat con IA | Prompt con sus 6 piezas y variables | Markdown |
| Datos | Estructura de tabla | CSV |
| Automatización | Flujo: disparador, pasos, decisiones | Markdown |
| Construir con IA | Contexto del proyecto (CLAUDE.md, PRD corto) | Markdown |
| Publicar | Checklist de deploy y variables sin valores | Markdown |

Las plantillas nunca guardan claves, contraseñas ni datos de terceros; el editor avisa si detecta algo con forma de clave.

## Repaso

| Forma | Qué hace | Dura |
| --- | --- | --- |
| Repaso del día | Mezcla lo que toca refrescar, lo fallado y módulos anteriores; termina con «listo por hoy» | 3 a 5 min |
| Por habilidad | Práctica de una habilidad con preguntas de todos los casos hechos | 5 a 10 min |
| Por herramienta | Desde el taller | 3 a 5 min |
| Glosario | Término, definición corta, ejemplo del caso y enlace a donde se aprendió | Libre |
| Volver a una lección | Modo repaso, sin afectar el avance | Libre |

Mapa «Lo que sé»: las habilidades con su nivel; las que no se practican hace tiempo muestran «para refrescar», sin perder nivel.

## Navegación

Barra inferior en celular (a un lado en computadora): **Camino, Repaso, Taller, Expediente**. Se esconde durante una lección.

Dentro de un caso nada se bloquea: el camino recomienda el orden; un módulo dice «vas a usar Sheets» y enlaza a su ficha.

## Sesión en varios dispositivos

La sesión anónima por cookie no pasa del celular a la computadora. Hace falta un código corto para continuar en otro dispositivo, sin contraseña, antes de guardar plantillas.
