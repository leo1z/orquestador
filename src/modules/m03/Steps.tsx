import { useEffect, useMemo, useState } from "react";
import { CASES } from "../../../shared/content";
import { api } from "../../lib/api";
import { Link } from "../../components/ui";
import type { StepProps } from "../types";
import { Aviso, ChatSimulado, Telefono, useStepper } from "../../components/sim";
import { Deliverable, Exercise, PairPicker, Quiz, ScenarioList, allRight, chip, type Pair, type QuizItem, type Scenario } from "../shared";
import { LEVELS, PLAN_LABEL, VERIFIED_ON } from "./capabilities";
import { EMPTY03, TRIALS, type Lab03State } from "./Lab";

/* ───────── 1. Concepto ───────── */

function Calculadora() {
  const [ing, setIng] = useState(320);
  const [horas, setHoras] = useState(3);
  const [porHora, setPorHora] = useState(60);
  const costo = ing + horas * porHora;
  const precio = Math.round(costo * 1.4);
  const field = (label: string, v: number, set: (n: number) => void) => (
    <label className="grid gap-1 text-xs">
      <span>{label}</span>
      <input type="number" inputMode="numeric" value={v} onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))} className="min-h-11 rounded-[8px] border border-[#b9b2a3] bg-panel px-2 text-sm" />
    </label>
  );
  return (
    <div className="grid gap-3 rounded-[14px] border-2 border-panel-ink bg-panel p-3">
      <p className="m-0 font-mono text-[11px] uppercase text-panel-muted">Artifact · Calculadora de precio</p>
      <div className="grid grid-cols-3 gap-2">
        {field("Ingredientes (L)", ing, setIng)}
        {field("Horas", horas, setHoras)}
        {field("L por hora", porHora, setPorHora)}
      </div>
      <p className="m-0 text-sm">Costo L {costo} · <strong className="text-violet-deep">Precio con 40%: L {precio}</strong></p>
      <p className="m-0 text-xs text-panel-muted">Cámbiale los números: siempre calcula igual. Eso es una pieza que se usa.</p>
    </div>
  );
}

function Lunes() {
  const [run, setRun] = useState<number | null>(null);
  const hours = ["Domingo 22:00", "Lunes 3:00", "Lunes 6:00", "Lunes 7:00"];
  const i = useStepper(hours.length, 500, run);
  const shown = run === null ? 0 : i;
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start">
      <div className="grid content-start gap-3">
        <p className="m-0 text-sm">Programas una vez: «cada lunes a las 7:00, resume los pedidos de la semana y dime qué reponer». Después no haces nada.</p>
        <button type="button" onClick={() => setRun((n) => (n ?? 0) + 1)} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold">Adelantar el reloj</button>
        <p className="m-0 font-mono text-sm" aria-live="polite">{shown ? hours[shown - 1] : "Domingo 21:00"}</p>
      </div>
      <Telefono label="El teléfono de Valeria">
        {shown >= hours.length ? (
          <Aviso from="Tarea programada · Lunes 7:00">12 pedidos la semana pasada. El más vendido: tres leches. Repón harina y fresas.</Aviso>
        ) : (
          <p className="m-0 text-xs text-panel-muted">Sin avisos todavía.</p>
        )}
      </Telefono>
    </div>
  );
}

