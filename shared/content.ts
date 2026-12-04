// Catálogo de la academia: fases, módulos y casos.
// Fuente de verdad compartida por la app (src) y la API (worker).
// Para agregar un módulo o un caso se edita este archivo; no hace falta tocar la plataforma.

export type PhaseId = "F0" | "F1" | "F2" | "F3" | "F4" | "F5" | "F6";

export interface Phase {
  id: PhaseId;
  name: string;
}

export interface Module {
  id: string; // "00".."28"
  phase: PhaseId;
  title: string;
  lab: string; // qué se experimenta en el lab
  deliverable: string; // lo que se guarda en el expediente
  status: "listo" | "en-diseño" | "pendiente"; // estado de construcción en la plataforma
}

export type CaseId = "A" | "B" | "C" | "D" | "E" | "F";

export interface CaseTemplate {
  id: CaseId;
  name: string;
  template: string;
  choices: string; // lo que la persona personaliza
  example: string; // ejemplo de referencia
  open: boolean; // si ya se puede elegir (el piloto es A)
  canvas?: CaseCanvas; // guía del lienzo para este caso: ejemplo y sugerencias por pregunta
  brief?: CaseBrief; // explicación del caso: qué es, cómo funciona y qué se personaliza
  project?: CaseProject; // «tu proyecto»: lo que se arma, una pieza por módulo (docs/estructura.md)
}

export interface CaseProject {
  name: string;
  pieces: Record<string, string>; // id de módulo → pieza que gana
}

// Explicación de un caso para quien lo elige. Todo caso abierto debe traerla.
export interface CaseBrief {
  what: string; // qué se construye, en 2 o 3 frases
  flow: string[]; // cómo lo usa la gente, 3 a 5 pasos
  roles: { name: string; does: string }[];
  keep: string; // la mecánica que no cambia
  personalize: { what: string; examples: string }[];
  outcome: string; // con qué termina la persona al final del curso
}

const CASE_A_PROJECT: CaseProject = {
  name: "La tienda de Valeria",
  pieces: {
  "00": "Tu kit de herramientas",
  "01": "Tu guía de uso de IA",
  "02": "Tu plantilla de pedido",
  "03": "Tu caso elegido",
  "04": "El problema que resuelve",
  "05": "Nombre y promesa",
  "06": "Flujo del pedido",
  "07": "Alcance de la v1",
  "08": "PRD",
  "09": "Pantallas en wireframe",
  "10": "Componentes de la interfaz",
  "11": "Look and feel",
  "12": "Dirección web",
  "13": "Catálogo con datos reales",
  "14": "Arquitectura",
  "15": "Contexto para la IA",
  "16": "Historial de versiones",
  "17": "App que funciona",
  "18": "Proyecto en tu computadora",
  "19": "Pruebas pasadas",
  "20": "Integraciones",
  "21": "Avisos por Telegram",
  "22": "Publicada en internet",
  "23": "Salud vigilada",
  "24": "Asistente del catálogo",
  "25": "Resumen semanal",
  "26": "Seguridad y costos",
  "27": "Campaña",
  "28": "Métricas",
},
};

const CASE_A_BRIEF: CaseBrief = {
  what:
    "La herramienta de venta de un negocio pequeño: un catálogo donde los clientes piden y siguen su pedido, y un panel donde el dueño maneja productos, stock y pedidos. La IA responde a los clientes con la información real del negocio y le prepara al dueño un resumen cada semana.",
  flow: [
    "El cliente abre el catálogo desde Instagram, WhatsApp o un QR impreso",
    "Elige productos, fecha de entrega y forma de pago, y confirma",
    "Se abre WhatsApp con el pedido ya escrito y el dueño recibe un aviso por Telegram",
    "El dueño confirma el pago y cambia el estado; el cliente lo ve en su enlace de seguimiento",
    "Cada lunes el dueño recibe el resumen de ventas con sugerencias",
  ],
  roles: [
    { name: "Cliente", does: "Ve el catálogo, pide, pregunta al asistente y sigue su pedido" },
    { name: "Dueño", does: "Administra catálogo, stock y pedidos; recibe avisos y el resumen" },
    { name: "Ayudante (opcional)", does: "Ve los pedidos del día para prepararlos, sin ver ventas ni ajustes" },
  ],
  keep: "Catálogo → pedido → estado → seguimiento. Esa mecánica se mantiene; todo lo demás lo cambias por un negocio que conozcas.",
  personalize: [
    { what: "El negocio", examples: "Repostería, ropa, accesorios, plantas, arte, comida, o servicios como fotografía o clases" },
    { what: "Cómo vende", examples: "Con stock (ropa) o por encargo con fecha (pasteles)" },
    { what: "Cómo cobra", examples: "Transferencia o efectivo contra entrega" },
    { what: "Cómo entrega", examples: "Retiro en un punto o delivery por zona" },
  ],
  outcome: "Tu catálogo publicado con su propia dirección web, su código en GitHub, avisos automáticos, un asistente que responde a tus clientes y una campaña de lanzamiento.",
};

