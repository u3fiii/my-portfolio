import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { Click } from "@animate-ui/react/primitives/effects/click";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Click variant="crosshair" color="var(--color-zinc-900)" size={48} duration={400}>
      <App />
    </Click>
  </StrictMode>,
);
