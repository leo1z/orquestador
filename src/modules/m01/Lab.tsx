import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { chip } from "../shared";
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

const TASKS: { task: string; modes: Mode[]; fns: Fn[]; why: string }[] = [
  { task: "Calcular cuánto cuesta hacer un pastel con 9 ingredientes y ponerle precio", modes: ["pensar"], fns: ["ninguna", "canvas"], why: "Varias operaciones encadenadas: pensar más reduce errores de cálculo. No necesita internet." },
  { task: "Saber cuánto cobra hoy la competencia por un pastel de 20 porciones", modes: ["rapido", "pensar"], fns: ["search"], why: "Son datos de hoy: sin búsqueda la IA inventa o responde con datos viejos." },
  { task: "Escribir 5 descripciones cortas de productos", modes: ["rapido"], fns: ["ninguna", "project"], why: "Tarea simple: el modo rápido alcanza y no gasta límite. Si ya tienes un Proyecto con el tono del negocio, mejor." },
  { task: "Comparar 3 proveedores de cajas con precios y fuentes", modes: ["rapido", "pensar"], fns: ["research"], why: "Necesita leer muchas fuentes y citarlas: eso es Deep Research." },
  { task: "Que la IA siempre conozca el menú y el tono del negocio sin repetirlo", modes: ["rapido", "pensar"], fns: ["project"], why: "Un Proyecto o Gem guarda instrucciones y archivos que se leen en cada conversación." },
  { task: "Crear una calculadora de precios que puedas volver a usar", modes: ["pensar"], fns: ["canvas"], why: "El resultado es una herramienta que vas a usar y editar: Canvas o Artifacts. Pensar más ayuda a que las fórmulas salgan bien." },
];

/* ───────── Parte 3: prueba real ───────── */

export const REAL_PROMPT =
  "Tengo una repostería por encargo. Escribe 3 respuestas cortas y amables para clientes que preguntan si hacemos pasteles sin azúcar. Datos: sí los hacemos, con 72 horas de anticipación y L 50 extra. Responde en una lista numerada.";

const CRITERIA = [
  { id: "inst", label: "Siguió las instrucciones (3 respuestas, lista)" },
  { id: "data", label: "Usó los datos correctos sin inventar" },
  { id: "tone", label: "Tono amable y corto" },
  { id: "use", label: "La podría usar tal cual con un cliente" },
];