// Guía de una pregunta del lienzo para un caso: la respuesta del ejemplo de referencia
// y 3 o 4 sugerencias que la persona puede elegir y editar.
export interface CanvasGuide {
  demo: string;
  options: string[];
}
export type CaseCanvas = Record<CanvasKey, CanvasGuide>;

const CASE_A_CANVAS: CaseCanvas = {
  who: {
    demo: "La repostería de Valeria, que vende pasteles por encargo, y sus clientes de la colonia",
    options: [
      "Una tienda de ropa que vende por Instagram y sus clientas",
      "Un emprendimiento de plantas que entrega a domicilio",
      "Una persona que vende arte o accesorios hechos a mano",
      "Un servicio como fotografía o clases, con reservas",
    ],
  },
  problem: {
    demo: "Los pedidos llegan por WhatsApp, se anotan a mano y a veces se pierden o se confunden las fechas de entrega",
    options: [
      "Los clientes preguntan lo mismo todo el día: precios, tallas, horarios",
      "No se sabe qué productos quedan hasta que alguien pide uno que ya no hay",
      "Hay pedidos que nadie paga y se quedan apartados",
      "No hay forma de saber qué se vende más ni cuánto se vendió en la semana",
    ],
  },
  data: {
    demo: "Entra: productos con precio y stock, y los pedidos de los clientes. Sale: estado de cada pedido, avisos al dueño y ventas de la semana",
    options: [
      "Entra: catálogo y pedidos. Sale: pedidos del día y stock que queda",
      "Entra: pedidos con fecha de entrega. Sale: agenda de entregas por día",
      "Entra: preguntas de los clientes. Sale: respuestas con el catálogo y las políticas",
    ],
  },
  success: {
    demo: "Ningún pedido se pierde en un mes y cada cliente sabe en qué estado va el suyo",
    options: [
      "La mitad de los pedidos llega por el catálogo y no por mensajes sueltos",
      "El dueño responde la mitad de preguntas que antes",
      "Cero pedidos de productos que ya no había",
    ],
  },
  tester: {
    demo: "Valeria y dos de sus clientas frecuentes",
    options: [
      "El dueño del negocio y dos clientes que ya le compran",
      "Mi familia, si el negocio es familiar",
      "Mi equipo de la pasantía, haciéndose pasar por clientes",
    ],
  },
};

export const PHASES: Phase[] = [
  { id: "F0", name: "Arranque" },
  { id: "F1", name: "Pensar y definir" },
  { id: "F2", name: "Diseñar" },
  { id: "F3", name: "Entender la técnica" },
  { id: "F4", name: "Construir y entregar" },
  { id: "F5", name: "IA en el producto" },
  { id: "F6", name: "Lanzar" },
];

