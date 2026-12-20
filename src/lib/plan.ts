import type { LiveEvent, RoundId, SeatId } from "../data/types";

export interface Input {
  round: RoundId;
  budget: number;
  /** 本命の席。null は「こだわらない」 */
  main: SeatId | null;
  /** 押さえの席 */
  backup: SeatId[];
  /** 行けない公演 */
  off: string[];
  /** 友達との約束や当選済みで、すでに枠を使う公演 */
  held: Record<string, SeatId>;
}

export interface Application {
  showId: string;
  /** 申込ページごとの希望順 */
  forms: SeatId[][];
  /** この公演で当たる見込み */
  p: number;
  /** 本命の席が当たる見込み */
  pMain: number;
  /** 当たった場合にかかる最大額 */
  worst: number;
  /** 平均的な出費 */
  expected: number;
}

export interface Plan {
  kind: "main" | "chance" | "thrifty" | "stretch";
  apps: Application[];
  pAny: number;
  pMain: number;
  /** 約束・当選済みの分を含む、全部当たったときの金額 */
  worst: number;
  expected: number;
}

export interface Result {
  plans: Plan[];
  stretch: Plan | null;
  /** 約束・当選済みの公演の合計額 */
  heldCost: number;
  remaining: number;
  /** 本命の席が残りの予算に届かないときの、その席の料金 */
  mainShort: number | null;
}

/** 第2希望以降で当たる率は、第1希望の何倍とみなすか(仮置き)。1つ後ろの希望ほど半分 */
const wishWeight = (i: number) => 0.5 ** i;
/** 予算の割り振りの刻み。全席種の料金の最大公約数(BTSは5,000円) */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const unitOf = (ev: LiveEvent) => ev.seats.reduce((g, s) => gcd(g, s.price), 0);

const priceOf = (ev: LiveEvent, id: SeatId) => ev.seats.find((s) => s.id === id)!.price;

function makeApplication(ev: LiveEvent, input: Input, showId: string, seats: SeatId[], mainFirst: boolean): Application {
  const odds = ev.odds[input.round][showId];
  const rank = (s: SeatId) => (mainFirst && s === input.main ? 2 : (odds[s] ?? 0));
  const forms = ev.forms
    .map((f) =>
      ev.seats
        .filter((s) => s.form === f.id && seats.includes(s.id))
        .map((s) => s.id)
        .sort((a, b) => rank(b) - rank(a))
        .slice(0, f.wishes)
    )
    .filter((f) => f.length > 0);

  let miss = 1;
  let pMain = 0;
  let expected = 0;
  for (const form of forms) {
    form.forEach((seat, i) => {
      const p = (odds[seat] ?? 0) * wishWeight(i);
      expected += miss * p * priceOf(ev, seat);
      if (seat === input.main) pMain = p;
      miss *= 1 - p;
    });
  }
  return { showId, forms, p: 1 - miss, pMain, expected, worst: Math.max(...forms.flat().map((s) => priceOf(ev, s))) };
}

function summarize(kind: Plan["kind"], apps: Application[], heldCost: number): Plan {
  const any = (f: (a: Application) => number) => 1 - apps.reduce((m, a) => m * (1 - f(a)), 1);
  const sum = (f: (a: Application) => number) => apps.reduce((t, a) => t + f(a), 0);
  return {
    kind,
    apps: [...apps].sort((a, b) => a.showId.localeCompare(b.showId)),
    pAny: any((a) => a.p),
    pMain: any((a) => a.pMain),
    worst: heldCost + sum((a) => a.worst),
    expected: heldCost + sum((a) => a.expected),
  };
}

/**
 * 公演ごとの申し込み方の候補から、最悪額が上限以内で見込みが最大になる組み合わせを選ぶ。
 * 戻り値は上限を 0円, 5,000円, 10,000円… cap と増やしたときの、それぞれの最善の組み合わせ。
 */
