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

/* ───────── Soltar en (clasificar arrastrando o tocando) ───────── */

// Cada ficha se lleva a una zona arrastrándola (mouse) o tocándola y luego tocando la zona (celular y teclado).
export interface SoltarItem { id: string; text: string; zone: string; why?: string }

export function SoltarEn({ items, zones, placed, onPlace, label }: {
  items: SoltarItem[];
  zones: { id: string; label: string }[];
  placed: Record<string, string>;
  onPlace: (itemId: string, zoneId: string) => void;
  label: string;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const [last, setLast] = useState<{ id: string; ok: boolean } | null>(null);
  const pending = items.filter((i) => placed[i.id] !== i.zone);
  function drop(itemId: string, zoneId: string) {
    onPlace(itemId, zoneId);
    const it = items.find((i) => i.id === itemId)!;
    setLast({ id: itemId, ok: it.zone === zoneId });
    setSel(null);
  }
  const lastItem = last ? items.find((i) => i.id === last.id) : null;
  return (
    <div className="grid gap-3" aria-label={label}>
      <div className="flex min-h-11 flex-wrap gap-2" role="group" aria-label="Fichas por ubicar">
        {pending.length === 0 && <p className="m-0 text-sm font-bold text-violet-deep">✓ Todas en su lugar.</p>}
        {pending.map((i) => (
          <button
            key={i.id}
            type="button"
            draggable
            onDragStart={(e) => { e.dataTransfer.setData("text/plain", i.id); setSel(i.id); }}
            onClick={() => setSel(sel === i.id ? null : i.id)}
            aria-pressed={sel === i.id}
            className={`min-h-11 cursor-grab rounded-[12px] border-2 px-3 py-2 text-left text-sm ${sel === i.id ? "border-violet bg-violet font-bold text-on-violet" : placed[i.id] ? "anim-nudge border-coral-fill bg-[#fde9df]" : "border-panel-ink bg-panel"}`}
          >
            {i.text}
          </button>
        ))}
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${zones.length > 3 ? 140 : 180}px, 1fr))` }}>
        {zones.map((z) => (
          <div
            key={z.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) drop(id, z.id); }}
            className={`grid content-start gap-1.5 rounded-[14px] border-2 border-dashed p-2 ${sel ? "border-violet" : "border-[#cfc9bc]"}`}
          >
            <button type="button" disabled={!sel} onClick={() => sel && drop(sel, z.id)} className="min-h-11 rounded-[10px] px-2 text-left font-display text-sm font-bold disabled:cursor-default">
              {z.label}{sel ? <span className="ml-1 font-mono text-[11px] font-normal text-violet-deep">· soltar aquí</span> : null}
            </button>
            {items.filter((i) => placed[i.id] === z.id && i.zone === z.id).map((i) => (
              <span key={i.id} className="anim-pop rounded-[10px] bg-violet-deep px-2 py-1.5 text-xs text-on-violet">✓ {i.text}</span>
            ))}
          </div>
        ))}
      </div>
      {last && lastItem && (
        <p className={`anim-enter m-0 text-sm font-bold ${last.ok ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
          {last.ok ? "✓ " : "✗ No va ahí. "}{lastItem.why ?? (last.ok ? "Bien ubicada." : "Vuelve a intentarlo.")}
        </p>
      )}
    </div>
  );
}

/* ───────── Encuentra el error ───────── */

// Un texto partido en fragmentos; los que tienen `why` son errores que hay que encontrar tocándolos.
export interface Fragmento { text: string; why?: string }

export function EncuentraElError({ parts, found, onFind, label }: { parts: Fragmento[]; found: number[]; onFind: (i: number) => void; label: string }) {
  const [miss, setMiss] = useState<number | null>(null);
  const total = parts.filter((p) => p.why).length;
  const lastFound = found.length ? parts[found[found.length - 1]] : null;
  const hit = (i: number) => { const p = parts[i]; if (p.why) { if (!found.includes(i)) onFind(i); setMiss(null); } else setMiss(i); };
  return (
    <div className="grid gap-3">
      <p className="m-0 font-mono text-xs text-panel-muted">{label} · {found.length} de {total} encontrados</p>
      <p className="m-0 rounded-[14px] bg-panel p-4 text-base leading-loose">
        {parts.map((p, i) => {
          const isFound = found.includes(i);
          return (
            <span
              key={i}
              role="button"
              tabIndex={0}
              onClick={() => hit(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(i); } }}
              aria-pressed={isFound}
              className={`cursor-pointer rounded-[6px] px-0.5 [box-decoration-break:clone] focus-visible:outline-2 focus-visible:outline-violet ${isFound ? "bg-[#fde9df] text-coral-ink line-through decoration-2" : miss === i ? "bg-panel-sunk" : "hover:bg-panel-sunk"}`}
            >
              {p.text}
            </span>
          );
        })}
      </p>
      <p className="m-0 min-h-6 text-sm" aria-live="polite">
        {miss !== null && <span className="text-panel-muted">Esa parte está bien. Busca otra.</span>}
        {miss === null && lastFound && <span className="anim-enter font-bold text-violet-deep">✓ {lastFound.why}</span>}
      </p>
      {found.length === total && <p className="anim-enter m-0 rounded-[14px] border-2 border-violet p-3 text-sm font-bold">Encontraste los {total}.</p>}
    </div>
  );
}

/* ───────── Panel de retos del lab con reinicio ───────── */

export function RetosLab({ retos, onReset }: { retos: { text: string; ok: boolean }[]; onReset?: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const n = retos.filter((r) => r.ok).length;
  return (
    <section aria-label="Retos" className="grid gap-2 rounded-[14px] bg-panel-sunk p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 font-display text-base font-bold">Retos <span className="font-mono text-xs font-normal text-panel-muted">{n} / {retos.length}</span></h3>
        {onReset && (
          <button type="button" onClick={() => { if (confirm) { onReset(); setConfirm(false); } else setConfirm(true); }} onBlur={() => setConfirm(false)} className={`min-h-11 rounded-full px-4 text-sm ${confirm ? "border-2 border-coral-fill font-bold text-coral-ink" : "border border-[#b9b2a3]"}`}>
            {confirm ? "¿Seguro? Toca otra vez" : "Reiniciar lab"}
          </button>
        )}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#d6cfc0]" aria-hidden="true"><div className="h-full rounded-full bg-violet transition-all" style={{ width: `${(n / retos.length) * 100}%` }} /></div>
      <ul className="m-0 grid list-none gap-1 p-0 text-sm sm:grid-cols-2">
        {retos.map((r) => (
          <li key={r.text} className="flex items-start gap-2">
            <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${r.ok ? "anim-pop bg-violet text-on-violet" : "border border-[#cfc9bc]"}`}>{r.ok ? "✓" : ""}</span>
            <span>{r.text}<span className="sr-only">{r.ok ? " (cumplido)" : " (pendiente)"}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
