import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { chip } from "../shared";
import { Aviso, ChatSimulado, Telefono, RetosLab } from "../../components/sim";
import { MarkdownPreview, checkJson, findTables, type FieldType } from "./format";

/* ───────── Parte 1: armador por piezas ───────── */

type PieceId = "rol" | "tarea" | "contexto" | "formato" | "ejemplos" | "restricciones";
type Fmt = "tabla" | "lista" | "json";

type Q = "good" | "vague";
export const PIECES: { id: PieceId; name: string; en: string; options: { id: string; text: string; q: Q }[] }[] = [
  { id: "rol", name: "Rol", en: "Role", options: [
    { id: "rv", text: "Eres un experto en todo.", q: "vague" },
    { id: "r1", text: "Eres la redactora de una repostería artesanal.", q: "good" },
  ] },
  { id: "tarea", name: "Tarea", en: "Task", options: [
    { id: "tv", text: "Escribe algo sobre mis pasteles.", q: "vague" },
    { id: "t1", text: "Escribe la descripción de 3 pasteles para el catálogo: chocolate, tres leches y fresa.", q: "good" },
  ] },
  { id: "contexto", name: "Contexto", en: "Context", options: [
    { id: "cv", text: "Es para mi negocio.", q: "vague" },
    { id: "c1", text: "Vendemos por encargo. Nuestros clientes buscan pasteles para cumpleaños y quieren saber qué los hace especiales.", q: "good" },
  ] },
  { id: "formato", name: "Formato", en: "Format", options: [
    { id: "tabla", text: "Responde con una tabla en Markdown con las columnas Producto, Descripción y Precio.", q: "good" },
    { id: "lista", text: "Responde con una lista con viñetas, un pastel por línea.", q: "good" },
    { id: "json", text: 'Responde solo con JSON: una lista de objetos con "nombre", "descripcion" y "precio".', q: "good" },
  ] },
  { id: "ejemplos", name: "Ejemplos", en: "Examples", options: [{ id: "e1", text: "Ejemplo del tono: «Chocolate intenso, húmedo y sin exceso de azúcar.»", q: "good" }] },
  { id: "restricciones", name: "Restricciones", en: "Constraints", options: [
    { id: "xv", text: "Sé breve y no inventes.", q: "vague" },
    { id: "x1", text: "Máximo 15 palabras por descripción. No inventes precios: chocolate L 450, tres leches L 520, fresa L 380.", q: "good" },
  ] },
];

const quality = (sel: Partial<Record<PieceId, string>>, p: PieceId): Q | null => {
  const id = sel[p];
  if (!id) return null;
  return PIECES.find((x) => x.id === p)!.options.find((o) => o.id === id)!.q;
};

const CAKES = ["Chocolate", "Tres leches", "Fresa"];

function simulate(sel: Partial<Record<PieceId, string>>) {
  const notes: string[] = [];
  if (!sel.tarea) return { kind: "md" as const, body: "¿En qué te puedo ayudar hoy?", notes: ["Sin tarea, la IA no sabe qué hacer."] };
  if (quality(sel, "tarea") === "vague") return { kind: "md" as const, body: "¡Tus pasteles son una delicia! Cada uno está hecho con amor y los mejores ingredientes, perfectos para endulzar cualquier momento especial.", notes: ["«Algo sobre mis pasteles» no es una tarea: no dice qué escribir, de cuáles ni para qué. Salió un texto que no sirve para nada concreto."] };
  const specific = quality(sel, "contexto") === "good" || quality(sel, "rol") === "good";
  const styled = !!sel.ejemplos;
  const limited = quality(sel, "restricciones") === "good";
  const vagueNotes: string[] = [];
  if (quality(sel, "rol") === "vague") vagueNotes.push("«Experto en todo» no le dice nada: es como no poner rol.");
  if (quality(sel, "contexto") === "vague") vagueNotes.push("«Es para mi negocio» no cuenta nada que la IA no supiera.");
  if (quality(sel, "restricciones") === "vague") vagueNotes.push("«No inventes» sin darle los precios no sirve: si no tiene el dato, lo inventa igual.");
  const descs = styled
    ? ["Chocolate intenso, húmedo, con ganache brillante.", "Bizcocho bañado en tres leches, suave y fresco.", "Fresas naturales y crema ligera, sabor de temporada."]
    : specific
      ? ["Ideal para cumpleaños: bizcocho de chocolate húmedo cubierto con ganache que encanta a grandes y chicos.", "El clásico de las celebraciones: bizcocho esponjoso bañado en tres leches, suave y perfecto para compartir en familia.", "Fresco y colorido: crema batida con fresas naturales, la opción favorita para fiestas de día."]
      : ["Un pastel delicioso perfecto para cualquier ocasión, elaborado con los mejores ingredientes y mucho amor para que disfrutes cada bocado.", "Una deliciosa opción que no puede faltar en tu mesa, preparada con dedicación y los ingredientes de la más alta calidad.", "Un sabor irresistible que conquistará a todos tus invitados, hecho con amor y frescura en cada detalle."];
  const prices = limited ? ["L 450", "L 520", "L 380"] : ["$25", "$30", "$22"];
  notes.push(...vagueNotes);
  if (!specific) notes.push("Sin rol ni contexto precisos, el texto es genérico: podría ser de cualquier pastelería.");
  if (!styled) notes.push("Sin ejemplo, el tono lo decide la IA.");
  if (!limited && !sel.restricciones) notes.push("Sin restricciones, inventó precios en dólares y se alargó.");
  const fmt = sel.formato as Fmt | undefined;
  if (!fmt) {
    notes.push("Sin formato, responde en párrafos: difícil de copiar al catálogo.");
    return { kind: "md" as const, body: CAKES.map((c, i) => `El pastel de ${c.toLowerCase()} es ${descs[i].charAt(0).toLowerCase()}${descs[i].slice(1)} Cuesta ${prices[i]}.`).join(" "), notes };
  }
  if (fmt === "json") {
    const arr = CAKES.map((c, i) => ({ nombre: c, descripcion: descs[i], precio: limited ? Number(prices[i].replace(/\D/g, "")) : prices[i] }));
    if (!limited) notes.push("El precio salió como texto con símbolo: otra máquina no lo puede sumar.");
    return { kind: "json" as const, body: JSON.stringify(arr, null, 2), notes };
  }
  if (fmt === "lista") return { kind: "md" as const, body: CAKES.map((c, i) => `- **${c}** (${prices[i]}): ${descs[i]}`).join("\n"), notes };
  return { kind: "md" as const, body: ["| Producto | Descripción | Precio |", "| --- | --- | --- |", ...CAKES.map((c, i) => `| ${c} | ${descs[i]} | ${prices[i]} |`)].join("\n"), notes };
}

