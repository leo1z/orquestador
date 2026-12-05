// Repaso (docs/estructura.md): glosario y banco de preguntas, etiquetados por módulo y habilidad.
// Un término o pregunta se desbloquea cuando la persona termina su módulo ("base" = Base de lanzamiento).
// Solo texto: el worker importa este archivo para validar los ids.
import type { SkillId } from "./skills";

export interface Termino {
  id: string;
  term: string; // nombre (en inglés si así se usa)
  def: string; // en español, corto
  ejemplo: string; // en el caso A
  module: string;
  skill: SkillId;
}

export const GLOSARIO: Termino[] = [
  { id: "orquestador", term: "Orquestador", def: "Quien decide qué pedir, a qué herramienta, y revisa lo que vuelve.", ejemplo: "Valeria usa un chat para las descripciones, una hoja para los pedidos y Cloudflare para publicar.", module: "base", skill: "pedir" },
  { id: "api-key", term: "API key", def: "Una clave que identifica tu cuenta cuando una app usa un servicio. Quien la tenga puede usarla a tu nombre.", ejemplo: "La clave de Gemini que empieza con AIza; va en el gestor de contraseñas.", module: "base", skill: "entregar" },
  { id: "2fa", term: "Verificación en dos pasos (2FA)", def: "Además de la contraseña, se pide un código de tu celular para entrar.", ejemplo: "Aunque alguien sepa la contraseña de Google de Valeria, no entra sin su celular.", module: "base", skill: "entregar" },
  { id: "deploy", term: "Deploy", def: "Publicar tu app en internet para que otros la abran con una dirección.", ejemplo: "La tienda pasa de estar en la computadora de Valeria a reposteria-valeria.workers.dev.", module: "00", skill: "publicar" },
  { id: "plan-gratis", term: "Plan gratis", def: "Uso sin pagar con límites de cantidad; pagar cambia cuánto puedes usar, no si puedes empezar.", ejemplo: "Valeria arma y publica su tienda sin tarjeta.", module: "00", skill: "publicar" },
  { id: "token", term: "Token", def: "El pedazo de texto con el que la IA lee y escribe; los límites y costos se cuentan en tokens.", ejemplo: "«pastel de tres leches» son varios tokens, no 4 palabras.", module: "01", skill: "pedir" },
  { id: "temperatura", term: "Temperatura", def: "Cuánto varía la respuesta: baja repite lo más probable, alta se arriesga más.", ejemplo: "Para el precio exacto, baja; para ideas de nombres de pasteles, más alta.", module: "01", skill: "pedir" },
  { id: "ventana", term: "Ventana de contexto", def: "Todo lo que la IA puede tener en cuenta a la vez; cuando se llena, lo más viejo se pierde.", ejemplo: "En un chat muy largo, la IA olvida la política de 72 horas que le dijiste al inicio.", module: "01", skill: "pedir" },
  { id: "alucinacion", term: "Alucinación", def: "Cuando la IA inventa algo con seguridad, como un dato o un precio que no existe.", ejemplo: "La IA dice que el pastel de fresa cuesta L 300 sin que nadie se lo dijera.", module: "01", skill: "pedir" },
  { id: "prompt", term: "Prompt", def: "Lo que le pides a la IA. Uno bueno tiene rol, tarea, contexto, formato, ejemplos y restricciones.", ejemplo: "«Eres quien atiende a los clientes de Dulce Valeria. Responde en 3 líneas…»", module: "02", skill: "pedir" },
  { id: "markdown", term: "Markdown", def: "Texto con marcas simples (#, *, |) que se convierte en títulos, listas y tablas.", ejemplo: "La lista de pedidos de la semana como tabla para pegar en un documento.", module: "02", skill: "pedir" },
  { id: "json", term: "JSON", def: "Formato de datos que una app puede leer: llaves, comillas y valores con tipo.", ejemplo: "{ \"producto\": \"Tres leches\", \"precio\": 450 } — el precio va como número, no como texto.", module: "02", skill: "datos" },
  { id: "artifact", term: "Artifact", def: "Una página, herramienta o documento que la IA crea en un panel aparte y puedes compartir.", ejemplo: "Una calculadora de precios por porciones que Valeria comparte con su ayudante.", module: "03", skill: "construir" },
  { id: "tarea-programada", term: "Tarea programada", def: "Algo que la IA hace sola a una hora fija, sin que se lo pidas cada vez.", ejemplo: "Cada lunes a las 8, un resumen de los pedidos de la semana.", module: "03", skill: "conectar" },
  { id: "agente", term: "Agente", def: "Una IA que da varios pasos usando herramientas hasta lograr un objetivo, y se detiene o pide aprobación.", ejemplo: "Revisa la hoja, arma el resumen y espera a que Valeria lo apruebe antes de enviarlo.", module: "03", skill: "ia-producto" },
  { id: "flujo", term: "Flujo", def: "Los pasos y decisiones que sigue algo de principio a fin.", ejemplo: "Llega el pedido → ¿hay stock? → ¿la fecha da tiempo? → confirmar.", module: "06", skill: "logica" },
  { id: "condicion", term: "Condición (IF / ELSE)", def: "Una pregunta en el flujo con dos caminos: si se cumple, uno; si no, el otro.", ejemplo: "Si hay stock, sigue; si no, mostrar «se agotó, elige otro».", module: "06", skill: "logica" },
  { id: "edge-case", term: "Caso borde (edge case)", def: "Una situación rara que el flujo también tiene que resolver.", ejemplo: "La clienta pide para mañana, se queda sin internet a mitad del pedido, o lo manda dos veces.", module: "06", skill: "logica" },
];

