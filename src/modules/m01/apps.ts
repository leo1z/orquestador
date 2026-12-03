// Modelos, modos y funciones de las 3 apps en su plan gratis. Verificado el 3 de diciembre de 2026
// con las páginas de ayuda y notas de prensa de cada empresa (fuentes al final). Los nombres de
// modelos cambian casi cada mes: el módulo enseña los conceptos y muestra esto solo como referencia.

export const VERIFIED_ON = "3 de diciembre de 2026";

export type AppId = "chatgpt" | "gemini" | "claude";

export const APPS: { id: AppId; name: string; freeModel: string; effort: string }[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    freeModel: "Un solo modelo, el más pequeño de su familia más reciente. Chat de texto sin límite.",
    effort: "Botón Think: un solo modo de pensar más. Los planes de pago eligen entre varios niveles.",
  },
  {
    id: "gemini",
    name: "Gemini",
    freeModel: "Solo «Auto»: la app elige el modelo. No se puede cambiar a mano en el plan gratis.",
    effort: "Niveles de pensamiento (thinking levels) que gastan más límite cuanto más alto.",
  },
  {
    id: "claude",
    name: "Claude",
    freeModel: "El modelo intermedio; los más potentes son de pago.",
    effort: "Menú Effort junto al modelo. High o Max piensan más y gastan el límite más rápido.",
  },
];

export type Availability = "gratis" | "limitado" | "pago" | "no";

export interface Feature {
  id: string;
  name: string; // nombre en inglés o como aparece en la app
  what: string; // qué es, en español
  when: string; // cuándo usarla
  byApp: Record<AppId, { label: string; free: Availability }>;
}

export const FEATURES: Feature[] = [
  {
    id: "search", name: "Web search", what: "Busca en internet antes de responder y cita fuentes.",
    when: "Precios, noticias, horarios o cualquier cosa que pudo cambiar después de la fecha de corte.",
    byApp: { chatgpt: { label: "Search", free: "gratis" }, gemini: { label: "Búsqueda con Google", free: "gratis" }, claude: { label: "Web search", free: "gratis" } },
  },
  {
    id: "research", name: "Deep Research", what: "Investiga varios minutos, lee muchas fuentes y entrega un informe.",
    when: "Comparar competidores, estudiar un mercado o reunir datos con fuentes.",
    byApp: { chatgpt: { label: "Deep Research", free: "limitado" }, gemini: { label: "Deep Research", free: "limitado" }, claude: { label: "Research", free: "pago" } },
  },
  {
    id: "projects", name: "Projects / Gems", what: "Un espacio con instrucciones y archivos fijos que la IA lee en cada conversación.",
    when: "Trabajo que se repite: tu negocio, tu materia, tu proyecto. Evita volver a explicar todo.",
    byApp: { chatgpt: { label: "Proyectos", free: "gratis" }, gemini: { label: "Gems", free: "gratis" }, claude: { label: "Projects", free: "gratis" } },
  },
  {
    id: "memory", name: "Memory", what: "Recuerda datos tuyos entre conversaciones distintas.",
    when: "Preferencias que no quieres repetir. Revisa qué guardó y bórralo si no corresponde.",
    byApp: { chatgpt: { label: "Memoria", free: "gratis" }, gemini: { label: "Contexto personal (según país)", free: "limitado" }, claude: { label: "Memory (en Pro)", free: "pago" } },
  },
  {
    id: "canvas", name: "Canvas / Artifacts", what: "Un panel aparte donde la IA crea y edita un documento, una página o una herramienta pequeña.",
    when: "Cuando el resultado es algo que vas a editar o usar, no solo leer.",
    byApp: { chatgpt: { label: "Canvas", free: "gratis" }, gemini: { label: "Canvas", free: "gratis" }, claude: { label: "Artifacts", free: "gratis" } },
  },
  {
    id: "images", name: "Image generation", what: "Crea o edita imágenes a partir de una descripción.",
    when: "Bocetos, fotos de producto de prueba, piezas para redes.",
    byApp: { chatgpt: { label: "Imágenes", free: "limitado" }, gemini: { label: "Imágenes (Nano Banana)", free: "gratis" }, claude: { label: "No genera imágenes", free: "no" } },
  },
  {
    id: "voice", name: "Voice", what: "Conversar hablando, en tiempo real.",
    when: "Practicar una presentación, pensar en voz alta o usarla con las manos ocupadas.",
    byApp: { chatgpt: { label: "Voice", free: "gratis" }, gemini: { label: "Gemini Live", free: "gratis" }, claude: { label: "Modo voz", free: "gratis" } },
  },
  {
    id: "skills", name: "Skills / GPTs", what: "Instrucciones guardadas para una tarea específica que la IA usa cuando hace falta.",
    when: "Un proceso que haces igual cada vez, como responder pedidos con el mismo formato.",
    byApp: { chatgpt: { label: "GPTs (crear es de pago)", free: "pago" }, gemini: { label: "Gems", free: "gratis" }, claude: { label: "Skills", free: "gratis" } },
  },
];

export const SOURCES = [
  { title: "ChatGPT gratis en 2026 (Engadget)", url: "https://engadget.com/2234173/chatgpt-free-features-2026" },
  { title: "Modelos y niveles de pensamiento en ChatGPT (OpenAI)", url: "https://help.openai.com/articles/11909943" },
  { title: "Gemini gratis pasa a Auto y suma thinking levels (9to5Google)", url: "https://9to5google.com/2026/10/09/gemini-auto-free-users/" },
  { title: "Claude gratis en 2026 (Engadget)", url: "https://engadget.com/2185772/claude-ai-free-2026-limits-workarounds/" },
  { title: "Planes de Claude (Anthropic)", url: "https://claude.com/pricing" },
  { title: "Kit de herramientas del curso (23 nov 2026)", url: "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi" },
];
