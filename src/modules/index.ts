import type { ModuleDef } from "./types";
import { Lab00 } from "./m00/Lab";
import { Lab01 } from "./m01/Lab";
import { Lab02 } from "./m02/Lab";
import { Lab03 } from "./m03/Lab";
import { Aplicar03, Concepto03, Ejemplos03, Refuerzo03 } from "./m03/Steps";
import { Aplicar02, Concepto02, Ejemplos02, Refuerzo02 } from "./m02/Steps";
import { Aplicar01, Concepto01, Ejemplos01, Refuerzo01 } from "./m01/Steps";
import { Aplicar00, Concepto00, Ejemplos00, Refuerzo00 } from "./m00/Steps";
import { Lab06 } from "./m06/Lab";
import { Aplicar06, Concepto06, Ejemplos06, Refuerzo06 } from "./m06/Steps";

const lupa = { character: "lupa" as const, alt: "Astronauta de Antimateria con una lupa" };

// Módulos con contenido propio, con los 5 pasos: Concepto, Ejemplos, Lab, Refuerzo, Aplicar al caso.
// Los demás usan la estructura genérica.
export const MODULE_CONTENT: Partial<Record<string, ModuleDef>> = {
  "00": [
    { Component: Concepto00, guide: { character: "senala", alt: "Astronauta de Antimateria señalando", text: "Antes de crear cuentas, entiende qué hace cada familia de herramientas." } },
    { Component: Ejemplos00, guide: { ...lupa, text: "Elige antes de leer la explicación: así se nota qué ya sabías." }, notReady: "Te faltan errores por encontrar o pares por elegir. Puedes seguir y volver después." },
    { Component: Lab00, notReady: "Te faltan retos del setup. Puedes seguir y volver cuando termines de crear las cuentas." },
    { Component: Refuerzo00, guide: { ...lupa, text: "Situaciones de la tienda: elige la herramienta como lo harías de verdad." }, notReady: "Te falta resolver ejercicios o aprobar el check (3 de 4)." },
    { Component: Aplicar00, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "Tu kit puede cambiar con el tiempo. Lo importante es saber por qué elegiste cada herramienta." }, notReady: "Elige una herramienta para cada necesidad y guarda tu kit en el expediente." },
  ],
  "01": [
    { Component: Concepto01, guide: { character: "senala", alt: "Astronauta de Antimateria señalando", text: "Mueve la temperatura y mira cómo cambia la palabra que elige." } },
    { Component: Ejemplos01, guide: { ...lupa, text: "Elige antes de leer la explicación: así se nota qué ya sabías." }, notReady: "Te falta probar con y sin búsqueda o elegir pares. Puedes seguir y volver después." },
    { Component: Lab01, notReady: "Te faltan retos del lab. Puedes seguir y volver cuando hayas probado las 3 apps." },
    { Component: Refuerzo01, guide: { ...lupa, text: "Si dudas, piensa: ¿esto es un dato de hoy, una cuenta difícil o algo que se repite?" }, notReady: "Te falta resolver ejercicios o aprobar el check (3 de 4)." },
    { Component: Aplicar01, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "Tu guía no es definitiva: ajústala cuando una app te funcione mejor." }, notReady: "Completa las 6 tareas, elige al menos 3 reglas y guarda tu guía." },
  ],
  "02": [
    { Component: Concepto02, guide: { character: "senala", alt: "Astronauta de Antimateria señalando", text: "Edita el Markdown y toca cada parte del JSON: se aprende más tocando que leyendo." } },
    { Component: Ejemplos02, guide: { ...lupa, text: "Elige antes de leer la explicación: así se nota qué ya sabías." }, notReady: "Te faltan errores por encontrar o pares por elegir. Puedes seguir y volver después." },
    { Component: Lab02, notReady: "Te faltan retos del lab. Puedes seguir y volver cuando tengas la tabla y el JSON de tu IA." },
    { Component: Refuerzo02, guide: { ...lupa, text: "Pregúntate siempre: ¿esto lo va a leer una persona o una máquina?" }, notReady: "Te falta resolver ejercicios, arreglar el JSON o aprobar el check (3 de 4)." },
    { Component: Aplicar02, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "Guarda esta plantilla en tu Proyecto o Gem: la vas a reutilizar." }, notReady: "Usa al menos 4 piezas y guarda tu plantilla en el expediente." },
  ],
  "03": [
    { Component: Concepto03, guide: { character: "senala", alt: "Astronauta de Antimateria señalando", text: "Toca cada escalón: abajo lo que ya conoces, arriba lo que hace el trabajo por ti." } },
    { Component: Ejemplos03, guide: { ...lupa, text: "Elige antes de leer la explicación: así se nota qué ya sabías." }, notReady: "Te faltan pares por elegir. Puedes seguir y volver después." },
    { Component: Lab03, notReady: "Te faltan pruebas o tu nota. Puedes seguir y volver cuando las hagas." },
    { Component: Refuerzo03, guide: { ...lupa, text: "Pregúntate: ¿esto es una respuesta, una pieza, un asistente o algo que corre solo?" }, notReady: "Te falta resolver ejercicios o aprobar el check (3 de 4)." },
    { Component: Aplicar03, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "No tienes que usarlo todo. Elige lo que de verdad le sirve a tu negocio." }, notReady: "Elige tu caso, marca al menos 4 partes y guarda tu entregable." },
  ],
  "06": [
    { Component: Concepto06, guide: { ...lupa, text: "Cada IF necesita su ELSE. Vas a ver por qué en el Lab." } },
    { Component: Ejemplos06, guide: { ...lupa, text: "Elige antes de leer la explicación: así se nota qué ya sabías." }, notReady: "Te faltan pares por elegir. Puedes seguir y volver después." },
    { Component: Lab06, notReady: "Todavía no pasan las 6 pruebas. Puedes seguir y volver al Lab cuando quieras." },
    { Component: Refuerzo06, guide: { ...lupa, text: "Situaciones nuevas, mismo criterio. Equivocarte aquí no cuesta nada." }, notReady: "Te falta resolver ejercicios o aprobar el check (3 de 4)." },
    { Component: Aplicar06, guide: { character: "pensativo", alt: "Astronauta de Antimateria pensando", text: "Piensa en tu negocio real: ¿qué podría salir raro un día con muchos pedidos?" }, notReady: "Guarda tu entregable completo en el expediente para completar el módulo." },
  ],
};
