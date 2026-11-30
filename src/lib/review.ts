import { useSyncExternalStore } from "react";

// Modo revisión: para quien arma y afina la academia. Quita los bloqueos de avance
// (completar sin pasar el Check). Vive solo en este navegador.
const KEY = "oia_revision";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setReview(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    /* sin almacenamiento: el modo dura hasta recargar */
  }
  listeners.forEach((l) => l());
}

// Activar con ?revision=1 y desactivar con ?revision=0 en cualquier URL.
const param = new URLSearchParams(window.location.search).get("revision");
if (param === "1" || param === "0") setReview(param === "1");

export function useReview(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => false,
  );
}
