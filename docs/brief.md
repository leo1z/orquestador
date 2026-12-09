# Product Brief · Orquestador IA 101

Estado: aprobado para fase A · Dueño: Leo Borjas · 9 dic 2026
Reemplaza a `plan.md` y `PRD.md`. Si algo de otro doc contradice este, manda este.

## En una frase

Una academia web en español donde una persona sin experiencia técnica construye productos digitales reales con IA, desde una landing hasta un juego, y aprende a orquestar las herramientas para hacerlo: qué pedir, a qué herramienta y cómo verificar lo que recibe.

## Problema

Quien entra a un equipo de marketing o emprende usa la IA de forma suelta: pide cosas vagas, no sabe qué herramienta sirve para qué y no logra convertir una idea en un producto publicado. Los cursos que existen enseñan una herramienta a la vez, asumen que la persona programa o se quedan en videos y quizzes que se responden de memoria.

## Para quién

| Quién | Cómo es | Qué necesita |
| --- | --- | --- |
| **Persona que aprende** (pasantes y equipo Digital de OPSA Marketing, y cualquiera con el link) | Sin experiencia técnica, aprende en español, sobre todo en el celular, en sesiones cortas y sin pagar suscripciones | Saber dónde está y qué sigue, practicar sin miedo a romper, tener ayuda a mano y terminar con algo que pueda mostrar |
| **Instructor** (Leo) | Acompaña cohortes de pasantes | Ver el avance de cada persona, detectar atascos y comentar entregables |

## Qué promete

Al terminar un caso, la persona tiene:

- Un producto funcionando en una URL pública, con su repositorio y su campaña de lanzamiento.
- Un expediente con sus entregables (brief, PRD, flujos, diseño, TRD, plan de medición) exportables en Markdown.
- La capacidad de explicar qué hace cada pieza de su sistema y de escribir un pedido que otra persona o una IA ejecuta sin preguntar.
- Todo hecho con cuentas gratis.

## Cómo funciona

1. **Base de lanzamiento** (antes del 00): diagnóstico, cuentas mínimas, primera victoria con IA y seguridad.
2. **Elige un caso** de los 8 y lo personaliza con algo real suyo.
3. **Recorre 29 módulos en 7 fases.** Cada módulo sigue el mismo arco: escena (la situación a la vista), ver cómo se resuelve, probar con ayuda, hacerlo sola, reflexionar y aplicar al caso.
4. **Guarda el entregable** en su expediente.
5. **Repasa** lo aprendido con repaso espaciado y glosario.
6. **Consulta el Taller** para cada herramienta: para qué sirve, cuánto cuesta (con fecha) y cómo se crea la cuenta.

## Principios que no se negocian

- **Aprender decidiendo, no memorizando.** Cada concepto es una regla que decide un resultado visible: la persona actúa sobre un objeto, ve la consecuencia y el error tentador falla de verdad.
- **El contexto siempre a la vista.** Ninguna pregunta sin escena ni sin haberse enseñado antes; pistas, glosario y guía del módulo siempre a mano.
- **Verificar siempre.** Nada que entregue la IA se da por bueno sin comprobarlo: criterios probados a mano, datos trampa, vista previa en el celular, una segunda IA que revisa con rúbrica, prueba con personas y saber cuándo pedir a un experto. Es la habilidad 12 y cruza todos los módulos.
- **Celular para aprender, computadora para construir.** Las lecciones, el repaso y la F0 a F3 se hacen en el celular; construir y publicar (15 a 23) piden computadora, y la Base lo avisa desde el diagnóstico.
- **La IA va donde aporta.** Los 8 productos llevan IA, pero en el 05 cada persona decide qué parte resuelve la IA y qué parte basta con una regla o una plantilla, y lo justifica.
- **Gratis.** Todo lo obligatorio funciona con cuentas gratuitas.
- **Cero relleno.** Nada de texto genérico, cifras inventadas ni decoración (ver `diseno.md`).
- **Información con fecha.** Precios, planes y pasos de herramientas llevan fuente y fecha de verificación; si vencen, se marcan en revisión.
- **Privacidad y riesgo desde el inicio.** No guardamos claves de API, contraseñas ni datos sensibles de terceros. La clave de Gemini vive solo en el navegador de la persona. Con planes gratis de IA se usan solo datos inventados (el plan gratis de Gemini puede usar lo que se le envía para mejorar sus productos): los casos 2 (clínica) y 6 (gastos) trabajan con pacientes y recibos de ejemplo. Login y pagos, solo con servicios gestionados. Un agente solo lee; cualquier cambio lo aprueba una persona. Todo lo publicado tiene tope diario de uso de la IA. Lo generado con IA se revisa por derechos de autor y se avisa que se usó IA.
- **Accesible.** Contraste 4.5:1, áreas táctiles de 44 px, estado nunca solo por color.

