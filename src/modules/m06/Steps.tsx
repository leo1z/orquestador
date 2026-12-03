import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { Choices, Deliverable, Exercise, PairPicker, Quiz, chip, type Pair, type QuizItem } from "../shared";
import { CHECKS, INITIAL_FLOW, MAIN_ACTIONS, NO_ACTIONS, PAYMENT_ACTIONS, type Flow } from "./flow";

/* ───────── 1. Concepto ───────── */

const TERMS = [
  { name: "Trigger", es: "Lo que arranca el flujo", ex: "El cliente confirma su pedido" },
  { name: "Condition (IF)", es: "Una pregunta de sí o no", ex: "¿Hay stock de todo lo que pidió?" },
  { name: "ELSE", es: "Qué pasa cuando la respuesta es NO", ex: "Mostrar «Ese producto se agotó, elige otro»" },
  { name: "Router", es: "Un punto donde el flujo se abre en varias ramas", ex: "Si paga por transferencia va por un camino; si paga en efectivo, por otro" },
  { name: "Action", es: "Lo que el sistema hace", ex: "Guardar el pedido y avisar al dueño" },
  { name: "Loop", es: "Repetir lo mismo para cada elemento de una lista", ex: "Para cada producto del carrito, restar del stock" },
  { name: "Error handler", es: "Qué hacer cuando un paso falla", ex: "Si Telegram no responde, reintentar en 5 minutos" },
  { name: "State", es: "En qué punto está algo", ex: "Pedido nuevo, confirmado, en preparación, entregado" },
  { name: "Edge case", es: "El caso raro que rompe el flujo", ex: "El cliente toca «Confirmar» dos veces" },
];

