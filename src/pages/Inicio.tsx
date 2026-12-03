import { CASES, MODULES, PHASES } from "../../shared/content";
import type { Me } from "../lib/api";
import { Guide, Link, btnPrimary, btnSecondary } from "../components/ui";
import { MODULE_CONTENT } from "../modules";

export function Inicio({ me }: { me: Me }) {
  const done = new Set(me.progress.filter((p) => p.completed_at).map((p) => p.module_id));
  const next = MODULES.find((m) => !done.has(m.id)) ?? MODULES[MODULES.length - 1];
  const currentPhase = next.phase;
  const caso = CASES.find((c) => c.id === me.caseId);
  const name = me.displayName ? `, ${me.displayName}` : "";

  return (
    <div className="mx-auto grid max-w-6xl gap-10">
      <section className="grid gap-8 md:grid-cols-[1fr_340px]">
        <div>
          <p className="eyebrow text-violet-text">Hola{name} · {PHASES.find((p) => p.id === currentPhase)?.name}</p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-[1.04] tracking-tight md:text-5xl">
            {caso ? `Tu misión: ${caso.name.toLowerCase()}` : "Primero, prepárate y prueba la IA"}
          </h1>
          <p className="mt-4 max-w-xl text-ink-muted">
            {caso
              ? `Llevas ${me.deliverables.length} de ${MODULES.length} entregables. Sigue con el módulo ${next.id}: ${next.title}.`
              : "En la fase F0 configuras tus herramientas gratis y pruebas todo lo que puede hacer la IA. Al final del módulo 03 eliges tu caso y lo llevas hasta publicarlo."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {caso ? (
              <>
                <Link href={`/modulo/${next.id}`} className={btnPrimary}>Continuar · {next.id} {next.title}</Link>
                <Link href="/expediente" className={btnSecondary}>Ver mi expediente</Link>
              </>
            ) : (
              <>
                <Link href={`/modulo/${next.id}`} className={btnPrimary}>Empezar · {next.id} {next.title}</Link>
                <Link href="/caso" className={btnSecondary}>Ver los casos</Link>
              </>
            )}
          </div>
          <PhaseTrack me={me} phaseId={currentPhase} nextId={next.id} />
        </div>
        <Guide character="senala-arriba" alt="Astronauta de Antimateria señalando la fase actual">
          {caso ? "Tu fase actual está marcada en la órbita." : "Empieza por el módulo 00: en una sesión tienes tu kit listo."}
        </Guide>
      </section>

      <section aria-labelledby="orbita-titulo">
        <h2 id="orbita-titulo" className="eyebrow text-ink-muted">La órbita · {MODULES.length} módulos en {PHASES.length} fases</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((phase) => {
            const mods = MODULES.filter((m) => m.phase === phase.id);
            const complete = mods.every((m) => done.has(m.id));
            const current = phase.id === currentPhase;
            return (
              <li
                key={phase.id}
                className={`rounded-[22px] border p-4 ${current ? "border-violet bg-violet-soft" : "border-line bg-space-900"}`}
              >
                <p className="eyebrow text-ink-muted">{phase.id} {complete ? "· ✓" : current ? "· aquí" : ""}</p>
                <p className="mt-1 font-display font-bold">{phase.name}</p>
                <ol className="mt-3 grid list-none gap-1 p-0">
                  {mods.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/modulo/${m.id}`}
                        className="grid min-h-11 grid-cols-[28px_1fr] items-center gap-2 rounded-[14px] px-2 py-1 text-sm text-ink no-underline hover:bg-space-950"
                      >
                        <span className="font-mono text-xs text-ink-muted">{m.id}</span>
                        <span>
                          {done.has(m.id) && <span className="text-violet-text">✓ </span>}
                          {m.title}
                          {!MODULE_CONTENT[m.id] && <span className="block text-xs text-ink-muted">En construcción</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

// Recorrido de la fase actual: un punto por módulo que se llena con los pasos hechos.
function PhaseTrack({ me, phaseId, nextId }: { me: Me; phaseId: string; nextId: string }) {
  const mods = MODULES.filter((m) => m.phase === phaseId);
  return (
    <nav aria-label="Tu recorrido en esta fase" className="mt-8">
      <ol className="m-0 grid list-none p-0" style={{ gridTemplateColumns: `repeat(${mods.length}, minmax(0, 1fr))` }}>
        {mods.map((m, i) => {
          const pr = me.progress.find((p) => p.module_id === m.id);
          const done = !!pr?.completed_at;
          const steps = done ? 5 : pr ? Math.min(5, pr.step + 1) : 0;
          const isNext = m.id === nextId;
          return (
            <li key={m.id} className="relative grid justify-items-center gap-2 text-center">
              {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-6 h-0.5 w-full ${done || steps ? "bg-violet" : "bg-line-strong"}`} />}
              <Link href={`/modulo/${m.id}`} className="relative z-10 grid size-12 place-items-center rounded-full no-underline" aria-label={`${m.id} ${m.title}: ${done ? "completado" : steps ? `${steps} de 5 pasos` : "sin empezar"}`}>
                <svg viewBox="0 0 48 48" className="absolute inset-0" aria-hidden="true">
                  <circle cx="24" cy="24" r="21" fill={done ? "#5b55e0" : "#1e1d26"} stroke="#3a3946" strokeWidth="3" />
                  {!done && steps > 0 && (
                    <circle cx="24" cy="24" r="21" fill="none" stroke="#5b55e0" strokeWidth="3" strokeDasharray={`${(steps / 5) * 132} 132`} transform="rotate(-90 24 24)" strokeLinecap="round" />
                  )}
                  {isNext && !done && <circle cx="24" cy="24" r="23" fill="none" stroke="#a9a4f7" strokeWidth="1.5" />}
                </svg>
                <span className={`relative font-mono text-xs font-bold ${done ? "text-on-violet" : "text-ink"}`}>{done ? "✓" : m.id}</span>
              </Link>
              <span className={`text-xs leading-tight ${isNext ? "font-bold text-ink" : "text-ink-muted"}`}>{m.title}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
