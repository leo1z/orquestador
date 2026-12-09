// Fichas de herramientas del taller (docs/estructura.md y docs/contenido.md).
// Todo dato volátil (precios, límites, pasos de registro) vive aquí, con fuente y fecha de verificación.
// Las lecciones leen de aquí; `npm run check:content` avisa cuando algo vence.

export type FactKind = "precio" | "interfaz" | "funciones" | "concepto";

// Días que vale una verificación, por tipo de dato.
export const EXPIRY_DAYS: Record<FactKind, number> = { precio: 30, interfaz: 60, funciones: 60, concepto: 365 };

// Doc del kit verificado el 23 nov 2026 contra las páginas oficiales de cada herramienta.
const KIT_DOC = "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi";

export interface ToolStep { id: string; text: string; security?: "2fa" | "nocard" }

export interface Tool {
  id: string;
  name: string;
  family: string;
  url: string;
  forWhat: string;
  alternatives: string;
  inKit: boolean; // se crea en la Base de lanzamiento (si no, justo a tiempo en `opensIn`)
  opensIn?: string; // módulo donde se crea la cuenta
  pricing?: { free: string; paid: string; payWhen: string; source: string; verifiedOn: string }; // kind: precio
  signup?: { steps: ToolStep[]; verifiedOn: string }; // kind: interfaz
}

