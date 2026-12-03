import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import type { StepProps } from "../types";
import { Deliverable, Exercise, PairPicker, Quiz, ScenarioList, allRight, chip, type Pair, type QuizItem, type Scenario } from "../shared";
import { KIT, VERIFIED_ON } from "./kit";
import { EMPTY_SETUP, toolReady, type SetupState } from "./Lab";

/* ───────── 1. Concepto ───────── */

const FAMILIES = [
  { name: "Chat con IA", tools: "Claude, ChatGPT, Gemini", job: "Pensar, escribir, investigar y crear piezas pequeñas", ex: "Redactar la descripción de cada pastel" },
  { name: "Construir con IA", tools: "Google AI Studio Build, Claude Code", job: "Convertir lo que describes en una app que funciona", ex: "Crear la primera versión del catálogo" },
  { name: "Diseño", tools: "Figma, Excalidraw, Canva", job: "Dibujar pantallas y piezas antes de construirlas", ex: "Dibujar la pantalla del carrito" },
  { name: "Código y versiones", tools: "GitHub", job: "Guardar cada versión y poder volver atrás", ex: "Recuperar la versión de ayer si algo se rompe" },
  { name: "Deploy", tools: "Cloudflare", job: "Publicar la app en internet con su dirección", ex: "Que el catálogo se abra desde Instagram" },
  { name: "Datos", tools: "Cloudflare D1, Google Sheets", job: "Guardar la información de forma ordenada", ex: "Productos, pedidos y stock" },
  { name: "Automatización", tools: "Make, bot de Telegram", job: "Conectar apps para que algo pase solo", ex: "Avisar al dueño de cada pedido nuevo" },
];

const DIFFS = [
  { name: "Límites de uso", text: "Lo gratis tiene topes por día o por mes. Al llegar, esperas o cambias de herramienta." },
  { name: "Modelos", text: "Los modelos más potentes suelen estar en los planes de pago." },
  { name: "Funciones", text: "Algunas cosas solo existen pagando, como Claude Code o el video en Gemini." },
  { name: "Tus datos", text: "En algunos niveles gratis la empresa puede usar lo que envías para mejorar sus productos. Nada confidencial va ahí." },
];

