// Motor de lecciones (docs/aprendizaje.md): una pantalla, una idea; respuesta en la hoja de abajo;
// lo fallado vuelve al final de la lección. La lección se describe con datos (lista de pantallas).
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Character } from "../components/ui";
import { Icon } from "../game/Icon";
import { LessonCtx } from "../game/Secuencia";
import { sfx } from "../game/sfx";

export interface Opcion { texto: ReactNode; correcta?: boolean; porque: string }

export type Pantalla =
  | { tipo: "explica"; titulo: string; texto: ReactNode; visual?: ReactNode; personaje?: { character: Character; alt: string } }
  | { tipo: "elige" | "predice"; titulo?: string; pregunta: ReactNode; visual?: ReactNode; opciones: Opcion[] }
  | { tipo: "completa"; titulo?: string; antes: ReactNode; despues: ReactNode; opciones: Opcion[] }
  | { tipo: "libre"; titulo: string; texto?: ReactNode; pista: string; render: (listo: () => void) => ReactNode };

type Pregunta = Extract<Pantalla, { opciones: Opcion[] }>;
const preguntas = (p: Pantalla): p is Pregunta => p.tipo === "elige" || p.tipo === "predice" || p.tipo === "completa";

// Fisher–Yates: el orden de las opciones cambia en cada lección para que la correcta no quede siempre en el mismo lugar.
function barajar<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Leccion({ pantallas: originales, onDone, cierre, onRespuesta }: { pantallas: Pantalla[]; onDone?: () => void; cierre?: ReactNode; onRespuesta?: (index: number, ok: boolean) => void }) {
  const report = useContext(LessonCtx);
  const pantallas = useMemo(() => originales.map((x) => (preguntas(x) ? { ...x, opciones: barajar((x as Pregunta).opciones) } : x)) as Pantalla[], [originales]);
  const reduced = useReducedMotion();
  const [cola, setCola] = useState<number[]>(() => pantallas.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [eleccion, setEleccion] = useState<number | null>(null);
  const [revisada, setRevisada] = useState(false);
  const [libreLista, setLibreLista] = useState(false);
  const [pista, setPista] = useState(false);
  const [fallos, setFallos] = useState<Set<number>>(new Set());
  const [hecha, setHecha] = useState(false);

  const idx = cola[pos];
  const p = pantallas[idx];
  const total = cola.length;
  const correcta = p && preguntas(p) && eleccion !== null ? !!(p as { opciones: Opcion[] }).opciones[eleccion].correcta : false;
  const aLaPrimera = useMemo(() => pantallas.filter((x, i) => preguntas(x) && x.tipo !== "predice" && !fallos.has(i)).length, [pantallas, fallos]);
  const evaluables = pantallas.filter((x) => preguntas(x) && x.tipo !== "predice").length;

  useEffect(() => {
    report({ i: hecha ? total : pos, total, ready: hecha, ownsBar: !hecha, next: () => undefined });
  }, [pos, total, hecha]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => report(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  function avanzar() {
    let nueva = cola;
    if (p && preguntas(p) && p.tipo !== "predice" && !correcta) {
      nueva = [...cola, idx]; // vuelve al final de la lección
      setCola(nueva);
    }
    setEleccion(null);
    setRevisada(false);
    setLibreLista(false);
    setPista(false);
    if (pos + 1 >= nueva.length) {
      setHecha(true);
      sfx.step();
      onDone?.();
    } else {
      setPos(pos + 1);
    }
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  function comprobar() {
    if (eleccion === null) return;
    setRevisada(true);
    if (pos < pantallas.length) onRespuesta?.(idx, correcta); // solo el primer intento cuenta para el repaso
    if (correcta) sfx.ok();
    else {
      sfx.bad();
      if (p.tipo !== "predice") setFallos((f) => new Set(f).add(idx));
    }
  }

  if (hecha) {
    return (
      <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="grid gap-4">
        <p className="eyebrow m-0 text-violet-deep">Lección completa</p>
        {evaluables > 0 && (
          <p className="m-0 flex items-center gap-2 font-display text-2xl font-bold">
            <Icon name="check" className="size-6 text-success-ink" /> {aLaPrimera} de {evaluables} a la primera
          </p>
        )}
        {cierre}
      </motion.div>
    );
  }

  const opciones = preguntas(p) ? (p as { opciones: Opcion[] }).opciones : [];
  const listoParaSeguir = p.tipo === "explica" || (p.tipo === "libre" && libreLista) || revisada;

  return (
    <div className="grid gap-5 pb-40">
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={`${pos}-${idx}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -32 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-4"
          aria-label={`Pantalla ${pos + 1} de ${total}`}
        >
          {pos >= pantallas.length && <p className="eyebrow m-0 text-coral-ink">Otra vez, ahora con lo que ya viste</p>}

          {p.tipo === "explica" && (
            <>
              <h2 className="m-0 font-display text-2xl font-bold leading-tight">{p.titulo}</h2>
              {p.personaje ? (
                <div className="grid grid-cols-[64px_1fr] items-start gap-3">
                  <img src={`/characters/${p.personaje.character}.webp`} alt={p.personaje.alt} className="h-20 w-16 object-contain" />
                  <div className="rounded-[16px] rounded-tl-sm bg-panel-sunk p-3 text-base leading-relaxed">{p.texto}</div>
                </div>
              ) : (
                <div className="text-base leading-relaxed">{p.texto}</div>
              )}
              {p.visual}
            </>
          )}

          {p.tipo === "libre" && (
            <>
              <h2 className="m-0 font-display text-2xl font-bold leading-tight">{p.titulo}</h2>
              {p.texto && <div className="text-base leading-relaxed">{p.texto}</div>}
              {p.render(() => setLibreLista(true))}
              {pista && !libreLista && <p role="status" className="m-0 text-sm font-bold text-coral-ink">{p.pista}</p>}
            </>
          )}

          {preguntas(p) && (
            <>
              {p.tipo === "predice" && <p className="eyebrow m-0 text-violet-deep">Predice</p>}
              {p.tipo !== "completa" && p.titulo && <h2 className="m-0 font-display text-xl font-bold leading-tight">{p.titulo}</h2>}
              {p.tipo === "completa" ? (
                <p className="m-0 font-display text-xl font-bold leading-snug">
                  {p.antes} <span className={`inline-block min-w-20 rounded-md border-b-2 px-1 ${eleccion === null ? "border-panel-ink" : "border-violet bg-[#e4e2fb] text-panel-ink"}`}>{eleccion === null ? " " : opciones[eleccion].texto}</span> {p.despues}
                </p>
              ) : (
                <div className="text-lg font-bold leading-snug">{(p as Extract<Pantalla, { pregunta: ReactNode }>).pregunta}</div>
              )}
              {p.tipo !== "completa" && (p as Extract<Pantalla, { pregunta: ReactNode }>).visual}
              <div role="radiogroup" aria-label="Opciones" className="grid gap-2">
                {opciones.map((o, i) => {
                  const elegida = eleccion === i;
                  const marca = revisada && (o.correcta ? "ok" : elegida ? "mal" : null);
                  return (
                    <button
                      key={i}
                      type="button"
                      role="radio"
                      aria-checked={elegida}
                      disabled={revisada}
                      onClick={() => setEleccion(i)}
                      className={`flex min-h-13 items-center justify-between gap-3 rounded-[14px] border-2 border-b-4 px-4 py-2 text-left text-base transition-transform active:translate-y-0.5 ${
                        marca === "ok" ? "border-success-ink bg-success-soft text-success-ink" : marca === "mal" ? "border-coral-ink bg-coral-soft text-coral-ink" : elegida ? "border-violet bg-[#e4e2fb] text-panel-ink" : "border-[#d6cfc0] bg-panel"
                      }`}
                    >
                      <span>{o.texto}</span>
                      {marca === "ok" && <Icon name="check" className="size-5 shrink-0" label="Correcta" />}
                      {marca === "mal" && <Icon name="x" className="size-5 shrink-0" label="Tu elección" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>

      <HojaRespuesta
        estado={revisada ? (correcta ? "ok" : p.tipo === "predice" ? "predice" : "mal") : "idle"}
        porque={revisada && eleccion !== null ? opciones[eleccion].porque : undefined}
        accion={
          preguntas(p) && !revisada
            ? { label: "Comprobar", onClick: comprobar, activo: eleccion !== null }
            : { label: "Continuar", onClick: listoParaSeguir ? avanzar : () => setPista(true), activo: listoParaSeguir }
        }
      />
    </div>
  );
}

function HojaRespuesta({ estado, porque, accion }: { estado: "idle" | "ok" | "mal" | "predice"; porque?: string; accion: { label: string; onClick: () => void; activo: boolean } }) {
  const reduced = useReducedMotion();
  const tono = estado === "ok" ? "bg-success-soft text-success-ink" : estado === "idle" ? "bg-space-900 text-ink border-t border-line" : "bg-coral-soft text-coral-ink";
  const titulo = estado === "ok" ? "Correcto" : estado === "mal" ? "Casi" : estado === "predice" ? "Buena pregunta para pensar" : null;
  const boton =
    estado === "ok" ? "border-success-ink bg-success-ink text-success-soft" : estado === "idle" ? "border-violet-deep bg-violet text-on-violet" : "border-coral-ink bg-coral-ink text-coral-soft";
  return (
    <motion.div
      className={`fixed inset-x-0 bottom-0 z-40 px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] ${tono}`}
      initial={false}
      animate={reduced ? {} : { y: 0 }}
    >
      <div className="mx-auto grid max-w-2xl gap-3">
        <AnimatePresence initial={false}>
          {titulo && (
            <motion.div
              key={estado}
              role="status"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-[auto_1fr] items-start gap-x-3"
            >
              <span className={`row-span-2 grid size-9 place-items-center rounded-full ${estado === "ok" ? "bg-success-ink text-success-soft" : "bg-coral-ink text-coral-soft"}`}>
                <Icon name={estado === "ok" ? "check" : "alert"} className="size-5" />
              </span>
              <strong className="font-display text-lg">{titulo}</strong>
              {porque && <span className="text-sm text-panel-ink">{porque}</span>}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={accion.onClick}
          aria-disabled={!accion.activo}
          className={`min-h-13 w-full rounded-full border-b-4 text-base font-bold transition-transform active:translate-y-0.5 active:border-b-2 ${accion.activo ? boton : "border-line bg-line text-ink-muted"}`}
        >
          {accion.label}
        </button>
      </div>
    </motion.div>
  );
}
