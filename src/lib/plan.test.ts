import { describe, expect, it } from "vitest";
import { bts2027 as ev } from "../data/events/bts-2027";
import { events } from "../data/events";
import type { LiveEvent } from "../data/types";
import { countdown } from "./countdown";
import iconFile from "../../public/icon.svg?raw";
import { logoSvg } from "./logo";
import { roundToIcs } from "./ics";
import { aim, buildPlans, outlook, type Input } from "./plan";

const base: Input = { round: "CD", budget: 300000, main: "VVIP", backup: ["VIP", "SS"], off: [], held: {} };
const ids = (p: { apps: { showId: string }[] }) => p.apps.map((a) => a.showId);

describe("予算30万円、本命VVIP、押さえVIPとSS", () => {
  const r = buildPlans(ev, base);

  it("本命重視はVVIPを4公演、SSだけを1公演で295,000円", () => {
    const p = r.plans[0];
    expect(p.kind).toBe("main");
    expect(p.worst).toBe(295000);
    expect(p.apps.filter((a) => a.pMain > 0).map((a) => a.showId)).toEqual(["S1", "S2", "T1", "T6"]);
    expect(p.apps.find((a) => a.showId === "T6")!.forms).toEqual([["VVIP", "VIP"], ["SS"]]);
    expect(p.apps.find((a) => a.showId === "T7")!.forms).toEqual([["SS"]]);
    expect(outlook(p.pMain)).toEqual({ rank: "C", percent: 10 });
    expect(outlook(p.pAny)).toEqual({ rank: "B", percent: 45 });
  });

  it("当選重視はVIPとSSを6公演で270,000円", () => {
    const p = r.plans[1];
    expect(p.kind).toBe("chance");
    expect(p.worst).toBe(270000);
    expect(p.apps).toHaveLength(6);
    expect(outlook(p.pAny)).toEqual({ rank: "A", percent: 50 });
  });

  it("予算を超える案は全9公演で585,000円", () => {
    expect(r.stretch!.worst).toBe(585000);
    expect(r.stretch!.apps).toHaveLength(9);
  });
});

describe("条件による変化", () => {
  it("通常のプランは、どの予算でも上限を超えない", () => {
    for (const round of ["CD", "FC", "MOBILE"] as const)
      for (const main of ["VVIP", "VIP", "SS", "S", "A", null] as const)
        for (let budget = 0; budget <= 700000; budget += 35000)
          for (const p of buildPlans(ev, { ...base, round, main, budget }).plans) {
            expect(p.worst).toBeLessThanOrEqual(budget);
            expect(p.apps.length).toBeGreaterThan(0);
          }
  });

  it("約束の公演は予算から先に引き、申込の候補から外す", () => {
    const r = buildPlans(ev, { ...base, held: { T6: "S", T2: "S" } });
    expect(r.heldCost).toBe(50000);
    for (const p of r.plans) {
      expect(p.worst).toBeLessThanOrEqual(300000);
      expect(ids(p)).not.toContain("T6");
    }
  });

  it("行けない公演は入らない", () => {
    const r = buildPlans(ev, { ...base, off: ["S1", "S2"] });
    for (const p of [...r.plans, r.stretch!]) expect(ids(p).some((id) => id.startsWith("S"))).toBe(false);
  });

  it("本命に届かない予算では、不足を知らせて押さえで組む", () => {
    const r = buildPlans(ev, { ...base, budget: 50000 });
    expect(r.mainShort).toBe(65000);
    expect(r.plans[0].kind).toBe("chance");
  });

  it("全公演に申し込んでも予算内なら、予算超えの案は出さない", () => {
    expect(buildPlans(ev, { ...base, budget: 600000 }).stretch).toBeNull();
  });

  it("札幌のA席には申し込まない", () => {
    const r = buildPlans(ev, { ...base, main: "A", backup: ["S"], budget: 100000 });
    for (const p of [...r.plans, r.stretch!])
      for (const a of p.apps) if (a.showId.startsWith("S")) expect(a.forms.flat()).not.toContain("A");
  });

  it("行ける公演がない、または席を選んでいなければプランは空", () => {
    const none = buildPlans(ev, { ...base, off: ev.shows.map((s) => s.id) });
    expect(none.plans).toEqual([]);
    expect(none.stretch).toBeNull();
    expect(buildPlans(ev, { ...base, main: null, backup: [] }).plans).toEqual([]);
  });
});