function Mod() {
  const [on, setOn] = useState(false);
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">Con un mod, Claude Code se adapta a tu forma de trabajar: por ejemplo, un botón que revisa los precios antes de publicar cambios en la tienda.</p>
      <div className={`grid gap-2 rounded-[14px] p-3 font-mono text-xs transition-colors ${on ? "bg-violet-soft text-ink" : "bg-panel-ink text-ink"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>claude-code · tienda-valeria</span>
          {on && <span className="anim-pop rounded-full border border-violet-text px-2 py-0.5 text-violet-text">Revisar precios</span>}
        </div>
        <span className="opacity-70">&gt; agrega el pastel de maracuyá al catálogo</span>
        {on && <span className="anim-enter text-violet-text">mod: antes de publicar, revisé que el precio tenga formato L 000 ✓</span>}
      </div>
      <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold">{on ? "Quitar el mod" : "Instalar el mod"}</button>
    </div>
  );
}

const DEMOS: Record<number, { title: string; body: () => React.ReactNode }> = {
  1: { title: "Le preguntas en el chat", body: () => <ChatSimulado title="Chat" messages={[{ from: "user", text: "¿Cuánto cobro por un pastel con L 320 de ingredientes y 3 horas de trabajo?" }, { from: "ia", text: "Unos L 700, con un 40% de ganancia. La próxima vez tendrás que volver a preguntar.", tag: { label: "se queda en el chat", tone: "info" } }]} /> },
  2: { title: "La IA te hace una calculadora", body: () => <Calculadora /> },
  3: { title: "Un asistente que ya conoce tu negocio", body: () => <ChatSimulado title="Proyecto · Repostería Valeria" messages={[{ from: "user", text: "Una clienta quiere un tres leches para mañana." }, { from: "ia", text: "Los encargos necesitan 48 horas: ofrécele el sábado. El tres leches de 20 porciones cuesta L 520.", tag: { label: "sabe tus reglas y precios", tone: "ok" } }]} /> },
  4: { title: "El trabajo llega solo", body: () => <Lunes /> },
  5: { title: "La herramienta se adapta a ti", body: () => <Mod /> },
};

export function Concepto03() {
  const [level, setLevel] = useState(1);
  const [cap, setCap] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<number>>(new Set([1]));
  const L = LEVELS.find((l) => l.n === level)!;
  const go = (n: number) => { setLevel(n); setCap(null); setSeen(new Set([...seen, n])); };
  return (
    <div className="grid gap-6">
      <p className="m-0 max-w-3xl">
        Hasta ahora usaste la IA para conversar. Mira la misma tarea de Valeria, <strong>ponerle precio a un pastel</strong>, resuelta en 5 niveles. Cada escalón hace más trabajo por ti. Sube uno por uno.
      </p>
      <ol className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-5 sm:items-end" aria-label="Escalera de capacidades">
        {LEVELS.map((l) => (
          <li key={l.n}>
            <button
              type="button"
              aria-pressed={level === l.n}
              onClick={() => go(l.n)}
              className={`grid w-full content-start gap-1 rounded-[14px] p-3 text-left text-sm sm:min-h-[var(--h)] ${level === l.n ? "bg-violet text-on-violet" : seen.has(l.n) ? "bg-violet-soft text-ink" : "bg-panel-sunk"}`}
              style={{ ["--h" as string]: `${56 + l.n * 22}px` }}
            >
              <span className="font-mono text-[11px] opacity-80">Nivel {l.n}{seen.has(l.n) && level !== l.n ? " ✓" : ""}</span>
              <strong className="font-display">{l.name}</strong>
            </button>
          </li>
        ))}
      </ol>
      <section key={level} className="anim-enter grid gap-4 rounded-[14px] bg-panel-sunk p-4" aria-live="polite">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Nivel {level} · {L.name}</p>
          <p className="m-0 font-display text-lg font-bold">{DEMOS[level].title}</p>
          <p className="m-0 text-sm">{L.idea}</p>
        </div>
        {DEMOS[level].body()}
        {level < 5 && <button type="button" onClick={() => go(level + 1)} className="min-h-11 w-fit rounded-full border border-panel-ink px-4 text-sm font-bold">Subir al nivel {level + 1} →</button>}
      </section>
      <section className="grid gap-3">
        <h3 className="m-0 font-display text-base font-bold">Con qué se hace en este nivel</h3>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {L.caps.map((c) => {
            const isOpen = cap === c.id;
            return (
              <li key={c.id}>
                <button type="button" aria-expanded={isOpen} onClick={() => setCap(isOpen ? null : c.id)} className={`grid w-full content-start gap-1 rounded-[14px] border p-4 text-left text-sm ${isOpen ? "border-violet bg-panel" : "border-[#cfc9bc] hover:border-panel-ink"}`}>
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <strong className="font-display text-base">{c.name}</strong>
                    <span className={`font-mono text-[11px] font-bold ${c.plan === "pago" ? "text-coral-ink" : "text-violet-deep"}`}>{PLAN_LABEL[c.plan]}</span>
                  </span>
                  <span>{c.what}</span>
                  {isOpen && (
                    <span className="grid gap-1 pt-2">
                      <span><strong>Dónde:</strong> {c.where}</span>
                      <span><strong>Lo que hace la gente:</strong> {c.example}</span>
                      <span className="text-panel-muted">Fuente: {c.source.title}</span>
                    </span>
                  )}
                </button>
                {isOpen && <a href={c.source.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-xs text-violet-deep">Abrir la fuente ↗</a>}
              </li>
            );
          })}
        </ul>
      </section>
      <p className="m-0 text-xs text-panel-muted">Verificado el {VERIFIED_ON}. Los planes cambian seguido.</p>
    </div>
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
  {
    title: "Calcular precios",
    a: "Pedirle a la IA que calcule el precio de un pastel cada vez que hace falta, en el chat.",
    b: "Pedirle una calculadora en un Artifact o Canvas que puedes usar todas las veces que quieras.",
    good: "b",
    why: "Si algo se repite, conviene convertirlo en una pieza que se usa. En el chat cada cálculo vuelve a empezar y puede salir distinto.",
  },
  {
    title: "El resumen de pedidos de cada lunes",
    a: "Una tarea programada o una automatización que lo prepara sola cada lunes temprano.",
    b: "Acordarte cada lunes de abrir la IA y pedírselo.",
    good: "a",
    why: "Lo que pasa a una hora fija lo puede hacer la máquina. Tú solo revisas el resultado.",
  },
  {
    title: "El tono del negocio",
    a: "Pegar las instrucciones del tono al inicio de cada conversación.",
    b: "Guardarlas una vez en un Proyecto, Gem o Skill.",
    good: "b",
    why: "Lo que no cambia se guarda una vez. Así no se te olvida pegarlo y no gastas ventana de contexto en cada chat.",
  },
];

export function Ejemplos03({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const done = PAIRS.every((_, i) => picks[i] !== undefined);
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 max-w-3xl">En cada par, elige cuál está bien hecho antes de ver por qué.</p>
      <PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} />
    </div>
  );
}

/* ───────── 4. Refuerzo ───────── */

const opt = (text: string, right: boolean, why: string) => ({ text, right, why });

const WHICH: Scenario[] = [
  { q: "Quieres una herramienta para calcular cuántos ingredientes comprar según los pedidos de la semana.", options: [opt("Artifacts o Canvas", true, "Es una pieza que vas a usar varias veces."), opt("Deep Research", false, "No hay nada que investigar afuera: son tus datos."), opt("Hooks", false, "Los hooks son para personalizar Claude Code, no para hacer herramientas.")] },
  { q: "Quieres que la IA responda solo con las políticas de tu negocio y te diga de dónde sacó cada dato.", options: [opt("NotebookLM", true, "Responde solo con tus fuentes y las cita."), opt("Generar imágenes", false, "No tiene que ver con imágenes."), opt("Un chat normal", false, "Un chat normal puede mezclar lo que sabe con lo que inventa.")] },
  { q: "Cada mañana quieres un resumen de los pedidos del día.", options: [opt("Una tarea programada o una automatización", true, "Algo que pasa a una hora fija: que corra solo."), opt("Canvas", false, "Canvas crea piezas, pero no se ejecuta solo a una hora."), opt("Deep Research", false, "No es una investigación.")] },
  { q: "Quieres conocer el mercado antes de fijar precios, con fuentes.", options: [opt("Deep Research", true, "Investiga muchas fuentes y te las cita."), opt("Projects", false, "Un Proyecto guarda tu contexto, pero no investiga afuera."), opt("Mods", false, "Los mods cambian Claude Code, no investigan.")] },
  { q: "Que la IA lea tus archivos de Google Drive sin que los descargues y subas.", options: [opt("Connectors", true, "Conectan la IA con tus apps."), opt("Skills", false, "Las skills son instrucciones, no acceso a tus apps."), opt("Image generation", false, "No tiene que ver.")] },
  { q: "Quieres que la IA siempre conozca el menú y el tono del negocio.", options: [opt("Projects o Gems", true, "Instrucciones y archivos fijos en cada conversación."), opt("Tareas programadas", false, "Eso es para que algo corra a una hora."), opt("Deep Research", false, "No investiga tu propio negocio.")] },
];

const QUIZ: QuizItem[] = [
  { q: "¿Qué tienen en común Artifacts, Canvas y Sites?", options: ["Son de pago", "Crean algo que se usa y se comparte, no solo una respuesta", "Solo sirven para programadores"], right: 1, why: "Son el nivel 2: piezas que se usan." },
  { q: "¿Para qué sirve una tarea programada?", options: ["Para que la IA haga algo sola a una hora fija", "Para generar imágenes", "Para guardar archivos"], right: 0, why: "Es el nivel 4: trabajo que corre solo." },
  { q: "¿Qué es un mod de Claude Code?", options: ["Un plan de pago", "Un pequeño programa que cambia cómo funciona y se ve Claude Code", "Un tipo de imagen"], right: 1, why: "Es el nivel 5: personalizar la herramienta." },
  { q: "Una capacidad es de pago y no la puedes pagar. ¿Qué haces en el curso?", options: ["Abandono el módulo", "Uso la alternativa gratis que propone el curso", "Comparto la cuenta de alguien"], right: 1, why: "Todo lo obligatorio del curso tiene un camino gratis." },
];

export function Refuerzo03({ onReady }: StepProps) {
  const [which, setWhich] = useState<Record<number, number>>({});
  const [quizOk, setQuizOk] = useState(false);
  const all = allRight(WHICH, which) && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">Dos ejercicios. El último es el check: con 3 de 4 correctas cierras el Refuerzo.</p>
      <Exercise n={1} title="¿Qué capacidad usarías?" ok={allRight(WHICH, which)}><ScenarioList items={WHICH} picks={which} setPicks={setWhich} /></Exercise>
      <Exercise n={2} title="Check" ok={quizOk}><Quiz items={QUIZ} pass={3} onResult={setQuizOk} /></Exercise>
    </div>
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const PARTS = [
  { part: "Pensar el problema y el negocio", options: ["Deep Research", "NotebookLM", "Projects o Gems"] },
  { part: "Un prototipo rápido del catálogo", options: ["Artifacts o Canvas", "Sites (de pago)"] },
  { part: "Responder preguntas de clientes con la información real", options: ["Projects o Gems", "NotebookLM", "Skills"] },
  { part: "Fotos y piezas para redes", options: ["Image generation", "Canvas"] },
  { part: "El resumen de ventas de cada lunes", options: ["Tareas programadas", "Una automatización (módulo 21)"] },
  { part: "Construir la app de verdad", options: ["Google AI Studio Build (gratis)", "Claude Code (de pago)"] },
];

export function Aplicar03({ me, onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string[]>>({});
  const [idea, setIdea] = useState("");
  const [lab, setLab] = useState<Lab03State>(EMPTY03);
  const [saved, setSaved] = useState(false);
  useEffect(() => { api.getLab<Lab03State>("03").then(({ state }) => state && setLab({ ...EMPTY03, ...state }), () => undefined); }, []);

  const caso = CASES.find((c) => c.id === me.caseId);
  const answered = PARTS.filter((_, i) => (picks[i] ?? []).length).length;
  useEffect(() => onReady?.(saved && !!caso && answered >= 4), [saved, caso, answered]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(i: number, o: string) {
    const cur = picks[i] ?? [];
    setPicks({ ...picks, [i]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] });
    setSaved(false);
  }

  const outcomes: Record<string, string> = { ok: "funcionó", medio: "a medias", no: "no salió" };
  const md = useMemo(() => [
    "# Mis primeras pruebas y mi caso",
    "",
    "Módulo 03 · Lo que puedes construir con IA",
    "",
    "## Lo que probé",
    ...TRIALS.map((t) => {
      const r = lab.results[t.id];
      return `- ${t.name}: ${r?.outcome ? `${outcomes[r.outcome]} (${r.app})` : "sin probar"}${r?.evidence?.trim() ? ` · ${r.evidence.trim()}` : ""}`;
    }),
    "",
    "## Lo que me sorprendió o me costó",
    lab.note.trim() || "(sin nota)",
    "",
    `## Mi caso: ${caso ? caso.name : "(sin elegir)"}`,
    ...(me.personalization.who ? [`Para: ${me.personalization.who}`] : []),
    "",
    "## Qué usaría en cada parte",
    ...PARTS.map((p, i) => `- ${p.part}: ${(picks[i] ?? []).join(", ") || "(sin decidir)"}`),
    ...(idea.trim() ? ["", "## Una idea propia", idea.trim()] : []),
  ].join("\n"), [lab, caso, me.personalization.who, picks, idea]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <div className={`grid gap-2 rounded-[14px] p-4 ${caso ? "bg-panel-sunk" : "border-2 border-coral-fill"}`}>
          <p className="m-0 font-bold">{caso ? `Tu caso: ${caso.name}` : "Todavía no eliges tu caso"}</p>
          <p className="m-0 text-sm">
            {caso
              ? "Puedes cambiar la personalización cuando quieras."
              : "Con lo que probaste, elige y personaliza tu caso. Es lo que vas a construir desde el módulo 04."}
          </p>
          <Link href="/caso" className="inline-flex min-h-11 w-fit items-center rounded-full border border-panel-ink px-4 text-sm text-panel-ink no-underline">
            {caso ? "Revisar mi caso" : "Elegir y personalizar mi caso"}
          </Link>
        </div>
        <p className="m-0">¿Qué de lo que viste usarías en tu emprendimiento? Marca una o más opciones en cada parte (al menos 4 partes).</p>
        <ol className="m-0 grid list-none gap-3 p-0">
          {PARTS.map((p, i) => (
            <li key={p.part} className="grid gap-2 rounded-[14px] bg-panel-sunk p-3">
              <p className="m-0 text-sm font-bold">{p.part}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={p.part}>
                {p.options.map((o) => <button key={o} type="button" aria-pressed={(picks[i] ?? []).includes(o)} onClick={() => toggle(i, o)} className={chip((picks[i] ?? []).includes(o))}>{o}</button>)}
              </div>
            </li>
          ))}
        </ol>
        <label className="grid gap-2">
          <span className="font-bold">¿Una idea propia?</span>
          <span className="text-sm text-panel-muted">Algo que viste y se te ocurrió para tu negocio.</span>
          <textarea value={idea} onChange={(e) => { setIdea(e.target.value.slice(0, 400)); setSaved(false); }} rows={3} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-2 text-sm" />
        </label>
        {!caso && <p className="m-0 text-sm text-coral-ink">Para completar el módulo necesitas elegir tu caso.</p>}
      </div>
      <Deliverable moduleId="03" filename="03-pruebas-y-caso.md" md={md} onSaved={() => setSaved(true)} />
    </div>
  );
}
