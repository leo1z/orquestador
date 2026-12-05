import { useEffect, useMemo, useState } from "react";
import { MODULES } from "../../shared/content";
import { BANCO, GLOSARIO, POR_SESION, type ItemRepaso } from "../../shared/repaso";
import { SKILLS, SKILL_LEVELS, type SkillId } from "../../shared/skills";
import { api, type Me, type ReviewState } from "../lib/api";
import { Guide, Link, btnPrimary } from "../components/ui";
import { Icon } from "../game/Icon";
import { LessonCtx, type SubProgress } from "../game/Secuencia";
import { Leccion, type Pantalla } from "../leccion/Leccion";
import { BarraLeccion } from "../leccion/Barra";
import { useBase } from "./Base";

// Repaso (docs/estructura.md): repaso del día espaciado, práctica por habilidad, glosario,
// mapa «Lo que sé» y volver a una lección. Lo de un módulo se desbloquea al terminarlo.

const REFRESCAR_DIAS = 14;
const fechaSQL = (s: string) => new Date(s.replace(" ", "T") + "Z");
const fecha = (d: Date) => d.toLocaleDateString("es-HN", { weekday: "long", day: "numeric", month: "long" });

function useDesbloqueados(me: Me) {
  const base = useBase();
  const hechos = useMemo(() => new Map(me.progress.filter((p) => p.completed_at).map((p) => [p.module_id, p.completed_at as string])), [me.progress]);
  const mods = useMemo(() => new Set([...hechos.keys(), ...(base.hecha ? ["base"] : [])]), [hechos, base.hecha]);
  return { hechos, mods };
}

function useReview() {
  const [items, setItems] = useState<ReviewState[] | null>(null);
  useEffect(() => { api.getReview().then((r) => setItems(r.items), () => setItems([])); }, []);
  return items;
}

function pendientes(banco: ItemRepaso[], estado: ReviewState[]) {
  const ahora = Date.now();
  const porId = new Map(estado.map((e) => [e.item_id, e]));
  const vencidas = banco.filter((b) => porId.has(b.id) && fechaSQL(porId.get(b.id)!.due_at).getTime() <= ahora)
    .sort((a, b) => fechaSQL(porId.get(a.id)!.due_at).getTime() - fechaSQL(porId.get(b.id)!.due_at).getTime());
  const nuevas = banco.filter((b) => !porId.has(b.id));
  const proxima = estado.filter((e) => banco.some((b) => b.id === e.item_id)).map((e) => fechaSQL(e.due_at)).filter((d) => d.getTime() > ahora).sort((a, b) => a.getTime() - b.getTime())[0];
  return { lista: [...vencidas, ...nuevas].slice(0, POR_SESION), proxima };
}

function barajar<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const aPantalla = (it: ItemRepaso): Pantalla => ({ tipo: "elige", titulo: SKILLS.find((s) => s.id === it.skill)?.name, pregunta: it.pregunta, opciones: barajar(it.opciones) });

