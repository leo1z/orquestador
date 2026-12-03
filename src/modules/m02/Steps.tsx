import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { EncuentraElError, type Fragmento } from "../../components/sim";
import { Deliverable, Exercise, PairPicker, Quiz, ScenarioList, allRight, type Pair, type QuizItem, type Scenario } from "../shared";
import { MarkdownPreview, checkJson } from "./format";
import { EMPTY02, JSON_FIELDS, type Lab02State } from "./Lab";

/* ───────── 1. Concepto ───────── */

const PIECES = [
  { name: "Rol", en: "Role", what: "Quién quieres que sea la IA.", ex: "Eres la redactora de una repostería artesanal." },
  { name: "Tarea", en: "Task", what: "Qué tiene que hacer, con un verbo claro.", ex: "Escribe la descripción de 3 pasteles para el catálogo." },
  { name: "Contexto", en: "Context", what: "Lo que la IA no sabe y necesita para hacerlo bien.", ex: "Vendemos por encargo para cumpleaños." },
  { name: "Formato", en: "Format", what: "Cómo quieres la respuesta: tabla, lista, JSON, largo.", ex: "Responde en una tabla en Markdown con Producto, Descripción y Precio." },
  { name: "Ejemplos", en: "Examples", what: "Una muestra de cómo se ve lo bueno.", ex: "Ejemplo del tono: «Chocolate intenso, húmedo y sin exceso de azúcar.»" },
  { name: "Restricciones", en: "Constraints", what: "Límites y datos que no puede cambiar.", ex: "Máximo 15 palabras. Precios: L 450, L 520 y L 380." },
];

const MD_START = "## Pasteles de la semana\n\n- **Chocolate**: húmedo, con ganache\n- **Fresa**: fresas naturales\n\n| Producto | Precio |\n| --- | --- |\n| Chocolate | L 450 |\n| Fresa | L 380 |";

const JSON_PARTS = [
  { code: "[", what: "Lista (array): empieza con [ y termina con ]. Guarda varios elementos." },
  { code: "{", what: "Objeto: empieza con { y termina con }. Agrupa los datos de una sola cosa, aquí un pastel." },
  { code: '"nombre"', what: "Clave (key): el nombre del dato, siempre entre comillas dobles." },
  { code: '"Chocolate"', what: "Valor de texto (string): entre comillas dobles." },
  { code: "450", what: "Valor numérico (number): sin comillas ni símbolos, para que se pueda sumar." },
  { code: "true", what: "Valor booleano (boolean): true o false, sin comillas. Sirve para sí o no." },
  { code: ",", what: "Coma: separa un dato del siguiente. El último no lleva coma." },
];

// El JSON de ejemplo partido en trozos; cada trozo apunta a su explicación en JSON_PARTS (null = espacio).
const JSON_CODE: [string, number | null][][] = [
  [["[", 0]],
  [["  ", null], ["{", 1]],
  [["    ", null], ['"nombre"', 2], [": ", null], ['"Chocolate"', 3], [",", 6]],
  [["    ", null], ['"precio"', 2], [": ", null], ["450", 4], [",", 6]],
  [["    ", null], ['"disponible"', 2], [": ", null], ["true", 5]],
  [["  ", null], ["}", 1]],
  [["]", 0]],
];

