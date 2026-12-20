// 予想データのスプレッドシートで「アプリ出力」シートをCSVでダウンロードし、
//   npm run odds -- <CSVのパス>
// で src/data/events/bts-2027.odds.json を作り直す。
import { readFileSync, writeFileSync } from "node:fs";

const path = process.argv[2];
if (!path) throw new Error("使い方: npm run odds -- <CSVのパス>");

const parse = (line) =>
  [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2]).replaceAll('""', '"'));
const [head, ...rows] = readFileSync(path, "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).map(parse);
const col = (name) => {
  const i = head.indexOf(name);
  if (i < 0) throw new Error(`列がありません: ${name}`);
  return i;
};
const [round, show, seat, odds] = ["round_id", "show_id", "seat", "odds"].map(col);

if (rows.length !== 129) throw new Error(`行数が129ではありません: ${rows.length}`);
const out = {};
for (const r of rows) {
  const v = Number(r[odds]);
  if (!r[odds] || !(v >= 0 && v < 1)) throw new Error(`oddsが不正です: ${r.join(",")}`);
  ((out[r[round]] ??= {})[r[show]] ??= {})[r[seat].replace("席", "")] = v;
}
writeFileSync(new URL("../src/data/events/bts-2027.odds.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`${rows.length}件を書き出しました`);
