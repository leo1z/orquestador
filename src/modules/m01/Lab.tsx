import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { chip } from "../shared";
import { ChatSimulado, RetosLab } from "../../components/sim";
import { APPS, type AppId } from "./apps";

/* ───────── Parte 1: ventana de contexto ───────── */

const CAPACITY = 12;

interface Block { id: number; kind: "instr" | "catalog" | "chat" | "paste"; label: string; size: number }

const ADDABLE: Omit<Block, "id">[] = [
  { kind: "catalog", label: "Pegas el catálogo con precios", size: 3 },
  { kind: "paste", label: "Pegas 30 mensajes de WhatsApp de clientes", size: 4 },
  { kind: "chat", label: "Pides 10 ideas para Instagram", size: 2 },
  { kind: "chat", label: "Preguntas por el pastel de fresa", size: 1 },
];

const INSTR: Omit<Block, "id"> = { kind: "instr", label: "Instrucciones: responde amable y da los precios en lempiras (L)", size: 2 };

/* ───────── Parte 2: selector ───────── */

type Mode = "rapido" | "pensar";
type Fn = "ninguna" | "search" | "research" | "project" | "canvas" | "images";
const MODES: Record<Mode, string> = { rapido: "Rápido", pensar: "Pensar más" };
const FNS: Record<Fn, string> = { ninguna: "Ninguna", search: "Web search", research: "Deep Research", project: "Proyecto o Gem", canvas: "Canvas o Artifacts", images: "Imágenes" };

const TASKS: { task: string; modes: Mode[]; fns: Fn[]; why: string; good: string; badFn: string; badMode: string }[] = [
  { task: "Calcular cuánto cuesta hacer un pastel con 9 ingredientes y ponerle precio", modes: ["pensar"], fns: ["ninguna", "canvas"], why: "Varias operaciones encadenadas: pensar más reduce errores de cálculo. No necesita internet.", good: "Sumé los 9 ingredientes paso a paso: costo L 318. Con 40% de ganancia, precio sugerido L 445.", badFn: "Busqué en internet precios de pasteles y te muestro 10 páginas… pero no calculé tu costo.", badMode: "Costo total: L 287. Precio sugerido: L 402. (Se saltó dos ingredientes al sumar)." },
  { task: "Saber cuánto cobra hoy la competencia por un pastel de 20 porciones", modes: ["rapido", "pensar"], fns: ["search"], why: "Son datos de hoy: sin búsqueda la IA inventa o responde con datos viejos.", good: "Encontré 3 reposterías: L 520, L 600 y L 650. Fuentes: sus perfiles de Instagram de esta semana.", badFn: "Normalmente cobran unos L 400. (Inventado: no buscó, no hay fuente).", badMode: "Encontré 3 reposterías: L 520, L 600 y L 650, con sus fuentes." },
  { task: "Escribir 5 descripciones cortas de productos", modes: ["rapido"], fns: ["ninguna", "project"], why: "Tarea simple: el modo rápido alcanza y no gasta límite. Si ya tienes un Proyecto con el tono del negocio, mejor.", good: "1. Chocolate intenso con ganache. 2. Tres leches suave y fresco. 3. Fresa natural de temporada… (en 3 segundos)", badFn: "Abrió una investigación de 5 minutos para escribir 5 frases.", badMode: "Pensó 40 segundos y gastó límite para 5 frases que salían igual de bien en modo rápido." },
  { task: "Comparar 3 proveedores de cajas con precios y fuentes", modes: ["rapido", "pensar"], fns: ["research"], why: "Necesita leer muchas fuentes y citarlas: eso es Deep Research.", good: "Informe de 2 páginas: 3 proveedores, precio por caja, mínimo de compra y entrega, con 12 fuentes citadas.", badFn: "Te recomiendo Cajas El Sol y Empaques Norte. (Nombres sin fuente: podrían no existir).", badMode: "Informe de 2 páginas: 3 proveedores comparados con 12 fuentes citadas." },
  { task: "Que la IA siempre conozca el menú y el tono del negocio sin repetirlo", modes: ["rapido", "pensar"], fns: ["project"], why: "Un Proyecto o Gem guarda instrucciones y archivos que se leen en cada conversación.", good: "(En un chat nuevo del Proyecto) ¡Hola! Sí tenemos tres leches; para el sábado necesito tu pedido el jueves.", badFn: "(En un chat nuevo) ¿De qué negocio me hablas? No tengo tu menú.", badMode: "(En un chat nuevo del Proyecto) ¡Hola! Sí tenemos tres leches; para el sábado necesito tu pedido el jueves." },
  { task: "Crear una calculadora de precios que puedas volver a usar", modes: ["pensar"], fns: ["canvas"], why: "El resultado es una herramienta que vas a usar y editar: Canvas o Artifacts. Pensar más ayuda a que las fórmulas salgan bien.", good: "Abrí una calculadora en el panel: escribes costos y horas, y te da el precio. Pruébala.", badFn: "Para calcular el precio, suma los costos y multiplica por 1.4. (Solo texto: no hay herramienta).", badMode: "Abrí una calculadora en el panel… pero el porcentaje de ganancia se aplica dos veces." },
];

