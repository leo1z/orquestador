# Plan maestro

Versión viva y editable: [Orquestador IA 101 — Plan maestro](https://claude.ai/artifact/X7ZmZFA2LanboTWp4y9fCW). Si este archivo y el doc difieren, manda el doc; actualiza este archivo cuando cambie algo importante.

## Qué queremos lograr

Que una persona sin experiencia técnica aprenda a orquestar IA, desarrollo y UX/UI para automatizar procesos y construir productos digitales, desplegarlos y lanzarlos. No buscamos que sepa todo a fondo, sino qué pedir, a qué herramienta y cómo verificar lo que recibe.

Sabremos que funcionó si cada persona que termina tiene una URL pública funcionando, su repositorio en GitHub y su plan de campaña; puede escribir un PRD y un prompt de construcción que otra persona o una IA ejecuta sin preguntar; explica qué hace cada pieza de su sistema; y no pagó nada para llegar ahí.

## Para quién

Primero pasantes y equipo Digital de OPSA Marketing; preparado para abrirse a cualquiera con el link. Personas sin suscripciones de pago, que aprenden en español y en sesiones cortas.

## Casos (plantillas personalizables)

Al elegir caso, la persona responde el lienzo de 5 preguntas: para quién es, qué problema resuelve, qué datos maneja, cómo sabrá que funcionó y quién lo prueba. El lienzo es guiado: cada pregunta trae cómo personalizarla, para qué sirve, la respuesta del ejemplo de referencia y 3 o 4 sugerencias que se eligen y se editan (`canvas` de cada caso en `shared/content.ts`). Antes del lienzo, la pantalla explica el caso: qué se construye, cómo lo usa la gente, quién lo usa, la mecánica que no cambia y qué se personaliza (`brief`). Un caso nuevo debe traer su `brief` y su `canvas`.

| Caso | Plantilla | Ejemplo de referencia | Orden |
| --- | --- | --- | --- |
| A · Mi emprendimiento | Catálogo, pedidos y seguimiento para un negocio pequeño | Repostería por encargo que hoy recibe pedidos por WhatsApp | 1 · piloto |
| B · Copiloto de estudio | Materias, apuntes y entregas con asistente sobre tus apuntes | Una materia de la universidad | 2 |
| C · Mi club o comunidad | Actividades, asistencia y recursos de un grupo | Club de lectura | 3 |
| D · Organizador de mi semana | Tareas, hábitos y metas con resumen diario | Resumen por Telegram | 4 |
| E · Pasaporte de evento | Visitar o comprar desbloquea algo | Chaqueta de jean con pines | 5 |
| F · Agente de contenido | Contenido mensual para una marca real | Café con calendario de 4 semanas | 6 |

El piloto cambió en diciembre de 2026: un caso útil para la vida real de la persona (trabajo, negocio, estudio o hobby) que toca todos los módulos. WhatsApp se usa con enlaces `wa.me`, sin API; los avisos al dueño van por Telegram o correo.

## Módulos

29 módulos en 7 fases (00 a 28; el 18 «Trabajar en local» y el 23 «Operar en producción» se agregaron el 4 dic 2026); el detalle aprobado vive en el doc «Currículo propuesto» y la lista en `shared/content.ts`. Cada módulo tiene 5 pasos: Concepto, Ejemplos, Lab, Refuerzo y Aplicar al caso.

- **F0 Arranque (configurar y experimentar):** 00 El orquestador y el kit gratis · 01 Cómo funciona una IA · 02 Pedirle bien a una IA · 03 Lo que puedes construir con IA
- **F1 Pensar y definir:** 04 Entender el problema · 05 Propuesta de valor y brief · 06 Lógica y flujos · 07 MVP, alcance y criterios · 08 PRD
- **F2 Diseñar:** 09 UX · 10 UI · 11 Guía de Look and Feel
- **F3 Entender la técnica:** 12 Cómo funciona la web · 13 Datos · 14 Arquitectura y TRD
- **F4 Construir:** 15 Context engineering · 16 Git y GitHub · 17 Construir con IA · 18 Probar y depurar · 19 APIs, webhooks y secretos · 20 Automatización con nodos · 21 Deploy
- **F5 IA en el producto:** 22 RAG · 23 Agentes y loops · 24 Evals, costos y seguridad
- **F6 Lanzar:** 25 Campaña y plan de contenido · 26 Medir e iterar

## Roadmap

| Etapa | Alcance | Gate para avanzar |
| --- | --- | --- |
| 0 · Fundaciones | PRD, TRD, design system, base desplegada con sesión, caso y expediente | Desplegado en workers.dev y probado en celular |
| 1 · Arranque y pensar | Módulos 00–08 con el caso A, portando el OPSA AI Lab y el kit de herramientas | 1 o 2 pasantes completan 00–08 sin ayuda |
| 2 · Diseñar | Módulos 09–11 | — |
| 3 · Técnica y construir | Módulos 12–21 | — |
| 4 · IA y lanzar | Módulos 22–26, Project Studio, panel de instructor, correo con código y cohortes | El caso A llega de 00 a 26 a una URL desplegada y su campaña |
| 5 · Abrir casos | B, C, D, E y F, uno a la vez | — |

## Referencias

- Sistema de diseño: https://claude.ai/artifact/DQKkAauu4RjG64y2jWmSfP
- Pantallas clave (lienzo): https://claude.ai/artifact/G9ErEsGrKJPbdSAaUoVPUA
- Kit de herramientas gratis, paso a paso: https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi
- UI 101 (referencia de lab): https://claude.ai/artifact/WqrcVGHz7pUzUfP2Y7AL1Q
- OPSA AI Lab, Problem Solving Studio: https://claude.ai/artifact/BkRd5Ps5YRNQvpWf3ADfYq
- OPSA AI Lab, Case Studio: https://claude.ai/artifact/W37HzkQBx3Bwz3A7FLzVcP
- Prompt Forge (base del módulo 09): https://claude.ai/artifact/4yXTARc4QEVydQmgCziHoy

Estos enlaces abren con la cuenta de Leo en claude.ai.