interface LabState {
  forgot: boolean;
  fixed: boolean;
  picks: Record<number, { mode?: Mode; fn?: Fn }>;
  ratings: Partial<Record<AppId, Record<string, number>>>;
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
  const rated = APPS.every((a) => CRITERIA.every((c) => st.ratings[a.id]?.[c.id]));
  const scores = APPS.map((a) => ({ app: a, total: CRITERIA.reduce((n, c) => n + (st.ratings[a.id]?.[c.id] ?? 0), 0) }));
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
      <section aria-label="Retos" className="grid gap-2 rounded-[14px] bg-panel-sunk p-4">
        <div className="flex items-center justify-between">
          <h3 className="m-0 font-display text-base font-bold">Retos</h3>
          <span className="eyebrow text-panel-muted">{retos.filter((r) => r.ok).length} / {retos.length}</span>
        </div>
        <ul className="m-0 grid list-none gap-1 p-0 text-sm sm:grid-cols-2">
          {retos.map((r) => (
            <li key={r.text} className="flex items-start gap-2">
              <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${r.ok ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`}>{r.ok ? "✓" : ""}</span>
              <span>{r.text}<span className="sr-only">{r.ok ? " (cumplido)" : " (pendiente)"}</span></span>
            </li>
          ))}
        </ul>
      </section>

      {/* Parte 1 */}
      <section aria-labelledby="p1" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 1</p>
          <h3 id="p1" className="m-0 font-display text-xl font-bold">La ventana de contexto</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">
            La IA solo «ve» lo que cabe en su ventana. Agrega mensajes de un día normal en la tienda: cuando se llena, lo más viejo sale. Después pregúntale un precio.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold">Ventana: {used} de {CAPACITY}</span>
              <span className="text-panel-muted">Cada bloque ocupa tokens</span>
            </div>
            {pinned && (
              <div className="rounded-[14px] border-2 border-violet bg-panel px-3 py-2 text-sm">
                <span className="font-mono text-[11px] text-violet-deep">PROYECTO · SIEMPRE INCLUIDO</span>
                <span className="block">{INSTR.label}</span>
              </div>
            )}
            <ol className="m-0 grid min-h-40 list-none content-start gap-2 rounded-[14px] border-2 border-dashed border-[#cfc9bc] p-2" aria-label="Contenido de la ventana">
              {blocks.length === 0 && <li className="p-2 text-sm text-panel-muted">La conversación está vacía.</li>}
              {blocks.map((b) => (
                <li key={b.id} className={`flex items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-sm ${b.kind === "instr" ? "bg-violet text-on-violet" : "bg-panel"}`}>
                  <span>{b.label}</span>
                  <span className="font-mono text-[11px] opacity-80">{b.size}</span>
                </li>
              ))}
            </ol>
            {dropped.length > 0 && (
              <p className="m-0 text-sm text-coral-ink">
                Salieron de la ventana: {dropped.map((d) => (d.kind === "instr" ? "las instrucciones" : d.label.toLowerCase())).join("; ")}.
              </p>
            )}
          </div>
          <div className="grid content-start gap-3">
            <p className="m-0 text-sm font-bold">Agregar a la conversación</p>
            <div className="grid gap-2">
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
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={ask} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">Preguntar: ¿cuánto cuesta el pastel de chocolate?</button>
              <button type="button" onClick={resetWindow} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Vaciar conversación</button>
            </div>
            {answer && (
              <div className={`grid grid-cols-[72px_1fr] items-start gap-3 rounded-[14px] p-3 ${answer.ok ? "bg-panel" : "bg-[#fde9df]"}`} aria-live="polite">
                <img src={answer.ok ? "/characters/lupa.webp" : "/characters/estrellado.webp"} alt={answer.ok ? "Astronauta de Antimateria con una lupa" : "Astronauta de Antimateria estrellándose"} className="h-20 w-full object-contain" />
                <div className="grid gap-1 text-sm">
                  <p className="eyebrow m-0 text-panel-muted">La IA responde</p>
                  <p className="m-0 font-display text-base font-bold">«{answer.text}»</p>
                  <p className={`m-0 ${answer.ok ? "" : "text-coral-ink"}`}>{answer.why}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Parte 2 */}
      <section aria-labelledby="p2" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 2</p>
          <h3 id="p2" className="m-0 font-display text-xl font-bold">¿Qué modo y qué función?</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Para cada tarea de la tienda, elige el modo y la función. El lab te dice si conviene y por qué.</p>
        </div>
        <ol className="m-0 grid list-none gap-3 p-0">
          {TASKS.map((t, i) => {
            const p = st.picks[i] ?? {};
            const complete = p.mode && p.fn;
            const ok = taskOk(i);
            return (
              <li key={t.task} className={`grid gap-3 rounded-[14px] border-2 p-3 ${complete ? (ok ? "border-violet" : "border-coral-fill") : "border-[#d6cfc0]"}`}>
                <p className="m-0 font-bold">{t.task}</p>
                <div className="grid gap-2 md:grid-cols-[auto_1fr] md:items-start">
                  <div className="flex flex-wrap gap-2" role="group" aria-label={`Modo para: ${t.task}`}>
                    {(Object.keys(MODES) as Mode[]).map((m) => (
                      <button key={m} type="button" aria-pressed={p.mode === m} onClick={() => pick(i, "mode", m)} className={chip(p.mode === m)}>{MODES[m]}</button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2" role="group" aria-label={`Función para: ${t.task}`}>
                    {(Object.keys(FNS) as Fn[]).map((f) => (
                      <button key={f} type="button" aria-pressed={p.fn === f} onClick={() => pick(i, "fn", f)} className={chip(p.fn === f)}>{FNS[f]}</button>
                    ))}
                  </div>
                </div>
                {complete && (
                  <p className="m-0 text-sm" aria-live="polite">
                    <strong className={ok ? "text-violet-deep" : "text-coral-ink"}>{ok ? "✓ Buena elección. " : `✗ Conviene: ${t.modes.map((m) => MODES[m]).join(" o ")} + ${t.fns.map((f) => FNS[f]).join(" o ")}. `}</strong>
                    {t.why}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* Parte 3 */}
      <section aria-labelledby="p3" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 3</p>
          <h3 id="p3" className="m-0 font-display text-xl font-bold">El mismo pedido en las 3 apps</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Copia el pedido, pégalo en ChatGPT, Gemini y Claude, y califica cada respuesta. Así ves con tus ojos en qué es buena cada una.</p>
        </div>
        <div className="grid gap-2 rounded-[14px] bg-panel-ink p-4 text-ink">
          <p className="m-0 font-mono text-xs leading-relaxed">{REAL_PROMPT}</p>
          <button type="button" onClick={() => navigator.clipboard.writeText(REAL_PROMPT).then(() => setCopied(true), () => setCopied(false))} className="min-h-11 w-fit rounded-full border border-line-strong px-4 text-sm">
            {copied ? "Copiado" : "Copiar el pedido"}
          </button>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {APPS.map((a) => (
            <fieldset key={a.id} className="grid content-start gap-3 rounded-[14px] border border-[#d6cfc0] p-3">
              <legend className="px-1 font-display font-bold">{a.name}</legend>
              {CRITERIA.map((c) => (
                <div key={c.id} className="grid gap-1">
                  <p className="m-0 text-sm">{c.label}</p>
                  <div className="flex gap-2" role="group" aria-label={`${a.name}: ${c.label}`}>
                    {[1, 2, 3].map((v) => (
                      <button key={v} type="button" aria-pressed={st.ratings[a.id]?.[c.id] === v} onClick={() => rate(a.id, c.id, v)} className={`min-h-11 min-w-11 rounded-full text-sm ${st.ratings[a.id]?.[c.id] === v ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="m-0 text-xs text-panel-muted">1 = no · 2 = a medias · 3 = sí</p>
            </fieldset>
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
