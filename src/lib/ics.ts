import type { LiveEvent, Round } from "../data/types";

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** 受付開始・申込締切・結果発表・入金締切をカレンダーに入れるためのファイルを作る */
export function roundToIcs(ev: LiveEvent, r: Round, now = new Date()): string {
  const items = [
    ["start", "受付開始", r.entryStart],
    ["end", "申込締切", r.entryEnd],
    ["result", "結果発表", r.result],
    ["pay", "入金締切", r.payBy],
  ];
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ticket-planner//JA",
    "CALSCALE:GREGORIAN",
    ...items.flatMap(([id, label, at]) => [
      "BEGIN:VEVENT",
      `UID:${ev.id}-${r.id}-${id}@ticket-planner`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(new Date(at))}`,
      `DTEND:${stamp(new Date(at))}`,
      `SUMMARY:【${label}】${r.name}`,
      `DESCRIPTION:${ev.title}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${label}`,
      "TRIGGER:-PT3H",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
