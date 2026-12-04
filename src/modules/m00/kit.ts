// Kit base del módulo 00: se deriva de las fichas del taller (shared/tools.ts).

import { TOOLS } from "../../../shared/tools";

export const VERIFIED_ON = "23 de noviembre de 2026";

export interface KitStep { id: string; text: string; security?: "2fa" | "nocard" }

export interface KitTool {
  id: string;
  name: string;
  family: string;
  url: string;
  forWhat: string;
  alternatives: string;
  free: string;
  paid: string;
  payWhen: string;
  steps: KitStep[];
}

export const KIT: KitTool[] = TOOLS.filter((t) => t.inKit).map((t) => ({
  id: t.id,
  name: t.name,
  family: t.family,
  url: t.url,
  forWhat: t.forWhat,
  alternatives: t.alternatives,
  free: t.pricing?.free ?? "",
  paid: t.pricing?.paid ?? "",
  payWhen: t.pricing?.payWhen ?? "",
  steps: t.signup?.steps ?? [],
}));

// Se crean más adelante, en el módulo donde se usan por primera vez.
export const LATER = TOOLS.filter((t) => !t.inKit).map((t) => ({ name: t.name, module: t.opensIn ?? "", forWhat: t.forWhat }))
  .concat([
    { name: "Figma o Excalidraw", module: "09", forWhat: "Wireframes y pantallas" },
    { name: "Canva", module: "11 y 27", forWhat: "Piezas de la marca y la campaña" },
    { name: "Clave de Gemini (AI Studio)", module: "20", forWhat: "Conectar IA a tu app sin pagar" },
  ]);

export const FINAL_CHECK = { id: "nocard", text: "No agregué tarjeta de crédito en ninguna cuenta" };

export const TWO_FA_TOOLS = ["google", "github", "cloudflare"];
