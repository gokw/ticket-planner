import type { Round } from "../data/types";

const DAY = 86400000;
/** 日本時間での日付の通し番号 */
const jstDay = (t: number) => Math.floor((t + 9 * 3600000) / DAY);

const left = (iso: string, now: number) => {
  const days = jstDay(Date.parse(iso)) - jstDay(now);
  return days === 0 ? "今日" : `あと${days}日`;
};

/** 先行の次の節目までの日数 */
export function countdown(r: Round, now = Date.now()): string {
  if (now < Date.parse(r.entryStart)) return `受付開始まで ${left(r.entryStart, now)}`.replace("まで 今日", "は今日");
  if (now <= Date.parse(r.entryEnd)) return `申込締切まで ${left(r.entryEnd, now)}`.replace("まで 今日", "は今日");
  if (now < Date.parse(r.result)) return `結果発表まで ${left(r.result, now)}`.replace("まで 今日", "は今日");
  if (now <= Date.parse(r.payBy)) return `入金締切まで ${left(r.payBy, now)}`.replace("まで 今日", "は今日");
  return "終了しました";
}
