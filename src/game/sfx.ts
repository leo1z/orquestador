// Sonidos cortos generados con Web Audio (sin archivos) y vibración breve.
// El sonido empieza apagado; la persona lo enciende y la preferencia queda en su navegador.
import { useSyncExternalStore } from "react";

const KEY = "oia_sonido";
const listeners = new Set<() => void>();

function read(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}

export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* sin almacenamiento: queda solo en memoria */ }
  listeners.forEach((l) => l());
}

export function useSound(): boolean {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, read, () => false);
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let ctx: AudioContext | null = null;
function tone(notes: [freq: number, start: number, dur: number][], type: OscillatorType = "sine", gain = 0.08) {
  if (!read()) return;
  try {
    ctx ??= new AudioContext();
    const t0 = ctx.currentTime;
    for (const [f, s, d] of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + s);
      g.gain.linearRampToValueAtTime(gain, t0 + s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + s);
      o.stop(t0 + s + d + 0.02);
    }
  } catch { /* el navegador no permite audio: se sigue sin sonido */ }
}

function vibrate(ms: number | number[]) {
  if (reduced()) return;
  try { navigator.vibrate?.(ms); } catch { /* sin vibración */ }
}

export const sfx = {
  ok: () => tone([[660, 0, 0.12], [990, 0.08, 0.18]]),
  bad: () => { tone([[220, 0, 0.18]], "triangle", 0.07); vibrate(70); },
  step: () => tone([[523, 0, 0.1], [659, 0.07, 0.1], [784, 0.14, 0.16]]),
  done: () => { tone([[523, 0, 0.14], [659, 0.1, 0.14], [784, 0.2, 0.14], [1047, 0.3, 0.3]]); vibrate([30, 40, 30]); },
};
