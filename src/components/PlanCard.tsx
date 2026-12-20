import { useState } from "react";
import type { LiveEvent, RoundId } from "../data/types";
import { aim, outlook, type Plan } from "../lib/plan";
import { dayOf, yen } from "../lib/format";

const COPY: Record<Plan["kind"], { name: string; lead: string }> = {
  main: { name: "本命重視", lead: "予算の中で、本命の席に当たる見込みをいちばん高くします。" },
  chance: { name: "当選重視", lead: "席より「どれか当たる」ことを優先します。" },
  thrifty: { name: "出費控えめ", lead: "残りの予算の半分までで組みます。" },
  stretch: { name: "とことん攻める", lead: "行ける公演すべてに申し込みます。" },
};

function Outlook({ label, p }: { label: string; p: number }) {
  const o = outlook(p);
  return (
    <div>
      <dt className="text-sm text-sub">{label}</dt>
      <dd className="flex items-baseline gap-2">
        {p > 0 ? (
          <>
            <span className="text-4xl font-bold text-deep">{o.rank}</span>
            <span className="text-lg tabular-nums">約{o.percent}%</span>
          </>
        ) : (
          <span className="text-lg leading-10">申し込まない</span>
        )}
      </dd>
    </div>
  );
}

interface Props {
  ev: LiveEvent;
  round: RoundId;
  plan: Plan;
  budget: number;
  mainLabel: string | null;
  recommended?: boolean;
}

export default function PlanCard({ ev, round, plan, budget, mainLabel, recommended }: Props) {
  const [open, setOpen] = useState(false);
  const over = plan.worst - budget;
  const copy = COPY[plan.kind];

  const worst = (
    <div className="border-t border-dashed border-line px-4 py-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="text-sm text-sub">全部当たったら</span>
        <span className={`font-bold tabular-nums ${over > 0 ? "text-3xl text-danger" : "text-2xl"}`}>{yen(plan.worst)}</span>
      </p>
      {over > 0 ? (
        <p className="mt-1 font-bold text-danger">予算を{yen(over)}オーバー。{ev.notes.overBudget}</p>
      ) : (
        <p className="mt-1 text-right text-sm text-sub">予算まであと{yen(-over)}</p>
      )}
      <p className="text-right text-sm text-sub">平均的な出費は約{yen(Math.round(plan.expected / 1000) * 1000)}</p>
    </div>
  );

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <header className="px-4 pt-4 pb-2">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          {copy.name}
          {recommended && <span className="rounded bg-glow px-2 py-0.5 text-sm font-bold text-deep">おすすめ</span>}
        </h3>
        <p className="mt-1 text-sm text-sub">{copy.lead}</p>
      </header>
      {over > 0 && worst}
      <dl className="grid grid-cols-2 gap-4 px-4 py-3">
        <Outlook label="どれか当たる" p={plan.pAny} />
        {mainLabel && <Outlook label={`${mainLabel}が当たる`} p={plan.pMain} />}
      </dl>
      {over <= 0 && worst}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-12 w-full cursor-pointer border-t border-line px-4 py-3 text-left font-bold text-deep hover:bg-paper"
      >
        申し込む{plan.apps.length}公演の内容を{open ? "閉じる" : "見る"}
      </button>
      {open && (
        <ul className="divide-y divide-line border-t border-line">
          {plan.apps.map((a) => {
            const show = ev.shows.find((s) => s.id === a.showId)!;
            return (
              <li key={a.showId} className="px-4 py-3">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-bold">
                    {dayOf(show.date)} {show.city}
                  </span>
                  <span className="text-sm text-sub tabular-nums">最大{yen(a.worst)}</span>
                </p>
                {a.forms.map((form) => (
                  <p key={form.join()} className="mt-1 flex gap-2">
                    {ev.forms.length > 1 && (
                      <span className="w-20 shrink-0 text-sm leading-6 text-sub">{ev.seats.find((s) => s.id === form[0])!.form}</span>
                    )}
                    <span>
                      {form.map((seat, i) => (
                        <span key={seat} className="mr-3 inline-block">
                          第{i + 1}希望 <b>{seat}席</b>
                        </span>
                      ))}
                    </span>
                  </p>
                ))}
                <p className="mt-1 text-sm text-sub">
                  <b className="text-ink">狙い目 {aim(ev, round, a.showId, a.forms[0][0])}</b> {show.reason}
                  {ev.homeCity && show.city !== ev.homeCity && "。交通費と宿泊費は別"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
