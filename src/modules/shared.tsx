// Piezas que comparten todos los módulos: pares bien/mal hecho, ejercicios, check y entregable.
import { useState } from "react";
import { api } from "../lib/api";
import { MarkdownPreview } from "../components/markdown";

export const chip = (on: boolean) =>
  `min-h-11 rounded-[14px] border px-3 py-2 text-left text-sm ${on ? "border-violet bg-violet font-bold text-on-violet" : "border-[#cfc9bc] hover:border-panel-ink"}`;

export function Exercise({ n, title, ok, children }: { n: number; title: string; ok: boolean; children: React.ReactNode }) {
  return (
    <section className={`grid gap-3 rounded-[14px] border-2 p-4 ${ok ? "border-violet" : "border-transparent bg-panel-sunk"}`}>
      <h3 className="m-0 flex items-center gap-2 font-display text-base font-bold">
        <span className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs ${ok ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`} aria-hidden="true">{ok ? "✓" : n}</span>
        {title}
        <span className="sr-only">{ok ? "(resuelto)" : "(pendiente)"}</span>
      </h3>
      {children}
    </section>
  );
}

export interface ChoiceOption { text: string; right: boolean; why: string }

export function Choices({ options, picked, onPick }: { options: ChoiceOption[]; picked: number | null; onPick: (i: number) => void }) {
  return (
    <div className="grid gap-2">
      {options.map((o, i) => (
        <button key={o.text} type="button" aria-pressed={picked === i} onClick={() => onPick(i)} className={chip(picked === i)}>{o.text}</button>
      ))}
      {picked !== null && (
        <p className={`m-0 text-sm font-bold ${options[picked].right ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
          {options[picked].right ? "✓ " : "✗ "}{options[picked].why}
        </p>
      )}
    </div>
  );
}

// Escenarios de opción múltiple que se resuelven uno por uno.
export interface Scenario { q: string; options: ChoiceOption[] }

