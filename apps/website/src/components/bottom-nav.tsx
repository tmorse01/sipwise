import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, Search, Wine } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/my-bar", label: "My Bar", icon: Wine },
  { to: "/favorites", label: "Favorites", icon: Heart },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      aria-label="Main"
      className={cn(
        "border-border bg-card/80 text-card-foreground fixed z-50 flex shadow-[0_-8px_32px_rgb(0_0_0/0.45)] backdrop-blur-xl",
        "right-0 bottom-0 left-0 h-14 items-stretch justify-around border-t px-2 pb-[env(safe-area-inset-bottom)]",
        "lg:top-0 lg:right-auto lg:bottom-0 lg:h-svh lg:w-56 lg:flex-col lg:items-stretch lg:justify-start lg:gap-0.5 lg:border-t-0 lg:border-r lg:px-3 lg:py-5 lg:pb-6",
      )}
    >
      <div className="hidden shrink-0 lg:block lg:px-1 lg:pb-4">
        <p className="text-primary text-xs font-semibold tracking-widest uppercase">Sipwise</p>
      </div>
      {items.map(({ to, label, icon: Icon }) => {
        const active =
          to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
        return (
          <Link
            key={to}
            to={to}
            className={cn(
              "text-card-foreground/70 hover:text-card-foreground flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.65rem] font-medium transition-colors",
              "lg:flex-none lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:py-2.5 lg:text-sm",
              active && "text-primary hover:text-primary lg:bg-primary/12",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