## Los 8 casos

Van de más fácil a más difícil. Todos recorren los 29 módulos; lo que cambia es la profundidad de cada uno. Todos tienen IA donde aporta (ver principios). El ejemplo es una referencia: cada persona lo cambia por algo suyo.

| # | Producto | Ejemplo de referencia | IA dentro del producto | Qué aprende nuevo |
| --- | --- | --- | --- | --- |
| 1 | Landing page | La repostería de Valeria abre pedidos de Navidad: productos, fechas límite y formulario que llena una hoja | Escribe el copy y confirma cada pedido con un mensaje personalizado | Una página, formulario, dominio y deploy |
| 2 | Automatización | Una clínica dental recibe citas por formulario; se agendan en Google Calendar, el paciente recibe confirmación y la doctora un resumen diario por Telegram | Clasifica cada solicitud y redacta el resumen | Flujos con nodos, webhooks, conectar apps |
| 3 | Website | Un restaurante familiar: inicio, menú del día editable, galería, ubicación y reservas por WhatsApp | Describe los platos y los traduce para turistas | Varias páginas, SEO local, contenido editable sin código, analítica |
| 4 | Dashboard | Una marca de ropa que vende por Instagram ve ventas, productos más vendidos y seguidores desde su hoja de ventas | Explica la semana en tres frases y señala lo raro | Datos, métricas, gráficos correctos |
| 5 | Web app | La repostería de Valeria crece: catálogo, pedidos con estados, clientes y panel con login | Sugiere cuánto producir mañana | Base de datos, usuarios, roles y permisos |
| 6 | App para celular | Control de gastos con foto del recibo: categorías, avance del mes y aviso de presupuesto, sin internet | Lee el recibo y lo clasifica | Cámara, uso sin conexión, notificaciones, privacidad de datos sensibles |
| 7 | Agente IA | Asistente de atención de una ferretería: responde con los documentos del negocio, consulta inventario y pasa a una persona cuando no sabe | Es el producto: usa herramientas y se evalúa | Agentes, RAG, herramientas, evals, costos y seguridad |
| 8 | Juego | Simulador de un puesto de baleadas durante 7 días: compras, precios, clientes y eventos | Crea clientes con personalidad y los eventos de cada día | Estado, reglas, economía, balance y tabla de líderes |

Alternativas guardadas: ruta de un vendedor de campo (caso 6) y trivia en vivo para un evento (caso 8).

**Cómo se abren:** la persona elige por cuál empezar entre los casos de nivel inicial; los más complejos se abren cuando llega su momento.

| Nivel | Casos | Se abre |
| --- | --- | --- |
| Inicial | 1 Landing, 2 Automatización, 3 Website | Desde el inicio |
| Intermedio | 4 Dashboard, 5 Web app | Al terminar un caso inicial |
| Avanzado | 6 App, 7 Agente, 8 Juego | Al terminar un caso intermedio |

El detalle (qué módulos y niveles de habilidad pide cada caso) se fija en la fase C.

**Ruta núcleo y horas.** Cada caso tiene una ruta núcleo (lo mínimo para terminar el producto) y el resto de módulos queda como «Profundiza», que se puede hacer después. En el caso 1 la ruta núcleo son 14 módulos (ver `mapa.md`), unas 18 a 22 horas; el caso completo, unas 40 horas. Los demás casos declaran sus horas al abrirse. Lo primero publicado llega en el módulo 03: una v0 de la landing que se mejora en espiral.

