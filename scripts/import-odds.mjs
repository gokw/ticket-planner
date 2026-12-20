// 予想データのスプレッドシートで「アプリ出力」シートをCSVでダウンロードし、
//   npm run odds -- <公演のid> <CSVのパス>      例: npm run odds -- bts-2027 ~/Downloads/out.csv
// で src/data/events/<公演のid>.odds.json を作り直す。
// 公演・席種・先行がすべてそろっているかは、npm test で確かめる。
import { readFileSync, writeFileSync } from "node:fs";

const [id, path] = process.argv.slice(2);
if (!id || !path) throw new Error("使い方: npm run odds -- <公演のid> <CSVのパス>");
if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`公演のidは英小文字・数字・ハイフンだけにしてください: ${id}`);

const parse = (line) =>
  [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).replaceAll('""', '"'));
const [head, ...rows] = readFileSync(path, "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).map(parse);
const col = (name) => {
  const i = head.indexOf(name);
  if (i < 0) throw new Error(`列がありません: ${name}`);
  return i;
};
const [round, show, seat, odds] = ["round_id", "show_id", "seat", "odds"].map(col);

if (rows.length === 0) throw new Error("データの行がありません");
const out = {};
for (const r of rows) {
  const v = Number(r[odds]);
  if (!r[odds] || !(v >= 0 && v < 1)) throw new Error(`oddsが不正です: ${r.join(",")}`);
  ((out[r[round]] ??= {})[r[show]] ??= {})[r[seat].replace("席", "")] = v;
}
writeFileSync(new URL(`../src/data/events/${id}.odds.json`, import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`${rows.length}件を書き出しました`);