// Currículo aprobado en el doc «Orquestador IA 101 · Currículo propuesto» (dic 2026),
// con 18 «Trabajar en local» y 23 «Operar en producción» agregados el 4 dic 2026 (doc «Ciclo de desarrollo y producción»).
export const MODULES: Module[] = [
  { id: "00", phase: "F0", title: "El orquestador y el kit gratis", lab: "Setup paso a paso y comparador gratis vs pago", deliverable: "Cuentas creadas y kit de herramientas", status: "listo" },
  { id: "01", phase: "F0", title: "Cómo funciona una IA", lab: "Ventana de contexto y selector de app, modelo, esfuerzo y función", deliverable: "Mi guía de uso de IA", status: "listo" },
  { id: "02", phase: "F0", title: "Pedirle bien a una IA", lab: "Armador de pedidos con respuesta en Markdown y JSON validada", deliverable: "Plantilla de pedido y un JSON validado", status: "listo" },
  { id: "03", phase: "F0", title: "Lo que puedes construir con IA", lab: "Recorrido por artifacts, canvas, tareas programadas, skills y más, con pruebas cortas", deliverable: "Mis primeras pruebas y la elección de mi caso", status: "listo" },
  { id: "04", phase: "F1", title: "Entender el problema", lab: "Encontrar el problema real, revisar el statement y mapear stakeholders", deliverable: "Problem statement y mapa de stakeholders", status: "pendiente" },
  { id: "05", phase: "F1", title: "Propuesta de valor y brief", lab: "Value Proposition Canvas con la forma original y revisión de encaje", deliverable: "VPC y brief", status: "pendiente" },
  { id: "06", phase: "F1", title: "Lógica y flujos", lab: "Flujo del pedido ejecutable con pruebas, cazador de edge cases y Make", deliverable: "Reglas, estados y edge cases", status: "listo" },
  { id: "07", phase: "F1", title: "MVP, alcance y criterios", lab: "Matriz valor/esfuerzo, MoSCoW justificado y casos Gherkin", deliverable: "Backlog priorizado, alcance v1 y casos de prueba", status: "pendiente" },
  { id: "08", phase: "F1", title: "PRD", lab: "Editor guiado que marca requisitos vagos", deliverable: "PRD con su sección «Cómo sabremos que funciona»", status: "pendiente" },
  { id: "09", phase: "F2", title: "UX", lab: "Wireframes bien y mal hechos, y armar los propios con bloques", deliverable: "User flows y wireframes", status: "pendiente" },
  { id: "10", phase: "F2", title: "UI", lab: "Catálogo interactivo de componentes y pantalla para arreglar", deliverable: "Componentes nombrados y pedidos de cambio", status: "pendiente" },
  { id: "11", phase: "F2", title: "Guía de Look and Feel", lab: "Moodboard, guía de estilo en JSON y estructuras de prompt", deliverable: "Moodboard, guía en JSON y assets", status: "pendiente" },
  { id: "12", phase: "F3", title: "Cómo funciona la web", lab: "El viaje de un clic", deliverable: "Mapa cliente–servidor del caso", status: "pendiente" },
  { id: "13", phase: "F3", title: "Datos", lab: "Diseñar tablas y correr SQL en el navegador", deliverable: "Schema y diagrama de datos", status: "pendiente" },
  { id: "14", phase: "F3", title: "Arquitectura y TRD", lab: "Armar el sistema y simular carga y fallos", deliverable: "Diagrama de arquitectura y TRD", status: "pendiente" },
  { id: "15", phase: "F4", title: "Context engineering", lab: "El mismo pedido con y sin contexto, con puntaje", deliverable: "Archivo de contexto y lista de tareas", status: "pendiente" },
  { id: "16", phase: "F4", title: "Git y GitHub", lab: "Árbol de commits visual, ramas y pull requests", deliverable: "Repositorio del caso", status: "pendiente" },
  { id: "17", phase: "F4", title: "Prototipar y construir con IA", lab: "Prototipo con artifact validado con 3 personas, luego el ciclo pedir, correr, revisar y corregir", deliverable: "Prototipo validado y pantallas funcionando", status: "pendiente" },
  { id: "18", phase: "F4", title: "Trabajar en local y cambiar un proyecto", lab: "Terminal guiada, explorador del proyecto y un cambio acotado con su diff revisado", deliverable: "Proyecto corriendo en local y primer cambio revisado", status: "pendiente" },
  { id: "19", phase: "F4", title: "Probar y depurar", lab: "Errores reales que se leen y se arreglan, y pruebas que corren solas", deliverable: "Casos de prueba pasados o reportados", status: "pendiente" },
  { id: "20", phase: "F4", title: "APIs, webhooks y secretos", lab: "Cliente API simulado, llamada real a Gemini y secretos por entorno", deliverable: "Mapa de integraciones", status: "pendiente" },
  { id: "21", phase: "F4", title: "Automatización con nodos", lab: "Canvas de nodos que ejecuta el flujo", deliverable: "Avisos de pedido y stock funcionando", status: "pendiente" },
  { id: "22", phase: "F4", title: "Deploy y entornos", lab: "Vista previa por rama, checklist de producción, deploy real en Cloudflare y rollback", deliverable: "URL pública y checklist de salida", status: "pendiente" },
  { id: "23", phase: "F4", title: "Operar en producción", lab: "Tablero de salud e incidente simulado: alerta, logs, causa y reversión", deliverable: "Logs y alerta de errores activos, y nota de incidente", status: "pendiente" },
  { id: "24", phase: "F5", title: "RAG", lab: "Chunking y búsqueda semántica real", deliverable: "Asistente que responde con el catálogo", status: "pendiente" },
  { id: "25", phase: "F5", title: "Agentes y loops", lab: "Loop con tools, parada y aprobación humana", deliverable: "Agente del resumen semanal", status: "pendiente" },
  { id: "26", phase: "F5", title: "Evals, costos y seguridad", lab: "Evals, calculadora de costos y demo de prompt injection", deliverable: "Evals del asistente y presupuesto", status: "pendiente" },
  { id: "27", phase: "F6", title: "Campaña y plan de contenido", lab: "Generador de calendario y kit de piezas", deliverable: "Plan de campaña y piezas", status: "pendiente" },
  { id: "28", phase: "F6", title: "Medir e iterar", lab: "Plan de medición, analítica instalada, embudo del pedido y tablero que se interpreta", deliverable: "Plan de medición, reporte y backlog de la versión 2", status: "pendiente" },
];

