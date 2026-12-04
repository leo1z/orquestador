import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Aviso, ChatSimulado, EncuentraElError, SoltarEn, Telefono, type Fragmento } from "../../components/sim";
import type { StepProps } from "../types";
import { Deliverable, PairPicker, Quiz, ScenarioList, allRight, chip, type Pair, type QuizItem, type Scenario } from "../shared";
import { KIT, VERIFIED_ON } from "./kit";
import { Secuencia } from "../../game/Secuencia";
import { Respuesta } from "../../game/Respuesta";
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

const SLOTS = [
  { id: "deploy", family: "Deploy", need: "Que el catálogo tenga una dirección web", piece: () => <div className="rounded-full bg-panel px-3 py-1 font-mono text-[11px]">reposteria-valeria.workers.dev</div> },
  { id: "design", family: "Diseño", need: "Cómo se ve cada pantalla", piece: () => <div className="grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-6 rounded-[4px] border border-dashed border-panel-muted" />)}</div> },
  { id: "chat", family: "Chat con IA", need: "La descripción de cada pastel", piece: () => <p className="m-0 text-[11px]">«Chocolate intenso, húmedo, con ganache brillante.»</p> },
  { id: "data", family: "Datos", need: "Guardar productos, pedidos y stock", piece: () => <div className="grid gap-0.5 font-mono text-[10px]"><span>Tres leches · stock 4</span><span>Fresa · stock 0</span></div> },
  { id: "build", family: "Construir con IA", need: "Que la app funcione de verdad", piece: () => <span className="rounded-full bg-violet px-3 py-1 text-[11px] font-bold text-on-violet">Pedir ahora</span> },
  { id: "auto", family: "Automatización", need: "Avisarle al dueño de cada pedido", piece: () => <Aviso from="Telegram">Nuevo pedido de Ana</Aviso> },
  { id: "code", family: "Código y versiones", need: "Volver a la versión de ayer si algo se rompe", piece: () => <span className="font-mono text-[10px]">v12 · ayer 18:40 ↺</span> },
];

