// Componentes de simulación compartidos por los módulos (auditoría UX, dic 2026).
// Sin dependencias: SVG + CSS. Respetan prefers-reduced-motion y su estado final siempre se entiende sin animación.
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/* ───────── Movimiento reducido ───────── */

const mq = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => { mq?.addEventListener("change", cb); return () => mq?.removeEventListener("change", cb); },
    () => mq?.matches ?? false,
    () => false,
  );
}

// Avanza un índice de 0 a `length` cada `ms`; con movimiento reducido salta al final.
export function useStepper(length: number, ms: number, runKey: unknown): number {
  const reduced = useReducedMotion();
  const [i, setI] = useState(length);
  useEffect(() => {
    if (reduced || runKey === null) { setI(length); return; }
    setI(0);
    let n = 0;
    const t = window.setInterval(() => { n += 1; setI(n); if (n >= length) window.clearInterval(t); }, ms);
    return () => window.clearInterval(t);
  }, [runKey, length, ms, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  return i;
}

/* ───────── Chat simulado ───────── */

export interface ChatMsg { from: "user" | "ia"; text: ReactNode; tag?: { label: string; tone: "ok" | "bad" | "info" } }

export function ChatSimulado({ messages, title = "Chat", typing = true, runKey }: { messages: ChatMsg[]; title?: string; typing?: boolean; runKey?: unknown }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(messages.length);
  const [thinking, setThinking] = useState(false);
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!typing || reduced || !last || last.from !== "ia") { setShown(messages.length); setThinking(false); return; }
    setShown(messages.length - 1);
    setThinking(true);
    const t = window.setTimeout(() => { setShown(messages.length); setThinking(false); }, 650);
    return () => window.clearTimeout(t);
  }, [runKey, messages.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid overflow-hidden rounded-[18px] border border-[#cfc9bc] bg-panel" role="log" aria-label={title} aria-live="polite">
      <div className="flex items-center gap-2 border-b border-[#d6cfc0] px-3 py-2">
        <span className="size-2 rounded-full bg-violet" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-panel-muted">{title}</span>
      </div>
      <ul className="m-0 grid list-none gap-2 p-3">
        {messages.slice(0, shown).map((m, i) => (
          <li key={i} className={`anim-enter grid max-w-[88%] gap-1 ${m.from === "user" ? "justify-self-end" : "justify-self-start"}`}>
            <div className={`rounded-[14px] px-3 py-2 text-sm ${m.from === "user" ? "bg-violet text-on-violet" : "bg-panel-sunk text-panel-ink"}`}>{m.text}</div>
            {m.tag && (
              <span className={`justify-self-start rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${m.tag.tone === "ok" ? "bg-violet-deep text-on-violet" : m.tag.tone === "bad" ? "bg-[#fde9df] text-coral-ink" : "bg-panel-sunk text-panel-muted"}`}>
                {m.tag.label}
              </span>
            )}
          </li>
        ))}
        {thinking && (
          <li className="flex gap-1 justify-self-start rounded-[14px] bg-panel-sunk px-3 py-3" aria-label="La IA está escribiendo">
            <span className="typing-dot size-1.5 rounded-full bg-panel-muted" />
            <span className="typing-dot size-1.5 rounded-full bg-panel-muted" style={{ animationDelay: "150ms" }} />
            <span className="typing-dot size-1.5 rounded-full bg-panel-muted" style={{ animationDelay: "300ms" }} />
          </li>
        )}
      </ul>
    </div>
  );
}

/* ───────── Teléfono ───────── */

// Marco de teléfono para mostrar lo que ve el cliente o el dueño. El contenido lo pone cada módulo.
export function Telefono({ children, label, app = "Repostería Valeria" }: { children: ReactNode; label: string; app?: string }) {
  return (
    <figure className="m-0 grid justify-items-center gap-2" aria-label={label}>
      <div className="w-full max-w-[260px] rounded-[30px] border-[6px] border-panel-ink bg-panel-ink p-1.5">
        <div className="grid min-h-[300px] content-start overflow-hidden rounded-[22px] bg-panel-sunk">
          <div className="flex items-center justify-between bg-panel px-3 py-2">
            <span className="font-display text-xs font-bold text-panel-ink">{app}</span>
            <span className="h-1.5 w-8 rounded-full bg-[#cfc9bc]" aria-hidden="true" />
          </div>
          <div className="grid gap-2 p-3 text-panel-ink">{children}</div>
        </div>
      </div>
      <figcaption className="text-center text-xs text-panel-muted">{label}</figcaption>
    </figure>
  );
}

// Una notificación dentro del teléfono (Telegram, aviso del sistema).
export function Aviso({ from, children, tone = "ok" }: { from: string; children: ReactNode; tone?: "ok" | "bad" }) {
  return (
    <div className={`anim-pop grid gap-0.5 rounded-[12px] border px-3 py-2 text-xs ${tone === "ok" ? "border-violet bg-panel" : "border-coral-fill bg-[#fde9df]"}`}>
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-panel-muted">{from}</span>
      <span>{children}</span>
    </div>
  );
}

/* ───────── Progreso del módulo ───────── */

export function ProgresoModulo({ steps, current, done, onGo }: { steps: readonly string[]; current: number; done: number; onGo: (i: number) => void }) {
  return (
    <nav aria-label="Pasos del módulo" className="grid gap-2">
      <ol className="m-0 grid list-none grid-cols-5 gap-1.5 p-0">
        {steps.map((label, i) => {
          const isDone = i < done;
          const isCur = i === current;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-current={isCur ? "step" : undefined}
                aria-label={`${label}${isDone ? " (hecho)" : ""}`}
                className="grid min-h-11 w-full content-start gap-1.5 text-left"
              >
                <span className={`block h-1.5 rounded-full ${isCur ? "bg-violet" : isDone ? "bg-violet-text" : "bg-line-strong"}`} aria-hidden="true" />
                <span className={`text-xs leading-tight ${isCur ? "font-bold text-ink" : "text-ink-muted"}`}>
                  <span className="hidden sm:inline">{isDone ? "✓ " : ""}{label}</span>
                  <span className="sm:hidden">{isDone ? "✓" : i + 1}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="m-0 text-sm text-ink-muted sm:hidden">
        Paso {current + 1} de {steps.length}: <strong className="text-ink">{steps[current]}</strong>
      </p>
    </nav>
  );
}
