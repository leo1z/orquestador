// Chequeo de contenido antes del build (docs/contenido.md y docs/aprendizaje.md).
// 1. Datos volátiles de las fichas sin vencer: avisa; con --strict sale con error.
// 2. Banco de repaso: cada pregunta tiene exactamente una correcta y el porqué de cada opción. Siempre sale con error.
import { expiredFacts } from "../shared/tools.ts";
import { BANCO, GLOSARIO } from "../shared/repaso.ts";

const list = expiredFacts();
if (list.length === 0) {
  console.log("check:content · todas las fichas están vigentes");
} else {
  console.warn(`check:content · ${list.length} dato(s) vencido(s), hay que volver a verificarlos:`);
  for (const f of list) console.warn(`  - ${f.tool}: ${f.what} (verificado el ${f.verifiedOn})`);
  if (process.argv.includes("--strict")) process.exit(1);
}

const errores: string[] = [];
const ids = new Set<string>();
for (const it of BANCO) {
  if (ids.has(it.id)) errores.push(`${it.id}: id repetido`);
  ids.add(it.id);
  const correctas = it.opciones.filter((o) => o.correcta).length;
  if (correctas !== 1) errores.push(`${it.id}: tiene ${correctas} opciones correctas (debe ser 1)`);
  if (it.opciones.length < 2) errores.push(`${it.id}: menos de 2 opciones`);
  for (const o of it.opciones) if (!o.porque.trim()) errores.push(`${it.id}: la opción «${o.texto}» no tiene porqué`);
}
for (const g of GLOSARIO) if (!g.def.trim() || !g.ejemplo.trim()) errores.push(`glosario ${g.id}: falta definición o ejemplo`);

if (errores.length) {
  console.error(`check:content · ${errores.length} error(es) en el repaso:`);
  for (const e of errores) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`check:content · repaso en orden (${BANCO.length} preguntas, ${GLOSARIO.length} términos)`);
