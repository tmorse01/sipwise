import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/globals.css";

createRoot(document.querySelector("#app")!).render(
  <StrictMode>
    <div className="flex min-h-svh flex-col items-center justify-center gap-2 p-8 text-center">
      <p className="text-lg font-medium text-foreground">SIPWISE</p>
      <p className="text-muted-foreground text-sm">
        Tailwind v4 + shadcn theme (manual setup) is wired.
      </p>
    </div>
  </StrictMode>,
);
