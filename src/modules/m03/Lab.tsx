import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { RetosLab } from "../../components/sim";
import { LEVELS, PLAN_LABEL } from "./capabilities";

type Outcome = "ok" | "medio" | "no";

export interface Trial {
  id: string;
  name: string; // capacidad en inglés
  app: string;
  apps: string[]; // apps donde se puede hacer
  goal: string;
  prompt: string;
  steps: string[];
  help: string; // si no salió
}

export const TRIALS: Trial[] = [
  {
    id: "artifact", name: "Artifacts o Canvas", app: "Claude, Gemini o ChatGPT", apps: ["Claude", "Gemini", "ChatGPT"],
    goal: "Crear una calculadora de precio de un pastel que puedas usar y compartir.",
    prompt: "Crea una calculadora interactiva para una repostería: ingreso el costo de cada ingrediente, las horas de trabajo y el precio por hora, y me muestra el costo total y el precio de venta con un 40% de ganancia. Que se pueda usar en el celular.",
    steps: ["En Claude se abre como Artifact; en Gemini o ChatGPT, pide que lo haga en Canvas", "Prueba la calculadora con números de verdad", "Pide un cambio: «agrega un campo para el costo de la caja»"],
    help: "Si solo te dio texto o código, escribe: «muéstramelo como herramienta interactiva en un Artifact» (Claude) o «ábrelo en Canvas y muestra la vista previa» (Gemini o ChatGPT).",
  },
  {
    id: "project", name: "Projects o Gems", app: "Claude, ChatGPT o Gemini", apps: ["Claude", "ChatGPT", "Gemini"],
    goal: "Que la IA conozca tu negocio sin explicárselo cada vez.",
    prompt: "Instrucciones del proyecto: Eres quien atiende a los clientes de una repostería por encargo. Pedidos con 48 horas de anticipación. Respuestas cortas, amables y sin inventar precios: si no sabes algo, di que lo consultas.",
    steps: ["Crea un Project (Claude o ChatGPT) o un Gem (Gemini) y pega las instrucciones", "Abre un chat dentro y pregunta: «¿Me hacen un pastel para mañana?»", "Mira si respeta las 48 horas sin que se lo repitas"],
    help: "Si respondió como si no supiera nada, revisa que el chat esté dentro del Proyecto o que estés usando el Gem, no el chat normal.",
  },
  {
    id: "research", name: "Deep Research", app: "Gemini o ChatGPT", apps: ["Gemini", "ChatGPT"],
    goal: "Una investigación con fuentes en lugar de una respuesta de memoria.",
    prompt: "Investiga qué ofrecen 5 reposterías por encargo que venden por Instagram en mi ciudad: productos, rango de precios, tiempo de anticipación y cómo reciben pedidos. Dame una tabla y las fuentes.",
    steps: ["Activa Deep Research (o Investigación) antes de enviar", "Revisa el plan que propone y acéptalo", "Abre al menos 2 fuentes y confirma un dato"],
    help: "Deep Research tiene pocos usos gratis al mes. Si se agotó, prueba en la otra app o usa la búsqueda web normal y pide las fuentes.",
  },
  {
    id: "image", name: "Image generation", app: "Gemini o ChatGPT", apps: ["Gemini", "ChatGPT"],
    goal: "Una foto de prueba de un producto para un post.",
    prompt: "Foto de producto de un pastel de chocolate de dos pisos con ganache brillante, sobre una mesa de madera clara, luz natural de ventana desde la izquierda, fondo neutro desenfocado, formato cuadrado 1:1, sin texto.",
    steps: ["Pega el pedido en Gemini o ChatGPT", "Pide un cambio concreto: «misma foto, en formato vertical 4:5»", "Compara qué tan fiel fue a lo que pediste"],
    help: "Si la imagen trae texto raro o deformado, agrega «sin texto ni letras». Las imágenes de prueba sirven para bocetos; las fotos reales del producto siempre son mejores.",
  },
  {
    id: "notebook", name: "NotebookLM", app: "NotebookLM", apps: ["NotebookLM"],
    goal: "Una IA que responde solo con tus documentos y te dice de dónde sacó cada cosa.",
    prompt: "¿Qué tiempo de anticipación necesitan los pedidos y qué pasa si alguien no paga? Responde solo con las fuentes.",
    steps: ["Entra a notebooklm.google.com y crea un cuaderno", "Sube como fuente un texto con las políticas de un negocio (puedes pedirle a una IA que te invente unas de ejemplo)", "Haz la pregunta y toca las citas para ver de dónde salió"],
    help: "Si responde «no está en las fuentes», está funcionando bien: no inventa. Agrega la información que falta como fuente.",
  },
  {
    id: "connector", name: "Connectors", app: "Claude", apps: ["Claude"],
    goal: "Que la IA lea un archivo tuyo directo de Google Drive.",
    prompt: "Busca en mi Google Drive el documento más reciente y hazme un resumen de 5 líneas.",
    steps: ["En Claude, abre Configuración → Conectores y conecta Google Drive", "Pega el pedido en un chat nuevo", "Revisa qué archivo encontró y si el resumen es correcto"],
    help: "Si no aparece Google Drive, entra desde la web (claude.ai). Solo conecta la cuenta del curso, no una con información de clientes.",
  },
];