export function Concepto00() {
  const [sel, setSel] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<{ text: string; ok: boolean; slot?: string } | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const fam = FAMILIES.find((f) => f.name === sel);
  const count = Object.keys(placed).length;

  function place(slotId: string) {
    const slot = SLOTS.find((x) => x.id === slotId)!;
    if (placed[slotId] || !sel) return;
    if (slot.family === sel) {
      setPlaced({ ...placed, [slotId]: true });
      const f = FAMILIES.find((x) => x.name === sel)!;
      setMsg({ ok: true, text: `${sel}: ${f.job}. En el kit: ${f.tools}.` });
      setSel(null);
    } else {
      setShake(slotId);
      window.setTimeout(() => setShake(null), 320);
      setMsg({ ok: false, text: `${sel} no resuelve «${slot.need.toLowerCase()}». ${fam ? `${sel} sirve para: ${fam.job.toLowerCase()}.` : ""}` });
    }
  }

  const juego = (
    <div className="grid gap-6">
      <div className="grid max-w-3xl gap-3">
        <p className="m-0">
          Un <strong>orquestador</strong> no toca todos los instrumentos: decide qué tiene que sonar, quién lo toca y escucha si salió bien.
          En este curso harás lo mismo con herramientas: <strong>decidir qué pedir</strong>, <strong>a qué herramienta</strong> y <strong>verificar lo que vuelve</strong>.
        </p>
        <p className="m-0"><strong>Arma la tienda de Valeria:</strong> elige una familia de herramientas y tócale el lugar del teléfono que resuelve. Cada pieza correcta aparece en la tienda.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid content-start gap-4">
          <div>
            <p className="m-0 mb-2 text-sm font-bold">1 · Elige una familia <span className="font-normal text-panel-muted">({count} de {SLOTS.length} piezas)</span></p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Familias de herramientas">
              {FAMILIES.map((f) => {
                const used = SLOTS.some((x) => x.family === f.name && placed[x.id]);
                return (
                  <button key={f.name} type="button" disabled={used} aria-pressed={sel === f.name} onClick={() => setSel(f.name)} className={`${chip(sel === f.name)} disabled:cursor-default disabled:opacity-40`}>
                    {used ? "✓ " : ""}{f.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="m-0 mb-2 text-sm font-bold">2 · Toca qué resuelve en la tienda</p>
            <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
              {SLOTS.map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => place(x.id)}
                    disabled={!!placed[x.id]}
                    className={`min-h-11 w-full rounded-[14px] border-2 px-3 py-2 text-left text-sm ${placed[x.id] ? "border-violet bg-panel text-violet-deep" : sel ? "border-dashed border-panel-ink" : "border-dashed border-[#cfc9bc]"} ${shake === x.id ? "anim-nudge" : ""}`}
                  >
                    {placed[x.id] ? `✓ ${x.need} · ${x.family}` : x.need}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {msg && <Respuesta key={msg.text} ok={msg.ok} title={msg.ok ? "Encaja" : "Ahí no va"}>{msg.text}</Respuesta>}
          {count === SLOTS.length && <p className="anim-enter m-0 rounded-[14px] border-2 border-violet p-3 text-sm">La tienda está completa y ninguna herramienta la hizo sola: cada una resolvió su parte. Eso es orquestar.</p>}
        </div>
        <Telefono label={`La tienda de Valeria · ${count} de ${SLOTS.length} piezas`}>
          {SLOTS.map((x) => (
            <div key={x.id} className={`grid min-h-8 items-center rounded-[8px] px-2 ${placed[x.id] ? "anim-pop" : "border border-dashed border-[#d6cfc0]"}`}>
              {placed[x.id] ? x.piece() : <span className="text-[10px] text-panel-muted">{x.need}</span>}
            </div>
          ))}
        </Telefono>
      </div>
    </div>
  );
  const pago = (
      <section className="grid gap-3">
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
  );
  return (
    <Secuencia
      cards={[
        { title: "Arma la tienda de Valeria", content: juego, ready: count === SLOTS.length, hint: `Coloca las ${SLOTS.length} piezas en la tienda para seguir.` },
        { title: "Qué cambia entre gratis y pago", content: pago },
      ]}
    />
  );
}

/* ───────── 2. Ejemplos ───────── */

const PAIRS: Pair[] = [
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

const PEDIDOS = [
  ["Ana", "Pendiente"], ["Luis", "Entregado"], ["Marta", "Pendiente"], ["Sofía", "Pendiente"], ["Carlos", "Pendiente"], ["Elena", "Entregado"],
  ["José", "Pendiente"], ["Rita", "Pendiente"], ["Pedro", "Pendiente"], ["Lucía", "Pendiente"], ["Diego", "Pendiente"], ["Nora", "Pendiente"],
] as const;

function ChatVsHoja({ onDone }: { onDone: () => void }) {
  const [asked, setAsked] = useState(false);
  const [counted, setCounted] = useState(false);
  const [trust, setTrust] = useState<"chat" | "hoja" | null>(null);
  const pending = PEDIDOS.filter((p) => p[1] === "Pendiente").length;
  return (
    <section className="grid gap-3 rounded-[14px] bg-panel-sunk p-4">
      <h3 className="m-0 font-display text-base font-bold">Dónde llevar los pedidos: compruébalo</h3>
      <p className="m-0 text-sm">Valeria pegó sus 12 pedidos de la semana en un chat y también los tiene en una hoja. Pregúntale a la IA y cuenta en la hoja.</p>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="grid content-start gap-2">
          <ChatSimulado title="Chat con la IA" runKey={asked} messages={asked ? [{ from: "user", text: "¿Cuántos pedidos pendientes tengo?" }, { from: "ia", text: "Tienes 9 pedidos pendientes." }] : [{ from: "ia", text: "Ya leí tus 12 pedidos. ¿Qué necesitas?" }]} />
          <button type="button" disabled={asked} onClick={() => setAsked(true)} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold disabled:opacity-40">Preguntar a la IA</button>
        </div>
        <div className="grid content-start gap-2">
          <div className="overflow-hidden rounded-[14px] border border-[#cfc9bc] bg-panel">
            <p className="m-0 border-b border-[#d6cfc0] px-3 py-2 font-mono text-[11px] uppercase text-panel-muted">Hoja · Pedidos</p>
            <ol className="m-0 grid list-none grid-cols-2 gap-px bg-[#e3ddd0] p-0 text-xs">
              {PEDIDOS.map(([n, e], i) => (
                <li key={n} className={`flex justify-between px-2 py-1 ${counted && e === "Pendiente" ? "anim-pop bg-violet-deep text-on-violet" : "bg-panel"}`} style={counted ? { animationDelay: `${i * 40}ms` } : undefined}>
                  <span>{n}</span><span>{e}</span>
                </li>
              ))}
            </ol>
          </div>
          <button type="button" disabled={counted} onClick={() => setCounted(true)} className="min-h-11 w-fit rounded-full border-2 border-panel-ink px-4 text-sm font-bold disabled:opacity-40">Filtrar pendientes en la hoja</button>
          {counted && <p className="anim-enter m-0 text-sm font-bold">La hoja cuenta {pending} pendientes.</p>}
        </div>
      </div>
      {asked && counted && (
        <div className="anim-enter grid gap-2">
          <p className="m-0 text-sm font-bold">¿A cuál le crees para planear la producción de mañana?</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="¿A cuál le crees?">
            {(["chat", "hoja"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={trust === k} onClick={() => { setTrust(k); if (k === "hoja") onDone(); }} className={chip(trust === k)}>{k === "chat" ? "A la IA: 9" : `A la hoja: ${pending}`}</button>
            ))}
          </div>
          {trust && (
            <Respuesta key={trust} ok={trust === "hoja"}>
              La IA contó mal y lo dijo con total seguridad. Una hoja o base de datos guarda y cuenta; la IA ayuda a leer y resumir. Cada herramienta hace su parte.
            </Respuesta>
          )}
        </div>
      )}
    </section>
  );
}

const SETUP_VALERIA: Fragmento[] = [
  { text: "Valeria creó sus cuentas de Claude, GitHub y Cloudflare " },
  { text: "con la misma contraseña, «valeria2026», ", why: "Una contraseña repetida abre todas tus cuentas si se filtra una. Cada cuenta lleva la suya, guardada en el gestor." },
  { text: "y las anotó en su gestor. " },
  { text: "No activó la verificación en dos pasos ", why: "Sin verificación en dos pasos, basta con la contraseña para entrar. Va en Google, GitHub y Cloudflare." },
  { text: "porque le daba pereza. Para no perder la clave de Gemini, " },
  { text: "la pegó en un chat con la IA, ", why: "Lo que pegas en un chat puede quedar guardado y verse. Las claves van en el gestor y en los secrets de la plataforma." },
  { text: "y para que todo funcionara mejor " },
  { text: "agregó su tarjeta en Google AI Studio.", why: "Vincular facturación apaga el nivel gratis de Gemini: desde ahí cada uso se cobra." },
];

export function Ejemplos00({ onReady }: StepProps) {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [found, setFound] = useState<number[]>([]);
  const [simOk, setSimOk] = useState(false);
  const done = simOk && PAIRS.every((_, i) => picks[i] !== undefined) && found.length === SETUP_VALERIA.filter((f) => f.why).length;
  useEffect(() => onReady?.(done), [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const nErr = SETUP_VALERIA.filter((f) => f.why).length;
  return (
    <Secuencia
      cards={[
        { title: "¿A quién le crees: a la IA o a la hoja?", content: <ChatVsHoja onDone={() => setSimOk(true)} />, ready: simOk, hint: "Pregunta, filtra y elige a cuál le crees." },
        {
          title: "Encuentra los errores en el setup de Valeria",
          ready: found.length === nErr,
          hint: `Te faltan ${nErr - found.length} errores por encontrar.`,
          content: (
            <section className="grid gap-3">
              <p className="m-0 text-sm">Toca las partes de la historia que ponen en riesgo sus cuentas o su dinero. Hay {nErr}.</p>
              <EncuentraElError label="Setup de Valeria" parts={SETUP_VALERIA} found={found} onFind={(i) => setFound([...found, i])} />
            </section>
          ),
        },
        {
          title: "¿Cuál está bien hecho?",
          ready: PAIRS.every((_, i) => picks[i] !== undefined),
          hint: "Elige en cada par.",
          content: <><p className="m-0">Elige antes de ver por qué.</p><PairPicker pairs={PAIRS} picks={picks} setPicks={setPicks} /></>,
        },
      ]}
    />
  );
}

/* ───────── 4. Refuerzo ───────── */

const opt = (text: string, right: boolean, why: string) => ({ text, right, why });

const DISPATCH_ZONES = [
  { id: "auto", label: "Make + Telegram" },
  { id: "github", label: "GitHub" },
  { id: "cf", label: "Cloudflare" },
  { id: "data", label: "Base de datos u hoja" },
  { id: "research", label: "Deep Research" },
  { id: "design", label: "Figma o Excalidraw" },
];
const DISPATCH = [
  { id: "d1", text: "Avisar al dueño por Telegram de cada pedido", zone: "auto", why: "Automatización: conecta el pedido nuevo con el mensaje." },
  { id: "d2", text: "Volver a la versión de ayer del código", zone: "github", why: "Código y versiones: cada cambio queda en el historial." },
  { id: "d3", text: "Que el catálogo tenga dirección web", zone: "cf", why: "Deploy: publica la app con su dirección." },
  { id: "d4", text: "Guardar productos, precios y stock", zone: "data", why: "Datos: información ordenada que se puede consultar." },
  { id: "d5", text: "Investigar precios de la competencia con fuentes", zone: "research", why: "Lee muchas fuentes y te las cita." },
  { id: "d6", text: "Dibujar la pantalla del carrito antes de construirla", zone: "design", why: "Se dibuja antes de construir para equivocarse barato." },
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
  const [which, setWhich] = useState<Record<string, string>>({});
  const [pay, setPay] = useState<Record<number, number>>({});
  const [quizOk, setQuizOk] = useState(false);
  const dispatchOk = DISPATCH.every((d) => which[d.id] === d.zone);
  const all = dispatchOk && allRight(PAY, pay) && quizOk;
  useEffect(() => onReady?.(all), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Secuencia
      cards={[
        {
          title: "Despacho: ¿qué herramienta lo resuelve?",
          ready: dispatchOk,
          hint: "Lleva cada encargo a su herramienta.",
          content: (
            <>
              <p className="m-0 text-sm">Llegan 6 encargos a la tienda. Arrastra cada uno a la herramienta que lo resuelve, o tócalo y luego toca la herramienta.</p>
              <SoltarEn label="Despacho de encargos" items={DISPATCH} zones={DISPATCH_ZONES} placed={which} onPlace={(id, z) => setWhich({ ...which, [id]: z })} />
            </>
          ),
        },
        { title: "¿Gratis o hay que pagar?", ready: allRight(PAY, pay), hint: "Resuelve las 4 situaciones.", content: <ScenarioList items={PAY} picks={pay} setPicks={setPay} /> },
        { title: "Check: 3 de 4 para cerrar", ready: quizOk, hint: "Aprueba el check con 3 de 4.", content: <Quiz items={QUIZ} pass={3} onResult={setQuizOk} /> },
      ]}
    />
  );
}

/* ───────── 5. Aplicar al caso ───────── */

const NEEDS = [
  { need: "Escribir descripciones de productos y mensajes", options: ["Claude", "ChatGPT", "Gemini"], rec: "Cualquiera de las tres", why: "Las tres lo hacen bien; usa la que te dé mejores resultados y reparte límites." },
  { need: "Guardar el código de la app", options: ["GitHub", "Google Drive", "Claude"], rec: "GitHub", why: "Guarda el historial y se conecta con Cloudflare para publicar." },
  { need: "Publicar el catálogo en internet", options: ["Cloudflare", "Canva", "Make"], rec: "Cloudflare", why: "Gratis, sin tarjeta y es lo que usa esta academia." },
  { need: "Guardar productos, pedidos y stock", options: ["Cloudflare D1", "Google Sheets", "Un chat con la IA"], rec: "Cloudflare D1", why: "Vive junto a tu app en Cloudflare. Sheets sirve para empezar; un chat no." },
  { need: "Avisar al dueño de cada pedido", options: ["Make + bot de Telegram", "Correo manual", "GitHub"], rec: "Make + bot de Telegram", why: "Gratis y automático: lo armas en el módulo 21." },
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