export function buildPrompt(sel: Partial<Record<PieceId, string>>) {
  return PIECES.filter((p) => sel[p.id]).map((p) => p.options.find((o) => o.id === sel[p.id])!.text).join("\n");
}

/* ───────── Partes 2 y 3: prueba real ───────── */

const MD_PROMPT = "Haz una tabla en Markdown con 5 pasteles de una repostería y las columnas Producto, Porciones y Precio (en lempiras). Responde solo con la tabla.";
const MD_COLUMNS = ["producto", "porciones", "precio"];

export const JSON_FIELDS: Record<string, FieldType> = { nombre: "string", categoria: "string", precio: "number", porciones: "number", disponible: "boolean" };
const JSON_PROMPT =
  'Devuelve solo JSON, sin texto antes ni después y sin bloques de código: una lista de 4 productos de una repostería. Cada producto es un objeto con "nombre" (texto), "categoria" (texto), "precio" (número en lempiras, sin símbolo), "porciones" (número) y "disponible" (true o false).';

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

export interface Lab02State { sel: Partial<Record<PieceId, string>>; formats: string[]; md: string; mdOk: boolean; json: string; jsonOk: boolean }
export const EMPTY02: Lab02State = { sel: { tarea: "t1" }, formats: [], md: "", mdOk: false, json: "", jsonOk: false };

function CopyBox({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="grid gap-2 rounded-[14px] bg-panel-ink p-4 text-ink">
      <p className="m-0 whitespace-pre-wrap font-mono text-xs leading-relaxed">{text}</p>
      <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))} className="min-h-11 w-fit rounded-full border border-line-strong px-4 text-sm">
        {copied ? "Copiado" : "Copiar el pedido"}
      </button>
    </div>
  );
}

