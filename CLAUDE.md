# Orquestador IA 101

Academia web, en español, que enseña a personas sin experiencia técnica a **orquestar herramientas de IA, desarrollo y UX/UI** para automatizar procesos, construir productos digitales, desplegarlos y lanzarlos. Marca: **Antimateria** (de Leo Borjas). Dueño del producto: Leo.

La persona elige uno de **8 casos** (de una landing a un juego, todos con IA dentro; plantilla que personaliza con algo real), lo lleva por **29 módulos en 7 fases** y termina con un proyecto desplegado y su campaña. Todo debe poder hacerse con cuentas gratuitas.

## Lee antes de trabajar

| Documento | Para qué |
| --- | --- |
| `docs/brief.md` | **Product Brief:** qué es, para quién, los 8 casos, principios, métricas, fases del proyecto y decisiones. Manda sobre los demás |
| `docs/TRD.md` | Requisitos técnicos (cómo): stack, datos, API, seguridad |
| `docs/diseno.md` | Sistema de diseño Órbita, reglas anti relleno y personajes |
| `docs/aprendizaje.md` | **Reglas de cómo se enseña (v2):** 8 reglas, regla que decide, arco del módulo, ayudas, tipos de pantalla, móvil, 17 heurísticas, metas y cómo se prueba |
| `docs/mapa.md` | **Mapa:** meta y habilidad de cada módulo y qué produce en cada uno de los 8 casos, con sus giros |
| `docs/casos.md` | Los 8 casos: nivel, estado, datos y privacidad, y qué necesita cada uno para abrirse |
| `docs/auditoria-plan.md` | Auditoría independiente del 9 dic 2026 y sus recomendaciones |
| `docs/modulos/_plantilla.md` | Plantilla de ficha de cada módulo (`docs/modulos/NN.md`) |
| `docs/estructura.md` | **Habilidades, casos en espiral, taller de herramientas, repaso y navegación** |
| `docs/juego.md` | **Gamificación útil:** qué mecánicas sí y cuáles no |
| `docs/simulaciones.md` | **Piezas de simulación, ciclo de entrega (local, vista previa, producción) y simulación por módulo** |
| `docs/contenido.md` | **Contenido vigente:** fichas con fuente, fecha de verificación y vencimiento |
| `docs/labs.md` | Estándar obligatorio de los labs y la ficha de cada módulo |
| `shared/content.ts` | Catálogo de fases, módulos, casos y lienzo: fuente de verdad del contenido |

## Stack

- **Frontend:** React 19 + Vite 8 + TypeScript + Tailwind CSS v4 (`src/`).
- **API:** Hono en Cloudflare Workers (`worker/index.ts`), todo bajo `/api/*`.
- **Base de datos:** Cloudflare D1 (SQLite), migraciones en `migrations/`.
- **Producción:** https://orquestador.leoborjasreyes.workers.dev (se despliega sola al hacer push a `main`).
- **Deploy:** un solo Worker sirve la SPA (assets) y la API. `@cloudflare/vite-plugin` corre ambos en `npm run dev`.
- **IA dentro de la academia:** cada persona usa su propia clave gratis de Gemini (Google AI Studio), guardada solo en su navegador. Nunca pasa por nuestro servidor ni por D1.

## Comandos

```bash
npm install
npm run db:migrate:local   # crea las tablas en la D1 local
npm run dev                # app + API en http://localhost:5173
npm run build              # tsc -b && vite build (debe quedar en verde antes de cada commit)
npm run deploy             # build + wrangler deploy (la D1 remota tiene aplicadas 0001 a 0003)
```

## Cómo trabajamos

1. **Trabajamos por las fases A a H de `docs/brief.md`.** Hasta cerrar A a E no se escribe código nuevo, solo se corrigen errores. El piloto es el caso 1 (landing de la repostería de Valeria); los demás casos se abren uno a la vez. La F0 (00 a 03) es para configurar y experimentar con IA; el proyecto arranca en la F1.
2. Cada caso tiene una **ruta núcleo** (en el caso 1, 14 módulos marcados en `docs/mapa.md`); se construye primero la ruta núcleo y después lo que es «Profundiza». Cada módulo tiene 5 pasos: **Concepto, Ejemplos (bien vs mal hecho), Lab (experimentar o resolver), Refuerzo (ejercicios y check), Aplicar al caso**. Todo lo que se pueda hacer interactivo, se hace. Antes de programar uno, escribe su ficha en `docs/modulos/NN.md` desde la plantilla.
3. **Definición de terminado de un módulo:** los 5 pasos funcionan en celular y computadora; el entregable se guarda en el expediente y se exporta en Markdown; una persona sin experiencia lo completa sin ayuda en menos de 90 minutos; todo lo obligatorio funciona con cuentas gratis; el instructor ve el avance.
4. Agregar un caso = solo contenido en `shared/content.ts` (`brief` con la explicación, `canvas` con ejemplo y sugerencias del lienzo, datos de ejemplo y plantillas), no código nuevo de plataforma.
5. Commits pequeños, en español, con `npm run build` en verde.

