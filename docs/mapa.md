# Mapa de módulos y casos

Fase C del Brief, 9 dic 2026. Qué logra cada módulo y qué produce en cada uno de los 8 casos. Los casos están en `docs/brief.md`; cómo se enseña, en `docs/aprendizaje.md`.

**Cómo se lee:** cada caso recorre los 29 módulos. Lo que está en **negrita** es un **giro**: el módulo donde ese caso enseña algo nuevo y va más a fondo. En los demás, la persona repite la habilidad en otro producto (si ya la sabe, «¿Ya lo sabes?» le deja saltar al lab).

**Ruta núcleo:** la columna «Núcleo caso 1» marca los 14 módulos mínimos para terminar la landing (unas 18 a 22 horas). Donde dice «con», el módulo núcleo absorbe una versión corta del otro. Lo demás es «Profundiza». Cada caso define su ruta núcleo al abrirse.

Casos: 1 Landing · 2 Automatización · 3 Website · 4 Dashboard · 5 Web app · 6 App · 7 Agente · 8 Juego.

## Metas y habilidades por módulo

La meta está escrita para cualquier caso. El nivel es el que alcanza en su primer caso; los giros lo suben.

| Módulo | La persona… | Habilidad | Núcleo caso 1 |
| --- | --- | --- | --- |
| 00 El orquestador y el kit | Decide qué herramienta usar para cada necesidad y tiene su kit gratis | Pedir | Sí |
| 01 Cómo funciona una IA | Elige app, modo y función según la tarea y explica por qué una IA inventa | Pedir | Profundiza |
| 02 Pedirle bien a una IA | Arma un pedido con sus 6 piezas y pide la respuesta en Markdown o JSON | Pedir | Sí |
| 03 Lo que puedes construir | Prueba capacidades más allá del chat, elige su caso y publica la v0 de su producto | Pedir y publicar | Sí (v0 publicada) |
| 04 Entender el problema | Escribe el problema como lo vive el usuario, sin la solución | Definir | Sí |
| 05 Propuesta de valor y brief | Dice para quién es, qué gana y por qué elegirlo | Definir | Sí, con 07 |
| 06 Lógica y flujos | Convierte una idea en reglas con sus casos raros | Lógica | Sí |
| 07 MVP y alcance | Decide qué entra en la v1 y cómo se prueba | Definir | Profundiza |
| 08 PRD | Escribe un PRD que otra persona o una IA ejecuta sin preguntar | Definir | Sí |
| 09 UX | Dibuja el recorrido y los wireframes en celular | Experiencia | Sí, con 10 |
| 10 UI | Nombra componentes y pide cambios precisos | Experiencia | Profundiza |
| 11 Look and feel | Define la guía visual y sus assets | Experiencia | Profundiza |
| 12 Cómo funciona la web | Explica el viaje de un dato entre las piezas de su producto | Publicar | Profundiza |
| 13 Datos | Diseña los datos para poder buscarlos y contarlos | Datos | Sí |
| 14 Arquitectura y TRD | Dibuja las piezas y escribe el TRD | Construir | Profundiza |
| 15 Context engineering | Prepara el contexto y las tareas para que una IA construya | Pedir y construir | Sí |
| 16 Git y GitHub | Guarda versiones y vuelve atrás | Construir | Profundiza |
| 17 Prototipar y construir | Construye con IA y valida el prototipo | Construir | Sí |
| 18 Trabajar en local | Corre el proyecto en su computadora y hace un cambio revisado | Entregar | Profundiza |
| 19 Probar y depurar | Prueba casos raros, lee un error y lo arregla o lo reporta | Entregar | Profundiza |
| 20 APIs, webhooks y secretos | Conecta servicios sin exponer claves | Conectar | Profundiza |
| 21 Automatización con nodos | Arma un flujo que corre solo | Conectar | Profundiza |
| 22 Deploy y entornos | Publica con vista previa y producción | Publicar y entregar | Sí |
| 23 Operar en producción | Se entera cuando algo falla y escribe la nota del incidente | Entregar | Profundiza |
| 24 RAG | Hace que la IA responda solo con su información | IA en el producto | Profundiza |
| 25 Agentes y loops | Diseña una tarea que la IA hace en pasos, con aprobación humana | IA en el producto | Profundiza |
| 26 Evals, costos y seguridad | Evalúa la IA con casos, conoce su costo y sus riesgos | IA en el producto | Profundiza |
| 27 Campaña y contenido | Planea y produce la campaña de lanzamiento | Lanzar | Sí |
| 28 Medir e iterar | Mide, reporta y decide la v2 | Lanzar | Sí |

## F0 Arranque (00 a 03)

Igual para todos los casos: es configurar y experimentar con IA. Los ejemplos usan la escena de la Base de lanzamiento y del caso 1. El 03 termina con la elección del caso.

