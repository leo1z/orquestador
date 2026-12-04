// La tienda de Valeria que se arma: cada módulo completado agrega una pieza.
// Es la forma de ver el progreso del curso (en vez de puntos o XP).
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { CASES, MODULES } from "../../shared/content";
import { Icon } from "./Icon";

// Las piezas son contenido del caso (shared/content.ts); este componente dibuja el proyecto del caso A.
export const PIEZAS: Record<string, string> = CASES.find((c) => c.id === "A")?.project?.pieces ?? {};

const KIT = ["00", "01", "02", "03"];
const SELLOS: [string, string][] = [["07", "v1"], ["08", "PRD"], ["14", "Arquitectura"], ["15", "Contexto"], ["16", "v12"], ["18", "Local"], ["19", "Pruebas ok"], ["20", "API"], ["23", "Vigilada"], ["26", "Seguro"]];
const PRODUCTOS = [["Tres leches", "L 450"], ["Chocolate", "L 520"], ["Fresa", "L 480"], ["Zanahoria", "L 430"]];

function Pieza({ show, id, children, className = "" }: { show: boolean; id: string; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key={id}
          layoutId={`pieza-${id}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: -12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const ghost = "rounded-[8px] border border-dashed border-[#cfc9bc]";

export function Tienda({ done, next, className = "" }: { done: Set<string>; next?: string; className?: string }) {
  const d = (id: string) => done.has(id);
  const count = MODULES.filter((m) => d(m.id)).length;
  return (
    <figure className={`m-0 grid gap-3 ${className}`} aria-label={`La tienda de Valeria: ${count} de ${MODULES.length} piezas`}>
      <div className="mx-auto grid w-full max-w-[260px] gap-2 rounded-[30px] border-4 border-[#3a3946] bg-panel p-3 text-panel-ink">
        <div className="flex items-center justify-between gap-2 rounded-full bg-panel-sunk px-3 py-1 font-mono text-[10px] text-panel-muted">
          <span className="truncate">{d("12") ? "reposteria-valeria.workers.dev" : "sin dirección todavía"}</span>
          {d("22") && <span className="flex items-center gap-1 font-bold text-success-ink"><span className="size-1.5 rounded-full bg-success" />En línea</span>}
        </div>
        <Pieza show={d("21")} id="21" className="rounded-[10px] bg-panel-ink px-2 py-1.5 text-[10px] text-ink">
          <strong>Telegram</strong> · Nuevo pedido de Ana
        </Pieza>
        {d("05") ? (
          <Pieza show id="05" className={`rounded-[10px] px-2 py-2 ${d("11") ? "bg-violet text-on-violet" : "bg-panel-sunk"}`}>
            <p className="m-0 font-display text-sm font-bold">Dulce Valeria</p>
            <p className="m-0 text-[10px]">Pasteles a tu medida, listos en 72 h</p>
          </Pieza>
        ) : <div className={`${ghost} h-11`} />}
        <Pieza show={d("04")} id="04" className="text-[10px] text-panel-muted">
          Para quien necesita un pastel para una fecha especial y no tiene tiempo de buscar.
        </Pieza>
        <div className="grid grid-cols-2 gap-1.5">
          {PRODUCTOS.map(([n, p]) => (
            <div key={n} className={`grid h-12 content-end rounded-[8px] p-1.5 text-[10px] ${d("10") ? "bg-panel-sunk" : d("09") ? "border border-dashed border-panel-muted" : ghost}`}>
              {d("13") ? <><strong>{n}</strong><span className="text-panel-muted">{p}</span></> : d("10") ? <span className="h-1.5 w-3/4 rounded-full bg-[#d6cfc0]" /> : null}
            </div>
          ))}
        </div>
        {d("06") ? (
          <Pieza show id="06" className={`rounded-full py-1.5 text-center text-[11px] font-bold ${d("17") ? "bg-violet text-on-violet" : "border border-panel-ink"}`}>
            Pedir ahora
          </Pieza>
        ) : <div className={`${ghost} h-7 rounded-full`} />}
        <Pieza show={d("24")} id="24" className="justify-self-end rounded-[10px] bg-panel-sunk px-2 py-1 text-[10px]">
          Asistente: «Sí, el de zanahoria va sin gluten.»
        </Pieza>
        <Pieza show={d("25")} id="25" className="rounded-[10px] border border-[#d6cfc0] px-2 py-1 text-[10px]">
          Resumen de la semana listo para aprobar
        </Pieza>
        {(d("27") || d("28")) && (
          <div className="grid grid-cols-2 gap-1.5">
            <Pieza show={d("27")} id="27" className="rounded-[8px] bg-panel-sunk p-1.5 text-[10px]">Post de campaña</Pieza>
            <Pieza show={d("28")} id="28" className="flex h-8 items-end gap-0.5 rounded-[8px] bg-panel-sunk p-1.5">
              {[3, 5, 4, 7].map((h, i) => <span key={i} className="w-full rounded-sm bg-violet" style={{ height: h * 3 }} />)}
            </Pieza>
          </div>
        )}
        <div className="flex flex-wrap gap-1">
          {SELLOS.filter(([id]) => d(id)).map(([id, t]) => (
            <Pieza key={id} show id={id} className="rounded-full bg-panel-ink px-1.5 py-0.5 font-mono text-[9px] text-ink">{t}</Pieza>
          ))}
        </div>
      </div>
      <ol className="m-0 grid list-none grid-cols-4 gap-1.5 p-0" aria-label="Tu kit (fase F0)">
        {KIT.map((id) => (
          <li key={id} className={`grid min-h-12 place-items-center rounded-[12px] px-1 text-center text-[10px] leading-tight ${d(id) ? "bg-violet-soft text-ink" : "border border-dashed border-line-strong text-ink-muted"}`}>
            {d(id) ? <Pieza show id={id}>{PIEZAS[id].replace("Tu ", "")}</Pieza> : <span>{id}</span>}
          </li>
        ))}
      </ol>
      <figcaption className="grid gap-1 text-center">
        <span className="font-mono text-xs text-ink-muted">{count} de {MODULES.length} piezas</span>
        {next && !d(next) && (
          <span className="flex items-center justify-center gap-1 text-sm text-violet-text"><Icon name="puzzle" className="size-4" />Próxima: {PIEZAS[next]}</span>
        )}
      </figcaption>
    </figure>
  );
}

// «Tu proyecto» de cualquier caso (docs/estructura.md). El caso A tiene su dibujo propio (la tienda);
// los demás muestran sus piezas en lista hasta que tengan el suyo.
export function Proyecto({ caseId, done, next }: { caseId?: string | null; done: Set<string>; next?: string }) {
  const caso = CASES.find((c) => c.id === (caseId ?? "A"));
  if (!caso?.project || caso.id === "A") return <Tienda done={done} next={next} />;
  const piezas = Object.entries(caso.project.pieces);
  return (
    <figure className="m-0 grid gap-3" aria-label={`${caso.project.name}: ${piezas.filter(([m]) => done.has(m)).length} de ${piezas.length} piezas`}>
      <figcaption className="font-display text-base font-bold">{caso.project.name}</figcaption>
      <ul className="m-0 grid list-none gap-1.5 p-0">
        {piezas.map(([m, nombre]) => (
          <li key={m} className={`flex min-h-10 items-center gap-2 rounded-[12px] px-3 text-sm ${done.has(m) ? "bg-violet-soft text-ink" : m === next ? "border border-dashed border-violet text-ink" : "border border-dashed border-line-strong text-ink-muted"}`}>
            {done.has(m) ? <Icon name="check" className="size-4" /> : <span className="font-mono text-xs">{m}</span>}
            {nombre}
          </li>
        ))}
      </ul>
    </figure>
  );
}