## Reglas que no se negocian

- **Cero relleno, cero slop** (detalle en `docs/diseno.md`): nada de texto genérico, cifras inventadas, títulos tipo eslogan, degradados, glows, emoji, badges sin motivo ni tarjetas decorativas. Si un elemento se quita y nadie lo extraña, sobra.
- **Aprender haciendo es prioridad:** si un concepto se puede simular, animar o volver juego, se hace así antes que explicarlo con texto. Se crean los assets que hagan falta (SVG, mockups, componentes) sin limitarse a los personajes. Componentes base en `src/components/sim.tsx`; auditoría y pendientes en `docs/auditoria-ux.md`.
- **Labs como el de UI 101** (detalle en `docs/labs.md`): objeto visual que reacciona, elegir antes que memorizar, ejecutar y ver el cambio, retos que se marcan solos, deshacer/reiniciar/historial, errores que enseñan.
- **Español para explicar, inglés para nombrar** términos técnicos (Text field, webhook, RAG).
- **Accesible:** texto 4.5:1, áreas táctiles de 44px, elementos interactivos reales (`button`, `a`, `input` con `label`), estado nunca solo por color.
- **Privacidad:** no guardar claves de API, contraseñas ni datos sensibles de terceros. El lienzo del caso no debe pedir datos personales de otras personas más allá de un nombre.
- Personajes de Antimateria en `public/characters/`: uno por pantalla como máximo, con su rol fijo (ver `docs/diseno.md`).

## Estado actual

**Etapa 0 (fundaciones)** en curso: base desplegable con sesión anónima por cookie, selector de caso con lienzo de 5 preguntas, mapa de fases, estructura de módulo con sus 5 pasos y expediente. F0 completa (00 a 03) y módulo 06 construidos con el caso A. Primera capa de juego aplicada (camino, respuesta inmediata, tienda que se arma, 00 en lecciones con `Secuencia`).

**Arquitectura aprobada el 4 dic 2026** (`docs/aprendizaje.md`, `docs/estructura.md`, `docs/juego.md`, `docs/contenido.md`). También aprobados: `docs/simulaciones.md`, 29 módulos y la habilidad 11 «Entregar y operar». Modelo de datos hecho: `shared/skills.ts` (12 habilidades; la 12, Verificar, es transversal), `shared/tools.ts` (fichas con fecha y vencimiento; el kit del 00 se deriva de ahí), piezas de «tu proyecto» en `CASES[].project` y `npm run check:content` dentro del build. Falta en D1: plantillas y repaso (llegan con sus pantallas). Hecho también: motor de lecciones (`src/leccion/Leccion.tsx`: explica, elige, predice, completa y libre; hoja de respuesta abajo; lo fallado se repite), navegación de 4 destinos (Camino, Repaso, Taller, Expediente; la lección va sin menú), Taller con fichas (`/taller/:id`), Repaso con «Lo que sé» y `Proyecto` por caso. El Concepto del 00 ya usa el motor. Base de lanzamiento hecha (`/base`, antes del 00): diagnóstico, mapa animado del kit, setup de lo mínimo (gestor, Google, clave de Gemini, Claude) con pasos de las fichas, primera victoria con Gemini desde el navegador (`src/lib/gemini.ts`, elige un modelo Flash disponible) y seguridad; su estado vive en localStorage. GitHub, Cloudflare, ChatGPT y Gemini chat ahora se crean justo a tiempo (16, 22, 01). Repaso hecho: glosario y banco de preguntas en `shared/repaso.ts` (se desbloquean al terminar el módulo o la Base), repaso del día espaciado con cajas de Leitner (`/repaso/hoy`, tabla `review_items`, migración 0003 aplicada en local y remoto), práctica por habilidad (`/repaso/habilidad/:id`) y glosario con búsqueda. Al construir cada módulo, agregar sus términos y preguntas a `shared/repaso.ts`. `CASES` en `shared/content.ts` tiene los 8 casos del Brief; el 1 (landing de Valeria) está abierto y el antiguo caso A pasa al 1. Las opciones de las lecciones se barajan y `check:content` revisa el banco de repaso.

**9 dic 2026:** Product Brief aprobado (`docs/brief.md`, reemplaza a `plan.md` y `PRD.md`). Fase B hecha el mismo día (`aprendizaje.md` v2 y plantilla de módulo). Fase C hecha (`docs/mapa.md`). Auditoría independiente integrada el mismo día (habilidad Verificar, ruta núcleo de 14 módulos en el caso 1, v0 publicada en la F0, celular para aprender y computadora para construir, datos inventados con IA gratis). Fase actual: **D, UI system** (Órbita con los componentes de la fase B).
