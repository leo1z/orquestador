import { setReview, useReview } from "../lib/review";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { navigate, usePath } from "../lib/router";
import { Icon } from "../game/Icon";

export function Link({ href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-full border-b-4 border-violet-deep bg-violet px-5 text-sm font-bold text-on-violet transition-[transform,filter] duration-100 hover:brightness-110 active:translate-y-0.5 active:border-b-2 disabled:opacity-50";
export const btnSecondary =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong px-5 text-sm text-ink transition hover:border-ink";

// Los personajes de Antimateria tienen un rol fijo (ver docs/diseno.md).
export type Character =
  | "lupa" | "senala" | "senala-arriba" | "pensativo" | "corazon" | "capa" | "capa-arriba"
  | "estrellado" | "frontal" | "snack" | "sentado";

export function Guide({ character, alt, children }: { character: Character; alt: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[88px_1fr] items-center gap-4 rounded-[22px] border border-line bg-space-900 p-4">
      <img src={`/characters/${character}.webp`} alt={alt} className="h-28 w-full object-contain" />
      <div className="font-display text-base leading-snug">{children}</div>
    </div>
  );
}

const NAV = [
  { href: "/", label: "Camino", icon: "camino" },
  { href: "/repaso", label: "Repaso", icon: "repaso" },
  { href: "/taller", label: "Taller", icon: "taller" },
  { href: "/expediente", label: "Expediente", icon: "carpeta" },
] as const;

// Navegación de 4 destinos (docs/estructura.md): arriba en computadora, barra inferior en celular.
// `bare` es para las lecciones: pantalla completa, sin logo ni menú.
export function Shell({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const review = useReview();
  const path = usePath();
  const active = (href: string) => (href === "/" ? path === "/" || path === "/caso" : path.startsWith(href));
  if (bare) return <main className="min-h-screen px-4 pt-3 md:px-10 md:pt-6">{children}</main>;
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-5">
        <Link href="/" className="font-display text-lg font-bold text-ink no-underline">
          Orquestador <span className="text-violet-text">IA 101</span>
        </Link>
        <nav aria-label="Principal" className="hidden gap-1 text-sm lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-full px-4 no-underline ${active(n.href) ? "bg-space-900 text-ink" : "text-ink-muted hover:text-ink"}`}>
              <Icon name={n.icon} className="size-4" />{n.label}
            </Link>
          ))}
        </nav>
        {review && (
          <button type="button" onClick={() => setReview(false)} className="min-h-11 rounded-full border border-violet px-3 text-sm text-violet-text" title="Salir del modo revisión">
            Revisión · salir
          </button>
        )}
      </header>
      <main className="px-5 pb-28 md:px-10 lg:pb-16">{children}</main>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-space-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}
            className={`grid min-h-15 place-items-center gap-0.5 py-2 text-[11px] no-underline ${active(n.href) ? "text-violet-text" : "text-ink-muted"}`}>
            <Icon name={n.icon} className="size-6" />
            <span className={active(n.href) ? "font-bold" : ""}>{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
