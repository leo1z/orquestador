// Modelo y simulador del flujo del lab 06 (caso A: el cliente confirma un pedido).
// Todo es puro: el componente del lab solo guarda estado y llama estas funciones.

export type CheckId = "internet" | "stock" | "fecha" | "primera";
export type NoAction = "nada" | "guardar" | "agotado" | "fecha" | "ya-recibido" | "error";
export type MainAction = "guardar" | "guardar-avisar";
export type PaymentAction = "nada" | "cancelar" | "recordar";

export interface Condition {
  id: string;
  check: CheckId;
  onNo: NoAction;
}

export interface Flow {
  conditions: Condition[];
  action: MainAction;
  payment: PaymentAction;
}

export const INITIAL_FLOW: Flow = { conditions: [], action: "guardar", payment: "nada" };

type Fact = "online" | "stock" | "fecha" | "first";

export const CHECKS: Record<CheckId, { question: string; short: string; fact: Fact; needsServer: boolean }> = {
  internet: { question: "¿Hay conexión a internet?", short: "hay conexión", fact: "online", needsServer: false },
  stock: { question: "¿Hay stock de todo lo que pidió?", short: "hay stock", fact: "stock", needsServer: true },
  fecha: { question: "¿La fecha de entrega deja al menos 48 horas?", short: "la fecha deja 48 horas", fact: "fecha", needsServer: false },
  primera: { question: "¿Es la primera vez que llega este pedido?", short: "es la primera vez que llega", fact: "first", needsServer: true },
};

export const NO_ACTIONS: Record<NoAction, { label: string; says: string | null }> = {
  nada: { label: "Nada (no responde)", says: null },
  guardar: { label: "Guardar el pedido en el teléfono y enviarlo al volver la señal", says: "Sin señal: guardamos tu pedido y lo enviamos al reconectar" },
  agotado: { label: "Mostrar: ese producto se agotó, elige otro", says: "Ese producto se acaba de agotar. Elige otro o cambia la cantidad" },
  fecha: { label: "Mostrar: los encargos necesitan 48 horas", says: "Los encargos necesitan 48 horas. Elige otra fecha de entrega" },
  "ya-recibido": { label: "Mostrar: ya recibimos tu pedido", says: "Ya recibimos tu pedido. Este es tu enlace de seguimiento" },
  error: { label: "Mostrar: algo salió mal, intenta de nuevo", says: "Algo salió mal, intenta de nuevo" },
};

export const MAIN_ACTIONS: Record<MainAction, string> = {
  guardar: "Guardar el pedido",
  "guardar-avisar": "Guardar el pedido y avisar al dueño por Telegram",
};

export const PAYMENT_ACTIONS: Record<PaymentAction, string> = {
  nada: "Nada",
  cancelar: "Cancelar el pedido sin avisar",
  recordar: "Recordar al dueño y escribirle al cliente",
};

// Lo que es correcto responder cuando cada condición da NO.
const RIGHT_NO: Record<CheckId, NoAction> = { internet: "guardar", stock: "agotado", fecha: "fecha", primera: "ya-recibido" };

export interface Scenario {
  id: string;
  title: string;
  kind: "order" | "payment";
  facts: Record<Fact, boolean>;
  expected: string;
  ficha: string; // etiqueta corta de la ficha que viaja por el flujo
}

const ok = { online: true, stock: true, fecha: true, first: true };

export const SCENARIOS: Scenario[] = [
  { id: "s1", ficha: "Ana · chocolate · sábado", title: "Ana pide un pastel de chocolate para el sábado", kind: "order", facts: ok, expected: "Su pedido queda guardado" },
  { id: "s2", ficha: "Ana · 2.º clic", title: "Ana toca «Confirmar» dos veces", kind: "order", facts: { ...ok, first: false }, expected: "No se duplica y entiende qué pasó" },
  { id: "s3", ficha: "Luis · fresa · el último", title: "Luis pide el último pastel de fresa, que otra persona acaba de comprar", kind: "order", facts: { ...ok, stock: false }, expected: "No se acepta y sabe por qué" },
  { id: "s4", ficha: "Marta · para mañana", title: "Marta pide un pastel para mañana", kind: "order", facts: { ...ok, fecha: false }, expected: "No se acepta y sabe qué fecha elegir" },
  { id: "s5", ficha: "Ana · sin señal", title: "Ana confirma en un lugar sin señal", kind: "order", facts: { ...ok, online: false }, expected: "Su pedido no se pierde" },
  { id: "s6", ficha: "Pedido de Luis · 24 h", title: "El pedido de Luis cumple 24 horas sin pago", kind: "payment", facts: ok, expected: "El dueño y el cliente se enteran" },
];

export interface Result {
  scenarioId: string;
  pass: boolean;
  path: string[]; // ids de nodos: "trigger", ids de condición, "action", "payment-trigger", "payment"
  noAt: string | null;
  sees: string;
  why: string;
}