export function Concepto02() {
  const [md, setMd] = useState(MD_START);
  const [piece, setPiece] = useState(0);
  const [part, setPart] = useState(0);
  return (
    <div className="grid gap-8">
      <p className="m-0 max-w-3xl">
        Una IA no adivina lo que tienes en la cabeza: responde a lo que escribes. Un buen pedido (prompt) tiene piezas, y además dice <strong>en qué formato</strong> quieres la respuesta según para qué la vas a usar.
      </p>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">1 · Las 6 piezas de un pedido</h3>
        <p className="m-0 text-sm">Este pedido tiene las 6. Toca una pieza en el texto o en la lista para ver cuál es y para qué sirve.</p>
        <p className="m-0 rounded-[14px] bg-panel p-4 text-base leading-loose">
          {PIECES.map((p, i) => (
            <span key={p.name}>
              <span role="button" tabIndex={0} onClick={() => setPiece(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPiece(i); } }}
                className={`cursor-pointer rounded px-1 [box-decoration-break:clone] ${piece === i ? "bg-violet text-on-violet" : "bg-panel-sunk hover:bg-[#e3ddd0]"}`}>
                {p.ex.replace(/^«|»$/g, "")}
              </span>{" "}
            </span>
          ))}
        </p>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-wrap content-start gap-2" role="group" aria-label="Piezas">
            {PIECES.map((p, i) => (
              <button key={p.name} type="button" aria-pressed={piece === i} onClick={() => setPiece(i)} className={`min-h-11 rounded-full px-4 text-sm ${piece === i ? "bg-violet font-bold text-on-violet" : "border border-[#b9b2a3]"}`}>
                {i + 1} · {p.name}
              </button>
            ))}
          </div>
          <div key={piece} className="anim-enter grid gap-1 rounded-[14px] bg-panel-sunk p-4 text-sm" aria-live="polite">
            <span className="font-mono text-[11px] text-panel-muted">{PIECES[piece].en}</span>
            <strong className="font-display text-base">{PIECES[piece].name}</strong>
            <span>{PIECES[piece].what}</span>
          </div>
        </div>
        <p className="m-0 text-sm">No siempre hacen falta las 6. Rol, tarea y formato casi siempre; contexto, ejemplos y restricciones cuando el resultado tiene que salir exacto.</p>
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">2 · Markdown: texto con estructura</h3>
        <p className="m-0 text-sm">
          Markdown usa símbolos simples para dar formato: <code className="font-mono">##</code> para títulos, <code className="font-mono">-</code> para listas, <code className="font-mono">**</code> para negritas y <code className="font-mono">|</code> para tablas.
          Sirve para leer mejor, para pegar en documentos y porque las IA lo entienden muy bien. Edita a la izquierda y mira el resultado.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm font-bold">Markdown</span>
            <textarea value={md} onChange={(e) => setMd(e.target.value.slice(0, 1500))} rows={11} spellCheck={false} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 font-mono text-xs" />
          </label>
          <div className="grid content-start gap-1">
            <span className="text-sm font-bold">Así se ve</span>
            <div className="rounded-[14px] border border-[#d6cfc0] bg-panel p-3"><MarkdownPreview md={md} /></div>
          </div>
        </div>
      </section>

      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">3 · JSON: datos para otra máquina</h3>
        <p className="m-0 text-sm">
          JSON (JavaScript Object Notation) es un formato estricto que leen las apps y las automatizaciones. Se pide cuando la respuesta no la va a leer una persona, sino otro programa. Toca cada parte:
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <pre className="m-0 rounded-[14px] bg-panel-ink p-4 font-mono text-sm leading-loose text-ink" aria-label="Ejemplo de JSON: toca una parte">
            {JSON_CODE.map((line, li) => (
              <span key={li} className="block">
                {line.map(([t, k], ti) =>
                  k === null ? <span key={ti}>{t}</span> : (
                    <span key={ti} role="button" tabIndex={0} onClick={() => setPart(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPart(k); } }}
                      className={`cursor-pointer rounded px-0.5 transition-colors ${part === k ? "bg-violet text-on-violet" : "hover:bg-[#2a2938]"}`}>{t}</span>
                  ),
                )}
              </span>
            ))}
          </pre>
          <div className="grid content-start gap-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Partes del JSON">
              {JSON_PARTS.map((p, i) => (
                <button key={p.code} type="button" aria-pressed={part === i} onClick={() => setPart(i)} className={`min-h-11 rounded-[10px] px-3 font-mono text-sm ${part === i ? "bg-violet font-bold text-on-violet" : "border border-[#cfc9bc]"}`}>{p.code}</button>
              ))}
            </div>
            <p key={part} className="anim-enter m-0 rounded-[14px] bg-panel-sunk p-3 text-sm" aria-live="polite"><strong className="font-mono">{JSON_PARTS[part].code}</strong> · {JSON_PARTS[part].what}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <p className="m-0 rounded-[14px] border border-[#cfc9bc] p-3 text-sm"><strong className="block">Pide Markdown cuando…</strong>lo va a leer una persona o lo vas a pegar en un documento, correo o presentación.</p>
          <p className="m-0 rounded-[14px] border border-[#cfc9bc] p-3 text-sm"><strong className="block">Pide JSON cuando…</strong>lo va a usar una app, una automatización o una guía de estilo que se va a ir afinando.</p>
        </div>
      </section>

      <section className="grid gap-2 rounded-[14px] border-2 border-violet p-4 text-sm">
        <h3 className="m-0 font-display text-base font-bold">Iterar y verificar</h3>
        <p className="m-0">La primera respuesta es un borrador. Di qué cambiar en concreto («más corto», «sin la columna Precio», «en JSON») en vez de repetir el pedido. Antes de usarla, revisa cifras, nombres y que el formato sea el pedido.</p>
      </section>
    </div>
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
  {
    title: "Un pedido",
    a: "Hazme descripciones para mis pasteles.",
    b: "Eres la redactora de una repostería artesanal. Escribe la descripción de 3 pasteles (chocolate, tres leches, fresa) para el catálogo. Máximo 15 palabras cada una, en una tabla con Producto, Descripción y Precio.",
    good: "b",
    why: "La buena dice quién escribe, qué, para qué, cuánto y en qué formato. La vaga deja todo a la suerte: cuántos pasteles, qué tono, qué largo.",
  },
  {
    title: "Comparar precios de proveedores",
    a: "Tabla en Markdown con Proveedor, Precio por caja, Entrega y Mínimo de compra.",
    b: "Un párrafo que cuenta qué ofrece cada proveedor.",
    good: "a",
    why: "Para comparar, una tabla deja ver las diferencias de un vistazo. En un párrafo tienes que releer para encontrar cada dato.",
  },
  {
    title: "Datos que leerá una app",
    a: "Devuélveme los productos en JSON.",
    b: 'Devuelve solo JSON: una lista de objetos con "nombre" (texto), "precio" (número sin símbolo) y "disponible" (true o false).',
    good: "b",
    why: "Si no defines campos y tipos, cada vez saldrán distintos (\"precio\": \"L 450\" o \"costo\": 450) y la app no los podrá leer.",
  },
];