/* ───────── Parte 3: prueba real ───────── */

export const REAL_PROMPT =
  "Tengo una repostería por encargo. Escribe 3 respuestas cortas y amables para clientes que preguntan si hacemos pasteles sin azúcar. Datos: sí los hacemos, con 72 horas de anticipación y L 50 extra. Responde en una lista numerada.";

// Lo verificable se revisa solo; tono y utilidad los califica la persona.
export function autoCheck(text: string) {
  const items = text.split("\n").filter((l) => /^\s*\d+[.)]\s+/.test(l)).length;
  const has72 = /72/.test(text);
  const has50 = /L\s?\.?\s?50\b|\b50\s?(lempiras|L)\b|\b50\b/i.test(text);
  const otherPrices = (text.match(/L\s?\.?\s?\d+/gi) ?? []).filter((m) => !/50$/.test(m.replace(/\s/g, ""))).length;
  const inst = items >= 3 ? 3 : items > 0 ? 2 : 1;
  const data = otherPrices ? 1 : has72 && has50 ? 3 : has72 || has50 ? 2 : 1;
  const notes = [
    items >= 3 ? `✓ Lista numerada con ${items} respuestas` : items ? `~ Solo ${items} ítem${items > 1 ? "s" : ""} numerado${items > 1 ? "s" : ""}` : "✗ No viene en lista numerada",
    has72 ? "✓ Menciona las 72 horas" : "✗ No menciona las 72 horas",
    has50 ? "✓ Menciona los L 50 extra" : "✗ No menciona los L 50 extra",
    ...(otherPrices ? ["✗ Aparecen precios que no le diste: los inventó"] : []),
  ];
  return { inst, data, notes };
}

const CRITERIA = [
  { id: "inst", label: "Siguió las instrucciones (3 respuestas, lista)", auto: true },
  { id: "data", label: "Usó los datos correctos sin inventar", auto: true },
  { id: "tone", label: "Tono amable y corto", auto: false },
  { id: "use", label: "La podría usar tal cual con un cliente", auto: false },
];

interface LabState {
  forgot: boolean;
  fixed: boolean;
  picks: Record<number, { mode?: Mode; fn?: Fn }>;
  ratings: Partial<Record<AppId, Record<string, number>>>;
  answers?: Partial<Record<AppId, string>>;
}
const EMPTY: LabState = { forgot: false, fixed: false, picks: {}, ratings: {} };

