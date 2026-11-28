import type { ComponentType } from "react";
import type { Me } from "../lib/api";
import type { Character } from "../components/ui";

export interface StepProps {
  me: Me;
  // Cada paso avisa si ya cumplió lo suyo; el Check lo usa para habilitar "Completar módulo".
  onReady?: (ready: boolean) => void;
}

export interface ModuleStep {
  Component: ComponentType<StepProps>;
  // Personaje de la pantalla (máximo uno). Se omite cuando el paso ya trae el suyo, como el lab.
  guide?: { character: Character; alt: string; text: string };
  // Qué falta para avanzar, cuando el paso no está listo.
  notReady?: string;
}

export type ModuleDef = [ModuleStep, ModuleStep, ModuleStep, ModuleStep, ModuleStep];
