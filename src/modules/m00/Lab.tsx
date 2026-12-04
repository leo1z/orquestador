import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { FINAL_CHECK, KIT, LATER, TWO_FA_TOOLS, VERIFIED_ON, type KitTool } from "./kit";

export interface SetupState {
  done: Record<string, number>; // id del paso → momento en que se marcó
  compared: string[]; // herramientas donde abrió la vista de pago
  noCard: boolean;
}

export const EMPTY_SETUP: SetupState = { done: {}, compared: [], noCard: false };

export const toolReady = (t: KitTool, s: SetupState) => t.steps.every((st) => s.done[st.id]);

export function challenges(s: SetupState) {
  const gestor = KIT[0];
  const others = KIT.slice(1).flatMap((t) => t.steps.map((st) => s.done[st.id])).filter(Boolean);
  const gestorTimes = gestor.steps.map((st) => s.done[st.id]);
  const gestorFirst = toolReady(gestor, s) && (others.length === 0 || Math.max(...gestorTimes) <= Math.min(...others));
  const twoFa = KIT.filter((t) => TWO_FA_TOOLS.includes(t.id)).every((t) => t.steps.filter((st) => st.security === "2fa").every((st) => s.done[st.id]));
  return [
    { id: "r1", text: "El gestor de contraseñas quedó listo antes que las demás cuentas", hint: "Si ya marcaste otras cuentas, desmárcalas, termina el gestor y vuelve a marcarlas al guardarlas ahí.", ok: gestorFirst },
    { id: "r2", text: `Verificación en dos pasos en ${KIT.filter((t) => TWO_FA_TOOLS.includes(t.id)).map((t) => t.name).join(", ")}`, hint: "Busca los pasos marcados como seguridad.", ok: twoFa },
    { id: "r3", text: `Las ${KIT.length} herramientas del kit base listas`, hint: "Abre cada tarjeta y completa sus pasos.", ok: KIT.every((t) => toolReady(t, s)) },
    { id: "r4", text: "Ninguna tarjeta de crédito agregada", hint: "Confírmalo al final de la lista.", ok: s.noCard },
    { id: "r5", text: "Comparaste gratis y pago en al menos 3 herramientas", hint: "En cada tarjeta, toca «Pago».", ok: s.compared.length >= 3 },
  ];
}

