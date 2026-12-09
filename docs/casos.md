# Casos

Los 8 casos del Brief (`docs/brief.md`) y lo que cada uno necesita para abrirse. El contenido que ve la persona (explicación, lienzo y piezas de «tu proyecto») vive en `CASES` de `shared/content.ts`; lo que produce en cada módulo, en `docs/mapa.md`.

| # | Caso | Nivel | Estado | Contenido en `content.ts` | Datos |
| --- | --- | --- | --- | --- | --- |
| 1 | Landing page: pedidos de Navidad de Valeria | Inicial | Piloto, abierto | Explicación, lienzo y proyecto | Reales del negocio, sin datos sensibles de clientes más allá de nombre y contacto |
| 2 | Automatización: citas de una clínica dental | Inicial | En preparación | Resumen | Solo pacientes inventados mientras se use IA gratis |
| 3 | Website: restaurante familiar | Inicial | En preparación | Resumen | Reales del negocio |
| 4 | Dashboard: ventas de una marca de ropa | Intermedio | En preparación | Resumen | Hoja de ventas de ejemplo o propia sin datos de clientes |
| 5 | Web app: la repostería de Valeria crece | Intermedio | En preparación | Explicación, lienzo y proyecto (venían del antiguo caso A) | Reales del negocio; login y pagos con servicios gestionados |
| 6 | App para celular: gastos con foto del recibo | Avanzado | En preparación | Resumen | Recibos de ejemplo con IA gratis; los datos propios no salen del celular |
| 7 | Agente IA: atención de una ferretería | Avanzado | En preparación | Resumen | Documentos e inventario de ejemplo; el agente solo lee |
| 8 | Juego: puesto de baleadas | Avanzado | En preparación | Resumen | Inventados |

## Qué necesita un caso para abrirse

1. Explicación (`brief`), lienzo (`canvas`) y piezas de «tu proyecto» (`project`) en `shared/content.ts`.
2. Su ruta núcleo y sus horas en `docs/mapa.md`.
3. Sus giros con ficha en `docs/modulos/NN.md`.
4. La revisión de datos y privacidad de la tabla de arriba aplicada a su lienzo y sus datos de ejemplo.
5. Probado de punta a punta en su ruta núcleo por una persona nueva.

## Cómo se abren para la persona

La persona elige por cuál caso inicial empezar. Los intermedios se abren al terminar un caso inicial y los avanzados al terminar uno intermedio (decisión de Leo, 9 dic 2026). Dentro de un caso nada se bloquea.

Las personas que tenían guardado el caso A (antes del 9 dic 2026) pasan al caso 1: es el mismo negocio de Valeria.
