# Simulaciones por módulo y ciclo de entrega

Aprobado por Leo el 4 de diciembre de 2026. Fuentes: docs «Simulaciones por habilidad» (claude.ai/artifact/RvD3bfvfZyuJBLfuUjvJxL) y «Ciclo de desarrollo y producción» (claude.ai/artifact/3xMAJuB6AN63DGp77q6A2q).

## Piezas base (`src/sim/`)

Se construyen una vez y se reutilizan. Todas se pausan, avanzan por pasos y se tocan.

| Pieza | Qué hace | Módulos |
| --- | --- | --- |
| `ViajePaquete` | Un dato recorre estaciones y cambia en cada una | 00, 01, 06, 12, 20, 22, 24, mapa de entornos |
| `Capas` | Partes apiladas que se separan al tocar | 12, 14, 24 |
| `AntesDespues` | El mismo resultado con un cambio, con deslizador | 02, 08, 11, 15, 17 |
| `LineaTiempo` | Un proceso que se recorre con el dedo | 16, 22, 25 |
| `Ventana` | Algo que se llena y desborda (contexto, cuota, tiempo) | 01, 07, 15, 26 |
| `LienzoNodos` | Nodos que se arman y se ejecutan paso a paso | 06, 14, 21, 25 |
| `Telefono` | Vista previa del proyecto que reacciona (existe en `sim.tsx`) | 02, 06, 09, 10, 11, 17, 18 |
| `ChatSimulado` | Conversación con IA (existe) | 01, 02, 03, 24 |
| `Diff` | Código antes y después, con líneas tocables | 16, 17, 18, 19 |
| `Consola` | Terminal o consola con errores reales tocables | 18, 19, 22, 23 |
| `TablaViva` | Tabla que se edita y responde a consultas | 13, 28 |
| `Matriz` | Cuadrantes donde se arrastra | 04, 07 |

**Librería de objetos SVG** (mismo trazo): teléfono, navegador, servidor, base de datos, nube, paquete, nodo, llave, candado, campana, documento, carpeta, terminal, agente, gráfica, persona genérica.

**Motores:** Motion + SVG (instalado); React Flow `@xyflow/react` (MIT) para `LienzoNodos`; sql.js y CodeMirror 6 (verificar licencia y peso antes de instalar); API de Gemini con la clave de la persona desde el navegador; repo real en GitHub y deploy real en Cloudflare.

## Ciclo de entrega

Hilo de todo el curso. Se dibuja una vez (mapa de entornos: tu computadora, vista previa, producción) y cada módulo de construir marca dónde está la persona.

| # | Etapa | Herramienta gratis | Módulo |
| --- | --- | --- | --- |
| 1 | Idea | Chat con IA, documentos | 04 a 08 |
| 2 | Prototipo validado con 3 personas | Artifact o canvas | 17 |
| 3 | Local | Editor, terminal, Node, agente de código | 18 |
| 4 | Probar | Pruebas del proyecto | 19 |
| 5 | Vista previa por rama | Cloudflare Previews | 22 |
| 6 | Producción con checklist y rollback | Workers Builds | 22 |
| 7 | Operar: logs, errores, alertas | Workers Logs, PostHog | 23 |
| 8 | Medir: eventos, embudo, conversión | Cloudflare Web Analytics, PostHog | 28 |

**Ciclo de cambio:** pedido → plan → cambio en local → diff → pruebas → vista previa → producción → vigilar. Desde el 19, cada «Construye» lo recorre con un cambio real a la app del caso.

**Plan de medición** (se escribe en el PRD del 08, se usa en el 23 y el 28): pregunta, evento con nombre claro, dónde se dispara, meta y qué no se mide. Nada de datos personales en eventos; analítica sin cookies por defecto.

## Simulación por módulo

