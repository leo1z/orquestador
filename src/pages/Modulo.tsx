import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { MODULES, MODULE_STEPS, PHASES } from "../../shared/content";
import { api, type Me } from "../lib/api";
import { Guide, Link, btnPrimary } from "../components/ui";
import { MODULE_CONTENT } from "../modules";
import { useReview } from "../lib/review";
import { Cierre } from "../game/Cierre";
import { Icon } from "../game/Icon";
import { LessonCtx, type SubProgress } from "../game/Secuencia";
import { PIEZAS, Proyecto } from "../game/Tienda";
import { setSound, sfx, useSound } from "../game/sfx";

// Un módulo se recorre como una lección: barra arriba, una cosa a la vez y un solo botón abajo.
// A la derecha (o con el botón del teléfono en celular) se ve la tienda de Valeria y la pieza que se gana.
export function Modulo({ me, id, onChange }: { me: Me; id: string; onChange: () => void }) {
  const mod = MODULES.find((m) => m.id === id);
  const progress = me.progress.find((p) => p.module_id === id);
  const saved = progress?.step ?? 0;
  const [step, setStep] = useState(saved);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sub, setSub] = useState<SubProgress | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [nudge, setNudge] = useState(0);
  const [cierre, setCierre] = useState(false);
  const [tiendaOpen, setTiendaOpen] = useState(false);
  const review = useReview();
  const sound = useSound();
  const reduced = useReducedMotion();
  const content = MODULE_CONTENT[id];
  const done = new Set(me.progress.filter((p) => p.completed_at).map((p) => p.module_id));

  if (!mod) {
    return (
      <div className="mx-auto max-w-3xl">
        <Guide character="estrellado" alt="Astronauta de Antimateria estrellándose">
          Ese módulo no existe. <Link href="/" className="text-violet-text">Vuelve al camino</Link>.
        </Guide>
      </div>
    );
  }

  const last = step === MODULE_STEPS.length - 1;
  const completed = !!progress?.completed_at;
  const def = content?.[step];

  function go(i: number) {
    setHint(null);
    if (i === step) return;
    setStep(i);
    setReady(false);
    window.scrollTo({ top: 0 });
  }

  async function save(next: number, complete = false) {
    setError(null);
    try {
      await api.saveProgress(id, next, complete);
      onChange();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar el avance.");
      return false;
    }
  }

  function blocked(text: string) {
    setHint(text);
    setNudge((n) => n + 1);
    sfx.bad();
  }

  async function onContinue() {
    setHint(null);
    if (sub && sub.i < sub.total - 1) {
      if (!sub.ready && !review) return blocked(sub.hint ?? "Resuelve el ejercicio de esta lección para seguir.");
      sfx.ok();
      sub.next();
      return;
    }
    if (sub && !sub.ready && !review) return blocked(sub.hint ?? "Resuelve el ejercicio de esta lección para seguir.");
    if (!last) {
      if (await save(Math.max(step + 1, saved))) { sfx.step(); go(step + 1); }
      return;
    }
    if (!(ready || review || !content)) return blocked(def?.notReady ?? "Te falta terminar este paso.");
    if (await save(4, true)) setCierre(true);
  }

  // Avance dentro del paso actual: por lecciones si hay secuencia; si no, medio o completo.
  const within = sub ? (sub.i + (sub.ready ? 1 : 0.5)) / sub.total : ready ? 1 : 0.35;
  const phase = PHASES.find((p) => p.id === mod.phase);
  const label = sub && sub.i < sub.total - 1 ? "Continuar" : last ? (completed ? "Módulo completado" : "Completar módulo") : `Continuar: ${MODULE_STEPS[step + 1]}`;

  return (
    <LessonCtx.Provider value={setSub}>
      <div className="mx-auto grid max-w-6xl gap-5 pb-32">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Salir al camino" className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted no-underline hover:text-ink">
            <Icon name="x" />
          </Link>
          <ol className="m-0 grid flex-1 list-none grid-cols-5 gap-1.5 p-0" aria-label="Pasos del módulo">
            {MODULE_STEPS.map((name, i) => {
              const fill = completed || i < step || (i < saved && i !== step) ? 1 : i === step ? within : 0;
              return (
                <li key={name}>
                  <button type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined} aria-label={`${name}${fill === 1 ? ", hecho" : i === step ? ", actual" : ""}`} className="grid h-11 w-full content-center gap-1">
                    <span className="block h-3 overflow-hidden rounded-full bg-line">
                      <motion.span className="block h-full rounded-full bg-success" initial={false} animate={{ width: `${fill * 100}%` }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 }} />
                    </span>
                    <span className={`hidden truncate text-left text-[11px] sm:block ${i === step ? "font-bold text-ink" : "text-ink-muted"}`}>{name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? "Apagar sonido" : "Encender sonido"} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:text-ink">
            <Icon name={sound ? "sound" : "mute"} />
          </button>
          <button type="button" onClick={() => setTiendaOpen(true)} aria-label="Ver la tienda de Valeria" className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink lg:hidden">
            <Icon name="phone" />
          </button>
        </div>

        <div>
          <p className="eyebrow m-0 text-violet-text">{phase?.id} · módulo {mod.id} · {MODULE_STEPS[step]}</p>
          <h1 className="m-0 mt-1 font-display text-2xl font-bold tracking-tight md:text-4xl">{mod.title}</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.section
              key={step}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="-mx-4 flex min-w-0 flex-col gap-5 bg-panel px-4 py-5 text-panel-ink md:mx-0 md:rounded-[22px] md:p-6"
            >
              {def ? (
                <def.Component me={me} onReady={setReady} />
              ) : (
                <p className="m-0">{step === 2 ? `Lab: ${mod.lab}.` : step === 4 ? `Entregable: ${mod.deliverable}.` : `El contenido de este paso se construye en la etapa del módulo ${mod.id}.`}</p>
              )}
            </motion.section>
          </AnimatePresence>
          <aside className="grid content-start gap-5">
            <div className="hidden gap-3 rounded-[22px] border border-line bg-space-900 p-4 lg:grid">
              <p className="eyebrow m-0 text-ink-muted">{completed ? "Pieza ganada" : "Al terminar ganas"}</p>
              <p className={`m-0 flex items-center gap-2 rounded-[14px] px-3 py-2 font-bold ${completed ? "bg-violet text-on-violet" : "border border-dashed border-line-strong text-ink"}`}>
                <Icon name="puzzle" className="size-5 shrink-0" />{PIEZAS[id]}
              </p>
              <p className="m-0 font-mono text-xs text-ink-muted">Tienda de Valeria · {done.size} de {MODULES.length} piezas</p>
              <button type="button" onClick={() => setTiendaOpen(true)} className="min-h-11 rounded-full border border-line-strong px-4 text-sm text-ink hover:border-ink">Ver la tienda</button>
            </div>
            {def?.guide && <Guide character={def.guide.character} alt={def.guide.alt}>{def.guide.text}</Guide>}
          </aside>
        </div>
      </div>

      {!sub?.ownsBar && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-space-900/95 px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 text-sm" aria-live="polite">
            {error ? <p role="alert" className="m-0 font-bold text-coral">{error}</p>
              : hint ? <motion.p key={nudge} animate={reduced ? {} : { x: [0, -6, 6, -3, 0] }} className="m-0 font-bold text-coral">{hint}</motion.p>
              : <p className="m-0 flex items-center gap-2 text-ink-muted"><Icon name="puzzle" className="size-4 shrink-0" />{completed ? `Ganaste: ${PIEZAS[id]}` : `Al terminar ganas: ${PIEZAS[id]}`}</p>}
          </div>
          <button type="button" onClick={onContinue} disabled={last && completed} className={`${btnPrimary} min-w-44`}>
            {label} <Icon name="arrow" className="ml-2 size-4" />
          </button>
        </div>
      </div>}

      <AnimatePresence>
        {tiendaOpen && (
          <motion.div className="fixed inset-0 z-50 grid items-end bg-space-950/85 lg:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTiendaOpen(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="La tienda de Valeria"
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? { opacity: 0 } : { y: "100%" }}
              animate={reduced ? { opacity: 1 } : { y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="mx-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[26px] bg-space-900 p-5 lg:rounded-[26px]"
            >
              <div className="mb-3 flex justify-end">
                <button type="button" onClick={() => setTiendaOpen(false)} aria-label="Cerrar" className="grid size-11 place-items-center rounded-full text-ink-muted"><Icon name="x" /></button>
              </div>
              <Proyecto caseId={me.caseId} done={done} next={completed ? undefined : id} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {cierre && <Cierre moduleId={id} done={new Set([...done, id])} onClose={() => setCierre(false)} />}
    </LessonCtx.Provider>
  );
}
