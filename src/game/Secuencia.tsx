// Lecciones cortas dentro de un paso: una tarjeta a la vez.
// La tarjeta activa le cuenta a la barra de la lección cuánto falta y si ya se puede seguir;
// el botón de abajo de la página es el que avanza (un solo botón en pantalla).
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface SubProgress { i: number; total: number; ready: boolean; hint?: string; next: () => void; ownsBar?: boolean }

export const LessonCtx = createContext<(p: SubProgress | null) => void>(() => undefined);

export interface Tarjeta { title: string; content: ReactNode; ready?: boolean; hint?: string }

export function Secuencia({ cards }: { cards: Tarjeta[] }) {
  const report = useContext(LessonCtx);
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const card = cards[i];
  const ready = card.ready ?? true;

  useEffect(() => {
    report({ i, total: cards.length, ready, hint: card.hint, next: () => { setI((x) => Math.min(x + 1, cards.length - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  }, [i, ready, cards.length, card.hint]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => report(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid gap-4">
      <nav aria-label="Lecciones de este paso" className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-panel-muted">Lección {i + 1} de {cards.length}</span>
        <ol className="m-0 flex list-none gap-1 p-0">
          {cards.map((c, j) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => j <= i && setI(j)}
                aria-current={j === i ? "step" : undefined}
                aria-label={`${c.title}${j < i ? ", vista" : j > i ? ", sin abrir" : ""}`}
                className="grid h-11 w-8 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all ${j === i ? "w-7 bg-panel-ink" : j < i ? "w-4 bg-violet" : "w-4 bg-[#d6cfc0]"}`} />
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={i}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-4"
          aria-label={card.title}
        >
          <h2 className="m-0 font-display text-xl font-bold">{card.title}</h2>
          {card.content}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
