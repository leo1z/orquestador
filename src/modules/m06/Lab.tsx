import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../lib/api";
import { Aviso, Telefono, useStepper } from "../../components/sim";
import type { StepProps } from "../types";
import {
  CHALLENGES, CHECKS, INITIAL_FLOW, MAIN_ACTIONS, NO_ACTIONS, PAYMENT_ACTIONS, SCENARIOS,
  newConditionId, pseudocode, runAll,
  type CheckId, type Flow, type MainAction, type NoAction, type PaymentAction, type Result,
} from "./flow";

type Piece = string; // id de condición | "action" | "payment" | "add"
interface Option { value: string; label: string; current?: boolean }
interface HistoryItem { text: string; prev: Flow }
interface SavedState { flow: Flow; history: HistoryItem[]; passed: number }

const btn = "min-h-11 rounded-full px-4 text-sm";

export function Lab06({ onReady }: StepProps) {
  const [flow, setFlow] = useState<Flow>(INITIAL_FLOW);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [results, setResults] = useState<Result[] | null>(null);
  const [stale, setStale] = useState(false);
  const [running, setRunning] = useState(false);
  const [scenario, setScenarioRaw] = useState<string | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const setScenario = (id: string | null) => {
    setScenarioRaw(id);
    setAnimKey((k) => k + 1);
    // En celular el resultado queda debajo de la lista: se lleva a la vista para ver el recorrido.
    if (id && window.innerWidth < 1024) window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const [piece, setPiece] = useState<Piece | null>(null);
  const [prop, setProp] = useState<string | null>(null);
  const [value, setValue] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    api.getLab<SavedState>("06").then(
      ({ state }) => {
        // Ignora estados guardados con otra forma (por ejemplo, de una versión anterior del lab).
        const valid = state?.flow && "payment" in state.flow && state.flow.conditions.every((c) => c.check in CHECKS && c.onNo in NO_ACTIONS);
        if (valid && state) {
          setFlow(state.flow);
          setHistory(state.history ?? []);
        }
        setLoaded(true);
      },
      () => setLoaded(true),
    );
  }, []);

  function persist(next: Flow, hist: HistoryItem[], passed: number) {
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      api.saveLab("06", { flow: next, history: hist.slice(-40), passed }).catch(() => undefined);
    }, 500);
  }

  const passedCount = results && !stale ? results.filter((r) => r.pass).length : 0;
  const selected = results?.find((r) => r.scenarioId === scenario) ?? null;
  const conditionIndex = (id: string) => flow.conditions.findIndex((c) => c.id === id);

  // Paso 2: propiedades de la pieza elegida.
  const props = useMemo<Option[]>(() => {
    if (!piece) return [];
    if (piece === "add") return [{ value: "check", label: "Qué revisa" }];
    if (piece === "action") return [{ value: "do", label: "Qué hace" }];
    if (piece === "payment") return [{ value: "pay", label: "Qué hace" }];
    const i = conditionIndex(piece);
    const list: Option[] = [
      { value: "check", label: "Qué revisa" },
      { value: "onNo", label: "Si la respuesta es NO (ELSE)" },
    ];
    if (flow.conditions.length > 1) list.push({ value: "move", label: i === 0 ? "Bajar" : "Posición" });
    list.push({ value: "remove", label: "Quitar" });
    return list;
  }, [piece, flow]); // eslint-disable-line react-hooks/exhaustive-deps

  // Paso 3: valores posibles para la propiedad.
  const values = useMemo<Option[]>(() => {
    if (!piece || !prop) return [];
    const cond = flow.conditions.find((c) => c.id === piece);
    if (prop === "check") {
      const used = new Set(flow.conditions.map((c) => c.check));
      return (Object.keys(CHECKS) as CheckId[])
        .filter((k) => piece !== "add" || !used.has(k))
        .filter((k) => !cond || k === cond.check || !used.has(k))
        .map((k) => ({ value: k, label: CHECKS[k].question, current: cond?.check === k }));
    }
    if (prop === "onNo") return (Object.keys(NO_ACTIONS) as NoAction[]).map((k) => ({ value: k, label: NO_ACTIONS[k].label, current: cond?.onNo === k }));
    if (prop === "do") return (Object.keys(MAIN_ACTIONS) as MainAction[]).map((k) => ({ value: k, label: MAIN_ACTIONS[k], current: flow.action === k }));
    if (prop === "pay") return (Object.keys(PAYMENT_ACTIONS) as PaymentAction[]).map((k) => ({ value: k, label: PAYMENT_ACTIONS[k], current: flow.payment === k }));
    if (prop === "move") {
      const i = conditionIndex(piece);
      const list: Option[] = [];
      if (i > 0) list.push({ value: "up", label: "Subir una posición" });
      if (i < flow.conditions.length - 1) list.push({ value: "down", label: "Bajar una posición" });
      return list;
    }
    if (prop === "remove") return [{ value: "remove", label: "Quitar esta condición" }];
    return [];
  }, [piece, prop, flow]); // eslint-disable-line react-hooks/exhaustive-deps

  function pieceName(p: Piece): string {
    if (p === "add") return "Nueva condición";
    if (p === "action") return "Acción final";
    if (p === "payment") return "Regla de pago";
    const i = conditionIndex(p);
    return `Condición ${i + 1}`;
  }

  // La instrucción que produce la selección, como se la darías a alguien (o a una IA).
  function instruction(): string | null {
    if (!piece || !prop || !value) return null;
    const cond = flow.conditions.find((c) => c.id === piece);
    if (piece === "add") return `Agrega una condición antes de la acción: «${CHECKS[value as CheckId].question}». Por ahora su rama ELSE no hace nada.`;
    if (piece === "action") return `En la acción final, cambia «${MAIN_ACTIONS[flow.action]}» por «${MAIN_ACTIONS[value as MainAction]}».`;
    if (piece === "payment") return `Cuando un pedido cumpla 24 horas sin pago, cambia «${PAYMENT_ACTIONS[flow.payment]}» por «${PAYMENT_ACTIONS[value as PaymentAction]}».`;
    if (!cond) return null;
    const n = conditionIndex(piece) + 1;
    if (prop === "check") return `En la condición ${n}, cambia la pregunta «${CHECKS[cond.check].question}» por «${CHECKS[value as CheckId].question}».`;
    if (prop === "onNo") return `En la condición ${n}, si la respuesta es NO, cambia «${NO_ACTIONS[cond.onNo].label}» por «${NO_ACTIONS[value as NoAction].label}».`;
    if (prop === "move") return `Mueve la condición ${n} ${value === "up" ? "una posición arriba" : "una posición abajo"}.`;
    if (prop === "remove") return `Quita la condición ${n} («${CHECKS[cond.check].question}»).`;
    return null;
  }

  function apply() {
    const text = instruction();
    if (!text || !piece || !value) return;
    const next: Flow = { ...flow, conditions: flow.conditions.map((c) => ({ ...c })) };
    if (piece === "add") next.conditions.push({ id: newConditionId(), check: value as CheckId, onNo: "nada" });
    else if (piece === "action") next.action = value as MainAction;
    else if (piece === "payment") next.payment = value as PaymentAction;
    else {
      const i = conditionIndex(piece);
      if (prop === "check") next.conditions[i].check = value as CheckId;
      if (prop === "onNo") next.conditions[i].onNo = value as NoAction;
      if (prop === "move") {
        const j = value === "up" ? i - 1 : i + 1;
        [next.conditions[i], next.conditions[j]] = [next.conditions[j], next.conditions[i]];
      }
      if (prop === "remove") next.conditions.splice(i, 1);
    }
    const hist = [...history, { text, prev: flow }];
    setFlow(next);
    setHistory(hist);
    if (results) setStale(true);
    setPiece(piece === "add" || prop === "remove" ? null : piece);
    setProp(null);
    setValue(null);
    persist(next, hist, passedCount);
  }

  function undo() {
    const last = history[history.length - 1];
    if (!last) return;
    const hist = history.slice(0, -1);
    setFlow(last.prev);
    setHistory(hist);
    if (results) setStale(true);
    setPiece(null);
    persist(last.prev, hist, passedCount);
  }

  function reset() {
    setFlow(INITIAL_FLOW);
    setHistory([]);
    setResults(null);
    setStale(false);
    setScenario(null);
    setPiece(null);
    persist(INITIAL_FLOW, [], 0);
  }

  function run() {
    setRunning(true);
    window.setTimeout(() => {
      const r = runAll(flow);
      setResults(r);
      setStale(false);
      setRunning(false);
      setScenario((r.find((x) => !x.pass) ?? r[0]).scenarioId);
      persist(flow, history, r.filter((x) => x.pass).length);
    }, 700);
  }

  function choosePiece(p: Piece) {
    setPiece(p);
    setProp(p === "add" ? "check" : p === "action" ? "do" : p === "payment" ? "pay" : null);
    setValue(null);
  }

  const path = selected?.path ?? [];
  const step = useStepper(path.length, 450, selected ? animKey : null);
  const visited = path.slice(0, step);
  const here = step > 0 ? path[step - 1] : null;
  const arrived = !!selected && step >= path.length;
  const sc = SCENARIOS.find((x) => x.id === scenario);
  const onPath = (id: string) => visited.includes(id);
  const ficha = (id: string) => (here === id && sc && !(arrived && selected?.noAt === id) ? <Ficha>{sc.ficha}</Ficha> : null);
  const NODE_NAMES: Record<string, string> = { trigger: "Confirma", action: "Acción", "payment-trigger": "24 h sin pago", payment: "Acción" };
  const nodeName = (id: string) => NODE_NAMES[id] ?? CHECKS[flow.conditions.find((c) => c.id === id)?.check ?? "internet"]?.question ?? id;
  const failed = results && !stale ? results.some((r) => !r.pass) : false;
  const allDone = results && !stale && results.every((r) => r.pass);

  useEffect(() => onReady?.(!!allDone), [allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="eyebrow text-panel-muted">Cargando tu lab…</p>;

  return (
    <div className="grid gap-6 text-panel-ink">
      <p className="m-0 max-w-3xl">
        Este es el flujo de la tienda cuando un cliente confirma su pedido. Así como está, acepta cualquier pedido: sin stock,
        para mañana o repetido. Arréglalo eligiendo piezas en el constructor y ejecuta las pruebas hasta que las 6 pasen.
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Objeto visual: el flujo */}
        <section aria-label="Flujo" className="grid content-start gap-3 rounded-[22px] bg-panel-sunk p-5">
          <FlowNode label="TRIGGER" active={onPath("trigger")} onClick={() => setScenario(null)}>
            El cliente confirma su pedido
            {ficha("trigger")}
          </FlowNode>
          {flow.conditions.map((c, i) => {
            const isNo = arrived && selected?.noAt === c.id;
            const silent = c.onNo === "nada";
            return (
              <div key={c.id} className="grid gap-2">
              <Connector on={onPath(c.id)} />
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center">
                <FlowNode
                  label={`IF · condición ${i + 1}`}
                  active={onPath(c.id)}
                  picked={piece === c.id}
                  condition
                  onClick={() => choosePiece(c.id)}
                >
                  {CHECKS[c.check].question}
                  {ficha(c.id)}
                </FlowNode>
                <div
                  className={`rounded-[14px] border-2 border-dashed px-3 py-2 text-sm ${
                    isNo ? "border-coral-fill bg-[#fde9df]" : silent ? "border-coral-fill" : "border-[#cfc9bc]"
                  }`}
                >
                  <span className="font-mono text-[11px] text-panel-muted">ELSE · NO → </span>
                  {silent ? <span className="font-bold text-coral-ink">nada (falta definir)</span> : NO_ACTIONS[c.onNo].label}
                  {arrived && isNo && sc && <Ficha stop={silent}>{sc.ficha}</Ficha>}
                </div>
              </div>
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => choosePiece("add")}
            className={`min-h-11 rounded-[14px] border-2 border-dashed px-4 text-left text-sm ${piece === "add" ? "border-violet text-violet-deep" : "border-[#cfc9bc] text-panel-muted"}`}
          >
            + Agregar condición
          </button>
          <Connector on={onPath("action")} />
          <FlowNode label="ACTION" active={onPath("action")} picked={piece === "action"} onClick={() => choosePiece("action")}>
            {MAIN_ACTIONS[flow.action]}
            {ficha("action")}
          </FlowNode>

          <div className="mt-3 border-t border-[#d6cfc0] pt-4" />
          <FlowNode label="TRIGGER" active={onPath("payment-trigger")}>
            Un pedido cumple 24 horas sin pago
            {ficha("payment-trigger")}
          </FlowNode>
          <Connector on={onPath("payment")} />
          <FlowNode label="ACTION" active={onPath("payment")} picked={piece === "payment"} onClick={() => choosePiece("payment")}>
            {flow.payment === "nada" ? <span className="font-bold text-coral-ink">Nada (falta definir)</span> : PAYMENT_ACTIONS[flow.payment]}
            {ficha("payment")}
          </FlowNode>

          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-bold">Ver como lo leería una máquina (pseudocódigo)</summary>
            <pre className="mt-2 overflow-x-auto rounded-[14px] bg-panel-ink p-4 font-mono text-xs leading-relaxed text-ink">{pseudocode(flow)}</pre>
          </details>
        </section>

        {/* Constructor */}
        <section aria-label="Constructor" className="grid content-start gap-5 rounded-[22px] bg-space-900 p-5 text-ink">
          <Step n={1} title="¿Qué pieza?">
            <div className="flex flex-wrap gap-2">
              {flow.conditions.map((c) => (
                <Chip key={c.id} pressed={piece === c.id} onClick={() => choosePiece(c.id)}>{pieceName(c.id)}</Chip>
              ))}
              <Chip pressed={piece === "add"} onClick={() => choosePiece("add")}>+ Nueva condición</Chip>
              <Chip pressed={piece === "action"} onClick={() => choosePiece("action")}>Acción final</Chip>
              <Chip pressed={piece === "payment"} onClick={() => choosePiece("payment")}>Regla de pago</Chip>
            </div>
          </Step>
          <Step n={2} title="¿Qué quieres cambiar?">
            {piece ? (
              <div className="flex flex-wrap gap-2">
                {props.map((p) => (
                  <Chip key={p.value} pressed={prop === p.value} onClick={() => { setProp(p.value); setValue(null); }}>{p.label}</Chip>
                ))}
              </div>
            ) : (
              <p className="m-0 text-sm text-ink-muted">Elige una pieza aquí o tócala en el flujo.</p>
            )}
          </Step>
          <Step n={3} title="¿A qué valor?">
            {prop ? (
              values.length ? (
                <div className="grid gap-2">
                  {values.map((v) => (
                    <Chip key={v.value} pressed={value === v.value} disabled={v.current} onClick={() => setValue(v.value)}>
                      {v.label}
                      {v.current && <span className="ml-1 font-mono text-[11px] opacity-70">actual</span>}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-sm text-ink-muted">Ya usaste todas las preguntas disponibles.</p>
              )
            ) : (
              <p className="m-0 text-sm text-ink-muted">Luego elige qué cambiar.</p>
            )}
          </Step>
          <div>
            <p className="eyebrow m-0 text-ink-muted">Tu instrucción</p>
            <p className="mt-2 min-h-12 rounded-[14px] bg-space-950 p-3 font-mono text-xs leading-relaxed" aria-live="polite">
              {instruction() ?? <span className="text-ink-muted">Elige pieza, cambio y valor.</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={apply} disabled={!instruction()} className={`${btn} bg-violet font-bold text-on-violet disabled:opacity-40`}>
              Aplicar cambio
            </button>
            <button type="button" onClick={undo} disabled={!history.length} className={`${btn} border border-line-strong disabled:opacity-40`}>
              Deshacer
            </button>
            <button type="button" onClick={reset} className={`${btn} border border-line-strong`}>
              Reiniciar
            </button>
          </div>
        </section>
      </div>

      {/* Pruebas */}
      <section aria-labelledby="pruebas" className="grid gap-4 rounded-[22px] bg-panel-sunk p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="pruebas" className="m-0 font-display text-lg font-bold">Pruebas con datos</h3>
          <button type="button" onClick={run} disabled={running} className={`${btn} bg-panel-ink font-bold text-ink disabled:opacity-60`}>
            {running ? "Ejecutando…" : results ? "Volver a ejecutar" : "Ejecutar las 6 pruebas"}
          </button>
        </div>
        {stale && <p className="m-0 text-sm font-bold text-coral-ink">Cambiaste el flujo: vuelve a ejecutar para ver los resultados nuevos.</p>}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ol className="m-0 grid list-none gap-2 p-0">
            {SCENARIOS.map((s, i) => {
              const r = results?.find((x) => x.scenarioId === s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => r && setScenario(s.id)}
                    aria-pressed={scenario === s.id}
                    className={`grid min-h-11 w-full grid-cols-[28px_1fr_auto] items-center gap-2 rounded-[14px] border px-3 py-2 text-left text-sm ${
                      scenario === s.id ? "border-violet bg-panel" : "border-[#d6cfc0]"
                    }`}
                  >
                    <span className="font-mono text-xs text-panel-muted">{i + 1}</span>
                    <span>{s.title}<span className="block text-xs text-panel-muted">Esperado: {s.expected}</span></span>
                    <span className={`text-xs font-bold ${!r || stale ? "text-panel-muted" : r.pass ? "text-violet-deep" : "text-coral-ink"}`}>
                      {!r ? "Sin ejecutar" : r.pass ? "✓ Pasa" : "✗ Falla"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div ref={resultRef} className="grid scroll-mt-4 content-start gap-3">
            {selected && sc ? (
              <div className="grid gap-4 rounded-[14px] bg-panel p-4 sm:grid-cols-[minmax(0,1fr)_200px]">
                <div className="grid content-start gap-2 text-sm">
                  <p className="eyebrow m-0 text-panel-muted">Prueba: {sc.title}</p>
                  <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0" aria-label="Recorrido de la prueba">
                    {visited.map((id, i) => (
                      <li key={id} className="anim-pop flex items-center gap-1">
                        {i > 0 && <span aria-hidden="true" className="text-panel-muted">→</span>}
                        <span className={`rounded-full px-2 py-0.5 text-xs ${arrived && selected.noAt === id ? "bg-[#fde9df] text-coral-ink" : "bg-violet-deep text-on-violet"}`}>
                          {nodeName(id)}{arrived && selected.noAt === id ? " · NO" : ""}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {arrived ? (
                    <div className="anim-enter grid gap-2">
                      <p className={`m-0 font-display text-base font-bold ${selected.pass ? "text-violet-deep" : "text-coral-ink"}`}>{selected.pass ? "✓ Pasa" : "✗ Falla"}</p>
                      <p className={`m-0 ${selected.pass ? "" : "text-coral-ink"}`}>{selected.why}</p>
                      {!selected.pass && (
                        <div className="grid grid-cols-[56px_1fr] items-center gap-2">
                          <img src="/characters/estrellado.webp" alt="Astronauta de Antimateria estrellándose" width={56} height={56} className="h-14 w-14 object-contain" />
                          <p className="m-0 text-xs text-panel-muted">Cambia una pieza en el constructor y vuelve a ejecutar.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="m-0 text-panel-muted">El pedido va recorriendo el flujo…</p>
                  )}
                </div>
                <div>
                  {sc.kind === "order" ? (
                    <Telefono label="Lo que ve el cliente">
                      <p className="m-0 text-xs text-panel-muted">Tu pedido</p>
                      <p className="m-0 text-sm font-bold">{sc.ficha.split(" · ")[0]}: pastel de 20 porciones</p>
                      {!arrived ? (
                        <p className="m-0 text-xs text-panel-muted">Confirmando…</p>
                      ) : selected.pass ? (
                        <Aviso from="Pedido recibido">{selected.sees}</Aviso>
                      ) : (
                        <Aviso from="Mensaje" tone="bad">{selected.sees}</Aviso>
                      )}
                      {arrived && selected.pass && flow.action === "guardar-avisar" && <Aviso from="Telegram · al dueño">Nuevo pedido de {sc.ficha.split(" · ")[0]}</Aviso>}
                    </Telefono>
                  ) : (
                    <Telefono label="Lo que ve el dueño" app="Telegram">
                      {arrived && flow.payment === "recordar" ? <Aviso from="Bot de la tienda">El pedido de Luis lleva 24 h sin pago. Ya le escribimos para recordarle.</Aviso> : arrived ? <Aviso from="Sin avisos" tone="bad">{selected.sees}</Aviso> : <p className="m-0 text-xs text-panel-muted">Esperando…</p>}
                    </Telefono>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-[96px_1fr] items-center gap-4 rounded-[14px] bg-panel p-4">
                <img src="/characters/lupa.webp" alt="Astronauta de Antimateria con una lupa" className="h-28 w-full object-contain" />
                <p className="m-0 font-display text-base">Cada IF necesita su ELSE. ¿Qué pasa si el cliente toca «Confirmar» dos veces? Ejecuta las pruebas y míralo.</p>
              </div>
            )}
            {allDone && <p className="m-0 rounded-[14px] border-2 border-violet p-3 text-sm font-bold text-violet-deep">Las 6 pruebas pasan. Tu flujo responde en todos los casos.</p>}
            {failed && <p className="m-0 text-sm text-panel-muted">{passedCount} de {SCENARIOS.length} pruebas pasan.</p>}
          </div>
        </div>
      </section>

      {/* Retos e historial */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="retos" className="grid content-start gap-3 rounded-[22px] bg-panel-sunk p-5">
          <div className="flex items-center justify-between">
            <h3 id="retos" className="m-0 font-display text-lg font-bold">Retos</h3>
            <span className="eyebrow text-panel-muted">
              {results && !stale ? CHALLENGES.filter((c) => c.done(flow, results)).length : 0} / {CHALLENGES.length}
            </span>
          </div>
          <p className="m-0 text-sm text-panel-muted">Se marcan solos al ejecutar las pruebas.</p>
          <ol className="m-0 grid list-none gap-2 p-0">
            {CHALLENGES.map((c, i) => {
              const ok = !!results && !stale && c.done(flow, results);
              return (
                <li key={c.id} className={`grid grid-cols-[28px_1fr] gap-3 rounded-[14px] border p-3 text-sm ${ok ? "border-violet" : "border-[#d6cfc0]"}`}>
                  <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full text-xs font-bold ${ok ? "bg-violet text-on-violet" : "border border-[#cfc9bc]"}`}>
                    {ok ? "✓" : i + 1}
                  </span>
                  <div>
                    <p className="m-0">{c.text}<span className="sr-only">{ok ? " (cumplido)" : " (pendiente)"}</span></p>
                    {!ok && (
                      <details className="mt-1 text-panel-muted">
                        <summary className="cursor-pointer">Pista</summary>
                        {c.hint}
                      </details>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="historial" className="grid content-start gap-3 rounded-[22px] bg-panel-sunk p-5">
          <h3 id="historial" className="m-0 font-display text-lg font-bold">Historial de instrucciones</h3>
          {history.length ? (
            <ol className="m-0 grid gap-2 pl-5 font-mono text-xs leading-relaxed">
              {history.map((h, i) => <li key={i}>{h.text}</li>)}
            </ol>
          ) : (
            <p className="m-0 text-sm text-panel-muted">Aquí quedan los cambios que apliques. Tu instructor también los ve.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function Connector({ on }: { on: boolean }) {
  return (
    <div className="flex justify-center" aria-hidden="true">
      <svg width="16" height="22" viewBox="0 0 16 22">
        <line x1="8" y1="0" x2="8" y2="15" stroke={on ? "#5b55e0" : "#cfc9bc"} strokeWidth="2" />
        <path d="M3 13 L8 20 L13 13" fill="none" stroke={on ? "#5b55e0" : "#cfc9bc"} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Ficha({ children, stop }: { children: React.ReactNode; stop?: boolean }) {
  return (
    <span className={`anim-pop mt-1 inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${stop ? "border-coral-fill bg-[#fde9df] text-coral-ink" : "border-panel-ink bg-panel text-panel-ink"}`}>
      {stop ? "■" : "●"} {children}{stop ? " · se detuvo" : ""}
    </span>
  );
}

function FlowNode({
  label, children, active, picked, condition, onClick,
}: { label: string; children: React.ReactNode; active?: boolean; picked?: boolean; condition?: boolean; onClick?: () => void }) {
  const cls = `grid gap-1 rounded-[14px] px-4 py-3 text-left text-sm transition ${
    active ? "bg-violet text-on-violet" : condition ? "bg-panel ring-2 ring-violet" : "bg-panel"
  } ${picked ? "outline-2 outline-offset-2 outline-dashed outline-violet" : ""}`;
  const content = (
    <>
      <span className={`font-mono text-[11px] ${active ? "text-on-violet" : "text-panel-muted"}`}>{label}</span>
      <span>{children}</span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} min-h-11`}>{content}</button>
  ) : (
    <div className={cls}>{content}</div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[28px_1fr] gap-3">
      <span className="grid size-7 place-items-center rounded-full bg-violet font-mono text-xs text-on-violet">{n}</span>
      <div className="grid gap-2">
        <p className="m-0 text-sm font-bold">{title}</p>
        {children}
      </div>
    </div>
  );
}

function Chip({ pressed, disabled, onClick, children }: { pressed?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`min-h-11 rounded-[14px] border px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50 ${
        pressed ? "border-violet bg-violet font-bold text-on-violet" : "border-line-strong hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
