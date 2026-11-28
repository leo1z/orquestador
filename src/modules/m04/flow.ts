// Modelo y simulador del flujo del lab 04 (caso A: escanear el QR de un stand).
// Todo es puro: el componente del lab solo guarda estado y llama estas funciones.

export type CheckId = "internet" | "existe" | "primera";
export type NoAction = "nada" | "guardar" | "error-codigo" | "ya-tienes" | "escanea-de-nuevo";
export type MainAction = "pin" | "pin-progreso";
export type PurchaseAction = "nada" | "pin" | "personalizacion";

export interface Condition {
  id: string;
  check: CheckId;
  onNo: NoAction;
}

export interface Flow {
  conditions: Condition[];
  action: MainAction;
  purchase: PurchaseAction;
}

export const INITIAL_FLOW: Flow = { conditions: [], action: "pin", purchase: "nada" };

export const CHECKS: Record<CheckId, { question: string; short: string; needsServer: boolean }> = {
  internet: { question: "¿Hay conexión a internet?", short: "hay conexión", needsServer: false },
  existe: { question: "¿El código es de un stand de este evento?", short: "el código es del evento", needsServer: true },
  primera: { question: "¿Es la primera vez que escanea este stand?", short: "es la primera vez en este stand", needsServer: true },
};

export const NO_ACTIONS: Record<NoAction, { label: string; says: string | null }> = {
  nada: { label: "Nada (no responde)", says: null },
  guardar: { label: "Guardar el escaneo y reintentar al volver la señal", says: "Sin señal: guardamos tu escaneo y lo enviamos al reconectar" },
  "error-codigo": { label: "Mostrar: ese QR no es de este evento", says: "Ese QR no es de ningún stand de este evento" },
  "ya-tienes": { label: "Mostrar: ya tienes el pin de este stand", says: "Ya tienes el pin de este stand. Busca otro stand" },
  "escanea-de-nuevo": { label: "Mostrar: escanea de nuevo", says: "No pudimos leerlo, escanea de nuevo" },
};

export const MAIN_ACTIONS: Record<MainAction, string> = {
  pin: "Otorgar pin",
  "pin-progreso": "Otorgar pin y actualizar la barra de progreso",
};

export const PURCHASE_ACTIONS: Record<PurchaseAction, string> = {
  nada: "Nada",
  pin: "Otorgar otro pin",
  personalizacion: "Desbloquear una personalización de la chaqueta",
};

// Lo que es correcto responder cuando cada condición da NO.
const RIGHT_NO: Record<CheckId, NoAction> = { internet: "guardar", existe: "error-codigo", primera: "ya-tienes" };

export interface Scenario {
  id: string;
  title: string;
  kind: "scan" | "purchase";
  facts: { online: boolean; exists: boolean; first: boolean };
  expected: string; // lo que debería pasar, en palabras
}

export const SCENARIOS: Scenario[] = [
  { id: "s1", title: "Valeria escanea el stand de café por primera vez", kind: "scan", facts: { online: true, exists: true, first: true }, expected: "Gana el pin del stand" },
  { id: "s2", title: "Valeria vuelve a escanear el mismo stand", kind: "scan", facts: { online: true, exists: true, first: false }, expected: "No gana otro pin y entiende por qué" },
  { id: "s3", title: "Alguien escanea un QR de otro evento", kind: "scan", facts: { online: true, exists: false, first: true }, expected: "No gana pin y entiende por qué" },
  { id: "s4", title: "Valeria escanea en una zona sin señal", kind: "scan", facts: { online: false, exists: true, first: true }, expected: "Su escaneo no se pierde" },
  { id: "s5", title: "El emprendedor registra una compra de Valeria", kind: "purchase", facts: { online: true, exists: true, first: true }, expected: "Se desbloquea una personalización" },
];

export interface Result {
  scenarioId: string;
  pass: boolean;
  path: string[]; // ids de nodos recorridos: "trigger", ids de condición, "action", "purchase-trigger", "purchase"
  noAt: string | null; // condición que respondió NO
  sees: string; // lo que ve la persona
  why: string; // explicación cuando falla, o confirmación cuando pasa
}