## F1 Pensar y definir

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 04 Problema | Pedidos de Navidad que se pierden en el chat | Citas perdidas y llamadas que interrumpen | Turistas que no encuentran menú ni horario | No sabe qué se vende ni cuándo | Pedidos, stock y clientes en cuadernos | No sabe en qué se le va el dinero | Las mismas preguntas todo el día | **Qué debe aprender el jugador sobre un negocio** |
| 05 Valor y brief | Por qué pedir aquí y no por chat | Qué gana la clínica y qué gana el paciente | Por qué visitar este restaurante | Qué decisión permite el tablero | Qué gana Valeria y su cliente frecuente | Control sin conectar el banco | Respuesta inmediata sin contratar a nadie | Para quién es el juego y qué debe sentir |
| 06 Lógica | Formulario → hoja → confirmación; fecha límite y agotado | **Solicitud → clasificar → agendar → confirmar; choques de horario** | Navegación y reserva | De la hoja de ventas a la métrica | Estados del pedido y pagos | Registro sin conexión y sincronizar | **Cuándo responde, cuándo usa una herramienta, cuándo pasa a una persona** | **Reglas del día: demanda, precio, inventario, eventos** |
| 07 MVP | Una página y un formulario | Un flujo con 3 tipos de cita | 5 páginas | 4 métricas en una vista | Catálogo, pedidos y panel | Registrar, categorías y presupuesto | 10 preguntas frecuentes e inventario | 7 días, 3 eventos y ranking |
| 08 PRD: cómo sabremos que funciona | Pedidos recibidos por la página | Citas confirmadas sin llamada | Reservas desde el sitio | Decisiones tomadas con el tablero | Pedidos sin errores de anotación | Meses con el presupuesto registrado | Preguntas resueltas sin persona | Partidas terminadas y repetidas |

## F2 Diseñar

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 09 UX | Recorrido de una página en celular | Los mensajes que reciben paciente y doctora | Mapa del sitio y navegación | **Jerarquía de información de un tablero** | Flujos de cliente y de administrador | **Flujos de un toque y captura con cámara** | **Conversación: saludo, respuestas, traspaso** | **Bucle de juego y primera partida** |
| 10 UI | Hero, productos y formulario | Plantillas de correo y Telegram | Menú, galería y mapa | Tarjetas de métricas y gráficos | Tablas, estados y formularios | Componentes táctiles y estado sin conexión | Burbujas y respuestas rápidas | Marcador, botones y tarjetas de cliente |
| 11 Look and feel | Guía de la repostería | Tono de la clínica | **Identidad del restaurante en varias páginas** | Colores con significado en datos | Guía de la tienda | Guía de una app personal | Voz y tono del asistente | Estilo visual y sonido del juego |

## F3 Entender la técnica

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 Web | Del formulario a la hoja | Webhook entre apps | **Páginas, dominio y búsqueda (SEO)** | De la hoja al gráfico | Cliente, servidor y base de datos | **PWA, caché y uso sin conexión** | Del mensaje al modelo y de vuelta | Estado en el navegador y puntajes en el servidor |
| 13 Datos | Hoja de pedidos | Citas y pacientes (solo nombre) | Contenido editable: platos y eventos | **Ventas por fecha y producto; métricas calculadas** | **Productos, pedidos, clientes y sus relaciones** | Gastos guardados en el celular | Documentos del negocio e inventario | Estado de la partida y puntajes |
| 14 Arquitectura | Página + hoja + correo | Formulario + flujo + calendario + Telegram + IA | Sitio + contenido editable + analítica | Hoja → tablero | Worker + base de datos + login | App instalable + almacenamiento local | Chat + modelo + documentos + herramienta de inventario | Juego en el navegador + API de puntajes |

## F4 Construir y entregar

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 15 Contexto | Contexto de la landing | Contexto del flujo | Contexto del sitio | Contexto del tablero | Contexto de la web app | Contexto de la app | **Instrucciones y herramientas del agente** | Contexto del juego |
| 16 Git | Repositorio de la landing | Flujo exportado en el repositorio | Repositorio del sitio | Repositorio del tablero | Repositorio con ramas | Repositorio de la app | Repositorio del agente | Repositorio del juego |
| 17 Construir | La landing | El flujo en el editor de nodos | El sitio | El tablero | La web app | La app | El agente | El juego |
| 18 Local | Cambiar un texto y revisarlo | Probar el flujo con datos de prueba | Agregar una página | Agregar una métrica | **Cambio con rama y revisión** | Probar en el celular por la red local | Cambiar una instrucción y comparar | Ajustar una regla y jugar |
| 19 Probar | Formulario con datos raros | Solicitudes ambiguas | Enlaces rotos y SEO | Números que no cuadran | Permisos por rol | Sin conexión y recuperar | Preguntas trampa | **Balance: partidas que siempre ganan o pierden** |
| 20 APIs | Envío del formulario | **Credenciales y webhooks de 4 apps** | Mapa y reservas | API de la hoja | **Login y secretos del servidor** | Notificaciones | API del modelo y del inventario | API de puntajes |
| 21 Automatizar | Aviso de pedido por Telegram | **El producto entero es el flujo** | Aviso al publicar un evento | Reporte semanal automático | Avisos de pedido y stock | Recordatorio de presupuesto | Traspaso a una persona | Reinicio semanal del ranking |
| 22 Deploy | URL pública | Flujo activado en producción | **Dominio propio y vista previa** | URL privada para el equipo | Vista previa y producción con base de datos | App instalable publicada | Agente publicado | Juego publicado |
| 23 Operar | Alerta si el formulario falla | Ejecuciones fallidas | Sitio caído | Datos que no llegan | Errores y logs | Errores en celulares | Respuestas malas y costo diario | Trampas en el ranking |

