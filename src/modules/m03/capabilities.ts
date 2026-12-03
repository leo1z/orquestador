// Capacidades de las IA más allá del chat, con ejemplos reales y su fuente.
// Verificado el 3 de diciembre de 2026. Disponibilidad y planes cambian seguido.

export const VERIFIED_ON = "3 de diciembre de 2026";

export type Plan = "gratis" | "limitado" | "pago";

export interface Capability {
  id: string;
  name: string; // nombre en inglés
  what: string; // qué es, en español
  where: string; // en qué app y plan
  plan: Plan;
  example: string; // qué ha hecho la gente
  source: { title: string; url: string };
}

export interface Level { n: number; name: string; idea: string; caps: Capability[] }

export const LEVELS: Level[] = [
  {
    n: 1,
    name: "Respuestas",
    idea: "Preguntas y la IA responde en el chat. Es lo que ya conoces: útil, pero lo que sale se queda en la conversación.",
    caps: [
      {
        id: "deep-research", name: "Deep Research", what: "La IA investiga varios minutos, lee muchas fuentes y te entrega un informe con citas.",
        where: "ChatGPT y Gemini (gratis con límite); Claude (Research, en Pro)", plan: "limitado",
        example: "Comparar proveedores, estudiar a la competencia o reunir datos de un mercado antes de decidir.",
        source: { title: "Kit de herramientas del curso", url: "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi" },
      },
      {
        id: "notebooklm", name: "NotebookLM", what: "Un cuaderno donde subes tus propias fuentes y la IA responde solo con ellas; también arma resúmenes en audio.",
        where: "Google, gratis", plan: "gratis",
        example: "Subir el brief y los documentos de un proyecto y preguntarle solo sobre eso, con la cita de dónde lo sacó.",
        source: { title: "Kit de herramientas del curso", url: "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi" },
      },
    ],
  },
  {
    n: 2,
    name: "Piezas que se usan",
    idea: "La IA no solo responde: crea algo que abres, usas, editas y compartes. Una página, una calculadora, un documento.",
    caps: [
      {
        id: "artifacts", name: "Artifacts", what: "Claude crea una herramienta, página o documento en un panel aparte, y la puedes compartir.",
        where: "Claude, gratis", plan: "gratis",
        example: "Anthropic pone como ejemplo a la dueña de un negocio pequeño que describe cómo lleva su inventario y obtiene una herramienta a su medida.",
        source: { title: "Tutorial de Artifacts (Anthropic)", url: "https://claude.com/resources/tutorials/use-artifacts-to-visualize-and-create-ai-apps-without-ever-writing-a-line-of-code" },
      },
      {
        id: "canvas", name: "Canvas", what: "Un panel donde la IA escribe y edita contigo un documento o código, y puede mostrar una vista previa.",
        where: "ChatGPT y Gemini, gratis", plan: "gratis",
        example: "Escribir y corregir un texto largo por partes, o generar una página simple y verla funcionar en el mismo chat.",
        source: { title: "Kit de herramientas del curso", url: "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi" },
      },
      {
        id: "sites", name: "Sites", what: "ChatGPT crea, publica y comparte sitios web interactivos y apps ligeras.",
        where: "ChatGPT, planes de pago (no Free ni Go), en beta", plan: "pago",
        example: "Pedir «un sitio web» describiendo qué debe hacer y publicarlo con un enlace para compartir.",
        source: { title: "Crear y usar ChatGPT Sites (OpenAI)", url: "https://help.openai.com/en/articles/20001339" },
      },
    ],
  },
  {
    n: 3,
    name: "Asistentes que conocen tu trabajo",
    idea: "Le das a la IA instrucciones, archivos y acceso a tus apps una sola vez, y los usa siempre.",
    caps: [
      {
        id: "projects", name: "Projects y Gems", what: "Un espacio con instrucciones y archivos fijos que la IA lee en cada conversación.",
        where: "Claude y ChatGPT (Projects), Gemini (Gems), gratis", plan: "gratis",
        example: "Un Proyecto con el menú, los precios y el tono del negocio, para no volver a explicarlo en cada chat.",
        source: { title: "Kit de herramientas del curso", url: "https://claude.ai/artifact/4vv2zdTATqktxM5K5UBThi" },
      },
      {
        id: "skills", name: "Skills", what: "Paquetes de instrucciones para una tarea específica que la IA usa cuando hacen falta.",
        where: "Claude, gratis desde febrero de 2026", plan: "gratis",
        example: "Claude usa skills para crear archivos de Word, Excel o PowerPoint con buen formato; tú puedes escribir las tuyas para un proceso que repites.",
        source: { title: "Claude gratis: archivos, conectores y Skills (TechRadar)", url: "https://techradar.com/ai-platforms-assistants/claude/claude-just-made-its-most-powerful-tools-free-from-file-creation-to-app-integration-all-without-ads" },
      },
      {
        id: "connectors", name: "Connectors", what: "Conexiones con tus apps (Drive, Gmail, calendario) para que la IA lea o haga cosas ahí.",
        where: "Claude (gratis), ChatGPT y Gemini", plan: "gratis",
        example: "Pedirle a la IA que busque un archivo en tu Drive o que resuma los correos de un cliente.",
        source: { title: "Claude gratis: archivos, conectores y Skills (TechRadar)", url: "https://techradar.com/ai-platforms-assistants/claude/claude-just-made-its-most-powerful-tools-free-from-file-creation-to-app-integration-all-without-ads" },
      },
    ],
  },
  {
    n: 4,
    name: "Trabajo que corre solo",
    idea: "La IA hace algo a una hora fija o cuando pasa algo, sin que se lo pidas cada vez.",
    caps: [
      {
        id: "scheduled", name: "Scheduled tasks", what: "Un pedido que la IA ejecuta sola a la hora que elijas y te avisa con el resultado.",
        where: "ChatGPT (Tasks) y Gemini (acciones programadas, en planes de pago)", plan: "pago",
        example: "«Mándame un resumen del calendario y del correo cada día hábil a las 8 a. m.» Hay un tope de unas 10 tareas activas.",
        source: { title: "Acciones programadas en Gemini (Tom's Guide)", url: "https://www.tomsguide.com/ai/google-gemini/gemini-now-rivals-chatgpt-in-another-key-feature-heres-how-to-schedule-ai-tasks" },
      },
      {
        id: "claude-code", name: "Claude Code", what: "Un agente que lee, escribe y ejecuta código en tu proyecto: construye apps completas contigo.",
        where: "Claude Pro", plan: "pago",
        example: "Esta misma academia se construyó así: con un archivo de contexto (CLAUDE.md) que dice qué es el proyecto y cómo se trabaja.",
        source: { title: "Planes de Claude (Anthropic)", url: "https://claude.com/pricing" },
      },
    ],
  },
  {
    n: 5,
    name: "Personalizar la herramienta",
    idea: "Cambiar cómo se ve y cómo se comporta la propia IA para tu forma de trabajar.",
    caps: [
      {
        id: "mods", name: "Mods", what: "Pequeños programas que cambian cómo funciona y cómo se ve Claude Code. Le puedes pedir a Claude que los escriba.",
        where: "Claude Code (Pro), desde octubre de 2026", plan: "pago",
        example: "Un desarrollador hizo un mod para pasarle contraseñas a Claude sin que el secreto quede en el historial. Otros piden un tema visual en una frase, como «azul profundo con partículas».",
        source: { title: "Mods de Claude Code (The New Stack)", url: "https://thenewstack.io/anthropic-claude-code-mods-plugins/" },
      },
      {
        id: "hooks", name: "Hooks", what: "Reglas que se ejecutan solas cuando pasa algo: antes de una acción, después de un cambio, al terminar.",
        where: "Claude Code (Pro)", plan: "pago",
        example: "Bloquear una acción peligrosa antes de que ocurra, o borrar secretos de lo que la IA ve.",
        source: { title: "Mods de Claude Code (Anthropic)", url: "https://claude.com/blog/claude-code-mods" },
      },
    ],
  },
];

export const PLAN_LABEL: Record<Plan, string> = { gratis: "Gratis", limitado: "Gratis con límite", pago: "De pago" };