export interface ItemRepaso {
  id: string;
  module: string;
  skill: SkillId;
  pregunta: string;
  opciones: { texto: string; porque: string; correcta?: boolean }[];
}

const o = (texto: string, porque: string, correcta = false) => ({ texto, porque, correcta });

export const BANCO: ItemRepaso[] = [
  { id: "b-clave", module: "base", skill: "entregar", pregunta: "¿Dónde va una API key?", opciones: [o("En el gestor de contraseñas", "Ahí queda cifrada y no se comparte por error.", true), o("En el código de la app", "Quien vea el código la puede copiar y usar a tu nombre."), o("En el chat del grupo", "Cualquiera del grupo podría gastar tu límite.")] },
  { id: "b-filtrada", module: "base", skill: "entregar", pregunta: "Tu clave se vio en un chat. ¿Qué la deja inservible?", opciones: [o("Borrarla en el servicio y crear otra", "La clave vieja deja de funcionar aunque alguien la haya copiado.", true), o("Borrar el mensaje", "Alguien pudo copiarla antes de que lo borraras."), o("Cambiar la contraseña de la cuenta", "La API key sigue funcionando hasta que la borres.")] },
  { id: "00-deploy", module: "00", skill: "publicar", pregunta: "Valeria quiere que su tienda tenga una dirección web. ¿Qué paso es?", opciones: [o("Deploy", "Deploy es publicar en internet con una dirección.", true), o("Prompt", "Un prompt es lo que le pides a una IA."), o("Commit", "Un commit guarda una versión del código; no lo publica.")] },
  { id: "00-datos", module: "00", skill: "datos", pregunta: "¿Dónde conviene guardar los pedidos?", opciones: [o("En una hoja o base de datos", "Filas ordenadas que la app lee y escribe sin equivocarse.", true), o("En el chat con la IA", "El chat olvida y cuenta mal."), o("En notas del celular", "No se pueden filtrar ni compartir con la app.")] },
  { id: "00-pago", module: "00", skill: "publicar", pregunta: "¿Qué cambia al pagar una herramienta del kit?", opciones: [o("Cuánto puedes usar", "Pagar sube límites y abre funciones; empezar es gratis.", true), o("Si puedes empezar", "Todo el kit tiene plan gratis."), o("Que la IA ya no se equivoque", "Ningún plan quita la necesidad de revisar.")] },
  { id: "01-ventana", module: "01", skill: "pedir", pregunta: "En un chat muy largo, la IA olvidó una regla del inicio. ¿Por qué?", opciones: [o("Se llenó la ventana de contexto", "Lo más viejo se sale cuando la ventana se llena.", true), o("La temperatura estaba alta", "La temperatura cambia la variedad, no la memoria."), o("Se acabaron los tokens del mes", "Eso detendría el chat; no lo haría olvidar.")] },
  { id: "01-temp", module: "01", skill: "pedir", pregunta: "Quieres 10 ideas distintas de nombres para pasteles. ¿Qué temperatura?", opciones: [o("Más alta", "Más variación entre respuestas: mejor para ideas.", true), o("La más baja posible", "Repetiría casi lo mismo cada vez."), o("Da igual", "Cambia mucho cuánto se parecen las respuestas.")] },
  { id: "01-aluc", module: "01", skill: "pedir", pregunta: "La IA dio un precio que nadie le dijo. ¿Cómo se llama eso?", opciones: [o("Alucinación", "Inventa con seguridad. Por eso los datos van en la hoja, no en la memoria de la IA.", true), o("Token", "Un token es un pedazo de texto."), o("Contexto", "El contexto es lo que la IA tiene a la vista.")] },
  { id: "02-piezas", module: "02", skill: "pedir", pregunta: "«No inventes precios; si no sabes, di que lo consultas.» ¿Qué pieza del prompt es?", opciones: [o("Restricción", "Dice lo que la IA no puede hacer.", true), o("Rol", "El rol dice quién debe ser la IA."), o("Formato", "El formato dice cómo quieres la respuesta.")] },
  { id: "02-json", module: "02", skill: "datos", pregunta: "¿Qué rompe este JSON para la app: { \"precio\": \"450\" }?", opciones: [o("El precio va como texto y no se puede sumar", "Debe ir como número: \"precio\": 450.", true), o("Nada, está bien", "La app recibe texto y el total del carrito sale mal."), o("Falta una coma", "La coma no falta; el problema es el tipo del valor.")] },
  { id: "02-formato", module: "02", skill: "pedir", pregunta: "Vas a pegar la respuesta en una app. ¿Qué formato le pides a la IA?", opciones: [o("JSON", "La app lee datos con estructura y tipos.", true), o("Un párrafo bonito", "La app no puede leer un párrafo con seguridad."), o("Markdown", "Markdown es para que lo lean personas.")] },
  { id: "03-tarea", module: "03", skill: "conectar", pregunta: "Valeria quiere un resumen cada lunes sin pedirlo. ¿Qué capacidad usa?", opciones: [o("Una tarea programada", "Se ejecuta sola a la hora fijada.", true), o("Un artifact", "Un artifact es una pieza que se crea y comparte, no algo que corre solo."), o("Un prompt más largo", "Igual tendría que pedirlo cada lunes.")] },
  { id: "03-agente", module: "03", skill: "ia-producto", pregunta: "¿Qué distingue a un agente de un chat normal?", opciones: [o("Da varios pasos con herramientas hasta lograr un objetivo", "Y debe tener un límite o pedir aprobación.", true), o("Responde más rápido", "La velocidad no lo define."), o("Nunca se equivoca", "Se equivoca como cualquier IA; por eso pide aprobación.")] },
  { id: "06-cond", module: "06", skill: "logica", pregunta: "«Si no hay stock, mostrar: se agotó, elige otro.» ¿Qué es en el flujo?", opciones: [o("La rama ELSE de una condición", "El camino cuando la condición no se cumple.", true), o("Un deploy", "Deploy es publicar."), o("Un token", "Un token es texto para la IA.")] },
  { id: "06-borde", module: "06", skill: "logica", pregunta: "La clienta manda el mismo pedido dos veces. ¿Qué es para el flujo?", opciones: [o("Un caso borde que hay que resolver", "Por ejemplo: «ya recibimos tu pedido, este es tu enlace».", true), o("Un error de la clienta que no importa", "Si no se resuelve, Valeria hornea dos pasteles."), o("Algo que resuelve la IA sola", "El flujo tiene que decir qué pasa.")] },
  { id: "06-vacio", module: "06", skill: "logica", pregunta: "¿Qué pasa si una condición no tiene nada en su ELSE?", opciones: [o("La persona se queda sin respuesta", "Por eso cada ELSE debe decir algo útil.", true), o("La app lo arregla sola", "Las apps hacen solo lo que el flujo dice."), o("Nada, es opcional", "Es justo donde la clienta queda esperando.")] },
];

export const REPASO_IDS = new Set(BANCO.map((b) => b.id));

// Cajas de Leitner: acertar sube de caja (más días hasta la próxima vez); fallar vuelve a la caja 0.
export const INTERVALOS_DIAS = [1, 2, 4, 8, 16];
export const POR_SESION = 6;
