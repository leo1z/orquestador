// Habilidades del orquestador (docs/estructura.md). Son las mismas en todos los casos:
// cada pantalla, reto y pregunta de repaso se etiqueta con una de ellas.

export type SkillId =
  | "pedir"
  | "definir"
  | "logica"
  | "experiencia"
  | "datos"
  | "construir"
  | "conectar"
  | "publicar"
  | "entregar"
  | "ia-producto"
  | "lanzar"
  | "verificar";

export interface Skill {
  id: SkillId;
  name: string;
  modules: string[]; // dónde se aprende en el caso A
  example: string; // cómo se ve en la tienda de Valeria
}

export const SKILLS: Skill[] = [
  { id: "pedir", name: "Pedirle bien a una IA", modules: ["01", "02", "15"], example: "Prompt para las descripciones de los pasteles" },
  { id: "definir", name: "Definir el problema", modules: ["04", "05", "07", "08"], example: "Quién pide, qué le duele y qué entra en la v1" },
  { id: "logica", name: "Diseñar la lógica", modules: ["06"], example: "Flujo del pedido con sus casos raros" },
  { id: "experiencia", name: "Diseñar la experiencia", modules: ["09", "10", "11"], example: "Pantallas del catálogo y del pedido" },
  { id: "datos", name: "Modelar datos", modules: ["13"], example: "Tabla de productos y pedidos" },
  { id: "construir", name: "Construir con IA", modules: ["14", "15", "16", "17"], example: "La app hecha con un asistente de código" },
  { id: "conectar", name: "Conectar y automatizar", modules: ["20", "21"], example: "El aviso de pedido nuevo por Telegram" },
  { id: "publicar", name: "Publicar", modules: ["12", "22"], example: "La tienda en línea con su dirección" },
  { id: "entregar", name: "Entregar y operar", modules: ["18", "19", "22", "23"], example: "Un cambio que pasa por local, vista previa y producción, y se vigila" },
  { id: "ia-producto", name: "IA dentro del producto", modules: ["24", "25", "26"], example: "El asistente que responde con el catálogo" },
  { id: "lanzar", name: "Lanzar y medir", modules: ["27", "28"], example: "La campaña y el embudo de la primera semana" },
  // Transversal: cada módulo enseña una forma de comprobar lo que entrega la IA; a fondo en estos.
  { id: "verificar", name: "Verificar y revisar", modules: ["02", "07", "19", "26"], example: "Probar el formulario con datos trampa antes de publicar" },
];

export const SKILL_LEVELS = ["Lo reconozco", "Lo hago con guía", "Lo hago solo", "Lo adapto"] as const;
export type SkillLevel = 1 | 2 | 3 | 4;

export const skillsOfModule = (moduleId: string) => SKILLS.filter((s) => s.modules.includes(moduleId));
