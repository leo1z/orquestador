// Utilidades del módulo 02: vista previa de Markdown (sin HTML crudo) y validador de JSON en español.

export { MarkdownPreview, findTables, type MdTable } from "../../components/markdown";

/* ───────── JSON ───────── */

export type FieldType = "string" | "number" | "boolean";
export interface JsonCheck { ok: boolean; errors: string[]; items: number }

const TYPE_ES: Record<FieldType, string> = { string: "texto entre comillas", number: "número sin comillas", boolean: "true o false sin comillas" };

function lineCol(text: string, pos: number) {
  const before = text.slice(0, pos);
  const line = before.split("\n").length;
  const col = pos - before.lastIndexOf("\n");
  return { line, col };
}

// Pistas antes de parsear: los errores más comunes al copiar JSON de una IA.
function hints(text: string): string[] {
  const h: string[] = [];
  if (/^\s*```/.test(text)) h.push("Empieza con ``` (bloque de código). Copia solo lo que está dentro, sin las comillas invertidas.");
  if (/,\s*[}\]]/.test(text)) h.push("Hay una coma justo antes de un } o ]. En JSON el último elemento no lleva coma.");
  if (/'[^']*'\s*:/.test(text) || /:\s*'[^']*'/.test(text)) h.push("Usa comillas simples ('). JSON solo acepta comillas dobles (\").");
  if (/[{,]\s*[A-Za-z_áéíóúñ]+\s*:/.test(text)) h.push("Hay claves sin comillas. Cada clave va entre comillas dobles: \"nombre\".");
  if (/(\d|"|true|false|null)[ \t]*\n\s*"/.test(text)) h.push("Parece que falta una coma al final de una línea, antes del siguiente dato.");
  return h;
}

export function checkJson(text: string, fields: Record<string, FieldType>): JsonCheck {
  const t = text.trim();
  if (!t) return { ok: false, errors: ["Todavía no pegaste nada."], items: 0 };
  let data: unknown;
  try {
    data = JSON.parse(t);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    const pos = /position (\d+)/.exec(msg);
    const lc = /line (\d+) column (\d+)/.exec(msg);
    const where = lc ? `línea ${lc[1]}, columna ${lc[2]}` : pos ? (() => { const p = lineCol(t, Number(pos[1])); return `línea ${p.line}, columna ${p.col}`; })() : null;
    const h = hints(t);
    return { ok: false, errors: [`No es JSON válido${where ? ` (problema cerca de la ${where})` : ""}.`, ...(h.length ? h : ["Revisa comillas dobles, comas entre elementos y que cada { y [ se cierre."])], items: 0 };
  }
  const list = Array.isArray(data) ? data : null;
  if (!list) return { ok: false, errors: ["Es JSON válido, pero no es una lista. Debe empezar con [ y tener un objeto { } por producto."], items: 0 };
  if (list.length === 0) return { ok: false, errors: ["La lista está vacía."], items: 0 };
  const errors: string[] = [];
  list.forEach((item, i) => {
    const n = i + 1;
    if (typeof item !== "object" || item === null || Array.isArray(item)) { errors.push(`El elemento ${n} no es un objeto { }.`); return; }
    const obj = item as Record<string, unknown>;
    for (const [k, type] of Object.entries(fields)) {
      if (!(k in obj)) errors.push(`Al elemento ${n} le falta "${k}".`);
      else if (typeof obj[k] !== type) {
        const got = typeof obj[k] === "string" ? `"${String(obj[k])}"` : JSON.stringify(obj[k]);
        errors.push(`En el elemento ${n}, "${k}" vale ${got}: debe ser ${TYPE_ES[type]}.`);
      }
    }
    const extra = Object.keys(obj).filter((k) => !(k in fields));
    if (extra.length) errors.push(`El elemento ${n} trae campos que no se pidieron: ${extra.join(", ")}.`);
  });
  return { ok: errors.length === 0, errors: errors.slice(0, 8), items: list.length };
}