const BAD_PROMPT: Fragmento[] = [
  { text: "Hazme algo bonito ", why: "«Algo bonito» no es una tarea: ¿un post, una descripción, un anuncio? Usa un verbo claro y di qué entregar." },
  { text: "para vender pasteles de mi repostería " },
  { text: "con unos precios, ", why: "Sin los precios reales, la IA los inventa. Dale los datos que no puede cambiar." },
  { text: "para Instagram, " },
  { text: "como tú quieras.", why: "Sin formato ni largo, cada respuesta sale distinta. Di cómo lo quieres: cuántas líneas, en lista, con o sin hashtags." },
];

export function Ejemplos02({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [found, setFound] = useState<number[]>([]);
  const done = PAIRS.every((_, i) => picks[i] !== undefined) && found.length === 3;
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <section className="grid gap-3 rounded-[14px] bg-panel-sunk p-4">
        <h3 className="m-0 font-display text-base font-bold">Encuentra lo que falla en este pedido</h3>
        <p className="m-0 text-sm">Toca las 3 partes que harían que la IA responda mal.</p>
        <EncuentraElError label="Pedido de Valeria" parts={BAD_PROMPT} found={found} onFind={(i) => setFound([...found, i])} />
      </section>
      <p className="m-0 max-w-3xl">En cada par, elige cuál está bien hecho antes de ver por qué.</p>
      <PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} />
    </div>
  );
}

/* ───────── 4. Refuerzo ───────── */

const opt = (text: string, right: boolean, why: string) => ({ text, right, why });
const md = (r: boolean, why: string) => opt("Markdown", r, why);
const js = (r: boolean, why: string) => opt("JSON", r, why);

const WHICH: Scenario[] = [
  { q: "Un resumen de ventas de la semana para mandarle al dueño.", options: [md(true, "Lo lee una persona: títulos y una tabla corta."), js(false, "Una persona no lee JSON con gusto.")] },
  { q: "La lista de productos que va a cargar tu app.", options: [md(false, "Una app necesita campos exactos, no texto con formato."), js(true, "La app lee campos y tipos fijos.")] },
  { q: "Las respuestas frecuentes para pegar en un documento.", options: [md(true, "Se pega directo en un documento con su formato."), js(false, "No lo va a leer una máquina.")] },
  { q: "Los datos de un pedido que una automatización manda a Telegram.", options: [md(false, "La automatización necesita datos con nombre fijo para armar el mensaje."), js(true, "La automatización toma cada campo por su nombre.")] },
  { q: "La guía de estilo de la marca que vas a ir afinando con la IA.", options: [md(false, "Se puede, pero cuesta cambiar un solo dato sin reescribir."), js(true, "Cada rasgo es un campo que se ajusta sin tocar el resto.")] },
  { q: "Una comparación de 3 proveedores para decidir.", options: [md(true, "Una tabla en Markdown para que tú compares."), js(false, "Lo vas a leer tú, no una app.")] },
];

