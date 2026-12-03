// Pantalla de cierre de módulo: la pieza ganada entra a la tienda de Valeria, con confeti.
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { MODULES } from "../../shared/content";
import { Link, btnPrimary, btnSecondary } from "../components/ui";
import { Icon } from "./Icon";
import { PIEZAS, Tienda } from "./Tienda";
import { sfx } from "./sfx";

export function Cierre({ moduleId, done, onClose }: { moduleId: string; done: Set<string>; onClose: () => void }) {
  const reduced = useReducedMotion();
  const [placed, setPlaced] = useState(false);
  const before = new Set([...done].filter((d) => d !== moduleId));
  const idx = MODULES.findIndex((m) => m.id === moduleId);
  const next = MODULES[idx + 1];

  useEffect(() => {
    sfx.done();
    if (!reduced) {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors: ["#5b55e0", "#a9a4f7", "#ede7da", "#5fcf93", "#f0915f"], disableForReducedMotion: true });
    }
    const t = window.setTimeout(() => setPlaced(true), reduced ? 0 : 1100);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cierre-titulo" className="fixed inset-0 z-50 overflow-y-auto bg-space-950 px-5 py-8">
      <div className="mx-auto grid max-w-3xl items-center gap-8 md:grid-cols-[1fr_280px]">
        <div className="grid gap-5">
          <img src="/characters/capa-arriba.webp" alt="Astronauta de Antimateria celebrando con la capa" className="h-36 w-36 object-contain" />
          <div>
            <p className="eyebrow m-0 text-violet-text">Módulo {moduleId} completado</p>
            <h2 id="cierre-titulo" className="m-0 mt-2 font-display text-3xl font-bold">Ganaste una pieza</h2>
          </div>
          {!placed && (
            <motion.div layoutId={`pieza-${moduleId}`} className="flex w-fit items-center gap-2 rounded-[14px] bg-violet px-4 py-3 font-bold text-on-violet">
              <Icon name="puzzle" /> {PIEZAS[moduleId]}
            </motion.div>
          )}
          {placed && (
            <p className="m-0 flex items-center gap-2 text-ink-muted">
              <Icon name="check" className="size-4 text-success" /> {PIEZAS[moduleId]} ya está en la tienda. Tu entregable quedó en el expediente.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {next ? <Link href={`/modulo/${next.id}`} className={btnPrimary}>Siguiente · {next.id} {next.title}</Link> : null}
            <Link href="/" className={btnSecondary}>Ver el camino</Link>
            <button type="button" onClick={onClose} className={btnSecondary}>Quedarme aquí</button>
          </div>
        </div>
        <Tienda done={placed ? done : before} />
      </div>
    </div>
  );
}
