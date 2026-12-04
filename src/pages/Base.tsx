// Base de lanzamiento (docs/estructura.md y doc «Sistema de aprendizaje»): antes del 00.
// Entender el kit, crear lo mínimo, probar la clave de Gemini (primera victoria) y seguridad básica.
// El resto del kit se crea justo a tiempo, en el módulo que lo usa.
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { TOOLS, toolById } from "../../shared/tools";
import { Link, btnPrimary } from "../components/ui";
import { Icon } from "../game/Icon";
import { LessonCtx, type SubProgress } from "../game/Secuencia";
import { setSound, useSound } from "../game/sfx";
import { Leccion, type Pantalla } from "../leccion/Leccion";
import { GeminiError, getKey, preguntar, setKey } from "../lib/gemini";

/* ── estado local (no sensible): respuestas del diagnóstico, pasos marcados y si terminó ── */
const LS = "oia_base";
type BaseState = { diag: Record<string, string>; checks: string[]; hecha: boolean; claveProbada: boolean };
const listeners = new Set<() => void>();
const EMPTY: BaseState = { diag: {}, checks: [], hecha: false, claveProbada: false };
let cache: BaseState | null = null;
function read(): BaseState {
  if (cache) return cache;
  try { cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(LS) ?? "{}") }; } catch { cache = EMPTY; }
  return cache!;
}
function write(patch: Partial<BaseState>) {
  cache = { ...read(), ...patch };
  try { localStorage.setItem(LS, JSON.stringify(cache)); } catch { /* solo en memoria */ }
  listeners.forEach((l) => l());
}
export function useBase() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, read, () => EMPTY);
}

/* ── 1. Diagnóstico ── */
const DIAG = [
  { id: "disp", q: "¿Desde dónde estás ahora?", ops: ["Celular", "Computadora"] },
  { id: "google", q: "¿Ya tienes una cuenta de Google que puedas usar para el curso?", ops: ["Sí", "No todavía"] },
  { id: "compu", q: "¿Tienes computadora para los módulos de construir?", ops: ["Sí", "No"] },
];