export function ScenarioList({ items, picks, setPicks }: { items: Scenario[]; picks: Record<number, number>; setPicks: (p: Record<number, number>) => void }) {
  // Una situación a la vez, con avance visible. Se puede volver a cualquiera con los puntos.
  const firstOpen = items.findIndex((s, i) => !(picks[i] !== undefined && s.options[picks[i]].right));
  const [cur, setCur] = useState(firstOpen === -1 ? 0 : firstOpen);
  const s = items[cur];
  const pick = picks[cur];
  const right = pick !== undefined && s.options[pick].right;
  const solved = items.filter((x, i) => picks[i] !== undefined && x.options[picks[i]].right).length;
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 font-mono text-xs text-panel-muted">Situación {cur + 1} de {items.length} · {solved} resueltas</p>
        <ol className="m-0 flex list-none gap-1 p-0" aria-label="Situaciones">
          {items.map((x, i) => {
            const ok = picks[i] !== undefined && x.options[picks[i]].right;
            const bad = picks[i] !== undefined && !ok;
            return (
              <li key={x.q}>
                <button
                  type="button"
                  onClick={() => setCur(i)}
                  aria-current={i === cur ? "step" : undefined}
                  aria-label={`Situación ${i + 1}${ok ? ", resuelta" : bad ? ", por corregir" : ""}`}
                  className="grid size-11 place-items-center"
                >
                  <span className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${ok ? "bg-violet text-on-violet" : bad ? "bg-[#fde9df] text-coral-ink" : i === cur ? "border-2 border-panel-ink" : "border border-[#cfc9bc]"}`}>
                    {ok ? "✓" : bad ? "!" : i + 1}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div key={cur} className="anim-enter grid gap-3 rounded-[14px] bg-panel p-4">
        <p className="m-0 font-display text-base font-bold">{s.q}</p>
        <Choices options={s.options} picked={pick ?? null} onPick={(j) => setPicks({ ...picks, [cur]: j })} />
        {right && cur < items.length - 1 && (
          <button type="button" onClick={() => setCur(cur + 1)} className="min-h-11 w-fit rounded-full border border-panel-ink px-4 text-sm font-bold">
            Siguiente situación →
          </button>
        )}
        {right && cur === items.length - 1 && solved < items.length && (
          <button type="button" onClick={() => setCur(items.findIndex((x, i) => !(picks[i] !== undefined && x.options[picks[i]].right)))} className="min-h-11 w-fit rounded-full border border-panel-ink px-4 text-sm font-bold">
            Ir a la que falta
          </button>
        )}
      </div>
    </div>
  );
}

export const allRight = (items: Scenario[], picks: Record<number, number>) =>
  items.every((s, i) => picks[i] !== undefined && s.options[picks[i]].right);

// Pares bien/mal hecho: se elige antes de ver la explicación.
export interface Pair { title: string; a: string; b: string; good: "a" | "b"; why: string }

export function PairPicker({ pairs, picks, setPicks }: { pairs: Pair[]; picks: Record<number, string>; setPicks: (p: Record<number, string>) => void }) {
  return (
    <>
      {pairs.map((p, i) => {
        const pick = picks[i];
        return (
          <section key={p.title} className="grid gap-3 rounded-[14px] bg-panel-sunk p-4">
            <h3 className="m-0 font-display text-base font-bold">{p.title}</h3>
            <div className="grid gap-3 md:grid-cols-2" role="group" aria-label={`¿Cuál está bien hecho? ${p.title}`}>
              {(["a", "b"] as const).map((k) => {
                const isGood = p.good === k;
                const revealed = pick !== undefined;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={pick === k}
                    onClick={() => setPicks({ ...picks, [i]: k })}
                    className={`grid min-h-24 content-start gap-2 rounded-[14px] border-2 p-4 text-left text-sm ${
                      revealed ? (isGood ? "border-violet bg-panel" : "border-coral-fill bg-panel") : "border-[#cfc9bc] bg-panel hover:border-panel-ink"
                    }`}
                  >
                    {revealed && (
                      <span className={`font-mono text-[11px] font-bold ${isGood ? "text-violet-deep" : "text-coral-ink"}`}>{isGood ? "BIEN HECHO" : "MAL HECHO"}</span>
                    )}
                    <span>{k === "a" ? p.a : p.b}</span>
                  </button>
                );
              })}
            </div>
            {pick !== undefined && (
              <p className="m-0 text-sm" aria-live="polite">
                <strong className={pick === p.good ? "text-violet-deep" : "text-coral-ink"}>{pick === p.good ? "✓ Bien visto. " : "✗ Era la otra. "}</strong>
                {p.why}
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}

// Check final del Refuerzo: aprobado con `pass` respuestas correctas.
export interface QuizItem { q: string; options: string[]; right: number; why: string }

export function Quiz({ items, pass, onResult }: { items: QuizItem[]; pass: number; onResult: (ok: boolean) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = items.filter((q, i) => answers[i] === q.right).length;
  const ok = checked && score >= pass;
  return (
    <div className="grid gap-4">
      {items.map((q, i) => (
        <fieldset key={q.q} className="grid gap-2 border-0 p-0">
          <legend className="float-left mb-2 w-full font-bold">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => (
            <button key={o} type="button" aria-pressed={answers[i] === j} onClick={() => { setAnswers({ ...answers, [i]: j }); setChecked(false); onResult(false); }} className={chip(answers[i] === j)}>{o}</button>
          ))}
          {checked && answers[i] !== undefined && (
            <p className={`m-0 text-sm font-bold ${answers[i] === q.right ? "text-violet-deep" : "text-coral-ink"}`}>{answers[i] === q.right ? "✓ " : "✗ "}{q.why}</p>
          )}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={Object.keys(answers).length < items.length}
          onClick={() => { setChecked(true); onResult(score >= pass); }}
          className="min-h-11 rounded-full border-2 border-panel-ink px-4 text-sm font-bold disabled:opacity-40"
        >
          Revisar respuestas
        </button>
        {checked && (
          <p className={`m-0 font-bold ${ok ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
            {score} de {items.length}. {ok ? "Check aprobado." : "Revisa las explicaciones y vuelve a intentar."}
          </p>
        )}
      </div>
    </div>
  );
}

// Entregable: se ve como documento (o como Markdown) y se guarda, descarga o copia.
export function Deliverable({ moduleId, filename, md, onSaved }: { moduleId: string; filename: string; md: string; onSaved: () => void }) {
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);
  const [view, setView] = useState<"doc" | "md">("doc");
  const [savedMd, setSavedMd] = useState<string | null>(null);
  const dirty = savedMd !== null && savedMd !== md;

  async function save() {
    setStatus(null);
    try {
      await api.saveDeliverable(moduleId, md);
      setSavedMd(md);
      onSaved();
      setStatus({ text: "Guardado en tu expediente.", ok: true });
    } catch (e) {
      setStatus({ text: e instanceof Error ? e.message : "No se pudo guardar.", ok: false });
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid content-start gap-3 lg:sticky lg:top-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow m-0 text-panel-muted">Tu entregable</p>
        <div className="flex gap-1" role="group" aria-label="Vista del entregable">
          {(["doc", "md"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-11 rounded-full px-3 text-xs ${view === v ? "bg-panel-ink font-bold text-ink" : "border border-[#b9b2a3]"}`}>
              {v === "doc" ? "Documento" : "Markdown"}
            </button>
          ))}
        </div>
      </div>
      <div className={`relative max-h-[520px] overflow-auto rounded-[14px] border-2 ${savedMd !== null && !dirty ? "border-violet" : "border-[#d6cfc0]"} ${view === "doc" ? "bg-panel p-5" : "bg-panel-ink p-4"}`}>
        {savedMd !== null && !dirty && (
          <span className="anim-pop absolute right-3 top-3 rounded-full bg-violet px-2 py-0.5 font-mono text-[10px] font-bold text-on-violet">EN TU EXPEDIENTE</span>
        )}
        {view === "doc" ? <MarkdownPreview md={md} /> : <pre className="m-0 whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink">{md}</pre>}
      </div>
      {dirty && <p className="m-0 text-sm text-coral-ink">Cambiaste algo después de guardar: vuelve a guardar.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={save} className="min-h-11 rounded-full bg-violet px-4 text-sm font-bold text-on-violet">{savedMd !== null && !dirty ? "Guardado ✓" : "Guardar en el expediente"}</button>
        <button type="button" onClick={download} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Descargar .md</button>
        <button type="button" onClick={() => navigator.clipboard.writeText(md).then(() => setStatus({ text: "Copiado.", ok: true }), () => setStatus({ text: "No se pudo copiar.", ok: false }))} className="min-h-11 rounded-full border border-panel-ink px-4 text-sm">Copiar</button>
      </div>
      {status && <p className={`m-0 text-sm font-bold ${status.ok ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">{status.text}</p>}
    </div>
  );
}
