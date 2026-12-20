import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // GitHub Pages は https://gokw.github.io/ticket-planner/ で配信されるため、
  // アセットの参照を /ticket-planner/ 起点にする(これが無いと本番で真っ白になる)。
  base: "/ticket-planner/",
  plugins: [react(), tailwindcss()],
});
