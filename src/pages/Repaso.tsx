import { MODULES } from "../../shared/content";
import { SKILLS, SKILL_LEVELS } from "../../shared/skills";
import type { Me } from "../lib/api";
import { Guide, Link, btnPrimary } from "../components/ui";
import { Icon } from "../game/Icon";

// Repaso (docs/estructura.md). Por ahora: el mapa «Lo que sé» y volver a una lección.
// El repaso del día y el glosario llegan con las lecciones que los alimentan.

const REFRESCAR_DIAS = 14;

export function Repaso({ me }: { me: Me }) {
  const hechos = new Map(me.progress.filter((p) => p.completed_at).map((p) => [p.module_id, p.completed_at as string]));

  if (hechos.size === 0) {
    return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <h1 className="m-0 font-display text-4xl font-bold tracking-tight">Repaso</h1>
        <Guide character="frontal" alt="Astronauta de Antimateria esperando">
          Cuando completes tu primer módulo, aquí verás qué habilidades llevas y podrás volver a cualquier lección.
        </Guide>
        <div><Link href="/" className={btnPrimary}>Ir al camino</Link></div>
      </div>
    );
  }

  const ahora = Date.now();
  return (
    <div className="mx-auto grid max-w-4xl gap-8">
      <div>
        <p className="eyebrow m-0 text-violet-text">Repaso</p>
        <h1 className="m-0 mt-2 font-display text-4xl font-bold tracking-tight">Lo que sé</h1>
        <p className="m-0 mt-3 max-w-xl text-ink-muted">Tus habilidades de orquestador. Suben de nivel con cada módulo que terminas y con cada caso nuevo.</p>
      </div>

      <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
        {SKILLS.map((s) => {
          const hechosSkill = s.modules.filter((m) => hechos.has(m));
          const nivel = hechosSkill.length === 0 ? 0 : hechosSkill.length === s.modules.length ? 2 : 1;
          const ultima = Math.max(0, ...hechosSkill.map((m) => new Date(hechos.get(m)!).getTime()));
          const refrescar = nivel > 0 && ahora - ultima > REFRESCAR_DIAS * 86_400_000;
          return (
            <li key={s.id} className="grid gap-2 rounded-[18px] border border-line bg-space-900 p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-base font-bold">{s.name}</span>
                <span className="shrink-0 text-xs text-ink-muted">{nivel === 0 ? "Sin empezar" : SKILL_LEVELS[nivel - 1]}</span>
              </div>
              <div className="flex gap-1" aria-label={`Nivel ${nivel} de 4`}>
                {[1, 2, 3, 4].map((n) => <span key={n} className={`h-2 flex-1 rounded-full ${n <= nivel ? "bg-success" : "bg-line"}`} />)}
              </div>
              <p className="m-0 text-xs text-ink-muted">Módulos {s.modules.join(", ")} · {hechosSkill.length} de {s.modules.length} hechos</p>
              {refrescar && <p className="m-0 flex items-center gap-1 text-xs font-bold text-violet-text"><Icon name="repaso" className="size-4" />Para refrescar</p>}
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="volver" className="grid gap-3">
        <h2 id="volver" className="m-0 font-display text-lg font-bold">Volver a una lección</h2>
        <ul className="m-0 grid list-none gap-2 p-0">
          {MODULES.filter((m) => hechos.has(m.id)).map((m) => (
            <li key={m.id}>
              <Link href={`/modulo/${m.id}`} className="flex min-h-13 items-center justify-between gap-3 rounded-[14px] border border-line px-4 text-ink no-underline hover:border-line-strong">
                <span><span className="font-mono text-sm text-ink-muted">{m.id}</span> {m.title}</span>
                <Icon name="arrow" className="size-4 text-ink-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