**Piloto:** el caso 1. Es el que hacen todos, se valida de punta a punta en poco tiempo y obliga a que cada módulo tenga su versión ligera. Los otros 7 son solo contenido sobre los mismos módulos y se abren uno a la vez.

## Qué no hacemos

- Pagos o suscripciones dentro de la academia.
- Cursos de una sola herramienta en profundidad.
- Calificaciones formales o certificados.
- Rachas, XP, vidas o puertas tipo metroidvania (ver `juego.md`).
- Videos largos o lecturas sin práctica.

## Cómo sabremos que funciona

| Métrica | Meta |
| --- | --- |
| Personas que completan un módulo sin ayuda | Mayoría, en menos de 90 minutos por sesión, con punto de guardado |
| Personas que publican su v0 en la F0 | Mayoría |
| Personas que terminan la ruta núcleo del caso 1 | Se mide desde el piloto para fijar la meta |
| Acierto en la primera vuelta de cada lección | La mayoría acierta con una pista como máximo; si no, se revisa cómo se enseña |
| Acierto en el repaso del día siguiente | Se mide desde el piloto para fijar la meta |
| Personas que llegan a una URL desplegada | Se mide por caso |
| Entregables comentados por el instructor | Por semana, por cohorte |

## Restricciones

- Operación dentro del plan gratis de Cloudflare (Workers y D1).
- La IA dentro de la academia usa la clave gratis de Gemini de cada persona.
- Producción se despliega sola al hacer push a `main`.

## Fases del proyecto

| Fase | Qué sale | Lista cuando |
| --- | --- | --- |
| A. Product Brief | Este documento | Aprobado |
| B. Sistema de aprendizaje y UX | Arco del módulo, tipos de pantalla, pistas, guía, repaso y plantilla de módulo (regla que decide, error tentador, mecánica, reflexión) | La plantilla se llena sin inventar formato |
| C. Mapa de los 29 módulos | Ficha corta por módulo: objetivo, habilidad, qué produce en cada uno de los 8 casos y requisitos | Cada caso se puede recorrer de punta a punta en el mapa |
| D. UI system | Órbita con los componentes de la fase B | Cada patrón tiene su componente |
| E. Arquitectura | Modelo de contenido, reglas de `check:content` y datos que faltan | Un módulo se escribe solo con contenido |
| F. Piloto | Módulo 00 completo con el caso 1, probado con 3 a 5 personas observando 5 minutos sin ayudar | Lo completan sin ayuda en menos de 90 minutos |
| G. Caso 1 completo | Por módulo: investigación del tema, prototipo en gris de la interacción y construcción | La landing está publicada con su campaña |
| H. Casos 2 a 8 | Solo contenido sobre los mismos módulos | Cada caso termina con su producto |

Hasta cerrar las fases A a E no se escribe código nuevo; solo se corrigen errores.

## Documentos fijos

| Documento | Qué contiene |
| --- | --- |
| `brief.md` | Este documento |
| `mapa.md` | Qué logra cada módulo y qué produce en cada caso |
| Investigación UX/UI (`aprendizaje.md`, `juego.md`, `diseno.md`) | Cómo se enseña y cómo se ve |
| Arquitectura (`TRD.md`, `estructura.md`, `simulaciones.md`, `contenido.md`) | Cómo está construido y cómo se mantiene vigente |
| Módulos (`docs/modulos/NN.md`) | Investigación y prototipo de cada módulo |
| Casos (`docs/casos.md`) | Los 8 casos: nivel, ruta núcleo, privacidad y su contenido en `shared/content.ts` |

## Decisiones