export function simulate(flow: Flow, s: Scenario): Result {
  if (s.kind === "payment") {
    const pass = flow.payment === "recordar";
    return {
      scenarioId: s.id,
      pass,
      path: ["payment-trigger", "payment"],
      noAt: null,
      sees: flow.payment === "nada" ? "Nada: el pedido se queda apartado" : PAYMENT_ACTIONS[flow.payment],
      why: pass
        ? "Nadie se queda esperando: el dueño puede llamar y el cliente sabe que falta pagar."
        : flow.payment === "cancelar"
          ? "Cancelar sin avisar deja al cliente creyendo que su pedido sigue en pie."
          : "No hay ninguna acción conectada: el producto se queda apartado para siempre.",
    };
  }

  const path = ["trigger"];
  let checkedOnline = false;
  for (const c of flow.conditions) {
    path.push(c.id);
    const meta = CHECKS[c.check];
    if (meta.needsServer && !s.facts.online && !checkedOnline) {
      return {
        scenarioId: s.id, pass: false, path, noAt: c.id,
        sees: "La pantalla se queda cargando",
        why: `Para saber si ${meta.short} hay que consultar al servidor, y sin señal no se puede. Revisa la conexión antes que esta condición.`,
      };
    }
    if (c.check === "internet") checkedOnline = true;
    if (!s.facts[meta.fact]) {
      const says = NO_ACTIONS[c.onNo].says;
      if (!says) {
        return { scenarioId: s.id, pass: false, path, noAt: c.id, sees: "Nada: la pantalla no cambia", why: `La condición «${meta.question}» dio NO y su rama ELSE no hace nada. El cliente no sabe qué pasó.` };
      }
      const right = RIGHT_NO[c.check] === c.onNo;
      return {
        scenarioId: s.id, pass: right, path, noAt: c.id, sees: says,
        why: right ? "La rama ELSE explica lo que pasó y qué hacer." : `El mensaje no corresponde: el problema es que NO ${meta.short}.`,
      };
    }
  }

  path.push("action");
  if (!s.facts.online) return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Error al guardar", why: "Intentó guardar sin conexión: el pedido se perdió." };
  if (!s.facts.stock) return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Pedido guardado (de algo que ya no hay)", why: "Nadie revisó el stock: el dueño tendrá que llamar a explicar que no hay." };
  if (!s.facts.fecha) return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Pedido guardado para mañana", why: "Nadie revisó la fecha: el encargo no se alcanza a preparar." };
  if (!s.facts.first) return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Aparecen dos pedidos iguales", why: "Nadie revisó si ya había llegado: el dueño prepara dos pasteles." };
  return { scenarioId: s.id, pass: true, path, noAt: null, sees: MAIN_ACTIONS[flow.action], why: "Todas las condiciones dieron SÍ y llegó a la acción." };
}

export const runAll = (flow: Flow) => SCENARIOS.map((s) => simulate(flow, s));

export interface Challenge {
  id: string;
  text: string;
  hint: string;
  done: (flow: Flow, results: Result[]) => boolean;
}

const passed = (results: Result[], id: string) => results.find((r) => r.scenarioId === id)?.pass === true;

export const CHALLENGES: Challenge[] = [
  { id: "c1", text: "Sin stock, el pedido no se acepta", hint: "Agrega una condición que revise el stock.", done: (_, r) => passed(r, "s3") },
  { id: "c2", text: "Tocar «Confirmar» dos veces no duplica el pedido", hint: "Hace falta revisar si el pedido ya había llegado.", done: (_, r) => passed(r, "s2") },
  { id: "c3", text: "Un encargo con menos de 48 horas no se acepta", hint: "Revisa la fecha de entrega.", done: (_, r) => passed(r, "s4") },
  { id: "c4", text: "Sin señal, el pedido no se pierde", hint: "Revisa la conexión, y hazlo antes de las condiciones que necesitan al servidor.", done: (_, r) => passed(r, "s5") },
  { id: "c5", text: "Un pedido sin pago no se queda olvidado", hint: "Es otro trigger: la regla de pago.", done: (_, r) => passed(r, "s6") },
  { id: "c6", text: "Ninguna condición termina en silencio", hint: "Cada IF necesita su ELSE con una respuesta.", done: (f) => f.conditions.length > 0 && f.conditions.every((c) => c.onNo !== "nada") },
  { id: "c7", text: "El dueño se entera de cada pedido nuevo", hint: "Mira qué hace la acción final.", done: (f) => f.action === "guardar-avisar" },
  { id: "c8", text: "Las 6 pruebas pasan", hint: "Ejecuta las pruebas y revisa la primera que falle.", done: (_, r) => r.length === SCENARIOS.length && r.every((x) => x.pass) },
];

// Pseudocódigo: así "leería" el flujo una máquina.
export function pseudocode(flow: Flow): string {
  const lines = ["CUANDO el cliente confirma su pedido"];
  for (const c of flow.conditions) {
    const no = NO_ACTIONS[c.onNo].says;
    lines.push(`  SI NO ${CHECKS[c.check].short} → ${no ? `mostrar "${no}"` : "(nada)"}`);
  }
  lines.push(`  ${MAIN_ACTIONS[flow.action].toLowerCase()}`);
  lines.push("", "CUANDO un pedido cumple 24 horas sin pago");
  lines.push(`  ${flow.payment === "nada" ? "(nada)" : PAYMENT_ACTIONS[flow.payment].toLowerCase()}`);
  return lines.join("\n");
}

let counter = 0;
export const newConditionId = () => `c${Date.now().toString(36)}${(counter++).toString(36)}`;
