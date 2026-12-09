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

export type CaseId = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
export type CaseLevel = "inicial" | "intermedio" | "avanzado";

export interface CaseTemplate {
  id: CaseId;
  name: string;
  template: string;
  choices: string; // lo que la persona personaliza
  example: string; // ejemplo de referencia
  level: CaseLevel; // inicial se elige desde el inicio; intermedio al terminar un inicial; avanzado al terminar un intermedio (docs/brief.md)
  ai: string; // qué hace la IA dentro del producto
  open: boolean; // si ya tiene contenido para elegirse (el piloto es el 1)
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

const CASE_5_PROJECT: CaseProject = {
  name: "La tienda de Valeria (web app)",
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

const CASE_5_BRIEF: CaseBrief = {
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

const CASE_5_CANVAS: CaseCanvas = {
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

const CASE_1_PROJECT: CaseProject = {
  name: "La landing de Valeria",
  pieces: {
    "00": "Tu kit de herramientas",
    "01": "Tu guía de uso de IA",
    "02": "Tu plantilla de pedido",
    "03": "Tu landing v0 publicada",
    "04": "El problema que resuelve",
    "05": "Nombre y promesa",
    "06": "Flujo del pedido",
    "07": "Alcance de la v1",
    "08": "PRD",
    "09": "Recorrido en wireframe",
    "10": "Componentes de la página",
    "11": "Look and feel",
    "12": "Dirección web",
    "13": "Hoja de pedidos",
    "14": "Arquitectura",
    "15": "Contexto para la IA",
    "16": "Historial de versiones",
    "17": "Landing que funciona",
    "18": "Proyecto en tu computadora",
    "19": "Pruebas pasadas",
    "20": "Formulario conectado",
    "21": "Avisos por Telegram",
    "22": "Publicada en internet",
    "23": "Salud vigilada",
    "24": "Respuestas con tus productos",
    "25": "Resumen de pedidos del día",
    "26": "Seguridad y costos",
    "27": "Campaña de Navidad",
    "28": "Métricas",
  },
};

const CASE_1_BRIEF: CaseBrief = {
  what:
    "Una página para recibir pedidos de una temporada: muestra los productos, las fechas límite y un formulario que guarda cada pedido en una hoja de cálculo. La IA escribe los textos de la página y confirma cada pedido con un mensaje personalizado.",
  flow: [
    "El cliente abre la página desde Instagram, WhatsApp o un QR impreso",
    "Ve los productos, sus precios y hasta qué día se puede pedir",
    "Llena el formulario: producto, fecha de entrega y cómo contactarlo",
    "El pedido queda en la hoja y el dueño recibe un aviso por Telegram",
    "El cliente recibe una confirmación con los datos de su pedido",
  ],
  roles: [
    { name: "Cliente", does: "Ve la página, elige y deja su pedido" },
    { name: "Dueño", does: "Revisa los pedidos en la hoja, recibe avisos y confirma la entrega" },
  ],
  keep: "Página → formulario → hoja → confirmación. Esa mecánica se mantiene; el negocio y la temporada los cambias por algo que conozcas.",
  personalize: [
    { what: "El negocio", examples: "Repostería, comida para fiestas, artesanías, ropa, plantas, o un servicio como fotografía o clases" },
    { what: "La temporada o el motivo", examples: "Navidad, Día de la Madre, regreso a clases, una feria o un lanzamiento" },
    { what: "Qué se pide", examples: "Productos con fecha de entrega, reservas de cupo o inscripciones" },
    { what: "Cómo confirma", examples: "Correo o enlace de WhatsApp con el pedido escrito" },
  ],
  outcome: "Tu landing publicada con su propia dirección web, su código en GitHub, pedidos que llegan solos a una hoja con aviso por Telegram, confirmaciones escritas por IA y una campaña de lanzamiento medida.",
};

const CASE_1_CANVAS: CaseCanvas = {
  who: {
    demo: "La repostería de Valeria, que abre pedidos de pasteles para Navidad, y sus clientes de la colonia",
    options: [
      "Un negocio de comida que toma pedidos para el Día de la Madre",
      "Una persona que vende artesanías en una feria y quiere apartados",
      "Un servicio como fotografía o clases que abre cupos de temporada",
      "Una tienda de ropa que lanza una colección",
    ],
  },
  problem: {
    demo: "En diciembre los pedidos llegan por WhatsApp a toda hora, se anotan a mano y algunos se pierden o se confunden las fechas",
    options: [
      "Los clientes preguntan lo mismo: precios, sabores, fechas límite",
      "Se aceptan más pedidos de los que se pueden preparar",
      "No hay un lugar para ver todos los pedidos de la temporada juntos",
      "Nadie sabe cuántos pedidos llegaron por cada publicación",
    ],
  },
  data: {
    demo: "Entra: los pedidos del formulario (producto, fecha de entrega, nombre y contacto). Sale: la lista de pedidos por fecha y la confirmación al cliente",
    options: [
      "Entra: reservas de cupo. Sale: cupos que quedan por día",
      "Entra: inscripciones. Sale: lista de inscritos y confirmación",
      "Entra: apartados de productos. Sale: qué queda disponible",
    ],
  },
  success: {
    demo: "Ningún pedido de Navidad se pierde y la mitad llega por la página en vez de mensajes sueltos",
    options: [
      "Todos los pedidos de la temporada están en una sola hoja",
      "Ningún día se aceptan más pedidos de los que se pueden preparar",
      "Se sabe qué publicación trajo más pedidos",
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

export const CASES: CaseTemplate[] = [
  { id: "1", name: "Landing page", level: "inicial", template: "Una página que recibe pedidos o reservas de una temporada", choices: "El negocio, la temporada, qué se pide y cómo se confirma", example: "La repostería de Valeria abre pedidos de Navidad", ai: "Escribe los textos y confirma cada pedido con un mensaje personalizado", open: true, canvas: CASE_1_CANVAS, brief: CASE_1_BRIEF, project: CASE_1_PROJECT },
  { id: "2", name: "Automatización", level: "inicial", template: "Un flujo que recibe solicitudes, las ordena y avisa solo", choices: "El servicio, qué solicitudes llegan y por dónde se avisa", example: "Una clínica dental que agenda citas sin llamadas", ai: "Clasifica cada solicitud y redacta el resumen del día", open: false },
  { id: "3", name: "Website", level: "inicial", template: "Un sitio de varias páginas con contenido que se edita sin código", choices: "El lugar, sus páginas y qué se actualiza seguido", example: "Un restaurante familiar con menú del día y reservas", ai: "Describe los platos y los traduce para turistas", open: false },
  { id: "4", name: "Dashboard", level: "intermedio", template: "Un tablero que convierte una hoja de datos en decisiones", choices: "El negocio, sus métricas y de dónde salen los datos", example: "Una marca de ropa que vende por Instagram", ai: "Explica la semana en tres frases y señala lo raro", open: false },
  { id: "5", name: "Web app", level: "intermedio", template: "Catálogo, pedidos con estados, clientes y panel con login", choices: "El negocio, si vende con stock o por encargo, cómo cobra y cómo entrega", example: "La repostería de Valeria crece y deja los cuadernos", ai: "Sugiere cuánto producir mañana", open: false, canvas: CASE_5_CANVAS, brief: CASE_5_BRIEF, project: CASE_5_PROJECT },
  { id: "6", name: "App para celular", level: "avanzado", template: "Una app instalable que funciona sin internet", choices: "Qué registra, sus categorías y qué avisos da", example: "Control de gastos con foto del recibo", ai: "Lee el recibo y lo clasifica", open: false },
  { id: "7", name: "Agente IA", level: "avanzado", template: "Un asistente que responde con tus documentos y usa herramientas", choices: "El negocio, sus documentos y qué puede consultar", example: "Atención de una ferretería con inventario", ai: "Es el producto: responde, consulta y pasa a una persona", open: false },
  { id: "8", name: "Juego", level: "avanzado", template: "Un juego corto cuyas reglas enseñan cómo funciona algo real", choices: "El negocio o sistema que se simula y sus eventos", example: "Simulador de un puesto de baleadas durante 7 días", ai: "Crea clientes con personalidad y los eventos de cada día", open: false },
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