const BROKEN = `[
  {
    nombre: "Chocolate",
    "precio": "L 450",
    "disponible": true,
  },
  {
    "nombre": 'Fresa',
    "precio": 380
    "disponible": false
  }
]`;

const FIX_FIELDS = { nombre: "string", precio: "number", disponible: "boolean" } as const;

const QUIZ: QuizItem[] = [
  { q: "¿Qué pieza le falta a «Eres redactora. Escribe 3 descripciones de pasteles»?", options: ["Rol", "Formato (y restricciones)", "Tarea"], right: 1, why: "Tiene rol y tarea; no dice cómo entregarlo ni cuánto debe medir." },
  { q: "¿Por qué el precio en JSON va como 450 y no como \"L 450\"?", options: ["Porque se ve mejor", "Para que una app lo pueda sumar y comparar como número", "Porque JSON no acepta letras"], right: 1, why: "Un texto no se puede sumar; un número sí." },
  { q: "La IA te dio una tabla pero quieres una columna menos. ¿Qué haces?", options: ["Repito todo el pedido", "Le digo qué cambiar: «quita la columna Precio»", "Empiezo un chat nuevo"], right: 1, why: "Iterar con cambios concretos es más rápido y preciso." },
  { q: "¿Qué error tiene { \"nombre\": \"Fresa\", }?", options: ["Ninguno", "Coma después del último dato", "Faltan comillas en Fresa"], right: 1, why: "En JSON el último elemento no lleva coma." },
];