export interface Lab03State { results: Record<string, { outcome?: Outcome; app: string; evidence?: string }>; note: string }
export const EMPTY03: Lab03State = { results: {}, note: "" };

const OUTCOME: Record<Outcome, string> = { ok: "Funcionó", medio: "A medias", no: "No me salió" };

export function Lab03({ onReady }: StepProps) {
  const [st, setSt] = useState<Lab03State>(EMPTY03);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(TRIALS[0].id);
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    api.getLab<Lab03State>("03").then(({ state }) => { if (state && typeof state.results === "object") setSt({ ...EMPTY03, ...state }); setLoaded(true); }, () => setLoaded(true));
  }, []);

  function save(next: Lab03State) {
    setSt(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => api.saveLab("03", next).catch(() => undefined), 500);
  }

  function record(id: string, patch: Partial<{ outcome: Outcome; app: string; evidence: string }>) {
    const prev = st.results[id] ?? { app: "" };
    save({ ...st, results: { ...st.results, [id]: { ...prev, ...patch } } });
  }

  const done = TRIALS.filter((t) => st.results[t.id]?.outcome);
  const appsUsed = new Set(done.map((t) => st.results[t.id]?.app).filter(Boolean));
  const retos = [
    { text: "Hiciste al menos 4 de las 6 pruebas", ok: done.length >= 4 },
    { text: "Probaste en al menos 2 apps distintas", ok: appsUsed.size >= 2 },
    { text: "Escribiste qué te sorprendió o qué te costó", ok: st.note.trim().length >= 20 },
  ];
  const allDone = retos.every((r) => r.ok);
  useEffect(() => onReady?.(allDone), [allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="eyebrow text-panel-muted">Cargando tu lab…</p>;

  const paid = LEVELS.flatMap((l) => l.caps).filter((c) => c.plan === "pago");

  return (
    <div className="grid gap-8">
      <p className="m-0 max-w-3xl">
        Seis pruebas cortas en tus cuentas gratis. Cada una tarda unos 5 minutos: copia el pedido, sigue los pasos y cuenta cómo te fue. No tienen que salir perfectas: la idea es ver de qué es capaz cada herramienta.
      </p>

      <RetosLab retos={retos} onReset={() => save(EMPTY03)} />

      <section aria-label="Tu álbum de pruebas" className="grid gap-2">
        <p className="m-0 font-display text-base font-bold">Tu álbum · {done.length} de {TRIALS.length} · apps: {appsUsed.size ? [...appsUsed].join(", ") : "ninguna todavía"}</p>
        <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-3">
          {TRIALS.map((t) => {
            const r = st.results[t.id];
            const ev = r?.evidence?.trim();
            let host: string | null = null;
            if (ev && /^https?:\/\//.test(ev)) { try { host = new URL(ev).hostname; } catch { host = null; } }
            return (
              <li key={t.id}>
                <button type="button" onClick={() => setOpen(t.id)} className={`grid min-h-24 w-full content-start gap-1 rounded-[14px] p-3 text-left text-xs ${r?.outcome ? "anim-pop border-2 border-violet bg-panel" : "border-2 border-dashed border-[#cfc9bc]"}`}>
                  <strong className="font-display text-sm">{t.name}</strong>
                  {r?.outcome ? (
                    <>
                      <span className={r.outcome === "ok" ? "font-bold text-violet-deep" : "font-bold text-coral-ink"}>{OUTCOME[r.outcome]} · {r.app}</span>
                      {ev && <span className="line-clamp-2 text-panel-muted">{host ? `Enlace: ${host}` : `«${ev}»`}</span>}
                    </>
                  ) : (
                    <span className="text-panel-muted">Pendiente</span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <ol className="m-0 grid list-none gap-3 p-0">
        {TRIALS.map((t, i) => {
          const r = st.results[t.id];
          const isOpen = open === t.id;
          return (
            <li key={t.id} className={`rounded-[14px] border ${isOpen ? "border-violet bg-panel" : "border-[#d6cfc0]"}`}>
              <button type="button" onClick={() => setOpen(isOpen ? "" : t.id)} aria-expanded={isOpen} className="grid min-h-14 w-full grid-cols-[32px_1fr] items-center gap-3 px-4 py-3 text-left sm:grid-cols-[32px_1fr_auto]">
                <span aria-hidden="true" className={`grid size-8 place-items-center rounded-full font-mono text-xs ${r?.outcome ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`}>{r?.outcome ? "✓" : i + 1}</span>
                <span>
                  <span className="block font-display font-bold">{t.name}</span>
                  <span className="block text-xs text-panel-muted">{t.goal}</span>
                </span>
                <span className="hidden text-xs font-bold text-panel-muted sm:inline">{r?.outcome ? OUTCOME[r.outcome] : t.app}</span>
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-[#d6cfc0] px-4 py-4 text-sm">
                  <div className="grid gap-2 rounded-[14px] bg-panel-ink p-4 text-ink">
                    <p className="m-0 font-mono text-xs leading-relaxed">{t.prompt}</p>
                    <button type="button" onClick={() => navigator.clipboard.writeText(t.prompt).then(() => setCopied(t.id), () => setCopied(null))} className="min-h-11 w-fit rounded-full border border-line-strong px-4 text-sm">
                      {copied === t.id ? "Copiado" : "Copiar el pedido"}
                    </button>
                  </div>
                  <ol className="m-0 grid gap-1 pl-5">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                  <div className="grid gap-2">
                    <p className="m-0 font-bold">¿En qué app lo hiciste?</p>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={`App usada en ${t.name}`}>
                      {t.apps.map((a) => (
                        <button key={a} type="button" aria-pressed={r?.app === a} onClick={() => record(t.id, { app: a })} className={`min-h-11 rounded-full px-4 text-sm ${r?.app === a ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}>{a}</button>
                      ))}
                    </div>
                    <p className="m-0 font-bold">¿Cómo te fue?</p>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={`Resultado de ${t.name}`}>
                      {(Object.keys(OUTCOME) as Outcome[]).map((o) => (
                        <button key={o} type="button" aria-pressed={r?.outcome === o} onClick={() => record(t.id, { outcome: o, app: r?.app || t.apps[0] })} className={`min-h-11 rounded-full px-4 text-sm ${r?.outcome === o ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}>{OUTCOME[o]}</button>
                      ))}
                    </div>
                  </div>
                  <label className="grid gap-1">
                    <span className="font-bold">Evidencia para tu álbum <span className="font-normal text-panel-muted">(opcional)</span></span>
                    <span className="text-xs text-panel-muted">El enlace para compartir lo que creaste, o una frase de lo que salió. Nada de datos de clientes.</span>
                    <input value={r?.evidence ?? ""} onChange={(e) => record(t.id, { evidence: e.target.value.slice(0, 200) })} placeholder="https://… o «La calculadora funcionó en el celular»" className="min-h-11 rounded-[8px] border border-[#b9b2a3] bg-panel px-3 text-sm" />
                  </label>
                  {r?.outcome && r.outcome !== "ok" && (
                    <div className="grid grid-cols-[64px_1fr] items-start gap-3 rounded-[14px] bg-[#fde9df] p-3" aria-live="polite">
                      <img src="/characters/estrellado.webp" alt="Astronauta de Antimateria estrellándose" className="h-16 w-full object-contain" />
                      <p className="m-0"><strong>Prueba esto:</strong> {t.help}</p>
                    </div>
                  )}
                  {r?.outcome === "ok" && <p className="m-0 font-bold text-violet-deep" aria-live="polite">✓ Anotado. Piensa en qué parte de tu negocio usarías esto.</p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <label className="grid gap-2">
        <span className="font-bold">¿Qué te sorprendió o qué te costó?</span>
        <span className="text-sm text-panel-muted">Dos o tres líneas. Va a tu entregable.</span>
        <textarea value={st.note} onChange={(e) => save({ ...st, note: e.target.value.slice(0, 600) })} rows={3} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 text-sm" />
      </label>

      <section aria-labelledby="pago03" className="grid gap-3 rounded-[22px] border border-[#d6cfc0] p-4">
        <h3 id="pago03" className="m-0 font-display text-lg font-bold">Lo que se puede con un plan de pago</h3>
        <p className="m-0 text-sm text-panel-muted">No hace falta pagarlas para el curso. Conócelas para saber hasta dónde llega esto.</p>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {paid.map((c) => (
            <li key={c.id} className="grid gap-1 rounded-[14px] bg-panel-sunk p-3 text-sm">
              <strong className="font-display">{c.name} <span className="font-mono text-[11px] font-normal text-panel-muted">{PLAN_LABEL[c.plan]}</span></strong>
              <span>{c.what}</span>
              <span className="text-panel-muted">Ejemplo real: {c.example}</span>
              <a href={c.source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-deep">{c.source.title} ↗</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
