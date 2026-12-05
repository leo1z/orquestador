import { useCallback, useEffect, useState } from "react";
import { api, type Me } from "./lib/api";
import { usePath } from "./lib/router";
import { Guide, Shell } from "./components/ui";
import { Inicio } from "./pages/Inicio";
import { Caso } from "./pages/Caso";
import { Modulo } from "./pages/Modulo";
import { Expediente } from "./pages/Expediente";
import { Repaso, RepasoSesion } from "./pages/Repaso";
import { SKILLS, type SkillId } from "../shared/skills";
import { Base } from "./pages/Base";
import { Taller, TallerHerramienta } from "./pages/Taller";

export function App() {
  const path = usePath();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.me().then(setMe, (e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  if (error) {
    return (
      <Shell>
        <div className="mx-auto max-w-3xl">
          <Guide character="estrellado" alt="Astronauta de Antimateria estrellándose">
            No pudimos cargar tu progreso: {error}. Recarga la página.
          </Guide>
        </div>
      </Shell>
    );
  }
  if (!me) return <Shell><p className="eyebrow text-ink-muted">Cargando tu misión…</p></Shell>;

  const moduleMatch = path.match(/^\/modulo\/(\d{2})$/);
  let page;
  if (path === "/caso") page = <Caso me={me} onSaved={load} />;
  else if (path === "/expediente") page = <Expediente me={me} />;
  else if (path === "/base") return <Shell bare><Base /></Shell>;
  else if (path === "/repaso/hoy") return <Shell bare><RepasoSesion me={me} /></Shell>;
  else if (path.startsWith("/repaso/habilidad/") && SKILLS.some((s) => s.id === path.slice(18))) return <Shell bare><RepasoSesion key={path} me={me} skill={path.slice(18) as SkillId} /></Shell>;
  else if (path === "/repaso") page = <Repaso me={me} />;
  else if (path === "/taller") page = <Taller />;
  else if (path.startsWith("/taller/")) page = <TallerHerramienta id={path.slice(8)} />;
  else if (moduleMatch) return <Shell bare><Modulo key={moduleMatch[1]} me={me} id={moduleMatch[1]} onChange={load} /></Shell>;
  else page = <Inicio me={me} />;

  return <Shell>{page}</Shell>;
}
