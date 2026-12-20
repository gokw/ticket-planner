import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** 公演のid。src/data/events/<id>.odds.json があるものを公演とみなす */
const eventIds = readdirSync(new URL("./src/data/events/", import.meta.url))
  .map((f) => f.match(/^(.+)\.odds\.json$/)?.[1])
  .filter((id): id is string => !!id);

/**
 * GitHub Pages はファイルをそのまま配信するので、公演ごとのURL(/ticket-planner/<id>/)で開けるよう、
 * ビルド後に index.html を <id>/index.html にコピーする。どの公演でも中身は同じで、画面側がURLから公演を選ぶ。
 * 404.html は、存在しないURLを開いたときにもアプリを出すためのもの。
 */
function eventPages(): Plugin {
  return {
    name: "event-pages",
    apply: "build",
    closeBundle() {
      const dist = new URL("./dist/", import.meta.url);
      for (const id of eventIds) {
        mkdirSync(new URL(`${id}/`, dist), { recursive: true });
        copyFileSync(new URL("index.html", dist), new URL(`${id}/index.html`, dist));
      }
      copyFileSync(new URL("index.html", dist), new URL("404.html", dist));
    },
  };
}

export default defineConfig({
  // GitHub Pages は https://gokw.github.io/ticket-planner/ で配信されるため、
  // アセットの参照を /ticket-planner/ 起点にする(これが無いと本番で真っ白になる)。
  base: "/ticket-planner/",
  plugins: [react(), tailwindcss(), eventPages()],
});