export function Lab02({ onReady }: StepProps) {
  const [st, setSt] = useState<Lab02State>(EMPTY02);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    api.getLab<Lab02State>("02").then(({ state }) => { if (state && typeof state.sel === "object") setSt({ ...EMPTY02, ...state }); setLoaded(true); }, () => setLoaded(true));
  }, []);

  function save(next: Lab02State) {
    setSt(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => api.saveLab("02", next).catch(() => undefined), 500);
  }

  function toggle(p: PieceId, opt: string) {
    const sel = { ...st.sel };
    if (sel[p] === opt) delete sel[p];
    else sel[p] = opt;
    const formats = p === "formato" && sel.formato && !st.formats.includes(opt) ? [...st.formats, opt] : st.formats;
    save({ ...st, sel, formats });
  }

  const out = simulate(st.sel);
  const count = PIECES.filter((p) => st.sel[p.id]).length;
  const goodCount = PIECES.filter((p) => quality(st.sel, p.id) === "good").length;

  // Parte 2
  const tables = findTables(st.md);
  const table = tables.find((t) => MD_COLUMNS.every((c) => t.header.some((h) => norm(h).includes(c))));
  const mdMsg = !st.md.trim()
    ? null
    : !tables.length
      ? "No encuentro una tabla en Markdown. Usa el botón Copiar de la respuesta (no selecciones con el mouse): así se copian los | y los ---."
      : !table
        ? `Hay una tabla, pero faltan columnas. Tiene: ${tables[0].header.join(", ")}. Pedimos: Producto, Porciones y Precio.`
        : table.rows.length < 3
          ? "La tabla tiene menos de 3 filas."
          : null;
  const mdOk = !!table && table.rows.length >= 3;

  // Parte 3
  const jc = st.json.trim() ? checkJson(st.json, JSON_FIELDS) : null;
  const parsed = (() => {
    try { const d = JSON.parse(st.json); return Array.isArray(d) ? d.filter((x) => x && typeof x === "object").slice(0, 6) as Record<string, unknown>[] : null; } catch { return null; }
  })();

  useEffect(() => {
    if (mdOk !== st.mdOk || (jc?.ok ?? false) !== st.jsonOk) save({ ...st, mdOk, jsonOk: jc?.ok ?? false });
  }, [mdOk, jc?.ok]); // eslint-disable-line react-hooks/exhaustive-deps

  const retos = [
    { text: "Armaste un pedido con las 6 piezas bien definidas", ok: goodCount === PIECES.length },
    { text: "Probaste los 3 formatos en el armador", ok: st.formats.length >= 3 },
    { text: "Tu IA te dio una tabla en Markdown válida", ok: st.mdOk },
    { text: "Tu IA te dio un JSON válido con los campos y tipos correctos", ok: st.jsonOk },
  ];
  const allDone = retos.every((r) => r.ok);
  useEffect(() => onReady?.(allDone), [allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p className="eyebrow text-panel-muted">Cargando tu lab…</p>;

  return (
    <div className="grid gap-8">
      <RetosLab retos={retos} onReset={() => save(EMPTY02)} />

      <section aria-labelledby="q1" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 1</p>
          <h3 id="q1" className="m-0 font-display text-xl font-bold">Arma el pedido pieza por pieza</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Activa y quita piezas. La respuesta de la derecha cambia como cambiaría la de una IA real.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-3">
            <p className="m-0 text-sm font-bold">{count} de {PIECES.length} piezas · {goodCount} precisas</p>
            <p className="m-0 text-sm text-panel-muted">Algunas piezas tienen una versión vaga y una precisa. Prueba las dos y mira la diferencia.</p>
            {PIECES.map((p) => (
              <div key={p.id} className="grid gap-2 rounded-[14px] bg-panel-sunk p-3">
                <p className="m-0 text-sm"><strong>{p.name}</strong> <span className="font-mono text-[11px] text-panel-muted">{p.en}</span></p>
                <div className="grid gap-2">
                  {p.options.map((o) => (
                    <button key={o.id} type="button" aria-pressed={st.sel[p.id] === o.id} onClick={() => toggle(p.id, o.id)} className={chip(st.sel[p.id] === o.id)}>
                      {p.options.length > 1 && p.id !== "formato" && <span className="mr-1 font-mono text-[10px] uppercase opacity-70">{o.q === "good" ? "precisa" : "vaga"}</span>}
                      {o.text}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="grid content-start gap-3">
            <p className="eyebrow m-0 text-panel-muted">Tu pedido</p>
            <pre className="m-0 whitespace-pre-wrap rounded-[14px] bg-panel-ink p-4 font-mono text-xs leading-relaxed text-ink">{buildPrompt(st.sel) || "(vacío)"}</pre>
            <ChatSimulado
              title="Respuesta simulada"
              runKey={JSON.stringify(st.sel)}
              messages={[
                { from: "user", text: `Pedido con ${count} de ${PIECES.length} piezas` },
                { from: "ia", text: out.kind === "json" ? <pre className="m-0 overflow-x-auto font-mono text-[11px]">{out.body}</pre> : <MarkdownPreview md={out.body} />, tag: out.notes.length ? { label: `${out.notes.length} problema${out.notes.length > 1 ? "s" : ""}`, tone: "bad" } : { label: "lista para usar", tone: "ok" } },
              ]}
            />
            {out.notes.length > 0 && <ul className="m-0 grid gap-1 pl-5 text-sm text-coral-ink">{out.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
            {out.notes.length === 0 && <p className="m-0 text-sm font-bold text-violet-deep">Pedido completo: respuesta específica, con el tono, los precios reales y el formato que pediste.</p>}
          </div>
        </div>
      </section>

      <section aria-labelledby="q2" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 2</p>
          <h3 id="q2" className="m-0 font-display text-xl font-bold">Una tabla en Markdown, con tu IA</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">Copia el pedido, pégalo en la IA que prefieras y pega aquí su respuesta con el botón Copiar de la app.</p>
        </div>
        <CopyBox text={MD_PROMPT} />
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-bold">Respuesta de tu IA</span>
            <textarea value={st.md} onChange={(e) => save({ ...st, md: e.target.value.slice(0, 4000) })} rows={9} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 font-mono text-xs" />
          </label>
          <div className="grid content-start gap-2">
            <p className="eyebrow m-0 text-panel-muted">Así se ve</p>
            <div className="min-h-24 rounded-[14px] border border-[#d6cfc0] bg-panel p-3">{st.md.trim() ? <MarkdownPreview md={st.md} /> : <p className="m-0 text-sm text-panel-muted">Pega la respuesta para verla.</p>}</div>
            {st.md.trim() && (
              <p className={`m-0 text-sm font-bold ${mdOk ? "text-violet-deep" : "text-coral-ink"}`} aria-live="polite">
                {mdOk ? `✓ Tabla válida con ${table!.rows.length} filas y las 3 columnas.` : `✗ ${mdMsg}`}
              </p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="q3" className="grid gap-4">
        <div>
          <p className="eyebrow m-0 text-panel-muted">Parte 3</p>
          <h3 id="q3" className="m-0 font-display text-xl font-bold">JSON para otra máquina</h3>
          <p className="m-0 mt-1 max-w-3xl text-sm">
            Más adelante tu app leerá el catálogo en JSON. Pídeselo a tu IA, pégalo aquí y el validador te dice qué arreglar. Si algo falla, corrígelo a mano o pídele a la IA que lo corrija.
          </p>
        </div>
        <CopyBox text={JSON_PROMPT} />
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-bold">JSON de tu IA</span>
            <textarea value={st.json} onChange={(e) => save({ ...st, json: e.target.value.slice(0, 6000) })} rows={12} spellCheck={false} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 font-mono text-xs" />
          </label>
          <div className="grid content-start gap-2" aria-live="polite">
            <p className="eyebrow m-0 text-panel-muted">Validador</p>
            {!jc ? (
              <p className="m-0 text-sm text-panel-muted">Pega el JSON para revisarlo. Debe tener: {Object.entries(JSON_FIELDS).map(([k, t]) => `${k} (${t === "string" ? "texto" : t === "number" ? "número" : "true/false"})`).join(", ")}.</p>
            ) : jc.ok ? (
              <div className="grid grid-cols-[72px_1fr] items-center gap-3 rounded-[14px] bg-panel p-3">
                <img src="/characters/lupa.webp" alt="Astronauta de Antimateria con una lupa" className="h-20 w-full object-contain" />
                <p className="m-0 text-sm font-bold text-violet-deep">✓ JSON válido: {jc.items} {jc.items === 1 ? "producto" : "productos"}, todos con los campos y tipos correctos. Una app ya lo puede leer.</p>
              </div>
            ) : (
              <div className="grid grid-cols-[72px_1fr] items-start gap-3 rounded-[14px] bg-[#fde9df] p-3">
                <img src="/characters/estrellado.webp" alt="Astronauta de Antimateria estrellándose" className="h-20 w-full object-contain" />
                <ul className="m-0 grid gap-1 pl-4 text-sm text-coral-ink">{jc.errors.map((e) => <li key={e}>{e}</li>)}</ul>
              </div>
            )}
            <Telefono label="Tu app leyendo el JSON">
              {!parsed ? (
                <p className="m-0 text-xs text-panel-muted">{st.json.trim() ? "La app no puede leer esto: queda en blanco." : "Esperando el JSON…"}</p>
              ) : (
                <>
                  {parsed.map((x, i) => {
                    const okPrice = typeof x.precio === "number";
                    return (
                      <div key={i} className="anim-enter grid grid-cols-[1fr_auto] items-center gap-2 rounded-[10px] bg-panel px-2 py-1.5 text-xs">
                        <span className="font-bold">{String(x.nombre ?? "(sin nombre)")}</span>
                        <span className={okPrice ? "" : "font-bold text-coral-ink"}>{okPrice ? `L ${x.precio}` : `«${String(x.precio ?? "?")}»`}</span>
                      </div>
                    );
                  })}
                  {(() => {
                    const allNum = parsed.every((x) => typeof x.precio === "number");
                    const total = parsed.reduce((n, x) => n + (typeof x.precio === "number" ? x.precio : NaN), 0);
                    return allNum
                      ? <Aviso from="Carrito: uno de cada uno">Total L {total}</Aviso>
                      : <Aviso from="Carrito" tone="bad">Total: no se puede calcular. Algún precio viene como texto.</Aviso>;
                  })()}
                </>
              )}
            </Telefono>
          </div>
        </div>
      </section>
    </div>
  );
}