export function Concepto06() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-6">
      <div className="grid max-w-3xl gap-3">
        <p className="m-0">
          Antes de pedirle a una IA que construya algo, tienes que poder decir qué pasa en cada situación. Eso es un flujo: una regla
          que dice <strong>cuándo</strong> arranca, <strong>qué revisa</strong> y <strong>qué hace</strong>.
        </p>
        <p className="m-0">Casi toda regla cabe en una frase:</p>
        <p className="m-0 rounded-[14px] bg-panel-sunk p-4 font-display text-lg">
          Cuando <span className="text-violet-deep">[trigger]</span>, si <span className="text-violet-deep">[condición]</span>, entonces{" "}
          <span className="text-violet-deep">[acción]</span>; si no, <span className="text-violet-deep">[otra acción]</span>.
        </p>
        <p className="m-0">
          Las herramientas de automatización como Make o n8n dibujan esa frase como <strong>nodos</strong>: cajas conectadas donde cada
          una recibe algo, hace una sola cosa y entrega el resultado a la siguiente. Pensar en nodos es partir un problema en pasos tan
          pequeños que una máquina los pueda seguir.
        </p>
        <p className="m-0">Toca cada término para ver cómo aparece en la tienda.</p>
      </div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {TERMS.map((t) => (
          <li key={t.name}>
            <button
              type="button"
              onClick={() => setOpen(open === t.name ? null : t.name)}
              aria-expanded={open === t.name}
              className="grid min-h-24 w-full content-start gap-1 rounded-[14px] border border-[#cfc9bc] p-4 text-left hover:border-panel-ink"
            >
              <span className="font-mono text-xs text-violet-deep">{t.name}</span>
              <span className="font-bold">{t.es}</span>
              {open === t.name && <span className="text-sm text-panel-muted">En la tienda: {t.ex}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
  {
    title: "Una regla",
    a: "Cuando alguien pide, guardar el pedido.",
    b: "Cuando un cliente confirma su pedido, si hay stock, guardarlo y avisar al dueño; si no, decirle que se agotó y que elija otro.",
    good: "b",
    why: "La buena dice cuándo arranca, qué revisa y qué pasa en los dos caminos. La mala solo cubre el caso feliz: si no hay stock, nadie sabe qué hacer.",
  },
  {
    title: "El orden de las condiciones",
    a: "1. ¿Hay conexión? 2. ¿Hay stock? 3. Guardar.",
    b: "1. ¿Hay stock? 2. ¿Hay conexión? 3. Guardar.",
    good: "a",
    why: "Para saber si hay stock hay que preguntarle al servidor. Si eso va primero y no hay señal, la app se queda cargando. Lo que no depende de nada va antes.",
  },
  {
    title: "La lista de edge cases",
    a: "Probé que el pedido se guarde. Funciona.",
    b: "Probé: pedido normal, carrito vacío, doble clic en Confirmar, sin señal, fecha para mañana y dos personas pidiendo el último pastel.",
    good: "b",
    why: "Probar solo el caso feliz no dice nada. La buena lista sale de hacerse preguntas fijas, como las de abajo.",
  },
];

const QUESTIONS = [
  { q: "¿Y si llega vacío?", ex: "Carrito sin productos, cliente sin teléfono" },
  { q: "¿Y si llega repetido?", ex: "Doble clic en Confirmar" },
  { q: "¿Y si llega tarde?", ex: "Pagan un pedido que ya se canceló" },
  { q: "¿Y si no hay conexión?", ex: "Confirma sin señal" },
  { q: "¿Y si los datos son raros?", ex: "Cantidad 0, un monto menor al total" },
  { q: "¿Y si pasa dos veces al mismo tiempo?", ex: "Dos personas piden el último pastel" },
];

export function Ejemplos06({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const done = PAIRS.every((_, i) => picks[i] !== undefined);
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-5">
      <p className="m-0 max-w-3xl">En cada par, elige cuál está bien hecho antes de ver por qué.</p>
      <PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} />
      <section className="grid gap-3">
        <h3 className="m-0 font-display text-base font-bold">Seis preguntas para encontrar edge cases</h3>
        <p className="m-0 text-sm text-panel-muted">Hazlas sobre cualquier flujo antes de darlo por terminado. Las vas a usar en el Refuerzo.</p>
        <ol className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {QUESTIONS.map((x, i) => (
            <li key={x.q} className="grid grid-cols-[28px_1fr] gap-2 rounded-[14px] border border-[#cfc9bc] p-3 text-sm">
              <span className="font-mono text-xs text-panel-muted">{i + 1}</span>
              <span>
                <strong>{x.q}</strong>
                <span className="block text-panel-muted">{x.ex}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ───────── 4. Refuerzo ───────── */

type Kind = "trigger" | "condition" | "action";
const CLASSIFY: { text: string; kind: Kind }[] = [
  { text: "Llega un correo nuevo", kind: "trigger" },
  { text: "¿El remitente es un cliente?", kind: "condition" },
  { text: "Mover el correo a la carpeta Clientes", kind: "action" },
  { text: "Son las 8:00 a. m. del lunes", kind: "trigger" },
  { text: "Enviar un recordatorio", kind: "action" },
  { text: "¿La factura está vencida?", kind: "condition" },
];
const KIND_LABEL: Record<Kind, string> = { trigger: "Trigger", condition: "Condición", action: "Acción" };

// Cazador de edge cases: las 6 preguntas aplicadas al flujo de registrar un pago.
const HUNT = [
  {
    q: "¿Y si llega vacío?", situation: "El cliente no dejó teléfono ni correo y el dueño marca su pedido como pagado.",
    options: [
      { text: "Enviar el aviso igual", right: false, why: "No hay a dónde enviarlo: el aviso se pierde y nadie se entera." },
      { text: "Pedir un contacto obligatorio al confirmar el pedido", right: true, why: "El problema se evita antes: sin contacto no hay pedido." },
      { text: "No hacer nada", right: false, why: "El cliente nunca sabe que su pago llegó." },
    ],
  },
  {
    q: "¿Y si llega repetido?", situation: "El dueño marca dos veces como pagado el mismo pedido.",
    options: [
      { text: "Avisar al cliente dos veces", right: false, why: "Parece un error y confunde al cliente." },
      { text: "Ignorar la segunda vez: ya está confirmado", right: true, why: "Un pedido confirmado no cambia por confirmarlo otra vez." },
      { text: "Crear otro pedido", right: false, why: "Aparece un pedido fantasma que nadie pidió." },
    ],
  },
  {
    q: "¿Y si llega tarde?", situation: "Pagan un pedido que ya se canceló por las 24 horas sin pago.",
    options: [
      { text: "Confirmarlo sin revisar nada", right: false, why: "Puede que el producto ya se vendió a otra persona." },
      { text: "Preguntar al dueño si lo reactiva y revisar el stock", right: true, why: "El dueño decide, con el stock a la vista." },
      { text: "Ignorar el pago", right: false, why: "El cliente pagó y nadie le responde." },
    ],
  },
  {
    q: "¿Y si no hay conexión?", situation: "El dueño marca el pago desde su celular sin señal.",
    options: [
      { text: "Mostrar «Listo» aunque no se guardó", right: false, why: "El dueño cree que está hecho y el cambio se pierde." },
      { text: "Guardar el cambio y enviarlo al volver la señal", right: true, why: "El cambio no se pierde y el dueño sabe que está pendiente." },
      { text: "Borrar el pedido", right: false, why: "Se pierde información por un problema de señal." },
    ],
  },
  {
    q: "¿Y si los datos son raros?", situation: "El monto que pagó el cliente es menor al total.",
    options: [
      { text: "Confirmar el pedido igual", right: false, why: "Se entrega un pedido que no está pagado completo." },
      { text: "Marcar pago parcial y mostrar cuánto falta", right: true, why: "El estado dice la verdad y el dueño puede cobrar la diferencia." },
      { text: "Rechazar el pago", right: false, why: "El dinero ya llegó: rechazarlo no lo devuelve." },
    ],
  },
  {
    q: "¿Y si pasa dos veces al mismo tiempo?", situation: "El dueño marca «pagado» y el ayudante marca «en preparación» en el mismo momento.",
    options: [
      { text: "El segundo cambio borra el primero sin avisar", right: false, why: "Se pierde el pago o el avance y nadie lo nota." },
      { text: "Guardar los dos cambios en orden y mostrar el historial", right: true, why: "Cada cambio queda registrado con quién lo hizo." },
      { text: "Bloquear el pedido para siempre", right: false, why: "Nadie puede volver a tocarlo." },
    ],
  },
];

const QUIZ: QuizItem[] = [
  {
    q: "En «Cuando llega un pedido, si hay stock, confirmarlo», ¿cuál es el trigger?",
    options: ["Llega un pedido", "Hay stock", "Confirmarlo"],
    right: 0,
    why: "El trigger es lo que arranca el flujo. «Hay stock» es la condición.",
  },
  {
    q: "Tu flujo revisa «¿Hay stock?» antes que «¿Hay conexión?». ¿Qué falla?",
    options: ["Nada, el orden no importa", "Sin señal no se puede consultar el stock y la app se queda cargando", "Se duplican los pedidos"],
    right: 1,
    why: "Las condiciones que necesitan al servidor van después de revisar la conexión.",
  },
  {
    q: "¿Qué es un ELSE vacío?",
    options: ["Una condición que siempre da sí", "Un camino donde la persona no recibe ninguna respuesta", "Un trigger sin acción"],
    right: 1,
    why: "Si la respuesta es NO y no pasa nada, la persona no sabe qué ocurrió.",
  },
  {
    q: "¿Qué nodo usarías para restar del stock cada producto del carrito?",
    options: ["Un router", "Un loop", "Un trigger"],
    right: 1,
    why: "Un loop repite la misma acción para cada elemento de una lista.",
  },
];

export function Refuerzo06({ onReady }: StepProps) {
  const [cls, setCls] = useState<Record<number, Kind>>({});
  const [hunt, setHunt] = useState<Record<number, number>>({});
  const [quizOk, setQuizOk] = useState(false);

  const clsOk = CLASSIFY.every((c, i) => cls[i] === c.kind);
  const huntOk = HUNT.every((h, i) => hunt[i] !== undefined && h.options[hunt[i]].right);
  const all = clsOk && huntOk && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">
        Tres ejercicios con situaciones nuevas. El último es el check: con 3 de 4 correctas cierras el Refuerzo.
      </p>

      <Exercise n={1} title="¿Trigger, condición o acción?" ok={clsOk}>
        <ul className="m-0 grid list-none gap-3 p-0">
          {CLASSIFY.map((c, i) => {
            const pick = cls[i];
            return (
              <li key={c.text} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
                <span>
                  {c.text}
                  {pick && <span className={`ml-2 text-xs font-bold ${pick === c.kind ? "text-violet-deep" : "text-coral-ink"}`}>{pick === c.kind ? "✓ Correcto" : "✗ Revisa"}</span>}
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label={`Tipo de: ${c.text}`}>
                  {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                    <button key={k} type="button" aria-pressed={pick === k} onClick={() => setCls({ ...cls, [i]: k })} className={chip(pick === k)}>{KIND_LABEL[k]}</button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </Exercise>

      <Exercise n={2} title="Cazador de edge cases" ok={huntOk}>
        <p className="m-0">
          Flujo: <span className="font-display">«Cuando el dueño marca un pedido como pagado, cambiar el estado a Confirmado y avisar al cliente.»</span>{" "}
          Aplica las seis preguntas y elige qué debería pasar.
        </p>
        <ol className="m-0 grid list-none gap-3 p-0">
          {HUNT.map((h, i) => (
            <li key={h.q} className="grid gap-2 rounded-[14px] bg-panel p-3">
              <p className="m-0 text-sm"><strong className="font-mono text-xs text-violet-deep">{h.q}</strong><span className="block">{h.situation}</span></p>
              <Choices options={h.options} picked={hunt[i] ?? null} onPick={(j) => setHunt({ ...hunt, [i]: j })} />
            </li>
          ))}
        </ol>
      </Exercise>

      <Exercise n={3} title="Check" ok={quizOk}>
        <Quiz items={QUIZ} pass={3} onResult={setQuizOk} />
      </Exercise>
    </div>
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const STATES = ["Nuevo", "Confirmado", "En preparación", "Listo para entregar", "Entregado", "Cancelado"];
const EDGE_IDEAS = [
  "Se acaba el stock mientras alguien compra",
  "Piden un encargo con menos tiempo del mínimo",
  "El cliente toca «Confirmar» dos veces",
  "Nadie confirma el pago en 24 horas",
  "Pagan menos del total",
  "El cliente quiere cambiar el pedido ya confirmado",
];

function flowMarkdown(flow: Flow): string[] {
  const lines = ["**Cuando** el cliente confirma su pedido:"];
  flow.conditions.forEach((c, i) => {
    const no = NO_ACTIONS[c.onNo].says;
    lines.push(`${i + 1}. **Si** ${CHECKS[c.check].question.replace(/[¿?]/g, "").toLowerCase()} → sigue. **Si no** → ${no ? `mostrar «${no}»` : "(falta definir)"}.`);
  });
  lines.push(`${flow.conditions.length + 1}. **Entonces:** ${MAIN_ACTIONS[flow.action].toLowerCase()}.`, "");
  lines.push(`**Cuando** un pedido cumple 24 horas sin pago: ${flow.payment === "nada" ? "(falta definir)" : PAYMENT_ACTIONS[flow.payment].toLowerCase()}.`);
  return lines;
}

export function Aplicar06({ me, onReady }: StepProps) {
  const [flow, setFlow] = useState<Flow>(INITIAL_FLOW);
  const [states, setStates] = useState<string[]>(STATES.slice(0, 5));
  const [edges, setEdges] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [lead, setLead] = useState("");
  const [savedOnce, setSavedOnce] = useState(false);

  useEffect(() => {
    api.getLab<{ flow: Flow }>("06").then(({ state }) => state?.flow && setFlow(state.flow), () => undefined);
  }, []);

  const p = me.personalization;
  const md = useMemo(() => {
    const out = [
      `# Flujo de pedidos · ${p.who ? p.who.split(/[.\n]/)[0] : "mi emprendimiento"}`,
      "",
      "Módulo 06 · Lógica y flujos",
      "",
      "## Regla principal",
      ...flowMarkdown(flow),
      "",
      "## Tiempo mínimo para un pedido",
      lead.trim() || "(falta definir)",
      "",
      "## Estados de un pedido",
      ...states.map((s, i) => `${i + 1}. ${s}`),
      "",
      "## Edge cases y qué hacer",
      ...(edges.length ? edges.map((e) => `- ${e}`) : ["- (falta definir)"]),
    ];
    if (p.problem) out.push("", "## Problema que resuelve", p.problem);
    return out.join("\n");
  }, [flow, states, edges, lead, p.who, p.problem]);

  const missing = [
    flow.conditions.length === 0 && "Tu flujo del lab no tiene condiciones: vuelve al Lab.",
    flow.conditions.some((c) => c.onNo === "nada") && "Hay una condición sin ELSE en tu flujo.",
    !lead.trim() && "Escribe cuánto tiempo necesita tu negocio para preparar un pedido.",
    edges.length < 3 && `Elige o escribe al menos 3 edge cases (llevas ${edges.length}).`,
  ].filter(Boolean) as string[];

  useEffect(() => onReady?.(savedOnce && missing.length === 0), [savedOnce, missing.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-5">
        <p className="m-0">Ahora el flujo es de tu negocio. La regla principal viene de lo que armaste en el Lab; completa lo que es propio.</p>

        <label className="grid gap-2">
          <span className="font-bold">¿Cuánto tiempo necesita tu negocio para preparar un pedido?</span>
          <span className="text-sm text-panel-muted">Ejemplo: 48 horas para pasteles, mismo día para ropa en stock, 1 semana para arte por encargo.</span>
          <input value={lead} onChange={(e) => setLead(e.target.value.slice(0, 200))} className="min-h-11 rounded-[8px] border border-[#b9b2a3] bg-panel px-3" />
        </label>

        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">¿Por qué estados pasa un pedido?</legend>
          <div className="flex flex-wrap gap-2">
            {STATES.map((s) => <button key={s} type="button" aria-pressed={states.includes(s)} onClick={() => toggle(states, setStates, s)} className={chip(states.includes(s))}>{s}</button>)}
          </div>
        </fieldset>

        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">¿Qué edge cases tiene tu negocio?</legend>
          <span className="text-sm text-panel-muted">Usa las seis preguntas. Elige los que apliquen y agrega los tuyos con qué debería pasar.</span>
          <div className="flex flex-wrap gap-2">
            {[...EDGE_IDEAS, ...edges.filter((e) => !EDGE_IDEAS.includes(e))].map((e) => (
              <button key={e} type="button" aria-pressed={edges.includes(e)} onClick={() => toggle(edges, setEdges, e)} className={chip(edges.includes(e))}>{e}</button>
            ))}
          </div>
          <form className="flex gap-2" onSubmit={(ev) => { ev.preventDefault(); const v = custom.trim(); if (v && !edges.includes(v)) setEdges([...edges, v]); setCustom(""); }}>
            <label className="sr-only" htmlFor="edge-custom">Edge case propio</label>
            <input id="edge-custom" value={custom} onChange={(e) => setCustom(e.target.value.slice(0, 160))} placeholder="Ej.: piden delivery fuera de zona → ofrecer retiro" className="min-h-11 flex-1 rounded-[8px] border border-[#b9b2a3] bg-panel px-3 text-sm" />
            <button type="submit" className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Agregar</button>
          </form>
        </fieldset>

        {missing.length > 0 && (
          <ul className="m-0 grid gap-1 pl-5 text-sm text-coral-ink">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
        )}
      </div>

      <Deliverable moduleId="06" filename="06-flujo-pedidos.md" md={md} onSaved={() => setSavedOnce(true)} />
    </div>
  );
}