export const TOOLS: Tool[] = [
  {
    id: "gestor",
    name: "Gestor de contraseñas",
    family: "Seguridad",
    url: "https://bitwarden.com",
    forWhat: "Guarda las contraseñas y las claves de API del curso. Se crea primero porque todas las demás cuentas van a vivir aquí.",
    alternatives: "Bitwarden es gratis. También sirven el gestor de Google o el de Apple; 1Password es solo de pago.",
    inKit: true,
    pricing: { free: "Bitwarden: contraseñas ilimitadas en todos tus dispositivos.", paid: "Bitwarden Premium agrega funciones extra, como el autenticador integrado.", payWhen: "Para este curso no hace falta pagar.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "g1", text: "Crea tu cuenta en bitwarden.com con una contraseña maestra larga que no uses en otro lado" },
      { id: "g2", text: "Instala la extensión del navegador y la app del celular" },
      { id: "g3", text: "Instala una app de autenticación (Google Authenticator, Microsoft Authenticator o Bitwarden Authenticator) para la verificación en dos pasos" },
    ] },
  },
  {
    id: "google",
    name: "Cuenta de Google",
    family: "Base",
    url: "https://accounts.google.com/signup",
    forWhat: "Una sola cuenta para Gemini, Google AI Studio, Sheets y NotebookLM. Usa una de trabajo o de estudio, no la personal.",
    alternatives: "Se puede usar otra cuenta, pero el kit asume Google porque de ahí sale la clave gratis de Gemini.",
    inKit: true,
    pricing: { free: "Gmail, Drive, Sheets, Docs y acceso a Gemini y AI Studio.", paid: "Google One o Google AI Plus/Pro agregan almacenamiento y más uso de Gemini.", payWhen: "No hace falta para el curso.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "go1", text: "Crea o elige la cuenta de Google que usarás en todo el curso y guárdala en el gestor" },
      { id: "go2", text: "Activa la verificación en dos pasos en myaccount.google.com → Seguridad", security: "2fa" },
    ] },
  },
  {
    id: "aistudio",
    name: "Google AI Studio (clave de Gemini)",
    family: "Chat con IA",
    url: "https://aistudio.google.com",
    forWhat: "De aquí sale tu clave gratis de Gemini: la usas en la academia y después para conectar IA a tu app.",
    alternatives: "Las claves de OpenAI o Anthropic piden pagar; para el curso basta la de Gemini.",
    inKit: true,
    pricing: {
      free: "Clave gratis sin tarjeta, con límites de solicitudes por minuto y por día. Lo que envías en el plan gratis puede usarse para mejorar los productos de Google: nada confidencial.",
      paid: "Pago por uso (por tokens) si activas facturación en el proyecto.",
      payWhen: "No hace falta para el curso. Si un día pagas, hazlo en otro proyecto: activar facturación quita el plan gratis de ese proyecto.",
      source: "https://aistudio.google.com",
      verifiedOn: "2026-12-04",
    },
    signup: { verifiedOn: "2026-12-04", steps: [
      { id: "ai1", text: "Entra a aistudio.google.com con tu cuenta de Google del curso" },
      { id: "ai2", text: "Toca «Get API key» y después «Create API key»" },
      { id: "ai3", text: "Copia la clave (empieza con AIza) y guárdala en tu gestor de contraseñas" },
    ] },
  },
  {
    id: "claude",
    name: "Claude",
    family: "Chat con IA",
    url: "https://claude.ai",
    forWhat: "Escribir, analizar y construir piezas: documentos, páginas y herramientas pequeñas (Artifacts) dentro del chat.",
    alternatives: "ChatGPT y Gemini hacen tareas parecidas; conviene tener los tres para comparar y repartir límites.",
    inKit: true,
    pricing: { free: "Projects, Artifacts, creación de archivos, Skills y conectores, con límites de uso.", paid: "Pro: $20/mes o $17/mes anual. Más uso, modelos más potentes y Claude Code para programar.", payWhen: "Cuando vayas a construir tu app con Claude Code o el límite te frene seguido.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "c1", text: "Entra a claude.ai, elige Continuar con Google y confirma tu correo" },
      { id: "c2", text: "Crea un Project llamado «Mi emprendimiento»" },
    ] },
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    family: "Chat con IA",
    url: "https://chatgpt.com",
    forWhat: "Preguntas rápidas, escribir y generar imágenes. En el curso lo comparas con Claude y Gemini.",
    alternatives: "Claude y Gemini.",
    inKit: false,
    opensIn: "01",
    pricing: { free: "Texto sin límite con el modelo más pequeño; archivos, imágenes, Deep Research y voz con límites; muestra anuncios.", paid: "Go: $8/mes, más volumen. Plus: $20/mes, modelos de razonamiento, Codex, GPTs propios y sin anuncios.", payWhen: "Go si lo usas todos los días y el límite te frena; Plus si quieres crear tus propios GPTs.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "ch1", text: "Entra a chatgpt.com, toca Registrarse con Google y verifica tu correo" },
      { id: "ch2", text: "En Configuración → Personalización, escribe quién eres y cómo quieres las respuestas" },
    ] },
  },
  {
    id: "gemini",
    name: "Gemini",
    family: "Chat con IA",
    url: "https://gemini.google.com",
    forWhat: "Investigación profunda, Canvas, asistentes propios (Gems) e imágenes. De Google sale también la clave gratis que usarás para conectar IA a tu app.",
    alternatives: "Claude y ChatGPT.",
    inKit: false,
    opensIn: "01",
    pricing: { free: "Deep Research, Canvas, Gems, Gemini Live y generación de imágenes; contexto de 32,000 tokens.", paid: "AI Plus: $7.99/mes, 128,000 tokens y video. AI Pro: $19.99/mes, 1 millón de tokens y más uso.", payWhen: "AI Plus si vas a generar video o trabajar con documentos largos.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "ge1", text: "Entra a gemini.google.com con tu cuenta de Google del curso" },
      { id: "ge2", text: "Crea un Gem (asistente con instrucciones fijas) llamado «Mi emprendimiento»" },
    ] },
  },
  {
    id: "aistudio-build",
    name: "AI Studio en modo Build",
    family: "Construir con IA",
    url: "https://aistudio.google.com/apps",
    forWhat: "El agente gratis con el que construyes tu producto desde el 03 (v0) y el 17: le pides la app en español, ves la vista previa, la cambias señalando la pantalla, la sincronizas con GitHub y la publicas.",
    alternatives: "Plan B: exportar el código a GitHub y publicarlo en Cloudflare (ya está en el kit). Claude Code y otros agentes de código piden plan de pago.",
    inKit: false,
    opensIn: "03",
    pricing: {
      free: "Modo Build gratis con tu cuenta de Google. Publicar en Cloud Run desde AI Studio es gratis hasta 2 apps, sin tarjeta. La app publicada usa tu clave de Gemini para todas las personas que la usan: va con tope de uso.",
      paid: "Más de 2 apps publicadas o modelos de pago se cobran en Google Cloud.",
      payWhen: "No hace falta para el curso. Si ya tienes 2 apps publicadas, usa el plan B.",
      source: "https://cloud.google.com/use-cases/how-to-build-an-app-with-ai · https://ai.google.dev/gemini-api/docs/aistudio-build-mode",
      verifiedOn: "2026-12-09",
    },
  },
  {
    id: "github",
    name: "GitHub",
    family: "Código y versiones",
    url: "https://github.com/signup",
    forWhat: "Donde vive el código de tu app, con su historial de cambios. Desde ahí se publica.",
    alternatives: "GitLab o Bitbucket hacen lo mismo; el curso usa GitHub porque se conecta directo con Cloudflare.",
    inKit: false,
    opensIn: "16",
    pricing: { free: "Repositorios públicos y privados ilimitados. Copilot Free: 2,000 autocompletados al mes y créditos de chat.", paid: "Copilot Pro: $10/mes. Si eres estudiante, GitHub Education te da beneficios gratis.", payWhen: "Casi nunca para el curso. Si eres estudiante, pide GitHub Education en vez de pagar.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "gh1", text: "Crea tu cuenta en github.com/signup con un nombre de usuario profesional (se verá en tu portafolio)" },
      { id: "gh2", text: "Activa la verificación en dos pasos en Settings → Password and authentication", security: "2fa" },
      { id: "gh3", text: "Si eres estudiante, solicita el beneficio en education.github.com" },
    ] },
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    family: "Deploy y datos",
    url: "https://dash.cloudflare.com/sign-up",
    forWhat: "Publica tu app en internet y guarda sus datos. Es lo mismo que usa esta academia.",
    alternatives: "Vercel o Netlify para publicar; Supabase para la base de datos.",
    inKit: false,
    opensIn: "22",
    pricing: { free: "Workers: 100,000 solicitudes al día. D1: 5 GB y 5 millones de filas leídas al día. No pide tarjeta.", paid: "Workers Paid: desde $5/mes, quita los topes diarios.", payWhen: "Solo si tu app tiene tanto tráfico que choca con el tope diario.", source: KIT_DOC, verifiedOn: "2026-11-23" },
    signup: { verifiedOn: "2026-11-23", steps: [
      { id: "cf1", text: "Crea tu cuenta en dash.cloudflare.com/sign-up y verifica el correo" },
      { id: "cf2", text: "Activa la verificación en dos pasos en Mi perfil → Autenticación", security: "2fa" },
    ] },
  },
  {
    id: "make",
    name: "Make",
    family: "Automatización",
    url: "https://www.make.com",
    forWhat: "Automatizar con nodos: avisos de pedido y de stock.",
    alternatives: "n8n (se puede instalar gratis) o Zapier.",
    inKit: false,
    opensIn: "21",
  },
  {
    id: "telegram",
    name: "Bot de Telegram",
    family: "Avisos",
    url: "https://core.telegram.org/bots",
    forWhat: "Avisos de pedidos nuevos al dueño.",
    alternatives: "Correo electrónico.",
    inKit: false,
    opensIn: "21",
  },
  {
    id: "posthog",
    name: "PostHog",
    family: "Medir y operar",
    url: "https://posthog.com",
    forWhat: "Errores y eventos de tu app en producción: qué falla y qué usa la gente.",
    alternatives: "Sentry para errores (5,000 al mes gratis, 1 usuario) y Cloudflare Web Analytics para visitas.",
    inKit: false,
    opensIn: "23",
    pricing: {
      free: "1 millón de eventos y 100,000 errores al mes.",
      paid: "Pago por uso después del tramo gratis, sin cuota base.",
      payWhen: "Solo si tu app pasa del millón de eventos al mes.",
      source: "https://posthog.com/pricing",
      verifiedOn: "2026-12-04",
    },
  },
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id);

const DAY = 86_400_000;
export function isExpired(verifiedOn: string, kind: FactKind, today = new Date()) {
  return today.getTime() - new Date(verifiedOn + "T00:00:00Z").getTime() > EXPIRY_DAYS[kind] * DAY;
}

// Lista de datos vencidos, para el chequeo del build y para marcar «en revisión» en pantalla.
export function expiredFacts(today = new Date()) {
  const out: { tool: string; what: string; verifiedOn: string }[] = [];
  for (const t of TOOLS) {
    if (t.pricing && isExpired(t.pricing.verifiedOn, "precio", today)) out.push({ tool: t.name, what: "precios", verifiedOn: t.pricing.verifiedOn });
    if (t.signup && isExpired(t.signup.verifiedOn, "interfaz", today)) out.push({ tool: t.name, what: "pasos de registro", verifiedOn: t.signup.verifiedOn });
  }
  return out;
}
