// Llamadas a Gemini desde el navegador con la clave de la persona.
// La clave se guarda solo en este navegador (localStorage); nunca pasa por nuestro servidor ni por D1.

const KEY = "oia_gemini_key";
const BASE = "https://generativelanguage.googleapis.com/v1beta";

export const getKey = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export const setKey = (k: string) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } };

export class GeminiError extends Error {}

// Los nombres de modelo cambian seguido; en vez de fijar uno, se elige un Flash disponible para esta clave.
async function pickModel(key: string): Promise<string> {
  const r = await fetch(`${BASE}/models?key=${encodeURIComponent(key)}&pageSize=200`);
  if (!r.ok) throw await toError(r);
  const data = (await r.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
  const usable = (data.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent") && /flash/.test(m.name) && !/(image|tts|live|audio|embedding|thinking|exp)/.test(m.name));
  const pick = usable.find((m) => !/lite/.test(m.name)) ?? usable[0];
  if (!pick) throw new GeminiError("Tu clave no tiene un modelo Flash disponible. Revisa en AI Studio que el proyecto esté en el plan gratis.");
  return pick.name; // "models/…"
}

async function toError(r: Response) {
  if (r.status === 400 || r.status === 401 || r.status === 403) return new GeminiError("La clave no funcionó. Revisa que la copiaste completa (empieza con AIza) o crea otra en AI Studio.");
  if (r.status === 429) return new GeminiError("Llegaste al límite gratis por ahora. Espera un minuto y vuelve a intentar.");
  return new GeminiError(`Gemini respondió con un error (${r.status}). Intenta de nuevo en un momento.`);
}

export async function preguntar(key: string, prompt: string): Promise<{ text: string; model: string }> {
  let model: string;
  try { model = await pickModel(key); } catch (e) { if (e instanceof GeminiError) throw e; throw new GeminiError("No pudimos conectar con Gemini. Revisa tu internet."); }
  const r = await fetch(`${BASE}/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!r.ok) throw await toError(r);
  const data = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new GeminiError("Gemini no devolvió texto esta vez. Vuelve a intentar.");
  return { text, model: model.replace("models/", "") };
}