| Fecha | Decisión |
| --- | --- |
| 4 dic 2026 | 29 módulos en 7 fases; 11 habilidades; casos en espiral; Taller y Repaso |
| 7 dic 2026 | Aprendizaje guiado: escena ancla, ver antes de pedir, pistas por niveles, términos que se tocan, guía del módulo |
| 9 dic 2026 | 8 casos de más fácil a más difícil, con IA en cada producto; piloto en el caso 1 |
| 9 dic 2026 | Cada concepto se diseña como regla que decide, con su error tentador (método tomado de Game-Anything) |
| 9 dic 2026 | Abierta para todos con el link desde el piloto; la persona elige por qué caso inicial empezar y los casos complejos se abren por nivel |
| 9 dic 2026 | Sistema de aprendizaje v2 (`aprendizaje.md`) y plantilla de módulo (`modulos/_plantilla.md`): fase B |
| 9 dic 2026 | Mapa de módulos y casos (`mapa.md`): fase C |
| 9 dic 2026 | Auditoría independiente (`auditoria-plan.md`): habilidad 12 «Verificar», ruta núcleo por caso con horas, v0 publicada en la F0, celular para aprender y computadora para construir, datos inventados con IA gratis, la IA va donde aporta |
| 9 dic 2026 | Brief, investigación, arquitectura, módulos y casos son los documentos fijos; los docs sueltos de claude.ai se retiran al consolidarse |

## Preguntas abiertas

- ¿Qué agente de construcción gratis usa la persona en el 17 (AI Studio en modo Build, el CLI gratis de Google u otro) y cuál es el plan B? Se decide en una ficha de `shared/tools.ts` con fecha antes de la fase G; la auditoría confirma que Claude Code no está en el plan gratis.

- ¿Quiénes son las 3 a 5 personas del piloto?

## Material existente para los módulos

Se revisa cada uno cuando toque su módulo (fase G). Abren con la cuenta de Leo en claude.ai.

| Material | Sirve para |
| --- | --- |
| [UI 101 para pasantes](https://claude.ai/artifact/WqrcVGHz7pUzUfP2Y7AL1Q) | Estándar de lab; módulo 10 |
| [Value Proposition Lab](https://claude.ai/artifact/KjyFTZeDGp5u3kmGw1tbdS) | Módulo 05 |
| [Problem Solving Studio](https://claude.ai/artifact/BkRd5Ps5YRNQvpWf3ADfYq) y [Case Studio](https://claude.ai/artifact/W37HzkQBx3Bwz3A7FLzVcP) | Módulos 04 y 06 |
| [Prompt Forge](https://claude.ai/artifact/4yXTARc4QEVydQmgCziHoy) | Módulo 02 |
| [Reto «Orquesta, no generes»](https://claude.ai/artifact/ErZcDxi245BK3kRwptqJTJ) | Reto del módulo 03 |
| [Marco de producto Elysa](https://claude.ai/artifact/2zsL2eRr2iqQ4usyLgtWWZ) y [Diseño de App Finanzas](https://claude.ai/artifact/6BW6BwT6UneHbLeM6PHoCN) | Módulos 06 a 09 y 13 |
| [Guía de arquitectura del Pasaporte Digital](https://claude.ai/artifact/DypPzYnruiNmDXtkbypi8W) | Módulos 12 y 14 |
| [Reporte de analítica Girl Boss Passport](https://claude.ai/artifact/BhbWwp5NLeyfQVMfiNRTDo) | Módulo de medir |
| [Por qué el test está diseñado así](https://claude.ai/artifact/WivVYp5CvP4QgRy9ftnGoU) | Regla: situaciones en lugar de preguntas directas |
| [OPSA MindLab](https://claude.ai/artifact/JhD1q4o92hd2TdF792TwsB) | Diagnóstico de la Base de lanzamiento |
| Laboratorios de [ML](https://claude.ai/artifact/5V1Pm4mibSz8xcH9JN3oaZ), [estadística](https://claude.ai/artifact/BjWUpqmsnQymHwszMNoFJY) y [bioinformática](https://claude.ai/artifact/1Ns8dA54dv8dCouEhTeU6z) | Patrones de lab interactivo |
| [Design System](https://claude.ai/artifact/DQKkAauu4RjG64y2jWmSfP) y [Propuestas de diseño](https://claude.ai/artifact/G9ErEsGrKJPbdSAaUoVPUA) | Fase D |
| [Investigación de aprendizaje guiado](https://claude.ai/artifact/Emxpyt8ob2QJvzThcQiypW) | Fase B |