/* ── Página principal ── */
export function Repaso({ me }: { me: Me }) {
  const { hechos, mods } = useDesbloqueados(me);
  const estado = useReview();
  const [q, setQ] = useState("");

  if (mods.size === 0) {
    return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <h1 className="m-0 font-display text-4xl font-bold tracking-tight">Repaso</h1>
        <Guide character="frontal" alt="Astronauta de Antimateria esperando">
          Cuando termines la Base de lanzamiento o tu primer módulo, aquí aparecerá tu repaso del día, tu glosario y lo que ya sabes hacer.
        </Guide>
        <div><Link href="/" className={btnPrimary}>Ir al camino</Link></div>
      </div>
    );
  }

  const banco = BANCO.filter((b) => mods.has(b.module));
  const hoy = estado ? pendientes(banco, estado) : null;
  const terminos = GLOSARIO.filter((t) => mods.has(t.module) && (q === "" || `${t.term} ${t.def}`.toLowerCase().includes(q.toLowerCase())));
  const ahora = Date.now();

  return (
    <div className="mx-auto grid max-w-4xl gap-10">
      <div>
        <p className="eyebrow m-0 text-violet-text">Repaso</p>
        <h1 className="m-0 mt-2 font-display text-4xl font-bold tracking-tight">Lo que sé</h1>
      </div>

      <section aria-labelledby="hoy" className="grid gap-3 rounded-[22px] bg-panel p-5 text-panel-ink">
        <h2 id="hoy" className="m-0 font-display text-xl font-bold">Repaso del día</h2>
        {!hoy ? <p className="m-0 text-panel-muted">Cargando…</p> : hoy.lista.length > 0 ? (
          <>
            <p className="m-0">{hoy.lista.length === 1 ? "1 pregunta" : `${hoy.lista.length} preguntas`} de lo que ya viste. Lo que aciertas vuelve en más días; lo que fallas, pronto.</p>
            <div><Link href="/repaso/hoy" className={btnPrimary}>Empezar repaso</Link></div>
          </>
        ) : (
          <p className="m-0 flex items-center gap-2"><Icon name="check" className="size-5 text-success-ink" />Listo por hoy.{hoy.proxima ? ` El próximo repaso es el ${fecha(hoy.proxima)}.` : ""}</p>
        )}
      </section>

      <section aria-labelledby="skills" className="grid gap-3">
        <h2 id="skills" className="m-0 font-display text-lg font-bold">Tus habilidades</h2>
        <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
          {SKILLS.map((s) => {
            const hechosSkill = s.modules.filter((m) => hechos.has(m));
            const nivel = hechosSkill.length === 0 ? 0 : hechosSkill.length === s.modules.length ? 2 : 1;
            const ultima = Math.max(0, ...hechosSkill.map((m) => new Date(hechos.get(m)!).getTime()));
            const refrescar = nivel > 0 && ahora - ultima > REFRESCAR_DIAS * 86_400_000;
            const practicables = banco.filter((b) => b.skill === s.id).length;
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
                <div className="flex flex-wrap items-center gap-3">
                  {refrescar && <span className="flex items-center gap-1 text-xs font-bold text-violet-text"><Icon name="repaso" className="size-4" />Para refrescar</span>}
                  {practicables > 0 && <Link href={`/repaso/habilidad/${s.id}`} className="flex min-h-11 items-center text-sm text-violet-text">Practicar ({practicables})</Link>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="glosario" className="grid gap-3">
        <h2 id="glosario" className="m-0 font-display text-lg font-bold">Glosario</h2>
        <label className="grid gap-1">
          <span className="text-sm text-ink-muted">Buscar un término</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="deploy, token, flujo…" className="min-h-12 rounded-[14px] border border-line-strong bg-space-900 px-4 text-ink" />
        </label>
        {terminos.length === 0 ? <p className="m-0 text-ink-muted">No hay términos con esa palabra entre los que ya viste.</p> : (
          <ul className="m-0 grid list-none gap-2 p-0">
            {terminos.map((t) => {
              const m = t.module === "base" ? null : MODULES.find((x) => x.id === t.module);
              return (
                <li key={t.id} className="grid gap-1 rounded-[18px] bg-panel p-4 text-panel-ink">
                  <strong className="font-display text-base">{t.term}</strong>
                  <p className="m-0">{t.def}</p>
                  <p className="m-0 text-sm text-panel-muted"><strong>En la tienda:</strong> {t.ejemplo}</p>
                  <Link href={m ? `/modulo/${m.id}` : "/base"} className="flex min-h-11 w-fit items-center text-sm text-violet-deep">
                    Lo viste en {m ? `el módulo ${m.id} · ${m.title}` : "la Base de lanzamiento"}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {hechos.size > 0 && (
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
      )}
    </div>
  );
}

/* ── Sesión de repaso: del día o de una habilidad ── */
export function RepasoSesion({ me, skill }: { me: Me; skill?: SkillId }) {
  const { mods } = useDesbloqueados(me);
  const estado = useReview();
  const [sub, setSub] = useState<SubProgress | null>(null);
  const [items, setItems] = useState<ItemRepaso[] | null>(null);
  const [proxima, setProxima] = useState<Date | undefined>();

  useEffect(() => {
    if (!estado || items) return;
    const banco = BANCO.filter((b) => mods.has(b.module) && (!skill || b.skill === skill));
    if (skill) setItems(barajar(banco));
    else { const p = pendientes(banco, estado); setItems(p.lista); setProxima(p.proxima); }
  }, [estado, mods, skill, items]);

  const pantallas = useMemo(() => (items ?? []).map(aPantalla), [items]);
  const nombre = skill ? SKILLS.find((s) => s.id === skill)?.name : "Repaso del día";

  return (
    <LessonCtx.Provider value={setSub}>
      <div className="mx-auto grid max-w-2xl gap-5">
        <BarraLeccion sub={sub} salir="/repaso" label={`Avance: ${nombre}`} />
        <p className="eyebrow m-0 text-violet-text">{nombre}</p>
        <section className="-mx-4 grid gap-5 bg-panel px-4 py-5 text-panel-ink md:mx-0 md:rounded-[22px] md:p-6">
          {!items ? <p className="m-0">Cargando…</p> : items.length === 0 ? (
            <div className="grid gap-4">
              <p className="m-0 flex items-center gap-2 font-display text-xl font-bold"><Icon name="check" className="size-6 text-success-ink" />Listo por hoy</p>
              <p className="m-0">{proxima ? `Tu próximo repaso es el ${fecha(proxima)}.` : "Termina un módulo para tener preguntas nuevas."}</p>
              <div><Link href="/repaso" className={btnPrimary}>Volver al repaso</Link></div>
            </div>
          ) : (
            <Leccion
              pantallas={pantallas}
              onRespuesta={(i, ok) => { void api.answerReview(items[i].id, ok).catch(() => undefined); }}
              cierre={
                <div className="grid gap-3">
                  <p className="m-0">Listo por hoy. Lo que acertaste vuelve en unos días; lo que fallaste, mañana.</p>
                  <div><Link href="/repaso" className={btnPrimary}>Volver al repaso</Link></div>
                </div>
              }
            />
          )}
        </section>
      </div>
    </LessonCtx.Provider>
  );
}
