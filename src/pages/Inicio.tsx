import { motion, useReducedMotion } from "motion/react";
import { CASES, MODULES, PHASES } from "../../shared/content";
import type { Me } from "../lib/api";
import { Link, btnPrimary, btnSecondary } from "../components/ui";
import { MODULE_CONTENT } from "../modules";
import { Icon } from "../game/Icon";
import { PIEZAS, Proyecto } from "../game/Tienda";
import { useBase } from "./Base";

// Inicio = el camino: un nodo por módulo, fase por fase, y al lado la tienda de Valeria que se va armando.
export function Inicio({ me }: { me: Me }) {
  const done = new Set(me.progress.filter((p) => p.completed_at).map((p) => p.module_id));
  const next = MODULES.find((m) => !done.has(m.id)) ?? MODULES[MODULES.length - 1];
  const caso = CASES.find((c) => c.id === me.caseId);
  const name = me.displayName ? `, ${me.displayName}` : "";
  const started = me.progress.some((p) => p.module_id === next.id);
  const base = useBase();

  return (
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid content-start gap-10">
        <section>
          <p className="eyebrow text-violet-text">Hola{name} · {PHASES.find((p) => p.id === next.phase)?.name}</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-[1.04] tracking-tight md:text-5xl">
            {caso ? `Tu misión: ${caso.name.toLowerCase()}` : "Arma la tienda de Valeria, pieza por pieza"}
          </h1>
          <p className="mt-4 max-w-xl text-ink-muted">
            Cada módulo te deja una pieza: primero tu kit, después el problema, el diseño, la app y su campaña. Llevas {done.size} de {MODULES.length}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {base.hecha ? <Link href={`/modulo/${next.id}`} className={btnPrimary}>{started ? "Seguir" : "Empezar"} · {next.id} {next.title}</Link> : <Link href="/base" className={btnPrimary}>Empezar · Base de lanzamiento</Link>}
            <Link href={caso ? "/expediente" : "/caso"} className={btnSecondary}>{caso ? "Ver mi expediente" : "Ver los casos"}</Link>
          </div>
        </section>

        <div className="lg:hidden">
          <Proyecto caseId={me.caseId} done={done} next={next.id} />
        </div>

        <section aria-labelledby="base-titulo" className="grid gap-4">
          <div className="rounded-[18px] border border-line bg-space-900 px-4 py-3">
            <p className="eyebrow m-0 text-ink-muted">Antes de empezar</p>
            <h2 id="base-titulo" className="m-0 font-display text-lg font-bold">Base de lanzamiento</h2>
          </div>
          <div className="grid justify-items-center gap-2">
            <Link href="/base" aria-label={`Base de lanzamiento: ${base.hecha ? "completada" : "sin terminar"}`} className={`grid size-[72px] place-items-center rounded-full border-b-4 no-underline ${base.hecha ? "border-violet-deep bg-violet text-on-violet" : "border-[#c9c2b3] bg-panel text-panel-ink"}`}>
              {base.hecha ? <Icon name="check" className="size-7" /> : <Icon name="taller" className="size-7" />}
            </Link>
            <span className="max-w-48 text-center text-xs text-ink-muted">Entiende tu kit, crea lo mínimo y prueba tu clave de Gemini</span>
          </div>
        </section>

        {PHASES.map((phase) => (
          <section key={phase.id} aria-labelledby={`fase-${phase.id}`} className="grid gap-4">
            <div className="rounded-[18px] border border-line bg-space-900 px-4 py-3">
              <p className="eyebrow m-0 text-ink-muted">{phase.id}</p>
              <h2 id={`fase-${phase.id}`} className="m-0 font-display text-lg font-bold">{phase.name}</h2>
            </div>
            <ol className="m-0 grid list-none justify-items-center gap-5 p-0">
              {MODULES.filter((m) => m.phase === phase.id).map((m, i) => (
                <Nodo key={m.id} me={me} id={m.id} title={m.title} offset={OFFSETS[i % OFFSETS.length]} done={done.has(m.id)} current={m.id === next.id} built={!!MODULE_CONTENT[m.id]} />
              ))}
            </ol>
          </section>
        ))}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-4">
          <Proyecto caseId={me.caseId} done={done} next={next.id} />
        </div>
      </aside>
    </div>
  );
}

const OFFSETS = [0, 56, 84, 56, 0, -56, -84, -56];

function Nodo({ me, id, title, offset, done, current, built }: { me: Me; id: string; title: string; offset: number; done: boolean; current: boolean; built: boolean }) {
  const reduced = useReducedMotion();
  const pr = me.progress.find((p) => p.module_id === id);
  const steps = done ? 5 : pr ? Math.min(5, pr.step + 1) : 0;
  const status = done ? "completado" : steps ? `${steps} de 5 pasos` : built ? "sin empezar" : "en construcción";
  return (
    <li className="grid justify-items-center gap-2" style={{ transform: `translateX(${offset}px)` }}>
      {current && (
        <motion.span
          className="rounded-[12px] bg-panel px-3 py-1 text-xs font-bold text-panel-ink"
          animate={reduced ? {} : { y: [0, -4, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {steps ? "Sigue aquí" : "Empieza aquí"}
        </motion.span>
      )}
      <Link href={`/modulo/${id}`} aria-label={`Módulo ${id}, ${title}: ${status}. Pieza: ${PIEZAS[id]}`} className="relative grid size-[72px] place-items-center rounded-full no-underline">
        <motion.span whileTap={reduced ? undefined : { scale: 0.92 }} className="absolute inset-0 block">
          <svg viewBox="0 0 72 72" className="absolute inset-0" aria-hidden="true">
            <circle cx="36" cy="40" r="30" fill={done ? "#3f3a9c" : built ? "#2c2a38" : "#1e1d26"} />
            <circle cx="36" cy="35" r="30" fill={done ? "#5b55e0" : current ? "#ede7da" : built ? "#4a4757" : "#1e1d26"} stroke={built ? "none" : "#4a4757"} strokeWidth="2" strokeDasharray={built ? undefined : "5 5"} />
            {!done && steps > 0 && (
              <circle cx="36" cy="35" r="34" fill="none" stroke="#5fcf93" strokeWidth="3.5" strokeDasharray={`${(steps / 5) * 213.6} 213.6`} transform="rotate(-90 36 35)" strokeLinecap="round" />
            )}
          </svg>
        </motion.span>
        <span className={`relative -mt-2 ${done ? "text-on-violet" : current ? "text-panel-ink" : "text-ink-muted"}`}>
          {done ? <Icon name="check" className="size-7" /> : built ? <span className="font-mono text-sm font-bold">{id}</span> : <Icon name="lock" className="size-5" />}
        </span>
      </Link>
      <span className={`max-w-40 text-center text-xs leading-tight ${current ? "font-bold text-ink" : "text-ink-muted"}`}>{title}</span>
    </li>
  );
}
