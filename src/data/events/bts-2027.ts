import type { LiveEvent, Odds, SeatId } from "../types";
import odds from "./bts-2027.odds.json";

const SAPPORO: SeatId[] = ["VVIP", "VIP", "SS", "S"];
const TOKYO: SeatId[] = [...SAPPORO, "A"];
const DOME = "大和ハウス プレミストドーム";
const KOKURITSU = "MUFGスタジアム（国立競技場）";

// 日程・料金・申込ルールは公式ページ(officialUrl)で確認したもの。
// odds は予想データのスプレッドシート「アプリ出力」から書き出した独自予想。
export const bts2027: LiveEvent = {
  id: "bts-2027",
  artist: "BTS",
  title: "BTS WORLD TOUR 'ARIRANG' IN JAPAN",
  fan: { call: "ARMYのための、申込作戦会議。", wish: "会場で会えますように。", cheer: "보라해", cheerLang: "ko" },
  // BTSの公式なHEXコードは発表されていない。ファンの間で「bangtan」の色として使われる紫と、ラベンダーを使う
  theme: {
    deep: "#52268E",
    glow: "#CBBDDD",
    accent: "#977CBB",
    ink: "#241a35",
    sub: "#63557a",
    line: "#ddd2ec",
    paper: "#f7f3fc",
    // 7人を表す7つの灯り
    lights: [[6, 62], [20, 34], [35, 52], [50, 24], [65, 52], [80, 34], [94, 62]],
  },
  officialUrl: "https://hybejapan-concert.com/statics/bts_arirang_in_japan",
  checkedOn: "2026年12月20日",
  // VVIP/VIPは第2希望まで、SS/S/Aは第3希望まで
  forms: [
    { id: "VVIP/VIP", wishes: 2 },
    { id: "SS/S/A", wishes: 3 },
  ],
  seats: [
    { id: "VVIP", price: 65000, form: "VVIP/VIP" },
    { id: "VIP", price: 45000, form: "VVIP/VIP" },
    { id: "SS", price: 35000, form: "SS/S/A" },
    { id: "S", price: 25000, form: "SS/S/A" },
    { id: "A", price: 20000, form: "SS/S/A" },
  ],
  shows: [
    { id: "S1", date: "2027-03-27", city: "札幌", venue: DOME, start: "17:00", seats: SAPPORO, reason: "10年ぶりの札幌。春休みの土曜で遠征組も動きやすい日" },
    { id: "S2", date: "2027-03-28", city: "札幌", venue: DOME, start: "16:00", seats: SAPPORO, reason: "札幌の最終日。翌日が月曜で、遠征組は帰りの予定に注意" },
    { id: "T1", date: "2027-04-08", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "国立の初日。平日だが記念の日として人気が出やすい" },
    { id: "T2", date: "2027-04-10", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "土曜で全国から申し込みが集まりやすい" },
    { id: "T3", date: "2027-04-11", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "日曜の夜公演。翌日が仕事の遠征組はやや減りそう" },
    { id: "T4", date: "2027-04-24", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "土曜で全国から申し込みが集まりやすい" },
    { id: "T5", date: "2027-04-25", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "日曜の夜公演。翌日が仕事の遠征組はやや減りそう" },
    { id: "T6", date: "2027-04-27", city: "東京", venue: KOKURITSU, start: "18:00", seats: TOKYO, reason: "記念日や連休に重ならない平日。休みを取れる人は候補に" },
    { id: "T7", date: "2027-04-28", city: "東京", venue: KOKURITSU, start: "16:00", seats: TOKYO, reason: "日本公演の最終日で翌日は祝日。平日でも人気が出やすい" },
  ],
  rounds: [
    {
      id: "CD",
      name: "CD購入者先行",
      who: "FC会員で、対象店でアルバム「ARIRANG」のCDを買った人",
      joinBy: "2027-01-14T23:59:00+09:00",
      entryStart: "2027-01-07T13:00:00+09:00",
      entryEnd: "2027-01-14T23:59:00+09:00",
      result: "2027-01-29T18:00:00+09:00",
      payBy: "2027-02-01T23:00:00+09:00",
      tip: "先着順ではありません。申込には、CDの購入先と注文番号が必要です。",
    },
    {
      id: "FC",
      name: "FC会員先行",
      who: "BTS JAPAN OFFICIAL FANCLUB会員",
      joinBy: "2027-02-01T23:59:00+09:00",
      entryStart: "2027-01-27T13:00:00+09:00",
      entryEnd: "2027-02-01T23:59:00+09:00",
      result: "2027-02-12T18:00:00+09:00",
      payBy: "2027-02-15T23:00:00+09:00",
      tip: "CD先行に申し込んだ人は、1/29 18:00の結果を見てから申し込むのがおすすめ。当選済みの公演にもう一度申し込んでも落選扱いになります。",
    },
    {
      id: "MOBILE",
      name: "MOBILE会員先行",
      who: "BTS JAPAN OFFICIAL MOBILE会員（FC会員は対象外）",
      joinBy: "2027-02-15T23:59:00+09:00",
      entryStart: "2027-02-10T13:00:00+09:00",
      entryEnd: "2027-02-15T23:59:00+09:00",
      result: "2027-02-26T18:00:00+09:00",
      payBy: "2027-02-28T23:00:00+09:00",
    },
  ],
  odds: odds as Odds,
  defaults: { budget: 300000, main: "VVIP", backup: ["VIP", "SS"], anySeats: ["SS", "S", "A"], heldSeat: "S" },
  notes: {
    seats: "VVIP席とVIP席は、同行者も同じ種別の会員に限られます。",
    overBudget: "当選後のキャンセルも譲渡もできません。",
  },
  homeCity: "東京",
};