export function Lab00({ onReady }: StepProps) {
  const [state, setState] = useState<SetupState>(EMPTY_SETUP);
  const [open, setOpen] = useState<string>(KIT[0].id);
  const [view, setView] = useState<Record<string, "free" | "paid">>({});
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    api.getLab<SetupState>("00").then(
      ({ state: s }) => {
        if (s && typeof s.done === "object") setState({ ...EMPTY_SETUP, ...s });
        setLoaded(true);
      },
      () => setLoaded(true),
    );
  }, []);

  function update(next: SetupState) {
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => api.saveLab("00", next).catch(() => undefined), 400);
  }

  function toggleStep(id: string) {
    const done = { ...state.done };
    if (done[id]) delete done[id];
    else done[id] = Date.now();
    update({ ...state, done });
  }

  function showPaid(t: KitTool, v: "free" | "paid") {
    setView({ ...view, [t.id]: v });
    if (v === "paid" && !state.compared.includes(t.id)) update({ ...state, compared: [...state.compared, t.id] });
  }

  const ch = challenges(state);
  const readyCount = KIT.filter((t) => toolReady(t, state)).length;
  const allDone = ch.every((c) => c.ok);
  useEffect(() => onReady?.(allDone), [allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="eyebrow text-panel-muted">Cargando tu setup…</p>;

  return (
    <div className="grid gap-6">
      <p className="m-0 max-w-3xl">
        Arma tu kit base en este orden. Abre cada herramienta, lee para qué sirve, compara qué trae gratis y qué agrega pagar, y marca
        cada paso cuando lo hayas hecho en su página. Tu avance se guarda.
      </p>

      <section aria-label="Tu bóveda" className="grid gap-3 rounded-[22px] bg-panel-ink p-4 text-ink">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-display font-bold">Tu bóveda · {readyCount} de {KIT.length} llaves</span>
          <span className="text-ink-muted">Planes verificados el {VERIFIED_ON}</span>
        </div>
        <ol className="m-0 grid list-none grid-cols-4 gap-2 p-0 sm:grid-cols-7">
          {KIT.map((t) => {
            const ready = toolReady(t, state);
            const secured = t.steps.filter((st) => st.security === "2fa").every((st) => state.done[st.id]) && t.steps.some((st) => st.security === "2fa");
            return (
              <li key={t.id}>
                <button type="button" onClick={() => setOpen(t.id)} className={`grid min-h-24 w-full content-start justify-items-center gap-1 rounded-[14px] border-2 p-2 text-center text-[11px] ${ready ? "border-violet-text" : "border-dashed border-line-strong"}`} aria-label={`${t.name}: ${ready ? "lista" : "pendiente"}${secured ? ", con verificación en dos pasos" : ""}`}>
                  <svg viewBox="0 0 40 40" className={`size-9 ${ready ? "anim-pop" : ""}`} aria-hidden="true">
                    {ready ? (
                      <g fill="none" stroke="#a9a4f7" strokeWidth="3" strokeLinecap="round">
                        <circle cx="13" cy="20" r="7" />
                        <path d="M20 20h15M30 20v6M35 20v4" />
                      </g>
                    ) : (
                      <rect x="6" y="6" width="28" height="28" rx="8" fill="none" stroke="#4a4858" strokeWidth="2" strokeDasharray="4 4" />
                    )}
                  </svg>
                  <span className={ready ? "text-ink" : "text-ink-muted"}>{t.name.replace("Gestor de contraseñas", "Gestor").replace("Cuenta de Google", "Google")}</span>
                  {secured && <span className="anim-pop rounded-full bg-violet px-1.5 font-mono text-[9px] font-bold text-on-violet">2 PASOS</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <p className={`m-0 text-sm ${state.noCard ? "text-violet-text" : "text-ink-muted"}`}>{state.noCard ? "✓ Sin tarjeta en ninguna cuenta." : "Al final confirma que no agregaste tarjeta en ninguna cuenta."}</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ol className="m-0 grid list-none content-start gap-3 p-0">
          {KIT.map((t, i) => {
            const ready = toolReady(t, state);
            const doneSteps = t.steps.filter((st) => state.done[st.id]).length;
            const isOpen = open === t.id;
            const v = view[t.id] ?? "free";
            return (
              <li key={t.id} className={`rounded-[14px] border ${isOpen ? "border-violet bg-panel" : "border-[#d6cfc0]"}`}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? "" : t.id)}
                  aria-expanded={isOpen}
                  className="grid min-h-14 w-full grid-cols-[32px_1fr_auto] items-center gap-3 px-4 py-3 text-left"
                >
                  <span className={`grid size-8 place-items-center rounded-full font-mono text-xs ${ready ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`} aria-hidden="true">
                    {ready ? "✓" : i + 1}
                  </span>
                  <span>
                    <span className="block font-display font-bold">{t.name}</span>
                    <span className="block text-xs text-panel-muted">{t.family}</span>
                  </span>
                  <span className={`text-xs font-bold ${ready ? "text-violet-deep" : "text-panel-muted"}`}>
                    {ready ? "Lista" : `${doneSteps} / ${t.steps.length}`}
                  </span>
                </button>
                {isOpen && (
                  <div className="grid gap-4 border-t border-[#d6cfc0] px-4 py-4 text-sm">
                    <div className="grid gap-1">
                      <p className="eyebrow m-0 text-panel-muted">Para qué sirve</p>
                      <p className="m-0">{t.forWhat}</p>
                    </div>
                    <div className="grid gap-1">
                      <p className="eyebrow m-0 text-panel-muted">Alternativas</p>
                      <p className="m-0">{t.alternatives}</p>
                    </div>
                    <div className="grid gap-2 rounded-[14px] bg-panel-sunk p-3">
                      <div className="flex gap-2" role="group" aria-label={`Comparar planes de ${t.name}`}>
                        {(["free", "paid"] as const).map((k) => (
                          <button
                            key={k}
                            type="button"
                            aria-pressed={v === k}
                            onClick={() => showPaid(t, k)}
                            className={`min-h-11 rounded-full px-4 text-sm ${v === k ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}
                          >
                            {k === "free" ? "Gratis" : "Pago"}
                          </button>
                        ))}
                      </div>
                      {v === "free" ? (
                        <p className="m-0">{t.free}</p>
                      ) : (
                        <div className="grid gap-2">
                          <p className="m-0">{t.paid}</p>
                          <p className="m-0"><strong>¿Cuándo valdría pagar?</strong> {t.payWhen}</p>
                        </div>
                      )}
                    </div>
                    <fieldset className="grid gap-2 border-0 p-0">
                      <legend className="eyebrow mb-2 text-panel-muted">Pasos</legend>
                      {t.steps.map((st) => (
                        <label key={st.id} className="grid min-h-11 cursor-pointer grid-cols-[24px_1fr] items-start gap-3 rounded-[10px] px-2 py-2 hover:bg-panel-sunk">
                          <input type="checkbox" checked={!!state.done[st.id]} onChange={() => toggleStep(st.id)} className="mt-0.5 size-5 accent-violet" />
                          <span>
                            {st.text}
                            {st.security && <span className="ml-2 font-mono text-[11px] font-bold text-violet-deep">SEGURIDAD</span>}
                          </span>
                        </label>
                      ))}
                    </fieldset>
                    <a href={t.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center rounded-full border border-panel-ink px-4 text-sm no-underline text-panel-ink">
                      Abrir {t.url.replace(/^https:\/\//, "")} ↗
                    </a>
                  </div>
                )}
              </li>
            );
          })}
          <li>
            <label className="grid min-h-11 cursor-pointer grid-cols-[24px_1fr] items-start gap-3 rounded-[14px] border border-[#d6cfc0] px-4 py-3 text-sm">
              <input type="checkbox" checked={state.noCard} onChange={() => update({ ...state, noCard: !state.noCard })} className="mt-0.5 size-5 accent-violet" />
              <span>
                <strong>{FINAL_CHECK.text}.</strong> En el nivel gratis no hace falta, y en Google vincular facturación a tu clave de Gemini apaga lo gratis y cada uso se cobra.
              </span>
            </label>
          </li>
        </ol>

        <div className="grid content-start gap-4">
          <section aria-labelledby="retos00" className="grid gap-3 rounded-[22px] bg-panel-sunk p-4">
            <div className="flex items-center justify-between">
              <h3 id="retos00" className="m-0 font-display text-lg font-bold">Retos</h3>
              <span className="eyebrow text-panel-muted">{ch.filter((c) => c.ok).length} / {ch.length}</span>
            </div>
            <ol className="m-0 grid list-none gap-2 p-0">
              {ch.map((c, i) => (
                <li key={c.id} className={`grid grid-cols-[28px_1fr] gap-3 rounded-[14px] border p-3 text-sm ${c.ok ? "border-violet" : "border-[#d6cfc0]"}`}>
                  <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full text-xs font-bold ${c.ok ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`}>{c.ok ? "✓" : i + 1}</span>
                  <div>
                    <p className="m-0">{c.text}<span className="sr-only">{c.ok ? " (cumplido)" : " (pendiente)"}</span></p>
                    {!c.ok && (
                      <details className="mt-1 text-panel-muted">
                        <summary className="cursor-pointer">Pista</summary>
                        {c.hint}
                      </details>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="despues" className="grid gap-2 rounded-[22px] border border-[#d6cfc0] p-4">
            <h3 id="despues" className="m-0 font-display text-base font-bold">Se crean después</h3>
            <p className="m-0 text-sm text-panel-muted">No las abras todavía: cada una se crea en el módulo donde la usas por primera vez.</p>
            <ul className="m-0 grid list-none gap-2 p-0 text-sm">
              {LATER.map((l) => (
                <li key={l.name} className="grid grid-cols-[1fr_auto] gap-2">
                  <span><strong>{l.name}</strong><span className="block text-panel-muted">{l.forWhat}</span></span>
                  <span className="font-mono text-xs text-panel-muted">Mód. {l.module}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
