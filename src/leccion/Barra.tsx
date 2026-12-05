// Barra superior de una lección suelta (Base, repaso): salir, avance y sonido.
import { motion, useReducedMotion } from "motion/react";
import { Link } from "../components/ui";
import { Icon } from "../game/Icon";
import type { SubProgress } from "../game/Secuencia";
import { setSound, useSound } from "../game/sfx";

export function BarraLeccion({ sub, salir = "/", label }: { sub: SubProgress | null; salir?: string; label: string }) {
  const sound = useSound();
  const reduced = useReducedMotion();
  const frac = sub ? Math.min(1, (sub.i + (sub.ready ? 1 : 0)) / Math.max(1, sub.total)) : 0;
  return (
    <div className="flex items-center gap-3">
      <Link href={salir} aria-label="Salir" className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted no-underline hover:text-ink"><Icon name="x" /></Link>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuenow={Math.round(frac * 100)} aria-valuemin={0} aria-valuemax={100}>
        <motion.span className="block h-full rounded-full bg-success" initial={false} animate={{ width: `${frac * 100}%` }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 }} />
      </div>
      <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound} aria-label={sound ? "Apagar sonido" : "Encender sonido"} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:text-ink">
        <Icon name={sound ? "sound" : "mute"} />
      </button>
    </div>
  );
}