function bestByCap(ev: LiveEvent, input: Input, showIds: string[], seats: SeatId[], mainFirst: boolean, cap: number): Application[][] {
  const UNIT = unitOf(ev);
  const steps = Math.floor(cap / UNIT);
  let best = Array.from({ length: steps + 1 }, () => ({ score: 0, apps: [] as Application[] }));
  for (const id of showIds) {
    const open = ev.shows.find((s) => s.id === id)!.seats.filter((s) => seats.includes(s));
    // 最悪額が同じなら席を足すほど見込みが上がるので、「いくらの席まで書くか」だけを候補にする
    const options = open.map((top) =>
      makeApplication(ev, input, id, open.filter((s) => priceOf(ev, s) <= priceOf(ev, top)), mainFirst)
    );
    best = best.map((keep, c) => {
      let pick = keep;
      for (const o of options) {
        const rest = c - o.worst / UNIT;
        if (rest < 0) continue;
        // 本命重視では、本命の見込みを最優先にし、同点なら全体の見込みで比べる
        const gain = -Math.log(1 - o.p) - (mainFirst ? 1e6 * Math.log(1 - o.pMain) : 0);
        const score = best[rest].score + gain;
        if (score > pick.score + 1e-9) pick = { score, apps: [...best[rest].apps, o] };
      }
      return pick;
    });
  }
  return best.map((b) => b.apps);
}

export function buildPlans(ev: LiveEvent, input: Input): Result {
  const heldCost = Object.values(input.held).reduce((t, s) => t + priceOf(ev, s), 0);
  const remaining = Math.max(0, input.budget - heldCost);
  const free = ev.shows.map((s) => s.id).filter((id) => !input.off.includes(id) && !(id in input.held));
  const seats = [...new Set([...(input.main ? [input.main] : []), ...input.backup])];
  const everything = free.length * Math.max(0, ...seats.map((s) => priceOf(ev, s)));
  const cap = Math.min(remaining, everything);

  const plans: Plan[] = [];
  let mainShort: number | null = null;

  if (input.main) {
    if (priceOf(ev, input.main) > remaining) mainShort = priceOf(ev, input.main);
    else {
      const p = summarize("main", bestByCap(ev, input, free, seats, true, cap).at(-1)!, heldCost);
      if (p.pMain > 0) plans.push(p);
    }
  }

  // 当選重視: 最大の見込みとほぼ同じ(98%以上)なら、最悪額が低いほうを選ぶ
  const ladder = bestByCap(ev, input, free, seats, false, cap).map((apps) => summarize("chance", apps, heldCost));
  const top = ladder.at(-1)!;
  const chance = ladder.find((p) => p.pAny >= top.pAny * 0.98)!;
  if (chance.apps.length > 0) {
    const first = plans[0];
    if (!first || chance.pAny - first.pAny >= 0.03 || first.worst - chance.worst >= 50000) plans.push(chance);
  }

  // 違いのあるプランが1つしかなければ、残り予算の半分で組むプランを足す
  if (plans.length === 1) {
    const half: Plan = { ...ladder[Math.floor(cap / unitOf(ev) / 2)], kind: "thrifty" };
    if (half.apps.length > 0 && half.worst < plans[0].worst) plans.push(half);
  }

  const all = summarize("stretch", bestByCap(ev, input, free, seats, input.main !== null, everything).at(-1)!, heldCost);
  const stretch = all.apps.length > 0 && all.worst > input.budget ? all : null;
  return { plans, stretch, heldCost, remaining, mainShort };
}

export interface Outlook {
  rank: "S" | "A" | "B" | "C" | "D";
  percent: number;
}

/** 見込みを、細かすぎない%とランクに直す。10%以上は5%刻み、それ未満は1%刻み */
export function outlook(p: number): Outlook {
  const percent = p >= 0.095 ? Math.round(p * 20) * 5 : Math.max(p > 0 ? 1 : 0, Math.round(p * 100));
  const rank = percent >= 70 ? "S" : percent >= 50 ? "A" : percent >= 30 ? "B" : percent >= 10 ? "C" : "D";
  return { rank, percent };
}

/** 同じ先行・同じ席種の中で、その公演がどれだけ当たりやすいか */
export function aim(ev: LiveEvent, round: RoundId, showId: string, seat: SeatId): "◎" | "○" | "△" {
  const all = ev.shows.map((s) => ev.odds[round][s.id][seat]).filter((v) => v !== undefined);
  const better = all.filter((v) => v > ev.odds[round][showId][seat]!).length;
  return better < all.length / 3 ? "◎" : better < (all.length * 2) / 3 ? "○" : "△";
}
