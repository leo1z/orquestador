// Revisa que los datos volátiles de las fichas no estén vencidos (docs/contenido.md).
// Avisa sin romper el build; con --strict sale con error.
import { expiredFacts } from "../shared/tools.ts";

const list = expiredFacts();
if (list.length === 0) {
  console.log("check:content · todas las fichas están vigentes");
} else {
  console.warn(`check:content · ${list.length} dato(s) vencido(s), hay que volver a verificarlos:`);
  for (const f of list) console.warn(`  - ${f.tool}: ${f.what} (verificado el ${f.verifiedOn})`);
  if (process.argv.includes("--strict")) process.exit(1);
}
