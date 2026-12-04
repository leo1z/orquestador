// Kit base del módulo 00. Planes y límites tomados del doc «Kit de herramientas: cuentas, planes
// gratis y paso a paso» (https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi), verificado el 23 de
// noviembre de 2026. Se revisa antes de cada cohorte; si cambia, se cambia aquí y la fecha.

export const VERIFIED_ON = "23 de noviembre de 2026";

export interface KitStep { id: string; text: string; security?: "2fa" | "nocard" }

export interface KitTool {
  id: string;
  name: string;
  family: string;
  url: string;
  forWhat: string; // para qué sirve, en el curso
  alternatives: string;
  free: string;
  paid: string; // primer plan y qué agrega
  payWhen: string; // cuándo valdría pagar
  steps: KitStep[];
}

export const KIT: KitTool[] = [
  {
    id: "gestor",
    name: "Gestor de contraseñas",
    family: "Seguridad",
    url: "https://bitwarden.com",
    forWhat: "Guarda las contraseñas y las claves de API del curso. Se crea primero porque todas las demás cuentas van a vivir aquí.",
    alternatives: "Bitwarden es gratis. También sirven el gestor de Google o el de Apple; 1Password es solo de pago.",
    free: "Bitwarden: contraseñas ilimitadas en todos tus dispositivos.",
    paid: "Bitwarden Premium agrega funciones extra, como el autenticador integrado.",
    payWhen: "Para este curso no hace falta pagar.",
    steps: [
      { id: "g1", text: "Crea tu cuenta en bitwarden.com con una contraseña maestra larga que no uses en otro lado" },
      { id: "g2", text: "Instala la extensión del navegador y la app del celular" },
      { id: "g3", text: "Instala una app de autenticación (Google Authenticator, Microsoft Authenticator o Bitwarden Authenticator) para la verificación en dos pasos" },
    ],
  },
  {
    id: "google",
    name: "Cuenta de Google",
    family: "Base",
    url: "https://accounts.google.com/signup",
    forWhat: "Una sola cuenta para Gemini, Google AI Studio, Sheets y NotebookLM. Usa una de trabajo o de estudio, no la personal.",
    alternatives: "Se puede usar otra cuenta, pero el kit asume Google porque de ahí sale la clave gratis de Gemini.",
    free: "Gmail, Drive, Sheets, Docs y acceso a Gemini y AI Studio.",
    paid: "Google One o Google AI Plus/Pro agregan almacenamiento y más uso de Gemini.",
    payWhen: "No hace falta para el curso.",
    steps: [
      { id: "go1", text: "Crea o elige la cuenta de Google que usarás en todo el curso y guárdala en el gestor" },
      { id: "go2", text: "Activa la verificación en dos pasos en myaccount.google.com → Seguridad", security: "2fa" },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    family: "Chat con IA",
    url: "https://claude.ai",
    forWhat: "Escribir, analizar y construir piezas: documentos, páginas y herramientas pequeñas (Artifacts) dentro del chat.",
    alternatives: "ChatGPT y Gemini hacen tareas parecidas; conviene tener los tres para comparar y repartir límites.",
    free: "Projects, Artifacts, creación de archivos, Skills y conectores, con límites de uso.",
    paid: "Pro: $20/mes o $17/mes anual. Más uso, modelos más potentes y Claude Code para programar.",
    payWhen: "Cuando vayas a construir tu app con Claude Code o el límite te frene seguido.",
    steps: [
      { id: "c1", text: "Entra a claude.ai, elige Continuar con Google y confirma tu correo" },
      { id: "c2", text: "Crea un Project llamado «Mi emprendimiento»" },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    family: "Chat con IA",
    url: "https://chatgpt.com",
    forWhat: "Preguntas rápidas, escribir y generar imágenes. En el curso lo comparas con Claude y Gemini.",
    alternatives: "Claude y Gemini.",
    free: "Texto sin límite con el modelo más pequeño; archivos, imágenes, Deep Research y voz con límites; muestra anuncios.",
    paid: "Go: $8/mes, más volumen. Plus: $20/mes, modelos de razonamiento, Codex, GPTs propios y sin anuncios.",
    payWhen: "Go si lo usas todos los días y el límite te frena; Plus si quieres crear tus propios GPTs.",
    steps: [
      { id: "ch1", text: "Entra a chatgpt.com, toca Registrarse con Google y verifica tu correo" },
      { id: "ch2", text: "En Configuración → Personalización, escribe quién eres y cómo quieres las respuestas" },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    family: "Chat con IA",
    url: "https://gemini.google.com",
    forWhat: "Investigación profunda, Canvas, asistentes propios (Gems) e imágenes. De Google sale también la clave gratis que usarás para conectar IA a tu app.",
    alternatives: "Claude y ChatGPT.",
    free: "Deep Research, Canvas, Gems, Gemini Live y generación de imágenes; contexto de 32,000 tokens.",
    paid: "AI Plus: $7.99/mes, 128,000 tokens y video. AI Pro: $19.99/mes, 1 millón de tokens y más uso.",
    payWhen: "AI Plus si vas a generar video o trabajar con documentos largos.",
    steps: [
      { id: "ge1", text: "Entra a gemini.google.com con tu cuenta de Google del curso" },
      { id: "ge2", text: "Crea un Gem (asistente con instrucciones fijas) llamado «Mi emprendimiento»" },
    ],
  },
  {
    id: "github",
    name: "GitHub",
    family: "Código y versiones",
    url: "https://github.com/signup",
    forWhat: "Donde vive el código de tu app, con su historial de cambios. Desde ahí se publica.",
    alternatives: "GitLab o Bitbucket hacen lo mismo; el curso usa GitHub porque se conecta directo con Cloudflare.",
    free: "Repositorios públicos y privados ilimitados. Copilot Free: 2,000 autocompletados al mes y créditos de chat.",
    paid: "Copilot Pro: $10/mes. Si eres estudiante, GitHub Education te da beneficios gratis.",
    payWhen: "Casi nunca para el curso. Si eres estudiante, pide GitHub Education en vez de pagar.",
    steps: [
      { id: "gh1", text: "Crea tu cuenta en github.com/signup con un nombre de usuario profesional (se verá en tu portafolio)" },
      { id: "gh2", text: "Activa la verificación en dos pasos en Settings → Password and authentication", security: "2fa" },
      { id: "gh3", text: "Si eres estudiante, solicita el beneficio en education.github.com" },
    ],
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    family: "Deploy y datos",
    url: "https://dash.cloudflare.com/sign-up",
    forWhat: "Publica tu app en internet y guarda sus datos. Es lo mismo que usa esta academia.",
    alternatives: "Vercel o Netlify para publicar; Supabase para la base de datos.",
    free: "Workers: 100,000 solicitudes al día. D1: 5 GB y 5 millones de filas leídas al día. No pide tarjeta.",
    paid: "Workers Paid: desde $5/mes, quita los topes diarios.",
    payWhen: "Solo si tu app tiene tanto tráfico que choca con el tope diario.",
    steps: [
      { id: "cf1", text: "Crea tu cuenta en dash.cloudflare.com/sign-up y verifica el correo" },
      { id: "cf2", text: "Activa la verificación en dos pasos en Mi perfil → Autenticación", security: "2fa" },
    ],
  },
];

// Se crean más adelante, en el módulo donde se usan por primera vez.
export const LATER = [
  { name: "Make", module: "06 y 21", forWhat: "Automatizar con nodos: avisos de pedido y stock" },
  { name: "Figma o Excalidraw", module: "09", forWhat: "Wireframes y pantallas" },
  { name: "Canva", module: "11 y 27", forWhat: "Piezas de la marca y la campaña" },
  { name: "Clave de Gemini (AI Studio)", module: "20", forWhat: "Conectar IA a tu app sin pagar" },
  { name: "Bot de Telegram", module: "21", forWhat: "Avisos de pedidos nuevos al dueño" },
  { name: "PostHog", module: "23 y 28", forWhat: "Errores y eventos de tu app en producción" },
];

export const FINAL_CHECK = { id: "nocard", text: "No agregué tarjeta de crédito en ninguna cuenta" };

export const TWO_FA_TOOLS = ["google", "github", "cloudflare"];
