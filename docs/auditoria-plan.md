# Auditoría independiente del plan · Orquestador IA 101

Fecha: 9 dic 2026 · Alcance: `docs/brief.md`, `mapa.md`, `aprendizaje.md`, `estructura.md`, `juego.md`, `simulaciones.md`, `contenido.md`, `labs.md`, `modulos/_plantilla.md`, `shared/content.ts`, `skills.ts`, `tools.ts`, `repaso.ts`; revisión de `src/leccion/Leccion.tsx`, `src/pages/Base.tsx`, `src/modules/m00` (y vistazo a m01, m03).
Método: lectura completa de los documentos, recorrido de la app en local con Playwright a 390×844 (`/`, `/base`, `/modulo/00`: Concepto completo y el inicio de Ejemplos), revisión del código e investigación web con fuentes fechadas (sección 7). No se modificó código ni docs existentes.

---

## 1. Veredicto en 5 líneas

1. La idea central es buena y poco común: enseñar a orquestar con un producto real, ciclo de entrega completo (local, vista previa, producción, operar, medir) y contenido volátil aislado con fecha. Pocos cursos para no técnicos llegan a «operar en producción».
2. Pero el plan es un currículo de *product builder* junior comprimido (29 módulos × 8 casos, unas 40 a 60 h solo el caso 1) para un público sin experiencia que aprende en el celular. Hoy la escala no es realista y la promesa «celular primero» no se cumple en la F4.
3. Falta justo lo que define a un orquestador en 2026: **verificar y juzgar lo que entrega la IA** (no hay habilidad «Verificar» entre las 11), **decidir cuándo *no* usar IA** (el brief obliga a meter IA en todos los productos) y el juicio de riesgo, costo, datos y ética desde el principio, no en el módulo 26.
4. El sistema de aprendizaje v2 está bien fundamentado en papel, pero la app de hoy no lo cumple: no hay escena fija ni pistas por niveles, las pantallas no caben en 844 px y **la respuesta correcta es siempre la primera opción** (un bot que toca siempre la primera saca «5 de 5 a la primera»).
5. Recomendación: antes de la fase D, reducir el caso 1 a una ruta núcleo de unos 12 a 14 módulos, agregar «Verificar» como habilidad transversal, construir algo real en la F0, alinear `shared/content.ts` con los 8 casos y arreglar el motor de preguntas.

---

## 2. Valor y vigencia

