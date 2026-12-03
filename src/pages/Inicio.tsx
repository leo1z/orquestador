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
