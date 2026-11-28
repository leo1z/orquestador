import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { CHECKS, INITIAL_FLOW, MAIN_ACTIONS, NO_ACTIONS, PURCHASE_ACTIONS, type Flow } from "./flow";

const chip = (on: boolean) =>
  `min-h-11 rounded-[14px] border px-3 py-2 text-left text-sm ${on ? "border-violet bg-violet font-bold text-on-violet" : "border-[#cfc9bc] hover:border-panel-ink"}`;

/* ───────── 1. Concepto ───────── */

const TERMS = [
  { name: "Trigger", es: "Lo que arranca el flujo", ex: "El asistente escanea un QR" },
  { name: "Condition (IF)", es: "Una pregunta de sí o no", ex: "¿Ya escaneó este stand?" },
  { name: "ELSE", es: "Qué pasa cuando la respuesta es NO", ex: "Mostrar «Ya tienes este pin»" },
  { name: "Action", es: "Lo que el sistema hace", ex: "Otorgar el pin" },
  { name: "State", es: "En qué punto está alguien", ex: "Registrado, coleccionando, chaqueta completa" },
  { name: "Edge case", es: "El caso raro que rompe el flujo", ex: "Se fue la señal justo al escanear" },
];

export function Concepto04() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-6">
      <div className="grid max-w-3xl gap-3">
        <p className="m-0">
          Antes de pedirle a una IA que construya algo, tienes que poder decir qué pasa en cada situación. Eso es un flujo:
          una regla que dice <strong>cuándo</strong> arranca, <strong>qué revisa</strong> y <strong>qué hace</strong>.
        </p>
        <p className="m-0">Casi todo flujo cabe en una frase:</p>
        <p className="m-0 rounded-[14px] bg-panel-sunk p-4 font-display text-lg">
          Cuando <span className="text-violet-deep">[trigger]</span>, si <span className="text-violet-deep">[condición]</span>, entonces{" "}
          <span className="text-violet-deep">[acción]</span>; si no, <span className="text-violet-deep">[otra acción]</span>.
        </p>
        <p className="m-0">
          El error más común no está en lo que pasa cuando todo sale bien, sino en lo que nadie pensó: el «si no». Toca cada término para ver un ejemplo de tu pasaporte.
        </p>
      </div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {TERMS.map((t) => (
          <li key={t.name}>
            <button type="button" onClick={() => setOpen(open === t.name ? null : t.name)} aria-expanded={open === t.name} className="grid min-h-24 w-full content-start gap-1 rounded-[14px] border border-[#cfc9bc] p-4 text-left hover:border-panel-ink">
              <span className="font-mono text-xs text-violet-deep">{t.name}</span>
              <span className="font-bold">{t.es}</span>
              {open === t.name && <span className="text-sm text-panel-muted">En el pasaporte: {t.ex}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── 2. Ejercicios ───────── */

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

const EDGE = {
  rule: "Cuando alguien paga, enviar el recibo por correo.",
  options: [
    { text: "El pago es de una persona nueva", right: false, why: "Eso no rompe nada: el recibo se envía igual." },
    { text: "La persona escribió mal su correo", right: true, why: "Exacto. El recibo rebota y nadie se entera. Falta un ELSE: si el envío falla, avisar en pantalla." },
    { text: "El pago es por la mañana", right: false, why: "La hora no cambia lo que debe pasar." },
  ],
};

const ORDER_RIGHT = [
  "Alguien pide prestado un libro",
  "¿El libro está disponible?",
  "Si no: avisar cuándo vuelve",
  "Si sí: registrar el préstamo y la fecha de devolución",
];

const FILL = {
  before: "Cuando alguien se inscribe a un taller, si quedan cupos, confirmar su lugar; si no,",
  options: [
    { text: "…no hacer nada.", right: false, why: "Así la persona cree que quedó inscrita. Un ELSE vacío es un problema." },
    { text: "…anotarla en lista de espera y decírselo.", right: true, why: "Bien: la persona sabe qué pasó y qué sigue." },
    { text: "…confirmar su lugar igual.", right: false, why: "Entonces la condición no sirve: el taller se sobrellena." },
  ],
};

export function Ejercicios04({ onReady }: StepProps) {
  const [cls, setCls] = useState<Record<number, Kind>>({});
  const [edge, setEdge] = useState<number | null>(null);
  const [order, setOrder] = useState<string[]>(() => [ORDER_RIGHT[3], ORDER_RIGHT[1], ORDER_RIGHT[0], ORDER_RIGHT[2]]);
  const [orderChecked, setOrderChecked] = useState(false);
  const [fill, setFill] = useState<number | null>(null);

  const clsOk = CLASSIFY.every((c, i) => cls[i] === c.kind);
  const orderOk = order.every((t, i) => t === ORDER_RIGHT[i]);
  const done = [clsOk, edge !== null && EDGE.options[edge].right, orderChecked && orderOk, fill !== null && FILL.options[fill].right];
  useEffect(() => onReady?.(done.every(Boolean)), [done.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  function move(i: number, d: -1 | 1) {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setOrder(next);
    setOrderChecked(false);
  }

  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">{done.filter(Boolean).length} de 4 ejercicios resueltos. Puedes intentar las veces que quieras.</p>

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
        <p className="m-0 text-sm text-panel-muted">Pista: las condiciones son preguntas de sí o no.</p>
      </Exercise>

      <Exercise n={2} title="Encuentra el edge case" ok={edge !== null && EDGE.options[edge].right}>
        <p className="m-0 font-display">«{EDGE.rule}» ¿Qué situación rompe esta regla?</p>
        <Choices options={EDGE.options} picked={edge} onPick={setEdge} />
      </Exercise>

      <Exercise n={3} title="Ordena el flujo del préstamo de libros" ok={orderChecked && orderOk}>
        <ol className="m-0 grid list-none gap-2 p-0">
          {order.map((t, i) => (
            <li key={t} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-[14px] border border-[#cfc9bc] px-3 py-1 text-sm">
              <span><span className="mr-2 font-mono text-xs text-panel-muted">{i + 1}</span>{t}</span>
              <span className="flex gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Subir: ${t}`} className="size-11 rounded-full disabled:opacity-30">↑</button>
                <button type="button" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label={`Bajar: ${t}`} className="size-11 rounded-full disabled:opacity-30">↓</button>
              </span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setOrderChecked(true)} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">Revisar orden</button>
          {orderChecked && (
            <p className={`m-0 text-sm font-bold ${orderOk ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
              {orderOk ? "✓ Primero el trigger, luego la pregunta, luego cada respuesta." : "✗ Todavía no. ¿Qué tiene que pasar primero para que el flujo arranque?"}
            </p>
          )}
        </div>
      </Exercise>

      <Exercise n={4} title="Completa el ELSE" ok={fill !== null && FILL.options[fill].right}>
        <p className="m-0 font-display">«{FILL.before} …»</p>
        <Choices options={FILL.options} picked={fill} onPick={setFill} />
      </Exercise>
    </div>
  );
}

function Exercise({ n, title, ok, children }: { n: number; title: string; ok: boolean; children: React.ReactNode }) {
  return (
    <section className={`grid gap-3 rounded-[14px] border-2 p-4 ${ok ? "border-violet" : "border-transparent bg-panel-sunk"}`}>
      <h3 className="m-0 flex items-center gap-2 font-display text-base font-bold">
        <span className={`grid size-7 place-items-center rounded-full font-mono text-xs ${ok ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`} aria-hidden="true">{ok ? "✓" : n}</span>
        {title}
        <span className="sr-only">{ok ? "(resuelto)" : "(pendiente)"}</span>
      </h3>
      {children}
    </section>
  );
}

function Choices({ options, picked, onPick }: { options: { text: string; right: boolean; why: string }[]; picked: number | null; onPick: (i: number) => void }) {
  return (
    <div className="grid gap-2">
      {options.map((o, i) => (
        <button key={o.text} type="button" aria-pressed={picked === i} onClick={() => onPick(i)} className={chip(picked === i)}>{o.text}</button>
      ))}
      {picked !== null && (
        <p className={`m-0 text-sm font-bold ${options[picked].right ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
          {options[picked].right ? "✓ " : "✗ "}{options[picked].why}
        </p>
      )}
    </div>
  );
}

/* ───────── 4. Aplicar al caso ───────── */

const STATES = ["Sin registrar", "Registrado", "Coleccionando pines", "Chaqueta completa", "Personalización desbloqueada"];
const EDGE_IDEAS = [
  "Escanea un QR de otro evento",
  "Escanea dos veces el mismo stand",
  "Se va la señal al escanear",
  "El emprendedor registra la compra por error",
  "Alguien comparte su QR personal con otra persona",
  "Se termina el evento con la chaqueta a medias",
];

function flowMarkdown(flow: Flow): string[] {
  const lines = ["**Cuando** el asistente escanea el QR de un stand:"];
  flow.conditions.forEach((c, i) => {
    const no = NO_ACTIONS[c.onNo].says;
    lines.push(`${i + 1}. **Si** ${CHECKS[c.check].question.replace(/[¿?]/g, "").toLowerCase()} → sigue. **Si no** → ${no ? `mostrar «${no}»` : "(falta definir)"}.`);
  });
  lines.push(`${flow.conditions.length + 1}. **Entonces:** ${MAIN_ACTIONS[flow.action].toLowerCase()}.`, "");
  lines.push(`**Cuando** el emprendedor registra una compra: ${flow.purchase === "nada" ? "(falta definir)" : PURCHASE_ACTIONS[flow.purchase].toLowerCase()}.`);
  return lines;
}

export function Aplicar04({ me, onReady }: StepProps) {
  const [flow, setFlow] = useState<Flow>(INITIAL_FLOW);
  const [states, setStates] = useState<string[]>(STATES.slice(0, 4));
  const [edges, setEdges] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [unlock, setUnlock] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [savedOnce, setSavedOnce] = useState(false);

  useEffect(() => {
    api.getLab<{ flow: Flow }>("04").then(({ state }) => state?.flow && setFlow(state.flow), () => undefined);
  }, []);

  const p = me.personalization;
  const md = useMemo(() => {
    const out = [
      `# Flujo del pasaporte · ${p.who ? p.who.split(/[.\n]/)[0] : "mi evento"}`,
      "",
      "Módulo 04 · Lógica y flujos",
      "",
      "## Regla principal",
      ...flowMarkdown(flow),
      "",
      "## Qué desbloquea una compra",
      unlock.trim() || "(falta definir)",
      "",
      "## Estados de la persona asistente",
      ...states.map((s, i) => `${i + 1}. ${s}`),
      "",
      "## Edge cases y qué hacer",
      ...(edges.length ? edges.map((e) => `- ${e}`) : ["- (falta definir)"]),
    ];
    if (p.problem) out.push("", "## Problema que resuelve", p.problem);
    return out.join("\n");
  }, [flow, states, edges, unlock, p.who, p.problem]);

  const missing = [
    flow.conditions.length === 0 && "Tu flujo del lab no tiene condiciones: vuelve al Lab.",
    flow.conditions.some((c) => c.onNo === "nada") && "Hay una condición sin ELSE en tu flujo.",
    !unlock.trim() && "Escribe qué personalización desbloquea una compra.",
    edges.length < 3 && `Elige o escribe al menos 3 edge cases (llevas ${edges.length}).`,
  ].filter(Boolean) as string[];

  useEffect(() => onReady?.(savedOnce && missing.length === 0), [savedOnce, missing.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  async function save() {
    setStatus(null);
    try {
      await api.saveDeliverable("04", md);
      setSavedOnce(true);
      setStatus("Guardado en tu expediente.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "No se pudo guardar.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "04-flujo-pasaporte.md" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-5">
        <p className="m-0">Ahora el flujo es tuyo. La regla principal viene de lo que armaste en el Lab; completa lo que es propio de tu evento.</p>

        <label className="grid gap-2">
          <span className="font-bold">¿Qué personalización desbloquea una compra en tu evento?</span>
          <span className="text-sm text-panel-muted">Ejemplo: bordar tu nombre en la espalda, un parche dorado, elegir el color de la chaqueta.</span>
          <input value={unlock} onChange={(e) => setUnlock(e.target.value.slice(0, 200))} className="min-h-11 rounded-[8px] border border-[#b9b2a3] bg-panel px-3" />
        </label>

        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">¿Por qué estados pasa una persona asistente?</legend>
          <div className="flex flex-wrap gap-2">
            {STATES.map((s) => <button key={s} type="button" aria-pressed={states.includes(s)} onClick={() => toggle(states, setStates, s)} className={chip(states.includes(s))}>{s}</button>)}
          </div>
        </fieldset>

        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">¿Qué edge cases tiene tu evento?</legend>
          <span className="text-sm text-panel-muted">Elige los que apliquen y agrega los tuyos con qué debería pasar.</span>
          <div className="flex flex-wrap gap-2">
            {[...EDGE_IDEAS, ...edges.filter((e) => !EDGE_IDEAS.includes(e))].map((e) => (
              <button key={e} type="button" aria-pressed={edges.includes(e)} onClick={() => toggle(edges, setEdges, e)} className={chip(edges.includes(e))}>{e}</button>
            ))}
          </div>
          <form className="flex gap-2" onSubmit={(ev) => { ev.preventDefault(); const v = custom.trim(); if (v && !edges.includes(v)) setEdges([...edges, v]); setCustom(""); }}>
            <label className="sr-only" htmlFor="edge-custom">Edge case propio</label>
            <input id="edge-custom" value={custom} onChange={(e) => setCustom(e.target.value.slice(0, 160))} placeholder="Ej.: el stand se queda sin pines → ofrecer uno digital" className="min-h-11 flex-1 rounded-[8px] border border-[#b9b2a3] bg-panel px-3 text-sm" />
            <button type="submit" className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Agregar</button>
          </form>
        </fieldset>

        {missing.length > 0 && (
          <ul className="m-0 grid gap-1 pl-5 text-sm text-coral-ink">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
        )}
      </div>

      <div className="grid content-start gap-3">
        <p className="eyebrow m-0 text-panel-muted">Tu entregable en Markdown</p>
        <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap rounded-[14px] bg-panel-ink p-4 font-mono text-xs leading-relaxed text-ink">{md}</pre>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={save} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">Guardar en el expediente</button>
          <button type="button" onClick={download} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Descargar .md</button>
          <button type="button" onClick={() => navigator.clipboard.writeText(md).then(() => setStatus("Copiado."))} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Copiar</button>
        </div>
        {status && <p className="m-0 text-sm font-bold" aria-live="polite">{status}</p>}
      </div>
    </div>
  );
}

/* ───────── 5. Check ───────── */

const QUIZ = [
  {
    q: "En «Cuando llega un pedido, si hay stock, confirmarlo», ¿cuál es el trigger?",
    options: ["Llega un pedido", "Hay stock", "Confirmarlo"],
    right: 0,
    why: "El trigger es lo que arranca el flujo. «Hay stock» es la condición.",
  },
  {
    q: "Tu flujo revisa «¿El código es del evento?» antes que «¿Hay conexión?». ¿Qué falla?",
    options: ["Nada, el orden no importa", "Sin señal no se puede consultar el código y la app se queda cargando", "Se entregan pines dobles"],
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
    q: "¿Cuál de estos es un edge case del pasaporte?",
    options: ["Valeria escanea un stand nuevo", "Valeria escanea el mismo stand dos veces", "Valeria abre la app"],
    right: 1,
    why: "Es el caso raro que, si nadie lo piensa, rompe la regla (pines dobles).",
  },
];

export function Check04({ onReady }: StepProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = QUIZ.filter((q, i) => answers[i] === q.right).length;
  const pass = checked && score >= 3;
  useEffect(() => onReady?.(pass), [pass]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-5">
      <p className="m-0">Cuatro preguntas. Con 3 correctas completas el módulo.</p>
      {QUIZ.map((q, i) => (
        <fieldset key={q.q} className="grid gap-2 rounded-[14px] bg-panel-sunk p-4">
          <legend className="float-left mb-2 w-full font-bold">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => (
            <button key={o} type="button" aria-pressed={answers[i] === j} onClick={() => { setAnswers({ ...answers, [i]: j }); setChecked(false); }} className={chip(answers[i] === j)}>{o}</button>
          ))}
          {checked && answers[i] !== undefined && (
            <p className={`m-0 text-sm font-bold ${answers[i] === q.right ? "text-violet-deep" : "text-coral-ink"}`}>
              {answers[i] === q.right ? "✓ " : "✗ "}{q.why}
            </p>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={Object.keys(answers).length < QUIZ.length} onClick={() => setChecked(true)} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet disabled:opacity-40">Revisar respuestas</button>
        {checked && <p className={`m-0 font-bold ${pass ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">{score} de 4. {pass ? "Puedes completar el módulo." : "Revisa las explicaciones y vuelve a intentar."}</p>}
      </div>
    </div>
  );
}