export function simulate(flow: Flow, s: Scenario): Result {
  if (s.kind === "purchase") {
    const pass = flow.purchase === "personalizacion";
    return {
      scenarioId: s.id,
      pass,
      path: ["purchase-trigger", "purchase"],
      noAt: null,
      sees: flow.purchase === "nada" ? "Nada cambia en su chaqueta" : PURCHASE_ACTIONS[flow.purchase],
      why: pass
        ? "La compra desbloquea una personalización, como pide el caso."
        : flow.purchase === "pin"
          ? "Gana un pin, pero en el caso los pines son por visitar; comprar debe desbloquear una personalización."
          : "La compra no tiene ninguna acción conectada: el emprendedor registra la venta y no pasa nada.",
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
        sees: "La app se queda cargando",
        why: `Para saber si ${meta.short} hay que consultar al servidor, y sin señal no se puede. Revisa la conexión antes que esta condición.`,
      };
    }
    if (c.check === "internet") checkedOnline = true;
    const yes = c.check === "internet" ? s.facts.online : c.check === "existe" ? s.facts.exists : s.facts.first;
    if (!yes) {
      const says = NO_ACTIONS[c.onNo].says;
      if (!says) {
        return { scenarioId: s.id, pass: false, path, noAt: c.id, sees: "Nada: la pantalla no cambia", why: `La condición «${meta.question}» dio NO y su rama ELSE no hace nada. La persona no sabe qué pasó.` };
      }
      const right = RIGHT_NO[c.check] === c.onNo || (c.check === "existe" && c.onNo === "escanea-de-nuevo");
      return {
        scenarioId: s.id, pass: right, path, noAt: c.id, sees: says,
        why: right ? "La rama ELSE responde algo que explica lo que pasó." : `El mensaje no corresponde: el problema es que NO ${meta.short}.`,
      };
    }
  }

  path.push("action");
  if (!s.facts.online) {
    return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Error al guardar", why: "Llegó a otorgar el pin sin conexión: el pin no se pudo guardar y se perdió." };
  }
  if (!s.facts.exists) {
    return { scenarioId: s.id, pass: false, path, noAt: null, sees: `${MAIN_ACTIONS[flow.action]} (con un QR falso)`, why: "Nadie revisó que el código fuera del evento: cualquier QR da pines." };
  }
  if (!s.facts.first) {
    return { scenarioId: s.id, pass: false, path, noAt: null, sees: "Gana el mismo pin otra vez", why: "Nadie revisó si ya había escaneado: puede llenar la chaqueta en un solo stand." };
  }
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
  { id: "c1", text: "Un QR de otro evento no entrega pin", hint: "Agrega una condición que revise si el código es del evento.", done: (_, r) => passed(r, "s3") },
  { id: "c2", text: "Escanear dos veces el mismo stand no da doble pin", hint: "Hace falta revisar si es la primera vez en ese stand.", done: (_, r) => passed(r, "s2") },
  { id: "c3", text: "Sin señal, el escaneo no se pierde", hint: "Revisa la conexión, y hazlo antes de las condiciones que necesitan al servidor.", done: (_, r) => passed(r, "s4") },
  { id: "c4", text: "Comprar desbloquea una personalización", hint: "Es otro trigger: la regla de compra.", done: (_, r) => passed(r, "s5") },
  { id: "c5", text: "Ninguna condición termina en silencio", hint: "Cada IF necesita su ELSE con una respuesta.", done: (f) => f.conditions.length > 0 && f.conditions.every((c) => c.onNo !== "nada") },
  { id: "c6", text: "La chaqueta muestra el progreso al ganar un pin", hint: "Mira qué hace la acción final.", done: (f) => f.action === "pin-progreso" },
  { id: "c7", text: "Las 5 pruebas pasan", hint: "Ejecuta las pruebas y revisa la primera que falle.", done: (_, r) => r.length === SCENARIOS.length && r.every((x) => x.pass) },
];

// Pseudocódigo: así "leería" el flujo una máquina.
export function pseudocode(flow: Flow): string {
  const lines = ["CUANDO el asistente escanea el QR de un stand"];
  for (const c of flow.conditions) {
    const no = NO_ACTIONS[c.onNo].says;
    lines.push(`  SI NO ${CHECKS[c.check].short} → ${no ? `mostrar "${no}"` : "(nada)"}`);
  }
  lines.push(`  ${MAIN_ACTIONS[flow.action].toLowerCase()}`);
  lines.push("", "CUANDO el emprendedor registra una compra");
  lines.push(`  ${flow.purchase === "nada" ? "(nada)" : PURCHASE_ACTIONS[flow.purchase].toLowerCase()}`);
  return lines.join("\n");
}

let counter = 0;
export const newConditionId = () => `c${Date.now().toString(36)}${(counter++).toString(36)}`;
