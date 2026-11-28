import type { ModuleDef } from "./types";
import { Lab04 } from "./m04/Lab";
import { Aplicar04, Check04, Concepto04, Ejercicios04 } from "./m04/Steps";

const lupa = { character: "lupa" as const, alt: "Astronauta de Antimateria con una lupa" };

// Módulos con contenido propio. Los demás usan la estructura genérica de la Etapa 0.
export const MODULE_CONTENT: Partial<Record<string, ModuleDef>> = {
  "04": [
    { Component: Concepto04, guide: { ...lupa, text: "Cada IF necesita su ELSE. Vas a ver por qué en el Lab." } },
    { Component: Ejercicios04, guide: { ...lupa, text: "Equivocarte aquí no cuesta nada: cada respuesta te dice por qué." }, notReady: "Te faltan ejercicios por resolver. Puedes seguir y volver después." },
    { Component: Lab04, notReady: "Todavía no pasan las 5 pruebas. Puedes seguir y volver al Lab cuando quieras." },
    { Component: Aplicar04, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "Piensa en tu evento real: ¿qué podría salir raro el día del evento?" }, notReady: "Guarda tu entregable completo en el expediente." },
    { Component: Check04, notReady: "Necesitas al menos 3 de 4 respuestas correctas." },
  ],
};
