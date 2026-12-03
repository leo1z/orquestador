import { useEffect, useMemo, useState } from "react";
import type { StepProps } from "../types";
import { ChatSimulado, useStepper } from "../../components/sim";
import { Deliverable, Exercise, PairPicker, Quiz, ScenarioList, allRight, chip, type Pair, type QuizItem, type Scenario } from "../shared";
import { APPS, FEATURES, SOURCES, VERIFIED_ON, type AppId, type Availability } from "./apps";

/* ───────── 1. Concepto ───────── */

// Corte aproximado en tokens: palabras cortas = 1 token; las largas se parten en trozos de ~4 letras.
function approxTokens(text: string): string[] {
  const parts = text.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) ?? [];
  return parts.flatMap((w) => (w.length <= 6 ? [w] : w.match(/.{1,4}/gu) ?? [w]));
}

const NEXT = [
  { w: "deliciosos", p: 0.42 },
  { w: "artesanales", p: 0.2 },
  { w: "caros", p: 0.14 },
  { w: "famosos", p: 0.1 },
  { w: "enormes", p: 0.08 },
  { w: "azules", p: 0.04 },
  { w: "voladores", p: 0.02 },
];

function withTemp(t: number) {
  const raw = NEXT.map((n) => ({ ...n, q: Math.pow(n.p, 1 / t) }));
  const sum = raw.reduce((s, n) => s + n.q, 0);
  return raw.map((n) => ({ ...n, q: n.q / sum }));
}

const AVAIL_LABEL: Record<Availability, string> = { gratis: "Gratis", limitado: "Gratis con límite", pago: "De pago", no: "No tiene" };

const PASOS_PENSAR = ["Harina, azúcar y huevos: L 96", "Lácteos y mantequilla: L 118", "Chocolate y decoración: L 104", "Total de ingredientes: L 318"];

function Carrera() {
  const [run, setRun] = useState<number | null>(null);
  const n = useStepper(PASOS_PENSAR.length + 1, 650, run);
  const fastDone = run !== null && n >= 1;
  const thinkSteps = run === null ? 0 : Math.max(0, n - 1);
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">El mismo pedido a los dos modos: <strong>«¿cuánto me cuestan los 9 ingredientes de este pastel?»</strong></p>
      <button type="button" onClick={() => setRun((k) => (k ?? 0) + 1)} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold">{run === null ? "Arrancar la carrera" : "Repetir"}</button>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="grid content-start gap-2 rounded-[14px] border border-[#cfc9bc] bg-panel p-3">
          <p className="m-0 font-mono text-[11px] uppercase text-panel-muted">Modo rápido</p>
          {fastDone ? (
            <div className="anim-enter grid gap-1 text-sm">
              <p className="m-0 font-display text-lg font-bold">L 287</p>
              <p className="m-0 font-bold text-coral-ink">Respondió en 1 s… y se saltó 2 ingredientes.</p>
            </div>
          ) : <p className="m-0 text-sm text-panel-muted">{run === null ? "Esperando" : "…"}</p>}
        </div>
        <div className="grid content-start gap-2 rounded-[14px] border border-[#cfc9bc] bg-panel p-3">
          <p className="m-0 font-mono text-[11px] uppercase text-panel-muted">Pensar más (effort alto)</p>
          <ol className="m-0 grid list-none gap-1 p-0 text-sm">
            {PASOS_PENSAR.slice(0, thinkSteps).map((p, i) => (
              <li key={p} className={`anim-enter ${i === PASOS_PENSAR.length - 1 ? "font-display text-lg font-bold" : "text-panel-muted"}`}>{i === PASOS_PENSAR.length - 1 ? `✓ ${p}` : `· ${p}`}</li>
            ))}
            {run !== null && thinkSteps < PASOS_PENSAR.length && <li className="text-panel-muted">pensando…</li>}
          </ol>
          {thinkSteps >= PASOS_PENSAR.length && <p className="anim-enter m-0 text-sm font-bold text-violet-deep">Tardó más y gastó más límite, pero hizo bien la cuenta.</p>}
        </div>
      </div>
      <p className="m-0 text-sm">Para escribir 5 frases, el modo rápido alcanza. Para cálculos, planes o problemas con varios pasos, conviene que piense.</p>
    </div>
  );
}

