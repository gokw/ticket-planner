import type { LiveEvent, Round } from "../data/types";
import { countdown } from "../lib/countdown";
import { logoUrl } from "../lib/logo";

export default function Hero({ ev, round }: { ev: LiveEvent; round: Round }) {
  return (
    <header className="relative overflow-hidden bg-deep text-white">
      <div aria-hidden className="absolute inset-0">
        {ev.theme.lights?.map(([x, y]) => (
          <span
            key={`${x}-${y}`}
            className="absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${x}%`, top: `${y}%`, background: `radial-gradient(circle, ${ev.theme.glow}66 0, ${ev.theme.accent}33 22%, transparent 68%)` }}
          />
        ))}
      </div>
      <div className="relative mx-auto max-w-5xl px-4 py-7">
        <div className="flex items-center gap-3">
          <img src={logoUrl(ev.theme)} alt="" width={56} height={56} className="size-14 rounded-xl ring-1 ring-white/40" />
          <div>
            <h1 className="text-2xl leading-tight font-bold">チケットプランナー</h1>
            <p className="text-sm">{ev.title}</p>
          </div>
        </div>
        <p className="mt-5 text-xl font-bold">{ev.fan.call}</p>
        <p className="mt-1 text-sm">予算と席の希望から、抽選の申し込み方を考えます。ファン向けの非公式ツールです。</p>
        <p className="mt-4 inline-block rounded-lg bg-glow px-3 py-2 font-bold text-deep tabular-nums">
          {round.name} {countdown(round)}
        </p>
      </div>
    </header>
  );
}