export function Lab01({ onReady }: StepProps) {
  const [st, setSt] = useState<LabState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Parte 1 (no se guarda: es un experimento)
  const nextId = useRef(1);
  const [pinned, setPinned] = useState(false);
  const [blocks, setBlocks] = useState<Block[]>([{ id: 0, ...INSTR }]);
  const [dropped, setDropped] = useState<Block[]>([]);
  const [answer, setAnswer] = useState<{ text: string; ok: boolean; why: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [appTab, setAppTab] = useState<AppId>("chatgpt");
  const [task, setTask] = useState(0);
  const [sent, setSent] = useState(0);

  useEffect(() => {
    api.getLab<LabState>("01").then(({ state }) => { if (state && typeof state.picks === "object") setSt({ ...EMPTY, ...state }); setLoaded(true); }, () => setLoaded(true));
  }, []);

  function save(next: LabState) {
    setSt(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => api.saveLab("01", next).catch(() => undefined), 400);
  }

  const used = blocks.reduce((n, b) => n + b.size, 0) + (pinned ? INSTR.size : 0);

  function add(b: Omit<Block, "id">) {
    let list = [...blocks, { id: nextId.current++, ...b }];
    const out: Block[] = [];
    const total = () => list.reduce((n, x) => n + x.size, 0) + (pinned ? INSTR.size : 0);
    while (total() > CAPACITY && list.length) {
      out.push(list[0]);
      list = list.slice(1);
    }
    setBlocks(list);
    if (out.length) setDropped([...dropped, ...out]);
    setAnswer(null);
  }

  function togglePin() {
    const next = !pinned;
    setPinned(next);
    // Al pasar las instrucciones al Proyecto, salen de la conversación y quedan fijas.
    if (next) setBlocks(blocks.filter((b) => b.kind !== "instr"));
    setAnswer(null);
  }

  function resetWindow() {
    setBlocks(pinned ? [] : [{ id: nextId.current++, ...INSTR }]);
    setDropped([]);
    setAnswer(null);
  }

  function ask() {
    const hasInstr = pinned || blocks.some((b) => b.kind === "instr");
    const hasCatalog = blocks.some((b) => b.kind === "catalog");
    let text: string;
    let why: string;
    if (hasInstr && hasCatalog) { text = "Con gusto: el pastel de chocolate de 20 porciones cuesta L 650."; why = "Tiene las instrucciones (tono y moneda) y el catálogo (el precio real) dentro de la ventana."; }
    else if (hasInstr) { text = "Con gusto: el pastel de chocolate cuesta alrededor de L 400."; why = "Tiene el tono y la moneda, pero el catálogo no está en la ventana: el precio es inventado."; }
    else if (hasCatalog) { text = "The chocolate cake costs $26."; why = "Tiene el precio, pero las instrucciones salieron de la ventana: olvidó el tono y la moneda."; }
    else { text = "A chocolate cake usually costs about $20."; why = "No tiene ni instrucciones ni catálogo: responde algo genérico e inventado."; }
    const ok = hasInstr && hasCatalog;
    setAnswer({ text, ok, why });
    const forgot = st.forgot || (!hasInstr && dropped.some((d) => d.kind === "instr"));
    const fixed = st.fixed || (ok && pinned && dropped.length > 0);
    if (forgot !== st.forgot || fixed !== st.fixed) save({ ...st, forgot, fixed });
  }

  function pick(i: number, k: "mode" | "fn", v: Mode | Fn) {
    save({ ...st, picks: { ...st.picks, [i]: { ...st.picks[i], [k]: v } } });
  }

  function rate(app: AppId, c: string, v: number) {
    save({ ...st, ratings: { ...st.ratings, [app]: { ...st.ratings[app], [c]: v } } });
  }

  const taskOk = (i: number) => {
    const p = st.picks[i];
    return !!p?.mode && !!p?.fn && TASKS[i].modes.includes(p.mode) && TASKS[i].fns.includes(p.fn);
  };
  const scoreOf = (id: AppId, c: string) => {
    const txt = st.answers?.[id] ?? "";
    if (c === "inst" || c === "data") return txt.trim() ? autoCheck(txt)[c] : 0;
    return st.ratings[id]?.[c] ?? 0;
  };
  const rated = APPS.every((a) => CRITERIA.every((c) => scoreOf(a.id, c.id)));
  const scores = APPS.map((a) => ({ app: a, total: CRITERIA.reduce((n, c) => n + scoreOf(a.id, c.id), 0) }));
  const best = rated ? scores.reduce((x, y) => (y.total > x.total ? y : x)) : null;

  const retos = [
    { text: "Hiciste que la IA olvidara sus instrucciones", ok: st.forgot },
    { text: "Lo arreglaste: respuesta correcta en una conversación larga", ok: st.fixed },
    { text: "Elegiste bien modo y función en las 6 tareas", ok: TASKS.every((_, i) => taskOk(i)) },
    { text: "Comparaste las 3 apps con la rúbrica", ok: rated },
  ];
  const allDone = retos.every((r) => r.ok);
  useEffect(() => onReady?.(allDone), [allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="eyebrow text-panel-muted">Cargando tu lab…</p>;

  return (
    <div className="grid gap-8">
      <RetosLab retos={retos} onReset={() => { save(EMPTY); resetWindow(); setTask(0); setSent(0); }} />

      {/* Parte 1 */}
      <section aria-labelledby="p1" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 1</p>
          <h3 id="p1" className="m-0 font-display text-xl font-bold">La ventana de contexto</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">
            La IA solo «ve» lo que cabe en su ventana. Agrega mensajes de un día normal en la tienda: cuando se llena, lo más viejo sale por arriba. Después pregúntale un precio.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-2">
            {dropped.length > 0 && (
              <div className="grid gap-1" aria-label="Fuera de la ventana">
                <p className="m-0 font-mono text-[11px] uppercase text-panel-muted">Fuera de la ventana · la IA ya no lo ve</p>
                {dropped.slice(-3).map((d) => (
                  <div key={d.id} className="anim-leave rounded-[10px] border border-dashed border-[#cfc9bc] px-3 py-1 text-xs text-panel-muted line-through">
                    {d.kind === "instr" ? "Instrucciones: amable y en lempiras" : d.label}
                  </div>
                ))}
              </div>
            )}
            <div className="relative rounded-[14px] border-2 border-panel-ink bg-panel p-1.5" style={{ height: CAPACITY * 26 + 12 }} aria-label={`Ventana: ${used} de ${CAPACITY} ocupados`}>
              <div className="absolute inset-1.5 grid" style={{ gridTemplateRows: `repeat(${CAPACITY}, 1fr)` }} aria-hidden="true">
                {Array.from({ length: CAPACITY }).map((_, i) => <span key={i} className="border-b border-dashed border-[#e3ddd0]" />)}
              </div>
              <ol className="relative m-0 grid list-none content-end gap-0 p-0" style={{ height: "100%" }}>
                {pinned && (
                  <li className="flex items-center justify-between gap-2 rounded-[8px] border-2 border-violet bg-panel px-3 text-xs" style={{ height: INSTR.size * 26 - 4, marginTop: 4 }}>
                    <span><span className="font-mono text-[10px] font-bold text-violet-deep">PROYECTO · FIJO </span>Instrucciones: amable y en lempiras</span>
                    <span className="font-mono text-[11px]">{INSTR.size}</span>
                  </li>
                )}
                {blocks.map((b) => (
                  <li key={b.id} className={`anim-enter flex items-center justify-between gap-2 rounded-[8px] px-3 text-xs ${b.kind === "instr" ? "bg-violet text-on-violet" : b.kind === "catalog" ? "bg-violet-deep text-on-violet" : "bg-panel-ink text-ink"}`} style={{ height: b.size * 26 - 4, marginTop: 4 }}>
                    <span>{b.label}</span>
                    <span className="font-mono text-[11px] opacity-80">{b.size}</span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="m-0 text-sm"><strong>{used} de {CAPACITY}</strong> lugares ocupados{used >= CAPACITY ? ": está llena, lo siguiente empuja lo más viejo hacia afuera." : "."}</p>
          </div>
          <div className="grid content-start gap-3">
            <ChatSimulado
              title="Tu IA"
              runKey={answer?.text}
              messages={answer ? [{ from: "user", text: "¿Cuánto cuesta el pastel de chocolate?" }, { from: "ia", text: answer.text, tag: answer.ok ? { label: "correcto", tone: "ok" } : { label: "olvidó o inventó", tone: "bad" } }] : [{ from: "ia", text: "Agrega mensajes y luego hazme la pregunta." }]}
            />
            {answer && <p className={`anim-enter m-0 text-sm ${answer.ok ? "" : "text-coral-ink"}`}>{answer.why}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={ask} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">Preguntar el precio</button>
              <button type="button" onClick={resetWindow} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Vaciar conversación</button>
            </div>
            <p className="m-0 text-sm font-bold">Agregar a la conversación</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ADDABLE.map((a) => (
                <button key={a.label} type="button" onClick={() => add(a)} className={chip(false)}>
                  + {a.label} <span className="font-mono text-[11px] text-panel-muted">({a.size})</span>
                </button>
              ))}
            </div>
            <label className="grid min-h-11 cursor-pointer grid-cols-[24px_1fr] items-start gap-3 rounded-[14px] border border-[#cfc9bc] px-3 py-2 text-sm">
              <input type="checkbox" checked={pinned} onChange={togglePin} className="mt-0.5 size-5 accent-violet" />
              <span>Guardar las instrucciones en el Proyecto (se leen en cada mensaje y nunca salen de la ventana)</span>
            </label>
          </div>
        </div>
      </section>

      {/* Parte 2 */}
      <section aria-labelledby="p2" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 2</p>
          <h3 id="p2" className="m-0 font-display text-xl font-bold">¿Qué modo y qué función?</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Una tarea a la vez. Elige modo y función, envía y mira qué te responde la IA con esa elección.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-panel-muted">Tarea {task + 1} de {TASKS.length} · {TASKS.filter((_, i) => taskOk(i)).length} bien elegidas</span>
          <ol className="m-0 flex list-none gap-1 p-0" aria-label="Tareas">
            {TASKS.map((t, i) => (
              <li key={t.task}>
                <button type="button" onClick={() => { setTask(i); setSent(0); }} aria-current={i === task ? "step" : undefined} aria-label={`Tarea ${i + 1}${taskOk(i) ? ", bien elegida" : ""}`} className="grid size-11 place-items-center">
                  <span className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${taskOk(i) ? "bg-violet text-on-violet" : i === task ? "border-2 border-panel-ink" : "border border-[#cfc9bc]"}`}>{taskOk(i) ? "✓" : i + 1}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        {(() => {
          const t = TASKS[task];
          const p = st.picks[task] ?? {};
          const fnOk = !!p.fn && t.fns.includes(p.fn);
          const modeOk = !!p.mode && t.modes.includes(p.mode);
          const reply = !fnOk ? t.badFn : !modeOk ? t.badMode : t.good;
          return (
            <div key={task} className="anim-enter grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="grid content-start gap-3 rounded-[14px] bg-panel-sunk p-4">
                <p className="m-0 font-display text-lg font-bold">{t.task}</p>
                <p className="m-0 text-sm font-bold">Modo</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Modo">
                  {(Object.keys(MODES) as Mode[]).map((m) => <button key={m} type="button" aria-pressed={p.mode === m} onClick={() => pick(task, "mode", m)} className={chip(p.mode === m)}>{MODES[m]}</button>)}
                </div>
                <p className="m-0 text-sm font-bold">Función</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Función">
                  {(Object.keys(FNS) as Fn[]).map((f) => <button key={f} type="button" aria-pressed={p.fn === f} onClick={() => pick(task, "fn", f)} className={chip(p.fn === f)}>{FNS[f]}</button>)}
                </div>
                <button type="button" disabled={!p.mode || !p.fn} onClick={() => setSent((n) => n + 1)} className="min-h-11 w-fit rounded-full bg-violet px-5 text-sm font-bold text-on-violet disabled:opacity-40">Enviar</button>
              </div>
              <div className="grid content-start gap-3">
                <ChatSimulado
                  title={p.mode && p.fn ? `${MODES[p.mode]} · ${FNS[p.fn]}` : "Tu IA"}
                  runKey={sent}
                  messages={sent && p.mode && p.fn ? [{ from: "user", text: t.task }, { from: "ia", text: reply, tag: fnOk && modeOk ? { label: "buena elección", tone: "ok" } : { label: !fnOk ? "función equivocada" : "modo equivocado", tone: "bad" } }] : [{ from: "ia", text: "Elige modo y función, y envía." }]}
                />
                {sent > 0 && p.mode && p.fn && (
                  <p className="anim-enter m-0 text-sm">
                    <strong className={fnOk && modeOk ? "text-violet-deep" : "text-coral-ink"}>{fnOk && modeOk ? "✓ " : `✗ Conviene: ${t.modes.map((m) => MODES[m]).join(" o ")} + ${t.fns.map((f) => FNS[f]).join(" o ")}. `}</strong>
                    {t.why}
                  </p>
                )}
                {sent > 0 && taskOk(task) && task < TASKS.length - 1 && (
                  <button type="button" onClick={() => { setTask(task + 1); setSent(0); }} className="min-h-11 w-fit rounded-full border border-panel-ink px-4 text-sm font-bold">Siguiente tarea →</button>
                )}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Parte 3 */}
      <section aria-labelledby="p3" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 3</p>
          <h3 id="p3" className="m-0 font-display text-xl font-bold">El mismo pedido en las 3 apps</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Copia el pedido, pégalo en ChatGPT, Gemini y Claude, y pega aquí cada respuesta. Lo comprobable (la lista y los datos) lo reviso yo; el tono y si te sirve lo calificas tú.</p>
        </div>
        <div className="grid gap-2 rounded-[14px] bg-panel-ink p-4 text-ink">
          <p className="m-0 font-mono text-xs leading-relaxed">{REAL_PROMPT}</p>
          <button type="button" onClick={() => navigator.clipboard.writeText(REAL_PROMPT).then(() => setCopied(true), () => setCopied(false))} className="min-h-11 w-fit rounded-full border border-line-strong px-4 text-sm">
            {copied ? "Copiado" : "Copiar el pedido"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Apps">
          {APPS.map((a) => {
            const complete = CRITERIA.every((c) => scoreOf(a.id, c.id));
            return (
              <button key={a.id} type="button" role="tab" aria-selected={appTab === a.id} onClick={() => setAppTab(a.id)} className={`min-h-11 rounded-full px-4 text-sm ${appTab === a.id ? "bg-panel-ink font-bold text-ink" : "border border-[#b9b2a3]"}`}>
                {complete ? "✓ " : ""}{a.name}
              </button>
            );
          })}
        </div>
        {(() => {
          const a = APPS.find((x) => x.id === appTab)!;
          const txt = st.answers?.[a.id] ?? "";
          const chk = txt.trim() ? autoCheck(txt) : null;
          return (
            <div key={a.id} className="anim-enter grid gap-4 lg:grid-cols-2" role="tabpanel" aria-label={a.name}>
              <label className="grid content-start gap-2">
                <span className="text-sm font-bold">Respuesta de {a.name}</span>
                <textarea value={txt} onChange={(e) => save({ ...st, answers: { ...st.answers, [a.id]: e.target.value.slice(0, 3000) } })} rows={8} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 text-sm" placeholder={`Pega aquí lo que respondió ${a.name}`} />
              </label>
              <div className="grid content-start gap-3">
                <p className="eyebrow m-0 text-panel-muted">Revisión automática</p>
                {chk ? (
                  <ul className="m-0 grid list-none gap-1 p-0 text-sm">
                    {chk.notes.map((n) => <li key={n} className={`anim-enter ${n.startsWith("✓") ? "text-violet-deep" : n.startsWith("~") ? "" : "text-coral-ink"}`}>{n}</li>)}
                  </ul>
                ) : <p className="m-0 text-sm text-panel-muted">Pega la respuesta y reviso lo que se puede comprobar: la lista y los datos.</p>}
                <p className="eyebrow m-0 text-panel-muted">Lo que calificas tú</p>
                {CRITERIA.filter((c) => !c.auto).map((c) => (
                  <div key={c.id} className="grid gap-1">
                    <p className="m-0 text-sm">{c.label}</p>
                    <div className="flex gap-2" role="group" aria-label={`${a.name}: ${c.label}`}>
                      {[["1", "No"], ["2", "A medias"], ["3", "Sí"]].map(([v, l]) => (
                        <button key={v} type="button" aria-pressed={st.ratings[a.id]?.[c.id] === Number(v)} onClick={() => rate(a.id, c.id, Number(v))} className={`min-h-11 rounded-full px-4 text-sm ${st.ratings[a.id]?.[c.id] === Number(v) ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}>{l}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
        <div className="grid gap-2" aria-label="Comparación">
          {scores.map((x) => (
            <div key={x.app.id} className="grid grid-cols-[72px_1fr_44px] items-center gap-2 text-sm">
              <span className="font-bold">{x.app.name}</span>
              <span className="h-3 overflow-hidden rounded-full bg-panel-sunk"><span className="block h-full rounded-full bg-violet transition-all duration-500" style={{ width: `${(x.total / 12) * 100}%` }} /></span>
              <span className="text-right font-mono text-xs">{x.total}/12</span>
            </div>
          ))}
        </div>
        {best && (
          <p className="m-0 rounded-[14px] border-2 border-violet p-3 text-sm" aria-live="polite">
            Resultado: {scores.map((s) => `${s.app.name} ${s.total}/12`).join(" · ")}. Para este pedido te sirvió más <strong>{best.app.name}</strong>. Con otro tipo de tarea puede ganar otra: por eso conviene tener las tres.
          </p>
        )}
      </section>
    </div>
  );
}
