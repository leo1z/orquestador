import { MODULES } from "../../shared/content";
import { TOOLS, isExpired, toolById, type Tool } from "../../shared/tools";
import { Guide, Link } from "../components/ui";
import { Icon } from "../game/Icon";

// Taller (docs/estructura.md): una página por herramienta, siempre abierta.
// Por ahora la pestaña Ficha; Aprende, Conexiones y Mis plantillas llegan con sus lecciones.

const fecha = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("es-HN", { day: "numeric", month: "long", year: "numeric" });

function donde(t: Tool) {
  if (t.inKit) return "Base de lanzamiento";
  const m = MODULES.find((x) => x.id === t.opensIn);
  return m ? `Módulo ${m.id} · ${m.title}` : "Más adelante";
}

export function Taller() {
  const grupos = [
    { titulo: "En tu kit", items: TOOLS.filter((t) => t.inKit) },
    { titulo: "Se abren en el camino", items: TOOLS.filter((t) => !t.inKit) },
  ];
  return (
    <div className="mx-auto grid max-w-4xl gap-8">
      <div>
        <p className="eyebrow m-0 text-violet-text">Taller</p>
        <h1 className="m-0 mt-2 font-display text-4xl font-bold tracking-tight">Tus herramientas</h1>
        <p className="m-0 mt-3 max-w-xl text-ink-muted">Qué hace cada una, qué da gratis y cómo se crea la cuenta. Cada dato lleva la fecha en que lo verificamos.</p>
      </div>
      {grupos.map((g) => (
        <section key={g.titulo} aria-labelledby={`g-${g.titulo}`} className="grid gap-3">
          <h2 id={`g-${g.titulo}`} className="m-0 font-display text-lg font-bold">{g.titulo}</h2>
          <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
            {g.items.map((t) => {
              const vencido = t.pricing && isExpired(t.pricing.verifiedOn, "precio");
              return (
                <li key={t.id}>
                  <Link href={`/taller/${t.id}`} className="grid min-h-20 grid-cols-[1fr_auto] items-center gap-3 rounded-[18px] border border-line bg-space-900 p-4 text-ink no-underline hover:border-line-strong">
                    <span className="grid gap-1">
                      <span className="font-display text-base font-bold">{t.name}</span>
                      <span className="text-sm text-ink-muted">{t.family} · {donde(t)}</span>
                      {vencido && <span className="text-xs font-bold text-coral">Datos en revisión</span>}
                    </span>
                    <Icon name="arrow" className="size-5 text-ink-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function TallerHerramienta({ id }: { id: string }) {
  const t = toolById(id);
  if (!t) {
    return (
      <div className="mx-auto max-w-3xl">
        <Guide character="estrellado" alt="Astronauta de Antimateria estrellándose">
          Esa herramienta no está en el taller. <Link href="/taller" className="text-violet-text">Volver al taller</Link>.
        </Guide>
      </div>
    );
  }
  const vencidoPrecio = t.pricing && isExpired(t.pricing.verifiedOn, "precio");
  const vencidoPasos = t.signup && isExpired(t.signup.verifiedOn, "interfaz");
  const modulo = MODULES.find((m) => m.id === t.opensIn);
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Link href="/taller" className="flex min-h-11 w-fit items-center gap-2 text-sm text-ink-muted no-underline hover:text-ink">
        <Icon name="arrow" className="size-4 rotate-180" /> Taller
      </Link>
      <div>
        <p className="eyebrow m-0 text-violet-text">{t.family}</p>
        <h1 className="m-0 mt-2 font-display text-4xl font-bold tracking-tight">{t.name}</h1>
        <p className="m-0 mt-3 text-lg">{t.forWhat}</p>
      </div>

      <section aria-labelledby="ficha-plan" className="grid gap-4 rounded-[22px] bg-panel p-5 text-panel-ink">
        <h2 id="ficha-plan" className="m-0 font-display text-lg font-bold">Gratis o de pago</h2>
        {t.pricing ? (
          <>
            {vencidoPrecio && <p role="status" className="m-0 rounded-[12px] bg-coral-soft p-3 text-sm font-bold text-coral-ink">Estos precios están en revisión: la verificación venció. Confírmalos en la página oficial.</p>}
            <dl className="m-0 grid gap-3">
              <div><dt className="text-sm text-panel-muted">Gratis</dt><dd className="m-0">{t.pricing.free}</dd></div>
              <div><dt className="text-sm text-panel-muted">De pago</dt><dd className="m-0">{t.pricing.paid}</dd></div>
              <div><dt className="text-sm text-panel-muted">Cuándo pagar</dt><dd className="m-0">{t.pricing.payWhen}</dd></div>
            </dl>
            <p className="m-0 text-xs text-panel-muted">
              Verificado el {fecha(t.pricing.verifiedOn)} · <a href={t.pricing.source} target="_blank" rel="noreferrer" className="text-violet-deep">fuente</a>
            </p>
          </>
        ) : (
          <p className="m-0">Todavía no verificamos sus planes. Lo hacemos antes del módulo donde se usa; mientras tanto, revisa <a href={t.url} target="_blank" rel="noreferrer" className="text-violet-deep">su página oficial</a>.</p>
        )}
        <p className="m-0 text-sm"><strong>Alternativas:</strong> {t.alternatives}</p>
      </section>

      <section aria-labelledby="ficha-cuenta" className="grid gap-3 rounded-[22px] border border-line bg-space-900 p-5">
        <h2 id="ficha-cuenta" className="m-0 font-display text-lg font-bold">Crear la cuenta</h2>
        <p className="m-0 text-ink-muted">
          Se crea en {t.inKit ? "la Base de lanzamiento" : modulo ? <Link href={`/modulo/${modulo.id}`} className="text-violet-text">el módulo {modulo.id} · {modulo.title}</Link> : "el camino"}.
        </p>
        {t.signup && (
          <>
            {vencidoPasos && <p role="status" className="m-0 text-sm font-bold text-coral">Estos pasos están en revisión: la pantalla puede verse distinta.</p>}
            <ol className="m-0 grid gap-2 pl-5">
              {t.signup.steps.map((s) => <li key={s.id}>{s.text}</li>)}
            </ol>
            <p className="m-0 text-xs text-ink-muted">Pasos verificados el {fecha(t.signup.verifiedOn)}. Si la pantalla cambió, busca el botón por lo que hace o pregúntale a un chat con IA mostrándole una captura.</p>
          </>
        )}
        <a href={t.url} target="_blank" rel="noreferrer" className="flex min-h-11 w-fit items-center gap-2 text-violet-text">
          Abrir {t.name} <Icon name="enlace" className="size-4" />
        </a>
      </section>
    </div>
  );
}
