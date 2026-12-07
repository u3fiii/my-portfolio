import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import portfolioDesignEditor from "./src/design-editor/vitePlugin.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioDesignEditor()],
  server: { watch: { ignored: ["**/design-editor/overrides.json", "**/design-editor/overrides.json.*.tmp"] } },
});
