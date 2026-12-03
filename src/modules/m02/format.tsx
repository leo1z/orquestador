// Utilidades del módulo 02: vista previa de Markdown (sin HTML crudo) y validador de JSON en español.
import type { ReactNode } from "react";

/* ───────── Markdown ───────── */

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] ? <strong key={k++}>{m[1]}</strong> : <code key={k++} className="rounded bg-panel-sunk px-1 font-mono text-xs">{m[2]}</code>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isSep = (row: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(row);

export interface MdTable { header: string[]; rows: string[][] }

export function findTables(md: string): MdTable[] {
  const lines = md.split("\n");
  const tables: MdTable[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].includes("|") && isSep(lines[i + 1])) {
      const header = cells(lines[i]);
      const rows: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].includes("|")) rows.push(cells(lines[j++]));
      tables.push({ header, rows });
      i = j - 1;
    }
  }
  return tables;
}

export function MarkdownPreview({ md }: { md: string }) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.includes("|") && i + 1 < lines.length && isSep(lines[i + 1])) {
      const header = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|")) rows.push(cells(lines[i++]));
      out.push(
        <div key={key++} className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>{header.map((h, j) => <th key={j} className="border-b-2 border-panel-ink px-2 py-1 text-left">{inline(h)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j} className="border-b border-[#d6cfc0] px-2 py-1">{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      const size = h[1].length === 1 ? "text-xl" : h[1].length === 2 ? "text-lg" : "text-base";
      out.push(<p key={key++} className={`m-0 font-display font-bold ${size}`}>{inline(h[2])}</p>);
      i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      out.push(<ul key={key++} className="m-0 list-disc pl-5">{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      out.push(<ol key={key++} className="m-0 list-decimal pl-5">{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>);
      continue;
    }
    if (line.trim()) out.push(<p key={key++} className="m-0">{inline(line)}</p>);
    i++;
  }
  return <div className="grid gap-2 text-sm">{out}</div>;
}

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