export const CASES: CaseTemplate[] = [
  { id: "A", name: "Mi emprendimiento", template: "Catálogo, pedidos y seguimiento para un negocio pequeño", choices: "El negocio, si vende con stock o por encargo, cómo cobra y cómo entrega", example: "Repostería por encargo que hoy recibe los pedidos por WhatsApp", open: true, canvas: CASE_A_CANVAS, brief: CASE_A_BRIEF, project: CASE_A_PROJECT },
  { id: "B", name: "Copiloto de estudio", template: "Materias, apuntes y entregas con un asistente que responde con tus apuntes", choices: "La materia o curso, cómo captura apuntes y cómo quiere practicar", example: "Una materia de la universidad con quizzes generados de los apuntes", open: false },
  { id: "C", name: "Mi club o comunidad", template: "Actividades, asistencia y recursos de un grupo", choices: "El grupo, sus actividades y cómo deciden", example: "Club de lectura con votación del próximo libro", open: false },
  { id: "D", name: "Organizador de mi semana", template: "Tareas, hábitos y metas con un resumen diario", choices: "Qué organiza y por dónde recibe el resumen", example: "Resumen diario por Telegram con las tareas del día", open: false },
  { id: "E", name: "Pasaporte de evento", template: "Visitar o comprar desbloquea algo", choices: "El evento, qué se colecciona y qué se desbloquea", example: "Chaqueta de jean que se decora con pines en una feria", open: false },
  { id: "F", name: "Agente de contenido", template: "Contenido mensual para una marca real", choices: "La marca, su tono y sus canales", example: "Emprendimiento de café con calendario de 4 semanas", open: false },
];

// Lienzo de personalización: 5 preguntas que alimentan todo el expediente.
// hint = cómo personalizar la respuesta; why = para qué sirve en el resto del curso.
export const CANVAS_QUESTIONS = [
  { key: "who", label: "¿Para quién es?", hint: "Piensa en un negocio que conozcas de verdad: tuyo, de tu familia o de alguien cercano, y en sus clientes.", why: "Define a quién le hablas en el brief, el diseño y la campaña." },
  { key: "problem", label: "¿Qué problema le resuelve hoy?", hint: "Escribe lo que pasa hoy sin tu app, como lo diría el dueño. Evita describir la solución.", why: "Es la base del problem statement del módulo 04." },
  { key: "data", label: "¿Qué datos maneja?", hint: "Separa lo que entra (lo que alguien registra) de lo que sale (lo que la app muestra o calcula).", why: "Se convierte en tu schema de base de datos en el módulo 13." },
  { key: "success", label: "¿Cómo sabrá que funcionó?", hint: "Un número o un cambio que se pueda ver en el primer mes.", why: "Será tu criterio de éxito del MVP en el módulo 07." },
  { key: "tester", label: "¿Quién lo va a probar antes del demo day?", hint: "Solo nombres o roles: alguien a quien puedas escribirle esta semana.", why: "Sin alguien que lo pruebe, el demo day es una suposición." },
] as const;

export type CanvasKey = (typeof CANVAS_QUESTIONS)[number]["key"];
export type Personalization = Partial<Record<CanvasKey, string>>;

export const MODULE_STEPS = ["Concepto", "Ejemplos", "Lab", "Refuerzo", "Aplicar al caso"] as const;

export const isModuleId = (id: string) => MODULES.some((m) => m.id === id);
export const isCaseId = (id: string): id is CaseId => CASES.some((c) => c.id === id);