| Módulo | Simulación central | Interacción clave | Real |
| --- | --- | --- | --- |
| 00 Orquestador y kit | Un pedido recorre las estaciones del kit | Asignar cada necesidad a su herramienta | Cuentas creadas |
| 01 Cómo funciona una IA | Tokens, probabilidades con temperatura, ventana que expulsa | Mover temperatura, llenar la ventana | Comparar apps |
| 02 Pedirle bien | Prompt de 6 piezas con respuesta en vivo; JSON que rompe el carrito | Activar piezas, arreglar el JSON | — |
| 03 Lo que puedes construir | Escalera de 5 niveles (existe) | Subir de nivel y comparar | Pruebas cortas |
| 04 Problema | Árbol de 5 porqués; matriz de actores | Elegir porqués, arrastrar actores | — |
| 05 Propuesta de valor | Canvas con líneas de encaje que se encienden | Arrastrar dolores y aliviadores | — |
| 06 Lógica y flujos | Pedido que viaja por el flujo (migrar a `LienzoNodos`) | Armar y correr casos raros | — |
| 07 MVP | Matriz valor-esfuerzo y presupuesto que se llena; Given/When/Then ejecutables | Quitar hasta que quepa | — |
| 08 PRD | Requisito vago = 3 apps distintas; editor que subraya lo vago | Reescribir hasta que coincidan | — |
| 09 UX | Recorrido con puntos de fricción; prueba de 5 segundos | Armar wireframe con bloques | — |
| 10 UI | Componentes con estados; contraste en vivo | Llegar a 4.5:1, ordenar jerarquía | — |
| 11 Look and feel | Cambiar un token y ver toda la tienda | Editar la guía JSON | — |
| 12 Web | Viaje de un clic por navegador, DNS y servidor; Network simulada | Cortar internet a propósito | — |
| 13 Datos | Tablas relacionadas; datos duplicados sin ID | Diseñar columnas y consultar | SQL en el navegador |
| 14 Arquitectura | Sistema armado con piezas; carga y fallos | Mover carga, apagar piezas | — |
| 15 Context engineering | Ventana con archivos y puntaje | Arrastrar y quitar archivos | — |
| 16 Git | Árbol de commits, ramas, conflicto, revert, pull request | Commits, rama, conflicto | Repo real |
| 17 Prototipar y construir | Texto contra prototipo; 3 personas simuladas; agente con plan y diff | Validar y pedir cambios | Artifact real |
| 18 Trabajar en local | Tocar un botón ilumina archivo y línea; terminal guiada | Encontrar dónde se cambia el precio, revisar el diff, deshacer | Proyecto corriendo en su computadora |
| 19 Probar y depurar | Consola con error tocable; pruebas como luces | Leer, ubicar, arreglar, volver a correr | Pruebas del proyecto |
| 20 APIs y secretos | Cliente API; webhook como paquete; clave filtrada | Armar llamada; mover la clave a secreto | Llamada a Gemini |
| 21 Automatización | Lienzo de nodos con el dato visible; pedidos simulados que pasan solos | Armar el aviso y romper un nodo | Flujo real |
| 22 Deploy y entornos | Rama, vista previa, merge, build, en línea; build fallido y rollback | Abrir la vista previa en el celular, revertir | Deploy real |
| 23 Operar | Tablero de salud; incidente: pedidos que no llegan → alerta → logs → causa → revertir | Seguir el incidente y escribir la nota | Logs y alerta reales |
| 24 RAG | Fragmentos como puntos; la pregunta trae vecinos; respuesta con cita | Cambiar tamaño de fragmento | Búsqueda real con Gemini |
| 25 Agentes | Pensar, usar herramienta, observar; contador y aprobación; loop sin parada | Dar herramientas y límites | Resumen semanal |
| 26 Evals, costos, seguridad | Calculadora de costo; evals; documento con instrucción escondida | Escribir casos, defender al asistente | — |
| 27 Campaña | Calendario y vista previa en feed | Arrastrar piezas, ajustar tono | — |
| 28 Medir | Embudo del pedido; 10 contra 1000 visitas | Plan de medición e interpretar | Analítica real |

Los retos de fase combinan estas piezas (por ejemplo, F4: 10 pedidos, un aviso que no llega y un deploy que se rompe).
