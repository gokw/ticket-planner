import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { LiveEvent, SeatId } from "./data/types";
import { buildPlans, type Input } from "./lib/plan";
import { at, yen } from "./lib/format";
import { roundToIcs } from "./lib/ics";
import Hero from "./components/Hero";
import PlanCard from "./components/PlanCard";
import ShowPicker from "./components/ShowPicker";

const keyOf = (ev: LiveEvent) => `ticket-planner:${ev.id}:v1`;

function initialInput(ev: LiveEvent): Input {
  const open = ev.rounds.find((r) => new Date(r.entryEnd) > new Date()) ?? ev.rounds[ev.rounds.length - 1];
  const { budget, main, backup } = ev.defaults;
  const fresh: Input = { round: open.id, budget, main, backup, off: [], held: {} };
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(keyOf(ev)) ?? "{}") };
  } catch {
    return fresh; // 保存が壊れている、または使えない環境
  }
}

function Field({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-4">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden className="font-bold">
        {title}
      </p>
      {hint && <p className="text-sm text-sub">{hint}</p>}
      <div className="mt-2">{children}</div>
    </fieldset>
  );
}

interface ChoiceProps {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

function Choice({ type, name, checked, onChange, children }: ChoiceProps) {
  return (
    <label
      className={`relative flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-lg border px-1 py-1 text-center has-focus-visible:underline ${
        checked ? "border-deep bg-deep text-white" : "border-line bg-white"
      }`}
    >
      <input type={type} name={name} className="sr-only" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

export default function App({ ev }: { ev: LiveEvent }) {
  const [input, setInput] = useState(() => initialInput(ev));
  const patch = (v: Partial<Input>) => setInput((old) => ({ ...old, ...v }));
  useEffect(() => {
    try {
      localStorage.setItem(keyOf(ev), JSON.stringify(input));
    } catch {
      // 保存できない環境でも、そのまま使えるようにする
    }
  }, [ev, input]);

  const result = useMemo(() => buildPlans(ev, input), [ev, input]);
  // 席が1種類だけの公演では、席を選ぶ欄を出さない
  const oneSeat = ev.seats.length === 1;
  const round = ev.rounds.find((r) => r.id === input.round)!;
  const closed = new Date(round.entryEnd) < new Date();
  const mainLabel = input.main && `${input.main}席`;

  const setMain = (main: SeatId | null) => {
    const backup = input.backup.filter((s) => s !== main);
    patch({ main, backup: main === null && backup.length === 0 ? ev.defaults.anySeats : backup });
  };
  const toggleBackup = (id: SeatId) =>
    patch({ backup: input.backup.includes(id) ? input.backup.filter((s) => s !== id) : [...input.backup, id] });

  const downloadIcs = () => {
    const url = URL.createObjectURL(new Blob([roundToIcs(ev, round)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.id}-${round.id}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Hero ev={ev} round={round} />
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-16">
      <div className="grid items-start gap-8 md:grid-cols-2">
        <section aria-label="条件">
          <h2 className="pb-3 text-xl font-bold">条件</h2>

          <Field title="申し込む先行">
            <div className="grid grid-cols-3 gap-2">
              {ev.rounds.map((r) => (
                <Choice key={r.id} type="radio" name="round" checked={r.id === input.round} onChange={() => patch({ round: r.id })}>
                  <b className="text-sm break-keep">
                    {r.name.replace("先行", "")}
                    <wbr />
                    先行
                  </b>
                </Choice>
              ))}
            </div>
            <p className="mt-2 text-sm">対象: {round.who}</p>
          </Field>

          <Field title="チケット代の上限" hint="1人分。手数料、交通費、宿泊費は含みません。">
            <label className="flex items-center gap-2">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={10000}
                aria-label="チケット代の上限（円）"
                value={input.budget || ""}
                onChange={(e) => patch({ budget: Math.min(9999999, Math.max(0, Math.floor(Number(e.target.value) || 0))) })}
                className="min-h-12 w-40 rounded-lg border border-line bg-white px-3 text-right text-xl font-bold tabular-nums"
              />
              円
            </label>
          </Field>

          {!oneSeat && (
          <>
          <Field title="本命の席">
            <div className="grid grid-cols-3 gap-2">
              {ev.seats.map((s) => (
                <Choice key={s.id} type="radio" name="main" checked={input.main === s.id} onChange={() => setMain(s.id)}>
                  <b>{s.id}席</b>
                  <span className="text-sm tabular-nums">{yen(s.price)}</span>
                </Choice>
              ))}
              <Choice type="radio" name="main" checked={input.main === null} onChange={() => setMain(null)}>
                <b className="text-sm">こだわらない</b>
              </Choice>
            </div>
          </Field>

          <Field
            title={input.main ? "押さえの席" : "申し込んでもいい席"}
            hint={input.main ? "本命が外れたときに、行けたらうれしい席。複数選べます。" : "複数選べます。"}
          >
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(5, ev.seats.length - (input.main ? 1 : 0))}, minmax(0, 1fr))` }}>
              {ev.seats
                .filter((s) => s.id !== input.main)
                .map((s) => (
                  <Choice key={s.id} type="checkbox" name="backup" checked={input.backup.includes(s.id)} onChange={() => toggleBackup(s.id)}>
                    <b>{s.id}</b>
                  </Choice>
                ))}
            </div>
            {ev.notes.seats && <p className="mt-2 text-sm text-sub">{ev.notes.seats}</p>}
          </Field>
          </>
          )}

          <Field title="公演" hint="友達と申し込むと決めた公演や、もう当たった公演は「約束・当選」に。その分を予算から先に引きます。">
            <ShowPicker ev={ev} off={input.off} held={input.held} onChange={patch} />
          </Field>
        </section>

        <section aria-label="プラン">
          <h2 className="pb-3 text-xl font-bold">あなたへのプラン</h2>
          <div className="space-y-4">
            {result.heldCost > 0 && (
              <p>
                約束・当選の{Object.keys(input.held).length}公演で{yen(result.heldCost)}。残りの予算は<b>{yen(result.remaining)}</b>
                です。下の「全部当たったら」と「平均的な出費」には、この分も入っています。当たる見込みには入っていません。
              </p>
            )}
            {result.heldCost > input.budget && (
              <p className="font-bold text-danger">約束・当選の分だけで、予算を{yen(result.heldCost - input.budget)}超えています。</p>
            )}
            {result.mainShort !== null && (
              <p className="rounded-lg border border-line bg-white p-3">
                {mainLabel}には{yen(result.mainShort)}必要で、今の予算では届きません。
                {result.plans.length > 0 && "代わりに、押さえの席で組みました。"}
              </p>
            )}
            {result.plans.map((p, i) => (
              <PlanCard key={p.kind} ev={ev} round={input.round} plan={p} budget={input.budget} mainLabel={mainLabel} recommended={i === 0} />
            ))}
            {result.plans.length === 0 && (
              <p className="rounded-lg border border-line bg-white p-4">
                この条件で組めるプランがありません。予算を上げるか、席や行ける公演を増やしてください。
              </p>
            )}
          </div>

          {result.stretch && (
            <details className="mt-6">
              <summary className="min-h-11 cursor-pointer py-2 font-bold text-sub">予算を超えてもいいなら</summary>
              <div className="mt-2">
                <PlanCard ev={ev} round={input.round} plan={result.stretch} budget={input.budget} mainLabel={mainLabel} />
              </div>
            </details>
          )}

          {result.plans.length > 0 && (
            <p className="mt-6 text-center text-lg font-bold text-deep">
              {ev.fan.wish} {ev.fan.cheer && <span lang={ev.fan.cheerLang}>{ev.fan.cheer}</span>}
              <svg aria-hidden viewBox="0 0 24 24" className="ml-1 inline size-5 fill-accent">
                <path d="M12 21C5 16 2 12.500 2 8.500A5.300 5.300 0 0 1 12 6a5.300 5.300 0 0 1 10 2.500C22 12.500 19 16 12 21z" />
              </svg>
            </p>
          )}

          <section className="mt-8 rounded-xl bg-deep p-4 text-white">
            <h2 className="text-lg font-bold">{round.name}の日程</h2>
            {closed && <p className="mt-1 font-bold text-glow">受付は終了しました</p>}
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 tabular-nums">
              <dt>入会期限</dt>
              <dd>{at(round.joinBy)}</dd>
              <dt>受付開始</dt>
              <dd>{at(round.entryStart)}</dd>
              <dt>申込締切</dt>
              <dd className="font-bold text-glow">{at(round.entryEnd)}</dd>
              <dt>結果発表</dt>
              <dd>{at(round.result)}</dd>
              <dt>入金締切</dt>
              <dd className="font-bold text-glow">{at(round.payBy)}</dd>
            </dl>
            {round.tip && <p className="mt-3 text-sm">{round.tip}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={downloadIcs} className="min-h-12 cursor-pointer rounded-lg bg-glow px-4 font-bold text-deep">
                カレンダーに入れる
              </button>
              <a
                href={ev.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 items-center rounded-lg border border-white px-4 font-bold"
              >
                公式ページを見る
              </a>
            </div>
          </section>
        </section>
      </div>

      <footer className="mt-10 space-y-2 border-t border-line pt-4 text-sm text-sub">
        <p>見込みは、会場の規模、日程、ファン層などの仮定から計算した独自の予想です。公式の数字ではなく、当選を保証するものでもありません。</p>
        <p>
          日程、料金、申込ルールは{ev.checkedOn}に公式ページで確認したものです。申し込む前に、必ず公式ページで最新の内容を確かめてください。
        </p>
        <p>主催者、アーティスト、所属事務所とは関係ありません。入力した条件は、この端末のブラウザにだけ保存されます。</p>
      </footer>
      </main>
    </>
  );
}