export function Concepto00() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-6">
      <div className="grid max-w-3xl gap-3">
        <p className="m-0">
          Un <strong>orquestador</strong> no toca todos los instrumentos: decide qué tiene que sonar, quién lo toca y escucha si salió bien.
          En este curso harás lo mismo con herramientas: <strong>decidir qué pedir</strong>, <strong>a qué herramienta</strong> y{" "}
          <strong>verificar lo que vuelve</strong>.
        </p>
        <p className="m-0">No necesitas saber programar todo. Necesitas saber qué herramienta resuelve cada parte del trabajo. Son siete familias; toca cada una.</p>
      </div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {FAMILIES.map((f) => (
          <li key={f.name}>
            <button type="button" onClick={() => setOpen(open === f.name ? null : f.name)} aria-expanded={open === f.name} className="grid min-h-24 w-full content-start gap-1 rounded-[14px] border border-[#cfc9bc] p-4 text-left hover:border-panel-ink">
              <span className="font-display font-bold">{f.name}</span>
              <span className="text-sm">{f.job}</span>
              {open === f.name && (
                <span className="grid gap-1 pt-1 text-sm text-panel-muted">
                  <span>En el kit: {f.tools}</span>
                  <span>En la tienda: {f.ex}</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <section className="grid gap-3">
        <h3 className="m-0 font-display text-lg font-bold">Qué cambia entre gratis y pago</h3>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          {DIFFS.map((d) => (
            <li key={d.name} className="rounded-[14px] bg-panel-sunk p-4 text-sm">
              <strong className="block font-display">{d.name}</strong>
              {d.text}
            </li>
          ))}
        </ul>
        <p className="m-0 rounded-[14px] border-2 border-violet p-4">
          <strong>Regla de oro:</strong> primero gratis y sin tarjeta. Se paga solo cuando el límite gratis te frenó trabajo real dos veces en una
          semana, una suscripción a la vez y mensual.
        </p>
      </section>
    </div>
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
  {
    title: "Dónde llevar los pedidos",
    a: "Valeria anota los pedidos en un chat con la IA y le pregunta cuántos tiene pendientes.",
    b: "Los pedidos van a una hoja o base de datos, y la IA ayuda a leerlos y resumirlos.",
    good: "b",
    why: "Un chat no es una base de datos: se pierde entre conversaciones, no se puede filtrar y la IA puede equivocarse al contar. Cada herramienta hace su parte.",
  },
  {
    title: "Dónde guardar una clave de API",
    a: "Guardarla en el gestor de contraseñas y en los secrets de la plataforma donde se usa.",
    b: "Pegarla en el chat para que la IA la recuerde, o en un archivo del proyecto en GitHub.",
    good: "a",
    why: "Lo que pegas en un chat o subes a GitHub lo puede ver alguien más. Una clave filtrada puede agotar tu cuota o generar cobros.",
  },
  {
    title: "Cuándo pagar",
    a: "Pagar el plan Pro de todo desde el día uno para no tener límites.",
    b: "Usar lo gratis y pagar solo cuando el límite frena trabajo real, una suscripción a la vez y mensual.",
    good: "b",
    why: "Casi todo el curso se hace gratis. Pagar antes de chocar con un límite es gastar en algo que quizá no necesitas.",
  },
];

export function Ejemplos00({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const done = PAIRS.every((_, i) => picks[i] !== undefined);
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 max-w-3xl">En cada par, elige cuál está bien hecho antes de ver por qué.</p>
      <PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} />
    </div>
  );
}

/* ───────── 4. Refuerzo ───────── */

const opt = (text: string, right: boolean, why: string) => ({ text, right, why });

const WHICH: Scenario[] = [
  { q: "La app debe avisar al dueño por Telegram cada vez que entra un pedido.", options: [opt("Claude", false, "Claude puede ayudarte a diseñar el aviso, pero no lo envía solo cada vez."), opt("Make con un bot de Telegram", true, "Automatización: conecta el pedido nuevo con el mensaje."), opt("GitHub", false, "GitHub guarda código; no envía avisos.")] },
  { q: "Necesitas guardar cada versión del código y poder volver a la de ayer.", options: [opt("GitHub", true, "Código y versiones: cada cambio queda en el historial."), opt("Google Drive", false, "Guarda archivos, pero no el historial de cambios del código."), opt("Cloudflare", false, "Cloudflare publica; el historial vive en GitHub.")] },
  { q: "El catálogo necesita una dirección web para ponerla en Instagram.", options: [opt("Canva", false, "Canva hace piezas gráficas, no publica apps."), opt("Cloudflare", true, "Deploy: publica la app con su dirección."), opt("ChatGPT", false, "ChatGPT no publica tu app en internet.")] },
  { q: "Hay que guardar productos, precios, pedidos y stock.", options: [opt("Una base de datos (D1) o una hoja de cálculo", true, "Datos: información ordenada que se puede consultar y filtrar."), opt("Un chat con la IA", false, "Un chat se pierde y no se puede consultar como una tabla."), opt("Figma", false, "Figma es para diseñar pantallas.")] },
  { q: "Quieres investigar precios de la competencia con fuentes.", options: [opt("Deep Research en Gemini o ChatGPT", true, "Investigación profunda: busca, lee varias fuentes y te las cita."), opt("Make", false, "Make conecta apps; no investiga."), opt("GitHub", false, "GitHub no busca información.")] },
  { q: "Antes de construir, quieres dibujar la pantalla del carrito.", options: [opt("Figma o Excalidraw", true, "Diseño: se dibuja antes de construir para equivocarse barato."), opt("Cloudflare", false, "Cloudflare publica lo que ya está construido."), opt("Bot de Telegram", false, "El bot envía mensajes; no dibuja pantallas.")] },
];

const PAY: Scenario[] = [
  { q: "Crear tu cuenta de GitHub y tus repositorios privados.", options: [opt("Gratis", true, "Los repositorios públicos y privados son ilimitados en el plan gratis."), opt("Hay que pagar", false, "No: el plan gratis los incluye.")] },
  { q: "Generar video con Gemini para la campaña.", options: [opt("Gratis", false, "El video en Gemini requiere Google AI Plus o Pro. Gratis puedes preparar el guion y los prompts."), opt("Hay que pagar", true, "Sí: requiere AI Plus o Pro. Por eso en el curso se prepara el guion y se genera solo lo indispensable.")] },
  { q: "Usar Claude Code para construir tu app.", options: [opt("Gratis", false, "Claude Code no está en el plan gratis. La alternativa gratis es Google AI Studio Build."), opt("Hay que pagar", true, "Sí: viene con Claude Pro. Para el curso hay una alternativa gratis: Google AI Studio Build.")] },
  { q: "Publicar tu catálogo con unas 200 visitas al día.", options: [opt("Gratis", true, `Cloudflare Workers da 100,000 solicitudes al día gratis (verificado el ${VERIFIED_ON}).`), opt("Hay que pagar", false, "No: el plan gratis aguanta mucho más que eso.")] },
];

const QUIZ: QuizItem[] = [
  { q: "¿Qué hace un orquestador?", options: ["Programa todo a mano", "Decide qué pedir, a qué herramienta y verifica lo que vuelve", "Usa una sola IA para todo"], right: 1, why: "Orquestar es repartir el trabajo entre herramientas y revisar el resultado." },
  { q: "¿Por qué el gestor de contraseñas se crea primero?", options: ["Porque es el más fácil", "Porque todas las cuentas y claves del curso se guardan ahí desde el inicio", "Porque lo pide GitHub"], right: 1, why: "Si lo creas al final, las contraseñas ya quedaron en otros lados." },
  { q: "En el nivel gratis de la API de Gemini, ¿qué pasa con lo que envías?", options: ["Nadie lo ve nunca", "Google puede usarlo para mejorar sus productos: no envíes nada confidencial", "Se borra al instante"], right: 1, why: "Por eso nada confidencial de clientes ni de la empresa va por el nivel gratis." },
  { q: "¿Qué pasa si vinculas facturación al proyecto de tu clave de Gemini?", options: ["Nada cambia", "Se apaga el nivel gratis y cada uso se cobra", "Te dan más funciones gratis"], right: 1, why: "Por eso el reto pide no agregar tarjeta donde no se pide." },
];

export function Refuerzo00({ onReady }: StepProps) {
  const [which, setWhich] = useState<Record<number, number>>({});
  const [pay, setPay] = useState<Record<number, number>>({});
  const [quizOk, setQuizOk] = useState(false);
  const all = allRight(WHICH, which) && allRight(PAY, pay) && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm text-panel-muted">Situaciones de la tienda. El último ejercicio es el check: con 3 de 4 correctas cierras el Refuerzo.</p>
      <Exercise n={1} title="¿Qué herramienta usarías?" ok={allRight(WHICH, which)}>
        <ScenarioList items={WHICH} picks={which} setPicks={setWhich} />
      </Exercise>
      <Exercise n={2} title="¿Gratis o hay que pagar?" ok={allRight(PAY, pay)}>
        <ScenarioList items={PAY} picks={pay} setPicks={setPay} />
      </Exercise>
      <Exercise n={3} title="Check" ok={quizOk}>
        <Quiz items={QUIZ} pass={3} onResult={setQuizOk} />
      </Exercise>
    </div>
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const NEEDS = [
  { need: "Escribir descripciones de productos y mensajes", options: ["Claude", "ChatGPT", "Gemini"], rec: "Cualquiera de las tres", why: "Las tres lo hacen bien; usa la que te dé mejores resultados y reparte límites." },
  { need: "Guardar el código de la app", options: ["GitHub", "Google Drive", "Claude"], rec: "GitHub", why: "Guarda el historial y se conecta con Cloudflare para publicar." },
  { need: "Publicar el catálogo en internet", options: ["Cloudflare", "Canva", "Make"], rec: "Cloudflare", why: "Gratis, sin tarjeta y es lo que usa esta academia." },
  { need: "Guardar productos, pedidos y stock", options: ["Cloudflare D1", "Google Sheets", "Un chat con la IA"], rec: "Cloudflare D1", why: "Vive junto a tu app en Cloudflare. Sheets sirve para empezar; un chat no." },
  { need: "Avisar al dueño de cada pedido", options: ["Make + bot de Telegram", "Correo manual", "GitHub"], rec: "Make + bot de Telegram", why: "Gratis y automático: lo armas en el módulo 20." },
  { need: "Dibujar las pantallas", options: ["Figma", "Excalidraw", "Papel"], rec: "Figma o Excalidraw", why: "Figma para pantallas detalladas, Excalidraw para bocetos rápidos." },
  { need: "Piezas para Instagram y la campaña", options: ["Canva", "Figma", "Gemini (imágenes)"], rec: "Canva, con imágenes de Gemini", why: "Canva compone con tu tipografía real; Gemini genera imágenes gratis." },
];

export function Aplicar00({ me, onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [setup, setSetup] = useState<SetupState>(EMPTY_SETUP);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getLab<SetupState>("00").then(({ state }) => state && setSetup({ ...EMPTY_SETUP, ...state }), () => undefined);
  }, []);

  const business = me.personalization.who ? me.personalization.who.split(/[.\n,]/)[0] : "mi emprendimiento";
  const complete = NEEDS.every((_, i) => picks[i]);
  useEffect(() => onReady?.(saved && complete), [saved, complete]); // eslint-disable-line react-hooks/exhaustive-deps

  const md = useMemo(() => {
    const rows = NEEDS.map((n, i) => `| ${n.need} | ${picks[i] ?? "(falta elegir)"} | ${n.rec} |`);
    return [
      `# Mi kit · ${business}`,
      "",
      "Módulo 00 · El orquestador y el kit gratis",
      "",
      "## Qué herramienta para qué",
      "| Necesidad | Elegí | Recomendada |",
      "| --- | --- | --- |",
      ...rows,
      "",
      "## Cuentas del kit base",
      ...KIT.map((t) => `- ${toolReady(t, setup) ? "[x]" : "[ ]"} ${t.name}`),
      `- ${setup.noCard ? "[x]" : "[ ]"} Sin tarjeta de crédito agregada`,
      "",
      "## Antes de pagar",
      "Pago solo cuando el límite gratis frene trabajo real dos veces en una semana, una suscripción a la vez y mensual.",
      "",
      `Planes verificados el ${VERIFIED_ON}.`,
    ].join("\n");
  }, [picks, setup, business]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <p className="m-0">Arma el kit de tu emprendimiento: para cada necesidad del negocio, elige con qué la vas a resolver.</p>
        <ol className="m-0 grid list-none gap-3 p-0">
          {NEEDS.map((n, i) => (
            <li key={n.need} className="grid gap-2 rounded-[14px] bg-panel-sunk p-3">
              <p className="m-0 text-sm font-bold">{n.need}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={n.need}>
                {n.options.map((o) => (
                  <button key={o} type="button" aria-pressed={picks[i] === o} onClick={() => { setPicks({ ...picks, [i]: o }); setSaved(false); }} className={chip(picks[i] === o)}>{o}</button>
                ))}
              </div>
              {picks[i] && <p className="m-0 text-sm text-panel-muted">Recomendada: <strong className="text-panel-ink">{n.rec}</strong>. {n.why}</p>}
            </li>
          ))}
        </ol>
        {!complete && <p className="m-0 text-sm text-coral-ink">Elige una herramienta para cada necesidad.</p>}
      </div>
      <Deliverable moduleId="00" filename="00-mi-kit.md" md={md} onSaved={() => setSaved(true)} />
    </div>
  );
}
