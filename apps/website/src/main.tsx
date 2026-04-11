import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ShakerLoader } from "@/components/shaker-loader";
import "./styles/globals.css";
import { router } from "./router";

createRoot(document.querySelector("#app")!).render(
  <StrictMode>
    <RouterProvider router={router} defaultPendingComponent={() => <ShakerLoader />} />
  </StrictMode>,
);