Criterio: **evergreen** = sigue sirviendo en 3 a 5 años sin importar la herramienta. **Volátil** = nombres de funciones, planes, pantallas y flujos de una herramienta concreta. La evidencia de volatilidad está en el propio periodo del plan: la capa gratis de Gemini CLI se **reemplazó por Antigravity CLI el 18 de junio de 2026** ([Gemini CLI, cuotas](https://geminicli.com/docs/resources/quota-and-pricing)); el Build mode de AI Studio cambió en mayo de 2026 cómo guarda las claves ([AI Studio Build](https://ai.google.dev/gemini-api/docs/aistudio-build-mode)); la página oficial de límites de Gemini ya no publica los RPM y RPD gratis, solo dice que se vean en AI Studio ([rate limits, actualizada el 28 oct 2026](https://ai.google.dev/gemini-api/docs/rate-limits)).

| Fase | Evergreen | Volátil | ¿Proporción sana? | Comentario |
| --- | --- | --- | --- | --- |
| **Base** | Gestor de contraseñas, 2FA, qué es una API key y cómo se revoca | Pasos de registro de Bitwarden, Google y AI Studio | Sí | Bien aislado en `tools.ts`. El problema es la fricción (ver 5.5), no la vigencia. |
| **F0 (00 a 03)** | Orquestar = qué pedir, a quién y cómo verificar; las IA inventan; especificar con estructura; Markdown frente a JSON | Matriz de funciones de ChatGPT, Gemini y Claude (01); galería de capacidades: Artifacts, Gems, Skills, Connectors, mods, hooks, Claude Code (03) | **No** en 01 y 03 | El **03 es el módulo más volátil del curso** y además enseña funciones de pago (`capabilities.ts`: mods y hooks «Claude Code (Pro), desde octubre de 2026»). El 01 dedica un lab a la *temperature*, que no se puede tocar en las apps de chat que usará la persona: sirve como intuición de «no es determinista», no como control. |
| **F1 (04 a 08)** | Problema sin solución, propuesta de valor, lógica con casos borde, MVP y alcance, PRD que otra persona ejecuta, criterios Given/When/Then | Casi nada | Sí, la mejor fase | Es el núcleo más duradero y lo que más diferencia a un orquestador de alguien que pega prompts. Corresponde a la competencia *Description* del marco AI Fluency ([Anthropic Academy / Coursera](https://coursera.org/learn/ai-fluency-framework-foundations)). |
| **F2 (09 a 11)** | Recorrido, jerarquía, componentes con nombre, contraste y accesibilidad | Herramientas de diseño (Figma, Canva) | Sí | El 11 («guía de estilo en JSON y estructuras de prompt») corre el riesgo de envejecer rápido; el criterio es «tokens de diseño consistentes», no el formato JSON. |
| **F3 (12 a 14)** | Cliente-servidor, el viaje de un dato, datos en columnas y relaciones, piezas de un sistema | Casi nada | Sí, pero **sobredimensionado** | El TRD (14) y el DNS del 12 son de ingeniería. Para no técnicos basta un «mapa de piezas y dónde se puede romper». |
| **F4 (15 a 23)** | Contexto para la IA, versiones y volver atrás, vista previa antes de producción, probar casos raros, secretos fuera del código, alertas | Git por consola, terminal y Node local (18), Make (21), panel de Cloudflare (22), PostHog (23), archivos tipo CLAUDE.md (15) | **Mitad y mitad, con el riesgo concentrado aquí** | El criterio es excelente (coincide con las prácticas de «vibe engineering» de [Willison, 7 oct 2025](https://simonwillison.net/2025/Oct/7/vibe-engineering/): pruebas, plan, control de versiones, vista previa, revisión). Pero **16 y 18 enseñan herramienta**: comandos de git, terminal, `npm`. Para este público el criterio es «puedo volver a una versión que funcionaba» y «lo pruebo en una vista previa antes de publicar», no ramas, conflictos ni terminal. |
| **F5 (24 a 26)** | No confiar en la IA sin evals, costo por uso, inyección de instrucciones, aprobación humana para acciones irreversibles | Tamaño de fragmento y búsqueda semántica (24), detalles de loops (25) | Sí en 26, **no en 24** | Ajustar el tamaño de los fragmentos es trabajo de ingeniería y cambia rápido (las herramientas de *file search* gestionadas lo esconden). Para no técnicos el criterio es «responde solo con mis documentos, cita la fuente y dice “no sé”». |
| **F6 (27, 28)** | Campaña, plan de medición, embudo, decidir la v2 con datos | Herramienta de analítica | Sí | Es el punto fuerte para pasantes de marketing; hoy está al final, cuando ya abandonó la mayoría (ver 5.6). |

**Módulos que enseñan herramienta en vez de criterio:** 01 (matriz de funciones por app), 03 (catálogo de capacidades), 16 (comandos de Git), 18 (terminal y Node), 21 (Make concreto) y 22 (panel de Cloudflare). Arreglo: cada uno se reescribe con la regla que decide como centro («¿cómo vuelvo atrás si se rompe?») y la herramienta como una de las formas de hacerlo, leída de `tools.ts`.

**Datos volátiles fuera del sistema de fichas:** `src/modules/m01/apps.ts` y `src/modules/m03/capabilities.ts` guardan modelos, funciones y planes con la fecha solo en un comentario («Verificado el 3 de diciembre de 2026»). `check:content` no los revisa (`scripts/check-content.ts` solo lee `tools.ts`). Esto incumple `docs/contenido.md`, regla «Volátil: vive solo en las fichas». Además, `Make` en `tools.ts` no tiene `pricing`, aunque su plan gratis decide si el caso 2 es viable (hoy: **1,000 créditos al mes, 2 escenarios activos y 15 minutos como intervalo mínimo**, según [make.com/pricing](https://make.com/en/pricing)). Los precios del kit verificados el 23 nov 2026 vencen el 23 dic 2026, dos semanas después de esta auditoría.

**Hueco de vigencia más grave: no hay camino gratis definido para «construir con IA».** `tools.ts` dice que Claude Code viene con Pro, y la ayuda oficial lo incluye en Pro, Max y Ultra, sin mencionar el plan gratis ([support.claude.com](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-or-max-plan.md)). El 17 y el 18 («agente de código», «terminal guiada») no nombran qué agente gratis usará la persona. Hay candidatos (AI Studio Build mode, con agente, GitHub y deploy, sin precio publicado para el modo; la capa gratis del CLI de Google, que ya cambió de producto este año), pero son justo lo más volátil. Esto se tiene que decidir en una ficha antes de la fase G.

---

## 3. ¿Realmente los equipa como orquestadores?

### 3.1 Mapa de competencias

Fuentes del mapa: marco AI Fluency de Anthropic con Dakan y Feller (*Delegation, Description, Discernment, Diligence*; [curso](https://coursera.org/learn/ai-fluency-framework-foundations)); marco AILit de la Comisión Europea y la OCDE (18 jun 2026; dimensiones: interactuar con la IA, crear con ella, gestionarla y diseñarla, con la ética de forma transversal; [EC](https://education.ec.europa.eu/es/whats-new/news/new-ai-literacy-framework-helps-schools-prepare-learners-for-the-age-of-artificial-intelligence), [resumen](https://digital-skills-jobs.europa.eu/en/latest/research/ailit-framework)); guías de agentes de [Anthropic (19 dic 2024)](https://www.anthropic.com/engineering/building-effective-agents) y [OpenAI](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/); [context engineering de Anthropic (29 sep 2025)](https://anthropic.com/engineering/effective-context-engineering-for-ai-agents); prácticas de [Willison](https://simonwillison.net/2025/Oct/7/vibe-engineering/); y el modelo *Full Stack Builder* de LinkedIn, que reemplazó su programa de APM por *Associate Product Builder*, que junta código, diseño y producto ([Lenny's, 4 dic 2025](https://www.lennysnewsletter.com/p/why-linkedin-is-replacing-pms)).

| Competencia de un orquestador real | Cobertura en el plan | Veredicto |
| --- | --- | --- |
| **Delegar**: qué hace la IA, qué hace una regla fija y qué hace una persona | 00 «qué herramienta para qué» | **Contradicho por el brief.** Anthropic recomienda buscar «la solución más simple posible» y subir complejidad solo cuando hace falta; OpenAI pide validar los criterios antes de construir un agente, y si no se cumplen basta una solución determinista. El brief (sección «Los 8 casos») exige «IA dentro del producto» en todos. En el caso 1 la IA «confirma cada pedido con un mensaje personalizado», algo que una plantilla hace mejor, gratis y sin inventar. Se está enseñando lo contrario del juicio que se quiere formar. |
| **Especificar** (*Description*): pedido, PRD, criterios, contexto | 02, 07, 08, 15 | **Fuerte.** Es lo mejor del plan. |
| **Descomponer el trabajo para un agente**: plan, tareas pequeñas, un cambio a la vez, punto de control | 15 («lista de tareas») y el «ciclo de cambio» de `simulaciones.md` | **Parcial.** Existe como ciclo, pero no como habilidad con niveles ni como regla que decide en ninguna ficha. |
| **Verificar y revisar el resultado** (*Discernment*) | Disperso: 00 («revisa lo que vuelve»), 19, 26 | **Hueco principal.** La promesa del brief es «cómo verificar lo que recibe», pero no existe la habilidad «Verificar» en `shared/skills.ts`. Un no programador no puede revisar código línea por línea; necesita **estrategias de verificación sin leer código**: criterios de aceptación ejecutados a mano, datos trampa, vista previa en su celular, segunda IA como revisora con una rúbrica y evidencia de uso real (Willison, [6 may 2026](https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering), dice que hoy valora más la evidencia de uso que las pruebas). Es urgente: el 66 % de los desarrolladores pasa más tiempo arreglando código «casi correcto» de la IA y la confianza en su precisión bajó al 29 % ([Stack Overflow 2025](https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here)). |
| **Juicio de costo y riesgo** | 26, casi al final | **Tarde.** La cuota gratis, el consumo sin tope (*denial of wallet*, que subió al 6.º lugar del [OWASP LLM Top 10 2026](https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters)) y qué datos se mandan a un plan gratis se deciden desde la F1. |
| **Seguridad** | Base (claves), 20 (secretos), 26 (inyección) | **Bien en secretos e inyección; falta el código generado.** El 45 % de las tareas resueltas por más de 100 modelos introdujo vulnerabilidades OWASP, sin mejora en modelos más grandes ([Veracode, 30 jul 2025](https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/)). Las filtraciones de claves de servicios de IA subieron 81 % en 2025, y los commits asistidos por un agente de código filtraron el doble que la media (3.2 % frente a 1.5 %) ([GitGuardian, 17 mar 2026](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/)). Hace falta una regla simple: login, pagos y datos de terceros van en servicios gestionados, nunca en código generado desde cero. |
| **Colaborar con personas**: pedir revisión, escribir un *issue*, entregar a un desarrollador, saber cuándo parar | 08 («otra persona ejecuta») | **Falta «saber cuándo parar».** Willison llama «gravemente irresponsable» a construir sin revisar para otras personas cuando hay datos de terceros. El curso no enseña el límite: qué puede publicar sola y qué necesita que revise alguien con experiencia. |
| **Mantener y operar** | 23 | **Bien y poco común.** Falta el después del curso: quién mantiene el producto de Valeria, cómo se rotan las claves, qué pasa cuando la herramienta cambia de plan y cómo se entrega a un cliente. |
| **Ética y derechos** | Solo privacidad y accesibilidad | **Hueco.** No hay derechos de autor de imágenes generadas, avisar que se usó IA (*Diligence*), consentimiento de quien prueba, uso de marcas reales ni sesgo. El AILit los trata de forma transversal. |
| **Adaptarse cuando la herramienta cambia** | `contenido.md`, regla 8 | **Bien diseñado.** Falta que sea una lección con práctica, no solo una regla para quien escribe contenido. |
| **Medir y decidir** | 08, 28 | **Fuerte.** |

### 3.2 Lo que sobra o está sobredimensionado para no técnicos

- **18 Trabajar en local** (terminal, Node, red local): es el mayor punto de abandono previsible y no es necesario para orquestar si hay vista previa en la nube. Pasarlo a optativo o a «profundiza».
- **16 Git** con ramas, conflictos y pull requests: basta con «guardar versión, ver qué cambió y volver atrás» desde la web de GitHub o desde la herramienta.
- **14 TRD** y **12 DNS**: dejar el mapa de piezas y el viaje del dato, sin el documento técnico.
- **24 RAG** con tamaño de fragmento y vecinos, y **25 loops**: para no técnicos alcanza con conectar documentos, pedir citas y probar con preguntas trampa. El loop se entiende con «aprobación antes de actuar».
- **23 Operar** y **25 Agentes** en el caso 1: una landing no necesita nota de incidente ni agente. El mapa ya lo marca como «ligero», pero igual son 2 módulos completos.
- **11 habilidades × 4 niveles × 29 módulos × 8 casos**: el modelo de metas es más fino de lo que se va a poder medir con 3 a 5 personas en el piloto.

### 3.3 ¿Son realistas 29 módulos × 8 casos?

Estimación con las reglas del propio plan (`aprendizaje.md`: 5 lecciones de 5 a 10 min por módulo, más el lab y la construcción; meta de menos de 90 min):

| | Supuesto | Horas |
| --- | --- | --- |
| Caso 1, solo lecciones | 29 × 5 × 7.5 min | ≈ 18 h |
| Caso 1, con lab y entregable dentro de los 90 min | 29 × 75 a 90 min | ≈ 36 a 44 h |
| Caso 1, contando las cuentas, los atascos reales de F4 (local, deploy, conectar) y la espera de las cuotas | +30 a 50 % en 15 a 23 | **≈ 45 a 60 h** |
| Casos 2 a 8 con «¿Ya lo sabes?» | 4 a 6 giros completos + unos 23 módulos de repaso y aplicación (20 a 30 min) | ≈ 15 a 25 h cada uno |
| **Los 8 casos** | | **≈ 150 a 230 h** |

En una pasantía de medio tiempo, el caso 1 completo ocupa de 6 a 8 semanas a 8 h por semana. Primero se llega a algo publicado en el **módulo 22**, después de unas 35 h. Los 8 casos no son una ruta para pasantes; son una biblioteca. El plan tiene que decirlo y diseñar una **ruta núcleo** por caso.

Además, el límite de 90 minutos no es realista en 17, 18, 20 y 22 para alguien que nunca abrió una terminal. La meta debería cambiar a «90 minutos por sesión, con un punto de guardado».

---

## 4. Casos

### 4.1 Problemas de consistencia (antes de cualquier otra cosa)

- **El código no refleja el brief.** `shared/content.ts` todavía tiene los 6 casos viejos (`CaseId = "A"…"F"`: Mi emprendimiento, Copiloto de estudio, etc.). El caso abierto, A, tiene un `brief` de **web app** (catálogo, panel del dueño, stock, ayudante con permisos, asistente y resumen semanal) y sus piezas son «App que funciona», «Asistente del catálogo» y «Resumen semanal». Eso es el **caso 5** del brief, no el caso 1. La pantalla de inicio dice «Arma la tienda de Valeria». El piloto del brief (landing con formulario y hoja) y lo que ve la persona hoy son productos distintos.
- **`docs/casos.md` no existe**, aunque `brief.md` («Documentos fijos») y `estructura.md` lo citan como el lugar donde se fijan los giros.
- **La memoria de producto lo confirma:** la decisión previa era «Mi emprendimiento» como piloto. El cambio a «caso 1 Landing» no se migró al código ni al lienzo (`CASE_A_CANVAS`).

### 4.2 Progresión de dificultad

| Caso | Nivel en el plan | Nivel real estimado | Por qué |
| --- | --- | --- | --- |
| 1 Landing | Inicial | Inicial | Correcto, si la IA dentro es opcional. |
| 2 Automatización | Inicial | **Intermedio** | Cuatro apps con credenciales (formulario, Calendar con OAuth, Telegram, IA), webhooks y choques de horario. En Make gratis entran 2 escenarios activos con 1,000 créditos; un flujo con IA y varios pasos gasta créditos rápido. Además maneja **datos de salud** (ver 4.3). |
| 3 Website | Inicial | Inicial a intermedio | «Contenido editable sin código» pide un CMS o una hoja como fuente, y eso no tiene un camino gratis definido. Dominio propio no es gratis. |
| 4 Dashboard | Intermedio | Intermedio | Correcto. «URL privada para el equipo» pide autenticación: hay que decidir cómo, sin programarla. |
| 5 Web app | Intermedio | **Avanzado** | Login, roles y permisos son lo más riesgoso de generar con IA (Veracode). Con un servicio de autenticación gestionado, sí es intermedio. |
| 6 App PWA | Avanzado | **El más difícil** | Sin conexión con sincronización (resolver conflictos), cámara, notificaciones (en iOS, el push web solo funciona con la PWA instalada) y datos financieros. |
| 7 Agente | Avanzado | Avanzado | Correcto. El riesgo está en la cuota y la seguridad (ver 4.3). |
| 8 Juego | Avanzado | Intermedio a avanzado | Las reglas y el balance son excelentes para aprender lógica. El ranking abre trampas y nombres ofensivos. |

Propuesta de orden: 1 → 3 → 4 → 2 → 8 → 5 → 7 → 6. Otra opción es dejar el 2 en inicial pero sin Calendar ni IA en su ruta núcleo (formulario → hoja → aviso).

### 4.3 Riesgos concretos

- **Datos sensibles mandados al plan gratis de Gemini.** El propio `tools.ts` (AI Studio) advierte: «Lo que envías en el plan gratis puede usarse para mejorar los productos de Google: nada confidencial». Aun así, el caso 2 clasifica solicitudes de pacientes con IA, el caso 6 manda fotos de recibos y el caso 5 usa clientes. Es una contradicción con el principio de privacidad del brief y con la regla de `CLAUDE.md`. Regla necesaria: **en el plan gratis, solo datos inventados o anonimizados**; el caso 2 usa una clínica ficticia y el caso 6 recibos de ejemplo.
- **Cuota compartida por usuarios reales.** Una landing, un agente o un juego publicado que llama a Gemini con la clave gratis de la persona se queda sin cuota con poco tráfico. Además la clave tiene que vivir en el servidor (20), y el tope diario hay que diseñarlo. En el juego, generar los clientes por partida en tiempo real no escala: hay que generarlos antes y guardarlos.
- **El agente con herramientas (7):** inyección de instrucciones desde los documentos, y la acción «consultar inventario» se vuelve «modificar inventario» si nadie limita los permisos. El OWASP 2026 subió *Excessive Agency* al 3.er lugar y recomienda validar cada acción con lógica que no dependa del modelo. Regla: el agente solo lee; cualquier escritura la aprueba una persona (OpenAI pide intervención humana en acciones irreversibles).
- **El ranking del juego (8):** los puntajes que manda el navegador se falsifican y los nombres libres traen contenido ofensivo. Hace falta validar en el servidor y elegir el nombre de una lista o moderarlo.
- **La PWA (6):** «sin internet» más «la IA lee el recibo» es contradictorio: la lectura necesita red. Hay que definir una cola que se procesa al volver la conexión.
- **Dominio propio (3, 22):** cuesta dinero. Choca con «todo gratis»; debe quedar como opcional.

### 4.4 Repetición entre casos

Que cada caso recorra los 29 módulos hace que el PRD, Git, deploy, operar, evals y campaña se repitan 8 veces. «¿Ya lo sabes?» con 3 preguntas de opción múltiple mide reconocimiento, no la capacidad de hacerlo: aprobarlo no prueba nivel 3. Mejor: en un caso nuevo, el módulo que no es giro pide **adaptar el entregable del caso anterior** (nivel 4, «Lo adapto») en 15 a 20 min. Así practica y además se ahorra tiempo.

El hilo de Valeria entre los casos 1 y 5 está bien: el mismo negocio crece y la persona ve por qué cambia la arquitectura.

### 4.5 Desbloqueo por nivel

Abrir el intermedio «al terminar un caso inicial» significa unas 45 h antes de ver el dashboard. Para el público abierto (una persona de marketing que viene por el agente) es una barrera, y contradice la apertura de «abierta para todos con el link». La justificación de `mapa.md` es por habilidades («piden nivel 2 en Datos, Construir…»), así que la puerta debería ser por **habilidades y módulos previos**, no por casos completos: por ejemplo, el caso 7 se abre con 13, 20 y 24 en nivel 2. También se puede dejar todo abierto con un aviso: «este caso supone que ya sabes X; ¿hacer el repaso de 10 min?».

---

## 5. Interactividad y experiencia

### 5.1 El sistema v2 frente a la evidencia

| Pieza de `aprendizaje.md` | Evidencia | Juicio |
| --- | --- | --- |
| Escena fija (aprendizaje anclado) | Sólida para transferir a la práctica | Bien. |
| Regla que decide con su error tentador | Coherente con aprender del error y con la retroalimentación explicada | **La mejor idea del sistema**, si el error es de verdad tentador (ver 5.2). |
| Ver, probar, hacer (ejemplo resuelto y retiro de la ayuda) | El efecto del ejemplo resuelto es robusto en novatos; con más dominio se invierte (*expertise reversal*) | Bien para el primer caso. En los casos 2 a 8 hay que quitar los ejemplos resueltos de los módulos que no son giro. |
| Pistas por niveles; la 3 manda la pregunta al repaso | Las IA que dan pistas en vez de respuestas no dañaron el aprendizaje; las que daban respuestas sí: en el examen sin IA, el grupo con GPT sin restricciones sacó **17 % menos** que el control ([Bastani et al., Wharton](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/)) | Bien. Implica además usar la Gemini integrada como **tutor que da pistas**, no como dadora de respuestas. |
| Repaso espaciado con cajas de Leitner | Práctica de recuerdo espaciada: muy robusta | Bien la mecánica. Los ítems de `repaso.ts` son, en su mayoría, **definiciones** («¿Cómo se llama eso?», «¿Qué pieza del prompt es?»): vocabulario, no decisiones de orquestador. |
| Gamificación útil, sin rachas ni XP | Efectos pequeños y positivos ([Sailer y Homner, 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)); la motivación interna depende de autonomía, competencia y relación | Bien argumentado. La pieza social (cohorte, demo day, instructor) es la más potente y la que menos diseño tiene. |

### 5.2 Lo que se vive hoy en la app (recorrido a 390×844)

- **La respuesta correcta siempre va primero.** `src/leccion/Leccion.tsx` no baraja las opciones; solo `src/pages/Repaso.tsx` tiene `barajar`. En `src/modules/m00/Steps.tsx` las 5 preguntas del Concepto tienen la correcta en la primera posición, y suele ser la más larga y específica («En datos: una hoja de Google Sheets o una base de datos» frente a «En Figma»). Un script que tocó siempre la primera opción terminó con «5 de 5 a la primera». **La métrica del brief, «acierto en la primera vuelta», hoy no mide nada.**
- **Los distractores no son errores tentadores.** «Cloudflare» para escribir la descripción de un pastel o «Gemini» para guardar versiones nadie lo elegiría. El error tentador real del 00 sería «la IA del chat guarda mis pedidos» (y ese sí está bien resuelto en el Compara de la hoja contra la IA, que cuenta 9 cuando son 10: es la mejor pantalla vista).
- **Las pantallas no caben.** Las pantallas 3 a 5 del Concepto del 00 miden de 1,102 a 1,166 px de alto en un viewport de 844. El teléfono simulado empuja las opciones debajo de la barra de «Comprobar» y la tercera opción no se ve sin desplazar. Incumple la regla móvil 3.
- **No hay escena fija ni pistas por niveles.** El motor tiene una sola `pista` de texto (solo en las pantallas `libre`), no hay botón «Pista» junto a «Comprobar» ni campo `ensena`. Es esperable antes de la fase D, pero **`check:content` no revisa ninguna** de las 5 reglas que `aprendizaje.md` le asigna: solo revisa vencimientos de `tools.ts`. Y `ItemRepaso` no tiene campo de escena, aunque la regla 7 y la lista de `check:content` lo exigen.
- **Base y 00 se repiten.** La Base tiene «Un pedido recorre tu kit» (5 estaciones con chat, hoja, automatización, GitHub y Cloudflare) y el Concepto del 00 vuelve a armar los mismos 5 huecos con las mismas herramientas. Son dos vueltas al mismo contenido antes de la primera pregunta nueva.
- **Fricción en la Base.** Antes de la «primera victoria» con Gemini, la persona tiene que crear el gestor de contraseñas, instalar la extensión y la app, e instalar una app de autenticación. Es la decisión de seguridad correcta, pero el orden castiga: la victoria debería ir primero y el endurecimiento justo después.
- **Bien:** el diagnóstico de la Base es honesto («Del 15 al 23 vas a necesitar una computadora»), la retroalimentación explica el porqué en cada opción, el sonido viene apagado por defecto y no hubo errores de consola.

### 5.3 ¿Hacen de verdad o solo simulan?

Contando la tabla «Real» de `simulaciones.md`: de 29 módulos, **11 de F1 a F3 (04 a 14) no tocan ninguna herramienta real**, salvo el SQL en el navegador del 13. La práctica real se concentra en la Base, 01 a 03 y 16 a 24. El riesgo es formar orquestadores para un mundo simulado, donde la IA (`ChatSimulado`) responde de forma limpia y predecible. **La competencia que más falta (juzgar el resultado real de una IA) solo se aprende con resultados reales, que son variables e imperfectos.** La Gemini integrada ya existe (`src/lib/gemini.ts`): cada módulo de F1 a F3 podría generar un borrador real (el problem statement, un flujo, un wireframe en texto) para que la persona lo juzgue con una rúbrica y lo corrija.

### 5.4 ¿Todo termina siendo elegir opciones?

Sí, ese es el riesgo. De los 12 tipos de pantalla, 7 son de selección (elige, predice, por qué, completa con opciones, ordena, encuentra el error, explora). En el Concepto del 00, 5 de 9 pantallas son opción múltiple y la única de producción es `libre`. La plantilla de módulo no exige ningún paso de **producción** (escribir el pedido, redactar el criterio, nombrar el componente) antes de «Construye». Para un orquestador, escribir es la habilidad. Propuesta: cada lección cierra con al menos una pantalla de producción breve, que la Gemini de la persona evalúa con una rúbrica y que se puede saltar si no hay clave.

### 5.5 Carga en el celular

- Unas 870 a 1,740 pantallas de lección por caso (29 × 5 lecciones × 6 a 12 pantallas), más los labs.
- Los labs de 01 a 03 piden **copiar en una app de IA, ir, volver y pegar**: en el celular eso son cuatro cambios de app por intento. La Gemini integrada lo evita.
- **La F4 no es de celular**, y el brief lo vende como «celular primero, funciona igual en computadora». Hay que elegir: declarar que la F4 pide computadora (como ya dice la Base) o diseñar una ruta solo con navegador (agente de construcción en la nube, editor web de GitHub, panel de despliegue). Esa ruta igual sería incómoda en un teléfono.
- **Idioma:** según el contexto del proyecto, los pasantes no dominan inglés. GitHub, Cloudflare, Make, los errores de consola y los agentes están en inglés. «Inglés para nombrar» no alcanza: hace falta una ayuda transversal para pedirle a la IA que traduzca una pantalla o un error a partir de una captura (y conecta con `contenido.md`, regla 8).

### 5.6 Motivación y abandono

Los cursos abiertos y a ritmo propio tienen tasas de finalización bajas que no mejoraron en 6 años de datos de edX ([Reich y Ruipérez-Valiente, Science, 2019](https://tsl.mit.edu/research/the-mooc-pivot/)). El diseño actual pone el valle motivacional en el peor lugar: **de unas 4 a unas 35 h sin un producto real**, con 11 módulos de planificación seguidos. La sensación de competencia que pide SDT llega tarde. Los dos antídotos con más evidencia son el acompañamiento en cohorte (que el brief ya tiene: instructor y entregables comentados) y una victoria visible temprano: **publicar una v0 fea en la F0** y mejorarla en espiral. La pieza «Tu proyecto que se arma» es buena, pero hoy muestra piezas de documentos, no un producto que se pueda abrir.

---

## 6. Top 10 recomendaciones priorizadas

| # | Recomendación | Impacto | Esfuerzo | Qué cambia |
| --- | --- | --- | --- | --- |
| 1 | **Alinear el código con el brief antes de la fase D.** Pasar `CASES` a los 8 casos (ids 1 a 8, nivel y canvas), reescribir el brief y las piezas del caso 1 como landing (no como web app) y crear `docs/casos.md`. | Alto | Bajo | `shared/content.ts`, `docs/casos.md` (nuevo), `CLAUDE.md` (estado) |
| 2 | **Arreglar el motor de preguntas.** Barajar las opciones en `Leccion.tsx`, igualar el largo de las opciones, reescribir los distractores como errores tentadores reales y que `check:content` revise de verdad `ensena`, las 3 pistas, `porque` en todas las opciones, la escena en el repaso y que ningún módulo tenga la correcta siempre en la misma posición. Agregar `escena` a `ItemRepaso`. Sin esto, la métrica de la primera vuelta del piloto no sirve. | Alto | Bajo | `src/leccion/Leccion.tsx`, `scripts/check-content.ts`, `shared/repaso.ts`, `src/modules/m00`, m01, m02, m03, m06 |
| 3 | **Crear la habilidad 12, «Verificar y revisar», transversal.** Con estrategias sin leer código: criterios Given/When/Then probados a mano, datos trampa, vista previa en el celular, segunda IA revisora con rúbrica, evidencia de uso con 3 personas y «cuándo pedir revisión a un experto». La plantilla de módulo gana el campo «¿Cómo compruebo que el resultado está bien?» y cada «Construye» termina con una verificación. | Alto | Medio | `shared/skills.ts`, `docs/estructura.md`, `docs/modulos/_plantilla.md` (secciones 1, 6 y 7), `docs/mapa.md` |
| 4 | **Cambiar «IA dentro de todo producto» por «decide si lleva IA».** Nuevo principio en el brief: primero la regla fija y después la IA solo donde agrega valor (texto libre, clasificar lo ambiguo, resumir). En el 05 y el 07, una regla que decide: «¿una plantilla o una regla lo resuelve? Entonces no lleva IA». En el caso 1, la confirmación pasa a ser una plantilla y la IA queda en el copy o como asistente opcional. | Alto | Bajo | `docs/brief.md` («Los 8 casos», «Principios»), `docs/mapa.md` (F5 del caso 1), fichas 05, 07 y 24 |
| 5 | **Definir una ruta núcleo por caso** (en el caso 1, unos 12 a 14 módulos: 00, 02, 04, 05 y 07 fusionados, 06, 08, 09 y 10 fusionados, 13, 15, 17, 22, 27 y 28) y marcar el resto como «Profundiza». Publicar el presupuesto de horas por caso y cambiar la meta a «90 min por sesión con punto de guardado». | Alto | Medio | `docs/mapa.md` (columna núcleo u optativo), `docs/brief.md` («Cómo sabremos que funciona»), `CLAUDE.md` (definición de terminado) |
| 6 | **Construir y publicar una v0 en la F0.** El 03 deja de ser una galería de capacidades y termina con la landing v0 de la persona generada con IA y publicada (artifact compartible o constructor gratis en la nube). Las fases F1 a F4 la mejoran en espiral: problema, diseño, datos, despliegue propio. Cambia la motivación y da algo real que verificar desde la semana 1. | Alto | Medio | ficha 03, `docs/mapa.md` (F0), `docs/simulaciones.md` (ciclo de entrega: etapa 0), `shared/content.ts` (pieza 03) |
| 7 | **Ser honestos con el dispositivo y resolver el «construir gratis».** Cambiar el principio a «celular para aprender, computadora para construir (15 a 23)» y decidir en `tools.ts` qué agente de construcción gratis se usa, con ficha, fecha y plan B. Pasar el 18 (local) a optativo y dejar el 16 en «guardar, comparar y volver», sin ramas ni consola. | Alto | Medio | `docs/brief.md` («Principios»), `shared/tools.ts`, fichas 16, 17 y 18, `src/pages/Base.tsx` (diagnóstico) |
| 8 | **Adelantar el juicio de datos, costo, riesgo y ética a la F0 y la F1.** Reglas: «en planes gratis solo datos inventados o anonimizados» (los casos 2 y 6 usan negocios ficticios); «login, pagos y datos de terceros solo con servicios gestionados»; «el agente solo lee, las escrituras las aprueba una persona»; tope diario de cuota en todo producto publicado. Agregar a 26 y 27 derechos de autor de lo generado, avisar del uso de IA y consentimiento de quien prueba. | Alto | Medio | `docs/brief.md` («Privacidad»), `docs/mapa.md` (filas de 02, 06, 20, 24 y 26 de los casos 2, 5, 6 y 7), fichas 01, 05 y 26 |
| 9 | **Más práctica real y de producción, menos opción múltiple.** Cada módulo de F1 a F3 incluye «Hazlo de verdad»: la Gemini integrada genera un borrador real del entregable y la persona lo juzga con una rúbrica y lo corrige. Cada lección cierra con una pantalla de producción. Los ítems del repaso pasan de definiciones a decisiones en una escena («Valeria recibió esto de la IA: ¿lo publica?»). La Gemini integrada se usa como tutor que da pistas, no respuestas. Agregar la ayuda transversal «traduce esta pantalla o este error». | Alto | Medio a alto | `docs/aprendizaje.md` (tipos de pantalla: «Produce» y «Juzga»), `docs/modulos/_plantilla.md`, `shared/repaso.ts`, `docs/simulaciones.md` (columna «Real») |
| 10 | **Desbloquear por habilidad y aislar lo volátil.** La puerta de los casos 4 a 8 se abre por módulos o habilidades previas, no por casos completos; «¿Ya lo sabes?» se reemplaza por «adapta tu entregable anterior». Mover `m01/apps.ts` y `m03/capabilities.ts` a fichas con `verifiedOn` revisadas por `check:content`; agregar `pricing` a Make; sacar mods, hooks y Claude Code de la ruta núcleo. Unir la Base y el Concepto del 00 para no repetir el kit, y poner la primera victoria con Gemini antes del endurecimiento de seguridad. | Medio | Bajo a medio | `docs/estructura.md` («Casos en espiral»), `docs/mapa.md` («Qué pide cada nivel»), `shared/tools.ts`, `scripts/check-content.ts`, `src/pages/Base.tsx`, ficha 00 |

Lo que está bien y no hay que tocar: la separación entre habilidades, casos y herramientas (`estructura.md`); el aislamiento de lo volátil con fecha y vencimiento (`contenido.md`); el ciclo de entrega con vista previa y operación (`simulaciones.md`); la gamificación sin rachas ni XP (`juego.md`); la regla que decide con su error tentador como unidad de diseño (`aprendizaje.md`); y la F1 completa.

---

## 7. Fuentes

Marcos y guías
- Anthropic Academy, *AI Fluency: Framework & Foundations* (4D: Delegation, Description, Discernment, Diligence; Dakan y Feller). https://coursera.org/learn/ai-fluency-framework-foundations (consultado el 9 dic 2026)
- Comisión Europea y OCDE, *AI Literacy Framework* (AILit), presentado el 18 jun 2026. https://education.ec.europa.eu/es/whats-new/news/new-ai-literacy-framework-helps-schools-prepare-learners-for-the-age-of-artificial-intelligence · resumen: https://digital-skills-jobs.europa.eu/en/latest/research/ailit-framework
- Anthropic, *Building effective agents*, 19 dic 2024. https://www.anthropic.com/engineering/building-effective-agents
- Anthropic, *Effective context engineering for AI agents*, 29 sep 2025. https://anthropic.com/engineering/effective-context-engineering-for-ai-agents
- OpenAI, *A practical guide to building agents* (página fechada el 15 ene 2026). https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/
- OWASP Top 10 for LLM Applications 2026 frente a 2025 (Cloud Security Alliance, 21 oct 2026). https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters

Práctica profesional
- Simon Willison, *Vibe engineering*, 7 oct 2025. https://simonwillison.net/2025/Oct/7/vibe-engineering/
- Simon Willison, *Vibe coding and agentic engineering*, 6 may 2026. https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering
- Lenny's Newsletter, *Why LinkedIn is replacing PMs* (Full Stack Builder y Associate Product Builder), 4 dic 2025. https://www.lennysnewsletter.com/p/why-linkedin-is-replacing-pms
- Stack Overflow Developer Survey 2025, 29 jul 2025. https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here
- METR, *Early-2025 AI and experienced open-source developers*, 10 jul 2025 (la página aclara que hay datos más nuevos de febrero de 2026). https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- Veracode, *2025 GenAI Code Security Report*, 30 jul 2025. https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/
- GitGuardian, *State of Secrets Sprawl 2026*, 17 mar 2026. https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/

Herramientas (volátil, consultado el 9 dic 2026)
- Gemini API, rate limits (actualizada el 28 oct 2026). https://ai.google.dev/gemini-api/docs/rate-limits
- Gemini CLI, cuotas y precios (capa gratis reemplazada por Antigravity CLI el 18 jun 2026). https://geminicli.com/docs/resources/quota-and-pricing
- Google AI Studio, Build mode. https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Claude Code con planes Pro o Max (ayuda de Claude). https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-or-max-plan.md
- Make, precios. https://make.com/en/pricing

Aprendizaje
- Bastani et al., *Generative AI without guardrails can harm learning* (PNAS, 2025); resumen de Wharton. https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/
- Reich y Ruipérez-Valiente, *The MOOC pivot*, Science 363(6423), 11 ene 2019. https://tsl.mit.edu/research/the-mooc-pivot/
- Sailer y Homner, *The gamification of learning: a meta-analysis*, Educational Psychology Review, 2020 (ya citado en `juego.md`). https://link.springer.com/article/10.1007/s10648-019-09498-w
- Literatura clásica citada sin enlace: efecto del ejemplo resuelto (Sweller), *expertise reversal* (Kalyuga et al., 2003), aprendizaje anclado (Cognition and Technology Group at Vanderbilt).