describe.each(events.map((e) => [e.id, e] as const))("公演データ %s", (_, e) => {
  const seatIds = e.seats.map((s) => s.id);
  it("予想データは、各先行・各公演の席種をすべて持つ", () => {
    for (const r of e.rounds) for (const s of e.shows) expect(Object.keys(e.odds[r.id][s.id])).toEqual(s.seats);
  });
  it("席種、申込区分、初期値が食い違っていない", () => {
    for (const s of e.seats) expect(e.forms.map((f) => f.id)).toContain(s.form);
    for (const s of e.shows) for (const id of s.seats) expect(seatIds).toContain(id);
    const d = e.defaults;
    for (const id of [...(d.main ? [d.main] : []), ...d.backup, ...d.anySeats, d.heldSeat]) expect(seatIds).toContain(id);
  });
});

describe("席が1種類だけの公演(他のアーティストを想定)", () => {
  const one: LiveEvent = {
    ...ev,
    id: "test-hall",
    forms: [{ id: "指定席", wishes: 1 }],
    seats: [{ id: "指定", price: 9800, form: "指定席" }],
    shows: ev.shows.slice(0, 4).map((s) => ({ ...s, seats: ["指定"] })),
    rounds: ev.rounds.slice(0, 1),
    odds: { CD: Object.fromEntries(ev.shows.slice(0, 4).map((s, i) => [s.id, { 指定: 0.1 + i * 0.05 }])) },
    defaults: { budget: 30000, main: null, backup: ["指定"], anySeats: ["指定"], heldSeat: "指定" },
  };
  const r = buildPlans(one, { round: "CD", budget: 30000, main: null, backup: ["指定"], off: [], held: {} });

  it("予算内で当たりやすい3公演に申し込む", () => {
    expect(r.plans[0].worst).toBe(29400);
    expect(ids(r.plans[0])).toEqual(["S2", "T1", "T2"]);
  });

  it("予算を超える案は4公演", () => {
    expect(r.stretch!.worst).toBe(39200);
  });
});

it("狙い目は4/27が◎、土曜が△", () => {
  expect(aim(ev, "CD", "T6", "S")).toBe("◎");
  expect(aim(ev, "CD", "T2", "S")).toBe("△");
});

it("カレンダーの時刻は日本時間の締切をUTCに直したもの", () => {
  const ics = roundToIcs(ev, ev.rounds[0]);
  expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(4);
  expect(ics).toContain("DTSTART:20270114T145900Z");
});

it("カウントダウンは日本時間の日付で数える", () => {
  const cd = (t: string) => countdown(ev.rounds[0], Date.parse(t));
  expect(cd("2026-12-20T23:00:00+09:00")).toBe("受付開始まで あと18日");
  expect(cd("2027-01-07T00:10:00+09:00")).toBe("受付開始は今日");
  expect(cd("2027-01-07T13:00:00+09:00")).toBe("申込締切まで あと7日");
  expect(cd("2027-01-15T09:00:00+09:00")).toBe("結果発表まで あと14日");
  expect(cd("2027-02-01T09:00:00+09:00")).toBe("入金締切は今日");
  expect(cd("2027-02-02T09:00:00+09:00")).toBe("終了しました");
});

it("BTSの色で描いたロゴは、public/icon.svg と同じ", () => {
  expect(logoSvg({ deep: "#4b2389", glow: "#e6d3ff" })).toBe(iconFile.trim());
});
