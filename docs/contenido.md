# Criterios de contenido actualizado

Aprobado por Leo el 4 de diciembre de 2026.

## Dos tipos de contenido

- **Duradero:** conceptos que no cambian (token, webhook, flujo con decisiones). Vive en las lecciones.
- **Volátil:** precios, límites gratis, nombres de botones, modelos disponibles, pasos de registro. Vive **solo** en las fichas de herramienta (`shared/tools.ts`); las lecciones las leen de ahí.

## Reglas para cada dato volátil

1. **Fuente primaria:** página oficial (precios, documentación, centro de ayuda). Blogs y reseñas solo como pista.
2. **Fecha de verificación:** cuándo una persona lo comprobó contra la fuente. Editar una coma no la cambia.
3. **Vencimiento por tipo:**

| Tipo | Vence a los |
| --- | --- |
| Precios y límites del plan gratis | 30 días |
| Pasos de registro e interfaz | 60 días |
| Modelos y funciones disponibles | 60 días |
| Conceptos y ejemplos | 365 días |

4. **Visible:** cada ficha muestra «Verificado el [fecha]» con enlace a la fuente.
5. **Chequeo automático:** `npm run check:content` lista datos vencidos y enlaces rotos y corre en el build. Un dato vencido muestra «en revisión».
6. **Ritmo:** revisión mensual (tarea programada) y registro de qué cambió.
7. **Sin capturas reales de otras apps:** se recrea la interfaz de forma simple y se avisa que puede verse distinta.
8. **Enseñar a adaptarse:** todo módulo que usa una herramienta enseña qué hacer si la pantalla cambió (buscar por función, preguntarle a la IA con una captura).

## Forma de una ficha

```ts
{
  id: "sheets",
  name: "Google Sheets",
  family: "datos",
  facts: [
    { text: "Gratis con una cuenta de Google", kind: "precio", source: "https://…", verifiedOn: "2026-12-03" },
  ],
}
```

`kind` decide el vencimiento (`precio`, `interfaz`, `funciones`, `concepto`).