export function Refuerzo02({ onReady }: StepProps) {
  const [which, setWhich] = useState<Record<number, number>>({});
  const [fix, setFix] = useState(BROKEN);
  const [quizOk, setQuizOk] = useState(false);
  const fc = checkJson(fix, { ...FIX_FIELDS });
  const all = allRight(WHICH, which) && fc.ok && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">Tres ejercicios. El último es el check: con 3 de 4 correctas cierras el Refuerzo.</p>
      <Exercise n={1} title="¿Markdown o JSON?" ok={allRight(WHICH, which)}><ScenarioList items={WHICH} picks={which} setPicks={setWhich} /></Exercise>
      <Exercise n={2} title="Arregla el JSON roto" ok={fc.ok}>
        <p className="m-0 text-sm">Tiene 5 errores. Corrígelo hasta que el validador diga que está bien. Campos: nombre (texto), precio (número) y disponible (true o false).</p>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="sr-only">JSON para corregir</span>
            <textarea value={fix} onChange={(e) => setFix(e.target.value.slice(0, 2000))} rows={13} spellCheck={false} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-3 font-mono text-xs" />
          </label>
          <div className="grid content-start gap-2" aria-live="polite">
            {fc.ok ? <p className="m-0 font-bold text-violet-deep">✓ JSON válido: 2 productos con los campos correctos.</p> : <ul className="m-0 grid gap-1 pl-4 text-sm text-coral-ink">{fc.errors.map((e) => <li key={e}>{e}</li>)}</ul>}
            <button type="button" onClick={() => setFix(BROKEN)} className="min-h-11 w-fit rounded-full border border-panel-ink px-4 text-sm">Volver al original</button>
          </div>
        </div>
      </Exercise>
      <Exercise n={3} title="Check" ok={quizOk}><Quiz items={QUIZ} pass={3} onResult={setQuizOk} /></Exercise>
    </div>
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const FIELDS = [
  { id: "rol", label: "Rol", hint: "¿Quién debe ser la IA?", sugg: ["Eres la persona que atiende a los clientes de mi negocio", "Eres community manager de mi negocio"] },
  { id: "tarea", label: "Tarea", hint: "Una tarea que haces seguido en tu negocio.", sugg: ["Responde esta pregunta de un cliente", "Escribe el post de los productos de la semana"] },
  { id: "contexto", label: "Contexto", hint: "Lo que la IA no sabe de tu negocio.", sugg: ["Vendemos por encargo con 48 horas de anticipación; entregamos en la colonia y retiran en tienda"] },
  { id: "formato", label: "Formato", hint: "Cómo quieres la respuesta.", sugg: ["Un mensaje corto para WhatsApp, máximo 3 líneas", "Tabla en Markdown"] },
  { id: "ejemplos", label: "Ejemplos", hint: "Una muestra del tono o del resultado.", sugg: ["«¡Hola! Sí lo tenemos. Para el sábado necesitamos tu pedido el jueves.»"] },
  { id: "restricciones", label: "Restricciones", hint: "Lo que no puede inventar ni cambiar.", sugg: ["No inventes precios ni promociones; si no sabes algo, di que lo consultas"] },
];

export function Aplicar02({ me, onReady }: StepProps) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [lab, setLab] = useState<Lab02State>(EMPTY02);
  const [saved, setSaved] = useState(false);
  useEffect(() => { api.getLab<Lab02State>("02").then(({ state }) => state && setLab({ ...EMPTY02, ...state }), () => undefined); }, []);

  const business = me.personalization.who ? me.personalization.who.split(/[.\n,]/)[0] : "mi emprendimiento";
  const filled = FIELDS.filter((f) => (vals[f.id] ?? "").trim()).length;
  const jsonOk = lab.json.trim() ? checkJson(lab.json, JSON_FIELDS).ok : false;
  useEffect(() => onReady?.(saved && filled >= 4), [saved, filled]); // eslint-disable-line react-hooks/exhaustive-deps

  const prompt = FIELDS.filter((f) => (vals[f.id] ?? "").trim()).map((f) => vals[f.id].trim()).join("\n");
  const mdOut = useMemo(() => [
    `# Mi plantilla de pedido · ${business}`,
    "",
    "Módulo 02 · Pedirle bien a una IA",
    "",
    "## Las piezas",
    ...FIELDS.map((f) => `- **${f.label}:** ${(vals[f.id] ?? "").trim() || "(sin usar)"}`),
    "",
    "## Pedido listo para copiar",
    "```",
    prompt || "(falta completar)",
    "```",
    "",
    "## Catálogo de prueba en JSON",
    jsonOk ? "```json\n" + lab.json.trim() + "\n```" : "(pendiente: valida tu JSON en la parte 3 del Lab)",
  ].join("\n"), [vals, prompt, business, jsonOk, lab.json]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <p className="m-0">Arma una plantilla para una tarea que repites en tu negocio. Usa al menos 4 piezas; toca una sugerencia para empezar y edítala.</p>
        {FIELDS.map((f) => (
          <div key={f.id} className="grid gap-2">
            <label htmlFor={`f-${f.id}`} className="text-sm"><strong>{f.label}</strong> <span className="text-panel-muted">{f.hint}</span></label>
            <div className="flex flex-wrap gap-2">
              {f.sugg.map((s) => (
                <button key={s} type="button" onClick={() => { setVals({ ...vals, [f.id]: s }); setSaved(false); }} className="min-h-11 rounded-[14px] border border-[#cfc9bc] px-3 py-2 text-left text-xs hover:border-panel-ink">{s}</button>
              ))}
            </div>
            <textarea id={`f-${f.id}`} value={vals[f.id] ?? ""} onChange={(e) => { setVals({ ...vals, [f.id]: e.target.value.slice(0, 400) }); setSaved(false); }} rows={2} className="rounded-[8px] border border-[#b9b2a3] bg-panel p-2 text-sm" />
          </div>
        ))}
        <p className={`m-0 text-sm ${filled >= 4 ? "text-violet-deep" : "text-coral-ink"}`}>{filled} de 6 piezas{filled < 4 ? ": usa al menos 4." : "."}</p>
        {!jsonOk && <p className="m-0 text-sm text-panel-muted">Tu JSON del Lab todavía no está validado; puedes guardar igual y volver después.</p>}
      </div>
      <Deliverable moduleId="02" filename="02-plantilla-de-pedido.md" md={mdOut} onSaved={() => setSaved(true)} />
    </div>
  );
}
