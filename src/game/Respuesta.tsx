// Respuesta inmediata a un intento: verde con ícono si acierta, coral si no.
// Suena (si el sonido está encendido) y vibra al fallar. Nunca depende solo del color.
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { sfx } from "./sfx";

export function Respuesta({ ok, title, children, silent = false }: { ok: boolean; title?: string; children?: ReactNode; silent?: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!silent) (ok ? sfx.ok : sfx.bad)();
    // Que la respuesta siempre se vea, aunque quede debajo de la barra de abajo.
    ref.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div
      ref={ref}
      role="status"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
      animate={reduced ? { opacity: 1 } : ok ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -3, 0] }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className={`grid scroll-mb-28 grid-cols-[auto_1fr] gap-x-3 rounded-[14px] p-3 text-sm ${ok ? "bg-success-soft text-success-ink" : "bg-coral-soft text-coral-ink"}`}
    >
      <span className={`row-span-2 grid size-8 place-items-center rounded-full ${ok ? "bg-success-ink text-success-soft" : "bg-coral-ink text-coral-soft"}`}>
        <Icon name={ok ? "check" : "alert"} className="size-4" />
      </span>
      <strong className="font-display text-base">{title ?? (ok ? "Correcto" : "Casi")}</strong>
      {children && <span className="text-panel-ink">{children}</span>}
    </motion.div>
  );
}