function Diagnostico({ listo }: { listo: () => void }) {
  const { diag } = useBase();
  useEffect(() => { if (DIAG.every((d) => diag[d.id])) listo(); }, [diag]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-4">
      {DIAG.map((d) => (
        <fieldset key={d.id} className="m-0 grid gap-2 border-0 p-0">
          <legend className="mb-2 font-bold">{d.q}</legend>
          <div className="grid grid-cols-2 gap-2">
            {d.ops.map((o) => (
              <button key={o} type="button" aria-pressed={diag[d.id] === o} onClick={() => write({ diag: { ...diag, [d.id]: o } })}
                className={`min-h-13 rounded-[14px] border-2 border-b-4 px-3 active:translate-y-0.5 ${diag[d.id] === o ? "border-violet bg-[#e4e2fb] text-panel-ink" : "border-[#d6cfc0] bg-panel"}`}>
                {o}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {diag.compu === "No" && <p role="status" className="m-0 rounded-[12px] bg-panel-sunk p-3 text-sm">Puedes avanzar hasta el módulo 14 desde el celular. Del 15 al 23 vas a necesitar una computadora prestada o de un café internet.</p>}
      {diag.google === "No todavía" && <p role="status" className="m-0 rounded-[12px] bg-panel-sunk p-3 text-sm">La creas en un momento, en esta misma lección.</p>}
    </div>
  );
}

/* ── 2. Mapa animado del kit: un pedido recorre las estaciones ── */
const ESTACIONES = [
  { id: "chat", nombre: "Chat con IA", hace: "Escribe la descripción del pastel que pidió Ana." },
  { id: "datos", nombre: "Hoja de datos", hace: "Guarda el pedido: quién, qué pastel y para qué día." },
  { id: "auto", nombre: "Automatización", hace: "Le avisa a Valeria por Telegram que entró un pedido." },
  { id: "github", nombre: "GitHub", hace: "Guarda cada versión de la tienda por si algo se rompe." },
  { id: "nube", nombre: "Cloudflare", hace: "Publica la tienda en internet, con su dirección." },
];

function MapaKit({ listo }: { listo: () => void }) {
  const reduced = useReducedMotion();
  const [en, setEn] = useState(-1);
  useEffect(() => { if (en === ESTACIONES.length - 1) listo(); }, [en]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-3">
      <ol className="m-0 grid list-none gap-2 p-0">
        {ESTACIONES.map((e, i) => {
          const activa = i === en;
          const pasada = i < en;
          return (
            <li key={e.id} className={`relative grid grid-cols-[40px_1fr] items-center gap-3 rounded-[14px] p-3 transition-colors ${activa ? "bg-[#e4e2fb]" : pasada ? "bg-panel-sunk" : "bg-panel"} border ${activa ? "border-violet" : "border-[#d6cfc0]"}`}>
              <span className={`grid size-10 place-items-center rounded-full font-mono text-sm ${pasada || activa ? "bg-violet text-on-violet" : "bg-panel-sunk text-panel-muted"}`}>{pasada ? <Icon name="check" className="size-4" /> : i + 1}</span>
              <span className="grid">
                <strong>{e.nombre}</strong>
                <span className={`text-sm ${activa || pasada ? "" : "text-panel-muted"}`}>{activa || pasada ? e.hace : "Toca «Siguiente estación»"}</span>
              </span>
              {activa && (
                <motion.span layoutId="paquete" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 26 }}
                  className="absolute -right-1 -top-2 rounded-full bg-panel-ink px-2 py-0.5 font-mono text-[10px] text-ink">pedido de Ana</motion.span>
              )}
            </li>
          );
        })}
      </ol>
      {en < ESTACIONES.length - 1 ? (
        <button type="button" onClick={() => setEn(en + 1)} className="min-h-13 rounded-full border-2 border-b-4 border-panel-ink font-bold active:translate-y-0.5">
          {en < 0 ? "Mandar el pedido" : "Siguiente estación"}
        </button>
      ) : (
        <p role="status" className="m-0 font-bold text-success-ink">Un pedido, cinco herramientas. Cada una hizo su parte.</p>
      )}
    </div>
  );
}

/* ── 3. Setup de lo mínimo: pasos tomados de la ficha del taller ── */
function Setup({ toolId, listo }: { toolId: string; listo: () => void }) {
  const t = toolById(toolId)!;
  const { checks } = useBase();
  const steps = t.signup?.steps ?? [];
  const hechos = steps.filter((s) => checks.includes(s.id)).length;
  useEffect(() => { if (hechos === steps.length) listo(); }, [hechos]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-3">
      <p className="m-0">{t.forWhat}</p>
      <ul className="m-0 grid list-none gap-2 p-0">
        {steps.map((s) => {
          const ok = checks.includes(s.id);
          return (
            <li key={s.id}>
              <label className={`flex min-h-13 cursor-pointer items-start gap-3 rounded-[14px] border-2 p-3 ${ok ? "border-success-ink bg-success-soft" : "border-[#d6cfc0] bg-panel"}`}>
                <input type="checkbox" checked={ok} onChange={() => write({ checks: ok ? checks.filter((c) => c !== s.id) : [...checks, s.id] })} className="mt-1 size-5 accent-[#17603a]" />
                <span>{s.text}{s.security === "2fa" && <strong className="block text-sm text-violet-deep">Seguridad: hazlo hoy, toma 2 minutos.</strong>}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <a href={t.url} target="_blank" rel="noreferrer" className="flex min-h-11 w-fit items-center gap-2 font-bold text-violet-deep">Abrir {t.name} <Icon name="enlace" className="size-4" /></a>
      <p className="m-0 text-xs text-panel-muted">{hechos} de {steps.length} pasos · ficha completa en el <Link href={`/taller/${t.id}`} className="text-violet-deep">taller</Link></p>
    </div>
  );
}

/* ── 4. Primera victoria: la clave de Gemini hace algo para Valeria ── */
const PROMPT = "Eres redactora de una repostería por encargo llamada Dulce Valeria. Escribe en español, en 2 frases cortas, la descripción de un pastel de tres leches para su catálogo. Sin emojis.";

function PrimeraVictoria({ listo }: { listo: () => void }) {
  const [clave, setClave] = useState(getKey());
  const [estado, setEstado] = useState<"idle" | "cargando" | "ok" | "error">("idle");
  const [texto, setTexto] = useState("");
  const [modelo, setModelo] = useState("");
  const [error, setError] = useState("");
  async function probar() {
    if (!clave.trim().startsWith("AIza")) { setEstado("error"); setError("Una clave de Gemini empieza con AIza. Copia la clave completa desde AI Studio."); return; }
    setEstado("cargando"); setError("");
    try {
      const r = await preguntar(clave.trim(), PROMPT);
      setKey(clave.trim()); setTexto(r.text); setModelo(r.model); setEstado("ok");
      write({ claveProbada: true }); listo();
    } catch (e) {
      setEstado("error"); setError(e instanceof GeminiError ? e.message : "Algo falló. Intenta de nuevo.");
    }
  }
  return (
    <div className="grid gap-3">
      <div className="rounded-[14px] bg-panel-sunk p-3 text-sm"><strong>Lo que le vamos a pedir:</strong> {PROMPT}</div>
      <label className="grid gap-1">
        <span className="font-bold">Tu clave de Gemini</span>
        <input type="password" autoComplete="off" spellCheck={false} value={clave} onChange={(e) => setClave(e.target.value)} placeholder="AIza…"
          className="min-h-13 rounded-[14px] border-2 border-[#d6cfc0] bg-panel px-3 font-mono" />
        <span className="text-xs text-panel-muted">Se guarda solo en este navegador. Nunca pasa por el servidor de la academia.</span>
      </label>
      <button type="button" onClick={probar} disabled={estado === "cargando"} className="min-h-13 rounded-full border-2 border-b-4 border-panel-ink font-bold active:translate-y-0.5 disabled:opacity-50">
        {estado === "cargando" ? "Preguntando a Gemini…" : "Probar mi clave"}
      </button>
      {estado === "error" && <p role="alert" className="m-0 rounded-[12px] bg-coral-soft p-3 text-sm font-bold text-coral-ink">{error}</p>}
      {estado === "ok" && (
        <div role="status" className="grid gap-1 rounded-[16px] rounded-tl-sm bg-success-soft p-3 text-success-ink">
          <span className="font-mono text-[11px]">Gemini · {modelo}</span>
          <p className="m-0 text-panel-ink">{texto}</p>
        </div>
      )}
      {estado !== "ok" && (
        <button type="button" onClick={listo} className="min-h-11 w-fit text-sm text-panel-muted underline">Lo hago después</button>
      )}
    </div>
  );
}

const op = (texto: string, porque: string, correcta = false) => ({ texto, porque, correcta });

const PANTALLAS: Pantalla[] = [
  { tipo: "libre", titulo: "Antes de despegar", texto: "Tres preguntas para ajustar el camino a ti.", pista: "Responde las 3 preguntas.", render: (l) => <Diagnostico listo={l} /> },
  { tipo: "libre", titulo: "Un pedido recorre tu kit", texto: "Ana pide un pastel de tres leches. Mira qué herramienta hace cada parte.", pista: "Lleva el pedido hasta la última estación.", render: (l) => <MapaKit listo={l} /> },
  {
    tipo: "explica",
    titulo: "Hoy creas solo lo mínimo",
    personaje: { character: "senala", alt: "Astronauta de Antimateria señalando" },
    texto: "Para la primera fase bastan un gestor de contraseñas, tu cuenta de Google, tu clave de Gemini y un chat con IA. GitHub, Cloudflare y las automatizaciones se crean en el módulo donde se usan.",
  },
  { tipo: "libre", titulo: "Primero, tu gestor de contraseñas", pista: "Marca los pasos cuando los hayas hecho.", render: (l) => <Setup toolId="gestor" listo={l} /> },
  { tipo: "libre", titulo: "Tu cuenta de Google", pista: "Marca los pasos cuando los hayas hecho.", render: (l) => <Setup toolId="google" listo={l} /> },
  { tipo: "libre", titulo: "Tu clave de Gemini", pista: "Marca los pasos cuando los hayas hecho.", render: (l) => <Setup toolId="aistudio" listo={l} /> },
  { tipo: "libre", titulo: "Tu chat con IA", pista: "Marca los pasos cuando los hayas hecho.", render: (l) => <Setup toolId="claude" listo={l} /> },
  { tipo: "libre", titulo: "Primera victoria", texto: "Pega tu clave y deja que Gemini escriba para Valeria.", pista: "Prueba tu clave o toca «Lo hago después».", render: (l) => <PrimeraVictoria listo={l} /> },
  {
    tipo: "elige",
    pregunta: "¿Dónde guardas tu clave de Gemini?",
    opciones: [
      op("En el gestor de contraseñas", "Ahí queda cifrada y la encuentras cuando la necesites.", true),
      op("En una nota del celular", "Cualquiera que vea tu celular la puede copiar. Va en el gestor de contraseñas."),
      op("En el chat del grupo del curso, para no perderla", "Una clave compartida la puede usar cualquiera y gastar tu límite. Va en el gestor."),
    ],
  },
  {
    tipo: "elige",
    pregunta: "Pegaste tu clave por error en un chat del grupo. ¿Qué haces?",
    opciones: [
      op("La borro en AI Studio y creo una nueva", "Así la clave que se vio deja de servir. Borrar el mensaje no basta: alguien pudo copiarla.", true),
      op("Borro el mensaje y listo", "Alguien pudo copiarla antes. Hay que borrar la clave en AI Studio y crear otra."),
      op("No pasa nada, es gratis", "Gratis no es lo mismo que sin riesgo: alguien puede gastar tu límite o hacerse pasar por ti."),
    ],
  },
];

export function Base() {
  const [sub, setSub] = useState<SubProgress | null>(null);
  const sound = useSound();
  const base = useBase();
  const reduced = useReducedMotion();
  const frac = sub ? Math.min(1, (sub.i + (sub.ready ? 1 : 0)) / Math.max(1, sub.total)) : 0;
  const pendientes = TOOLS.filter((t) => !t.inKit);
  return (
    <LessonCtx.Provider value={setSub}>
      <div className="mx-auto grid max-w-2xl gap-5">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Salir al camino" className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted no-underline hover:text-ink"><Icon name="x" /></Link>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Avance de la Base de lanzamiento" aria-valuenow={Math.round(frac * 100)} aria-valuemin={0} aria-valuemax={100}>
            <motion.span className="block h-full rounded-full bg-success" initial={false} animate={{ width: `${frac * 100}%` }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 }} />
          </div>
          <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? "Apagar sonido" : "Encender sonido"} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:text-ink">
            <Icon name={sound ? "sound" : "mute"} />
          </button>
        </div>
        <p className="eyebrow m-0 text-violet-text">Base de lanzamiento</p>
        <section className="-mx-4 grid gap-5 bg-panel px-4 py-5 text-panel-ink md:mx-0 md:rounded-[22px] md:p-6">
          <Leccion
            pantallas={PANTALLAS}
            onDone={() => write({ hecha: true })}
            cierre={
              <div className="grid gap-4">
                <p className="m-0 text-base">Tu kit está listo para la primera fase.{base.claveProbada ? " Tu clave de Gemini ya funciona." : " Te falta probar tu clave de Gemini; puedes volver aquí cuando quieras."}</p>
                <p className="m-0 text-sm text-panel-muted">Se crean más adelante: {pendientes.map((t) => `${t.name} (${t.opensIn})`).join(", ")}.</p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/modulo/00" className={btnPrimary}>Empezar · 00 El orquestador y el kit gratis</Link>
                  <Link href="/taller" className="inline-flex min-h-11 items-center rounded-full border border-panel-ink px-5 text-sm">Ver mi taller</Link>
                </div>
              </div>
            }
          />
        </section>
      </div>
    </LessonCtx.Provider>
  );
}