export function Concepto01() {
  const [text, setText] = useState("Los pasteles de Valeria se piden con 48 horas de anticipación.");
  const tokens = approxTokens(text);
  const [temp, setTemp] = useState(0.7);
  const dist = withTemp(temp);
  const [sample, setSample] = useState<string | null>(null);
  const [batch, setBatch] = useState<string[]>([]);
  const [feature, setFeature] = useState(FEATURES[0].id);
  const f = FEATURES.find((x) => x.id === feature)!;

  function pickWord() {
    let r = Math.random();
    for (const d of dist) { r -= d.q; if (r <= 0) return d.w; }
    return dist[dist.length - 1].w;
  }
  const generate = () => { setSample(pickWord()); setBatch([]); };
  const generate10 = () => { setBatch(Array.from({ length: 10 }, pickWord)); setSample(null); };
  const absurd = batch.filter((w) => ["azules", "voladores"].includes(w)).length;

  return (
    <div className="grid gap-8">
      <p className="m-0 max-w-3xl">
        Un <strong>LLM</strong> (Large Language Model, modelo de lenguaje grande) es un programa entrenado con muchísimo texto para hacer una sola cosa:
        adivinar qué palabra sigue. Todo lo demás (responder, escribir, programar) sale de repetir eso muy bien. Entender cómo lo hace explica por qué a veces olvida o inventa.
      </p>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">1 · Tokens: así lee la IA</h3>
        <p className="m-0 text-sm">La IA no lee letras ni palabras: lee <strong>tokens</strong>, pedazos de palabra. Los límites de uso y la memoria se miden en tokens. Escribe algo:</p>
        <label className="grid gap-1">
          <span className="sr-only">Texto para contar tokens</span>
          <input value={text} onChange={(e) => setText(e.target.value.slice(0, 200))} className="min-h-11 rounded-[8px] border border-[#b9b2a3] bg-panel px-3" />
        </label>
        <div className="flex flex-wrap gap-1" aria-label="Tokens aproximados">
          {tokens.map((t, i) => (
            <span key={`${i}-${t}`} className={`anim-pop rounded-[6px] px-1.5 py-0.5 font-mono text-xs ${i % 2 ? "bg-violet-deep text-on-violet" : "bg-panel-ink text-ink"}`}>{t}</span>
          ))}
        </div>
        <p className="m-0 text-sm text-panel-muted">{tokens.length} tokens aproximados para {text.length} caracteres. Cada IA corta distinto; en español suelen salir más tokens que en inglés.</p>
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">2 · Predecir la siguiente palabra</h3>
        <p className="m-0 text-sm">
          Ante «Los pasteles de Valeria son…», la IA calcula qué tan probable es cada palabra y elige una. La <strong>temperature</strong> (temperatura) decide cuánto se arriesga:
          baja = casi siempre la más probable; alta = más variedad y más riesgo de algo absurdo. Por eso la misma pregunta da respuestas distintas.
        </p>
        <label className="grid gap-1 text-sm">
          <span>Temperatura: <strong>{temp.toFixed(1)}</strong></span>
          <input type="range" min={0.2} max={2} step={0.1} value={temp} onChange={(e) => { setTemp(Number(e.target.value)); setSample(null); setBatch([]); }} className="min-h-11 accent-violet" />
        </label>
        <ul className="m-0 grid list-none gap-1 p-0">
          {dist.map((d) => (
            <li key={d.w} className="grid grid-cols-[100px_1fr_48px] items-center gap-2 text-sm">
              <span className={sample === d.w ? "font-bold text-violet-deep" : ""}>{d.w}</span>
              <span className="h-3 overflow-hidden rounded-full bg-panel-sunk"><span className="block h-full rounded-full bg-violet" style={{ width: `${d.q * 100}%` }} /></span>
              <span className="text-right font-mono text-xs">{Math.round(d.q * 100)}%</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={generate} className="min-h-11 rounded-full border-2 border-panel-ink px-4 text-sm font-bold">Generar 1</button>
          <button type="button" onClick={generate10} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">Generar 10</button>
          {sample && <p className="m-0 text-sm" aria-live="polite">«Los pasteles de Valeria son <strong>{sample}</strong>.» {["azules", "voladores"].includes(sample) ? "Suena seguro, pero es absurdo: así se ve una alucinación." : ""}</p>}
        </div>
        {batch.length > 0 && (
          <div className="grid gap-2" aria-live="polite">
            <ol className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">
              {batch.map((w, i) => (
                <li key={i} className="anim-enter text-sm" style={{ animationDelay: `${i * 60}ms` }}>
                  <span className="font-mono text-xs text-panel-muted">{i + 1}. </span>Los pasteles de Valeria son{" "}
                  <strong className={["azules", "voladores"].includes(w) ? "text-coral-ink line-through" : ""}>{w}</strong>
                </li>
              ))}
            </ol>
            <p className={`m-0 text-sm font-bold ${absurd ? "text-coral-ink" : "text-violet-deep"}`}>
              {absurd} de 10 absurdas a temperatura {temp.toFixed(1)}. {absurd ? "Sube y baja la temperatura y vuelve a generar: mira cómo cambia." : "Prueba a subir la temperatura y generar de nuevo."}
            </p>
          </div>
        )}
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">3 · Lo que explica sus errores</h3>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
          <li className="rounded-[14px] bg-panel-sunk p-4 text-sm"><strong className="block font-display">Context window</strong>La ventana de contexto: lo que la IA puede «ver» a la vez. Si la conversación es muy larga, lo más viejo sale y lo olvida.</li>
          <li className="rounded-[14px] bg-panel-sunk p-4 text-sm"><strong className="block font-display">Hallucination</strong>Alucinación: responde algo falso con total seguridad, porque elige palabras probables, no verdades comprobadas.</li>
          <li className="rounded-[14px] bg-panel-sunk p-4 text-sm"><strong className="block font-display">Knowledge cutoff</strong>Fecha de corte: solo sabe lo que había en su entrenamiento. Para lo de hoy necesita buscar en internet.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">4 · Modelos y niveles de esfuerzo</h3>
        <p className="m-0 text-sm">
          Cada app tiene modelos <strong>rápidos</strong>, para lo cotidiano, y modelos que <strong>piensan</strong> antes de responder (reasoning), para cálculos, planes y problemas con varios pasos.
          El <strong>nivel de esfuerzo</strong> (effort o thinking level) dice cuánto piensa: más esfuerzo es mejor en lo difícil, pero tarda más y gasta tu límite más rápido.
        </p>
        <Carrera />
        <ul className="m-0 grid list-none gap-3 p-0 lg:grid-cols-3">
          {APPS.map((a) => (
            <li key={a.id} className="grid gap-1 rounded-[14px] border border-[#cfc9bc] p-4 text-sm">
              <strong className="font-display text-base">{a.name} gratis</strong>
              <span>{a.freeModel}</span>
              <span className="text-panel-muted">{a.effort}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">5 · Las funciones y cuándo usarlas</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Funciones">
          {FEATURES.map((x) => (
            <button key={x.id} type="button" aria-pressed={feature === x.id} onClick={() => setFeature(x.id)} className={chip(feature === x.id)}>{x.name}</button>
          ))}
        </div>
        <div className="grid gap-3 rounded-[14px] bg-panel-sunk p-4 text-sm">
          <p className="m-0"><strong>{f.name}:</strong> {f.what}</p>
          <p className="m-0"><strong>Úsala para:</strong> {f.when}</p>
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-3">
            {(Object.keys(f.byApp) as AppId[]).map((id) => (
              <li key={id} className="rounded-[10px] bg-panel p-3">
                <strong className="block">{APPS.find((a) => a.id === id)!.name}</strong>
                <span className="block">{f.byApp[id].label}</span>
                <span className={`font-mono text-[11px] font-bold ${f.byApp[id].free === "gratis" ? "text-violet-deep" : f.byApp[id].free === "limitado" ? "text-panel-ink" : "text-coral-ink"}`}>{AVAIL_LABEL[f.byApp[id].free]}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="m-0 text-xs text-panel-muted">
          Verificado el {VERIFIED_ON}. Cambia seguido: revisa la app antes de confiar en esta tabla. Fuentes:{" "}
          {SOURCES.map((s, i) => (
            <span key={s.url}>{i > 0 && " · "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="text-violet-deep">{s.title}</a></span>
          ))}
        </p>
      </section>

      <section className="grid gap-2 rounded-[14px] border-2 border-violet p-4 text-sm">
        <h3 className="m-0 font-display text-base font-bold">Buenas prácticas</h3>
        <ul className="m-0 grid gap-1 pl-5">
          <li>Un tema por conversación; lo que se repite va en un Proyecto o Gem.</li>
          <li>Para datos de hoy, activa la búsqueda y pide las fuentes.</li>
          <li>Verifica cifras, nombres y fechas antes de usarlos.</li>
          <li>Nada confidencial de clientes ni de la empresa en planes gratis.</li>
          <li>Usa el modo que piensa solo cuando la tarea lo necesita: ahorras límite.</li>
        </ul>
      </section>
    </div>
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
  {
    title: "Calcular el costo de un pastel con 9 ingredientes",
    a: "Modo rápido, sin revisar el resultado.",
    b: "Modo que piensa, y revisar la suma con una calculadora antes de ponerle precio.",
    good: "b",
    why: "Varias cuentas encadenadas son justo donde el modo rápido se equivoca. Pensar más ayuda, y verificar es obligatorio cuando hay dinero de por medio.",
  },
  {
    title: "Organizar el trabajo del negocio",
    a: "Una sola conversación de semanas donde se mezcla el menú, Instagram, los proveedores y las cuentas.",
    b: "Un Proyecto con el menú y el tono del negocio, y una conversación nueva para cada tema.",
    good: "b",
    why: "En un chat eterno, lo viejo sale de la ventana y la IA empieza a olvidar. El Proyecto mantiene fijo lo importante.",
  },
];

export function Ejemplos01({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [search, setSearch] = useState(false);
  const [asked, setAsked] = useState<Set<string>>(new Set());
  const [run, setRun] = useState(0);
  const triedBoth = asked.has("on") && asked.has("off");
  const done = PAIRS.every((_, i) => picks[i] !== undefined) && triedBoth;
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = "¿Cuánto cobran hoy las reposterías de mi ciudad por un pastel de 20 porciones?";
  const lastOn = run > 0 && search;
  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-[14px] bg-panel-sunk p-4">
        <h3 className="m-0 font-display text-base font-bold">Pruébalo: preguntar precios de hoy, con y sin búsqueda</h3>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-3">
            <p className="m-0 text-sm">Haz la misma pregunta dos veces: una sin búsqueda y otra con <strong>Web search</strong> activada.</p>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={search} onChange={() => setSearch(!search)} className="size-5 accent-violet" />
              <span>Web search {search ? "activada" : "apagada"}</span>
            </label>
            <button type="button" onClick={() => { setRun((n) => n + 1); setAsked(new Set([...asked, search ? "on" : "off"])); }} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold">Preguntar</button>
            <p className="m-0 text-sm text-panel-muted">Probaste: {asked.has("off") ? "✓ sin búsqueda" : "sin búsqueda pendiente"} · {asked.has("on") ? "✓ con búsqueda" : "con búsqueda pendiente"}</p>
            {triedBoth && <p className="anim-enter m-0 text-sm font-bold text-violet-deep">Las dos respuestas suenan igual de seguras. La diferencia es que una tiene de dónde salió y la otra no: esa es la que puedes verificar.</p>}
          </div>
          <ChatSimulado
            title={search ? "Con Web search" : "Sin búsqueda"}
            runKey={run}
            messages={run === 0 ? [{ from: "ia", text: "Activa o apaga la búsqueda y pregunta." }] : [
              { from: "user", text: q },
              lastOn
                ? { from: "ia", text: <>Encontré 3: <strong>L 520</strong>, <strong>L 600</strong> y <strong>L 650</strong>. Fuentes: 3 perfiles de Instagram revisados hoy.</>, tag: { label: "con fuente", tone: "ok" } }
                : { from: "ia", text: <>Normalmente cobran entre <strong>L 350 y L 400</strong>.</>, tag: { label: "sin fuente: puede ser inventado", tone: "bad" } },
            ]}
          />
        </div>
      </section>
      <p className="m-0 max-w-3xl">En cada par, elige cuál está bien hecho antes de ver por qué.</p>
      <PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} />
    </div>
  );
}

/* ───────── 4. Refuerzo ───────── */

const opt = (text: string, right: boolean, why: string) => ({ text, right, why });

const SITUATIONS: Scenario[] = [
  { q: "Quieres un horario de producción para 12 pedidos de la semana, sin cruzar entregas.", options: [opt("Modo rápido", false, "Es un plan con muchas restricciones: el modo rápido suele dejar choques."), opt("Modo que piensa", true, "Varias restricciones a la vez: conviene que piense antes de responder.")] },
  { q: "Necesitas el horario de atención de un proveedor para hoy.", options: [opt("Preguntar sin búsqueda", false, "Puede darte un horario viejo o inventado."), opt("Activar la búsqueda web y pedir la fuente", true, "Es un dato que cambia: hay que buscarlo y revisar la fuente.")] },
  { q: "Cada semana pides lo mismo: responder preguntas con el menú del negocio.", options: [opt("Pegar el menú en cada conversación", false, "Funciona, pero gastas tiempo y ventana cada vez."), opt("Un Proyecto o Gem con el menú y las instrucciones", true, "Se lee solo en cada conversación nueva.")] },
  { q: "Quieres una foto de prueba de un pastel para un post.", options: [opt("Gemini o ChatGPT con imágenes", true, "Ambos generan imágenes; Claude no."), opt("Claude", false, "Claude no genera imágenes.")] },
];

const TRUE_FALSE: Scenario[] = [
  { q: "«Si la IA lo dice con seguridad, es verdad.»", options: [opt("Verdadero", false, "Elige palabras probables, no verdades comprobadas: puede alucinar con total seguridad."), opt("Falso", true, "La seguridad del tono no dice nada sobre si es cierto.")] },
  { q: "«En una conversación muy larga, la IA puede olvidar lo del principio.»", options: [opt("Verdadero", true, "Lo viejo sale de la ventana de contexto."), opt("Falso", false, "Sí pasa: la ventana tiene un tamaño fijo.")] },
  { q: "«Más esfuerzo siempre es mejor.»", options: [opt("Verdadero", false, "Para tareas simples solo tarda más y gasta límite."), opt("Falso", true, "Conviene en tareas difíciles; en lo simple, el modo rápido alcanza.")] },
];

const QUIZ: QuizItem[] = [
  { q: "¿Qué es un token?", options: ["Una contraseña de la IA", "Un pedazo de palabra: la unidad con que la IA lee y cuenta", "Un mensaje completo"], right: 1, why: "Los límites y la ventana se miden en tokens." },
  { q: "¿Por qué la misma pregunta da respuestas distintas?", options: ["Porque la IA se cansa", "Porque elige entre palabras probables con algo de azar (temperatura)", "Porque alguien la cambia"], right: 1, why: "La temperatura decide cuánto se arriesga al elegir." },
  { q: "Pides precios de hoy sin búsqueda y la IA da una cifra exacta. ¿Qué haces?", options: ["La uso", "Activo la búsqueda, pido fuentes y verifico", "Le pregunto si está segura"], right: 1, why: "Preguntarle si está segura no comprueba nada; las fuentes sí." },
  { q: "¿Para qué sirve un Proyecto o Gem?", options: ["Para pagar menos", "Para que instrucciones y archivos fijos se lean en cada conversación", "Para generar imágenes"], right: 1, why: "Evita repetir el contexto y que se pierda en chats largos." },
];

export function Refuerzo01({ onReady }: StepProps) {
  const [a, setA] = useState<Record<number, number>>({});
  const [b, setB] = useState<Record<number, number>>({});
  const [quizOk, setQuizOk] = useState(false);
  const all = allRight(SITUATIONS, a) && allRight(TRUE_FALSE, b) && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">Situaciones nuevas. El último ejercicio es el check: con 3 de 4 correctas cierras el Refuerzo.</p>
      <Exercise n={1} title="¿Qué modo o función?" ok={allRight(SITUATIONS, a)}><ScenarioList items={SITUATIONS} picks={a} setPicks={setA} /></Exercise>
      <Exercise n={2} title="¿Verdadero o falso?" ok={allRight(TRUE_FALSE, b)}><ScenarioList items={TRUE_FALSE} picks={b} setPicks={setB} /></Exercise>
      <Exercise n={3} title="Check" ok={quizOk}><Quiz items={QUIZ} pass={3} onResult={setQuizOk} /></Exercise>
    </div>
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const TASKS = [
  "Responder preguntas de clientes por mensaje",
  "Escribir descripciones y posts",
  "Calcular costos y precios",
  "Investigar competencia y proveedores",
  "Crear imágenes de prueba para redes",
  "Planear la producción de la semana",
];
const APP_OPTS = ["ChatGPT", "Gemini", "Claude"];
const MODE_OPTS = ["Rápido", "Pensar más"];
const FN_OPTS = ["Ninguna", "Web search", "Deep Research", "Proyecto o Gem", "Canvas o Artifacts", "Imágenes"];
const RULES = [
  "Un tema por conversación; lo que se repite va en un Proyecto o Gem",
  "Para datos de hoy, búsqueda activada y fuentes",
  "Verifico cifras, nombres y fechas antes de usarlos",
  "Nada confidencial de clientes en planes gratis",
  "Modo que piensa solo cuando la tarea lo necesita",
];

export function Aplicar01({ me, onReady }: StepProps) {
  const [plan, setPlan] = useState<Record<number, { app?: string; mode?: string; fn?: string }>>({});
  const [rules, setRules] = useState<string[]>(RULES.slice(0, 3));
  const [saved, setSaved] = useState(false);
  const business = me.personalization.who ? me.personalization.who.split(/[.\n,]/)[0] : "mi emprendimiento";
  const complete = TASKS.every((_, i) => plan[i]?.app && plan[i]?.mode && plan[i]?.fn);
  useEffect(() => onReady?.(saved && complete && rules.length >= 3), [saved, complete, rules.length]); // eslint-disable-line react-hooks/exhaustive-deps

  function set(i: number, k: "app" | "mode" | "fn", v: string) {
    setPlan({ ...plan, [i]: { ...plan[i], [k]: v } });
    setSaved(false);
  }

  const md = useMemo(() => [
    `# Mi guía de uso de IA · ${business}`,
    "",
    "Módulo 01 · Cómo funciona una IA",
    "",
    "| Tarea | App | Modo | Función |",
    "| --- | --- | --- | --- |",
    ...TASKS.map((t, i) => `| ${t} | ${plan[i]?.app ?? "—"} | ${plan[i]?.mode ?? "—"} | ${plan[i]?.fn ?? "—"} |`),
    "",
    "## Mis reglas de uso",
    ...rules.map((r) => `- ${r}`),
  ].join("\n"), [plan, rules, business]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <p className="m-0">Arma tu guía: para cada tarea frecuente de tu negocio, elige app, modo y función. Después elige las reglas que vas a seguir.</p>
        <ol className="m-0 grid list-none gap-3 p-0">
          {TASKS.map((t, i) => (
            <li key={t} className="grid gap-2 rounded-[14px] bg-panel-sunk p-3">
              <p className="m-0 text-sm font-bold">{t}</p>
              {([["app", APP_OPTS], ["mode", MODE_OPTS], ["fn", FN_OPTS]] as const).map(([k, opts]) => (
                <div key={k} className="flex flex-wrap gap-2" role="group" aria-label={`${t}: ${k === "app" ? "app" : k === "mode" ? "modo" : "función"}`}>
                  {opts.map((o) => <button key={o} type="button" aria-pressed={plan[i]?.[k] === o} onClick={() => set(i, k, o)} className={chip(plan[i]?.[k] === o)}>{o}</button>)}
                </div>
              ))}
            </li>
          ))}
        </ol>
        <fieldset className="grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">Mis reglas de uso (al menos 3)</legend>
          {RULES.map((r) => (
            <label key={r} className="grid min-h-11 cursor-pointer grid-cols-[24px_1fr] items-start gap-3 text-sm">
              <input type="checkbox" checked={rules.includes(r)} onChange={() => { setRules(rules.includes(r) ? rules.filter((x) => x !== r) : [...rules, r]); setSaved(false); }} className="mt-0.5 size-5 accent-violet" />
              <span>{r}</span>
            </label>
          ))}
        </fieldset>
        {!complete && <p className="m-0 text-sm text-coral-ink">Elige app, modo y función para cada tarea.</p>}
      </div>
      <Deliverable moduleId="01" filename="01-guia-de-uso-ia.md" md={md} onSaved={() => setSaved(true)} />
    </div>
  );
}