## F5 IA en el producto

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 24 IA con tus datos | Responde con la información de los productos | Respuestas con las políticas de la clínica | Preguntas sobre el menú | **Explica la semana con los datos** | Asistente con el catálogo | **Lee el recibo de una foto y lo clasifica** | **RAG a fondo con los documentos** | Clientes y eventos con la información del puesto |
| 25 Agentes | Resumen de pedidos del día | **Clasifica y propone horario; una persona aprueba** | Sugerencia de menú semanal | Avisa lo raro | Sugiere cuánto producir mañana | Resumen mensual con consejos | **Agente con herramientas** | **Clientes con personalidad y eventos del día** |
| 26 Evals | 10 confirmaciones revisadas | Clasificación con casos de prueba | Traducciones revisadas | Explicaciones que no inventan números | Sugerencias contra pedidos reales | **Datos sensibles que no salen del celular** | **Evals, inventos e inyección de instrucciones** | Eventos justos y sin contenido ofensivo |

## F6 Lanzar

| | 1 Landing | 2 Automatización | 3 Website | 4 Dashboard | 5 Web app | 6 App | 7 Agente | 8 Juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 27 Campaña | **Campaña de pedidos de Navidad** | Aviso a pacientes | **SEO local y perfil de negocio** | Presentar el tablero al equipo | Lanzamiento a clientes frecuentes | Lanzamiento en redes | Anuncio del asistente | Lanzamiento en redes o en una feria |
| 28 Medir | **Visitas, pedidos y conversión** | Citas confirmadas y ausencias | Visitas y reservas | **Uso del tablero y decisiones** | Pedidos y clientes que vuelven | Personas que lo usan cada semana | Resueltas sin persona y costo por respuesta | Partidas, repeticiones y abandono |

## Giros por caso

| Caso | Giros (dónde va más a fondo) |
| --- | --- |
| 1 Landing | Campaña y medición de conversión (27, 28) |
| 2 Automatización | Lógica de flujos, credenciales de varias apps, el flujo como producto, aprobación humana (06, 20, 21, 25) |
| 3 Website | Varias páginas con una identidad, SEO, dominio propio (11, 12, 22, 27) |
| 4 Dashboard | Jerarquía de información, datos calculados, IA que explica números, medir uso (09, 13, 24, 28) |
| 5 Web app | Relaciones de datos, login y secretos, cambios con rama y revisión (13, 18, 20) |
| 6 App | Flujos de un toque, PWA sin conexión, visión con IA, datos sensibles (09, 12, 24, 26) |
| 7 Agente | Conversación, cuándo usar herramientas, RAG a fondo, agentes y evals (06, 09, 15, 24, 25, 26) |
| 8 Juego | Diseño del juego, reglas, bucle, balance, IA que genera contenido (04, 06, 09, 19, 25) |

## Qué pide cada nivel para abrirse

| Nivel | Casos | Se abre al terminar | Por qué |
| --- | --- | --- | --- |
| Inicial | 1, 2, 3 | — | Nivel 1 y 2 en todas las habilidades |
| Intermedio | 4, 5 | Un caso inicial | Datos con relaciones y cálculos piden nivel 2 en Pedir, Definir, Lógica, Experiencia y Publicar |
| Avanzado | 6, 7, 8 | Un caso intermedio | Sin conexión, agentes y juegos piden nivel 2 en Datos, Construir, Conectar y Entregar |

## Revisión de cobertura

- Los 8 casos tienen una fila en los 29 módulos: cada uno se recorre de punta a punta.
- La habilidad 12, Verificar y revisar, no tiene giro: está en todos los módulos y a fondo en 02, 07, 19 y 26.
- Cada habilidad tiene al menos un giro: Pedir (7), Definir (8), Lógica (2, 7, 8), Experiencia (4, 6, 7, 8), Datos (4, 5), Construir (7), Conectar (2), Publicar (3), Entregar (5), IA en el producto (2, 4, 6, 7, 8), Lanzar (1, 3, 4).
- El caso 1 es el más ligero en 13, 14 y 24 a 26: es intencional, para que el piloto sea corto. Sus giros están en lanzar y medir.

## Pendiente para el caso de cada módulo

Al investigar cada módulo en la fase G, su ficha (`docs/modulos/NN.md`) toma la fila de este mapa como punto de partida y define sus reglas que deciden para el caso 1. Las filas de los otros casos se refinan cuando se abre cada caso (fase H).
