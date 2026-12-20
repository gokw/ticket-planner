import type { LiveEvent, Round } from "../data/types";
import { countdown } from "../lib/countdown";

/** 会場に並ぶ7つの灯り */
const LIGHTS = [
  [6, 62], [20, 34], [35, 52], [50, 24], [65, 52], [80, 34], [94, 62],
];

export default function Hero({ ev, round }: { ev: LiveEvent; round: Round }) {
  return (
    <header className="relative overflow-hidden bg-deep text-white">
      <div aria-hidden className="absolute inset-0">
        {LIGHTS.map(([x, y]) => (
          <span
            key={x}
            className="absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${x}%`, top: `${y}%`, background: "radial-gradient(circle, #d9b8ff66 0, #a66cf533 22%, transparent 68%)" }}
          />
        ))}
      </div>
      <div className="relative mx-auto max-w-5xl px-4 py-7">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={56} height={56} className="size-14 rounded-xl ring-1 ring-white/40" />
          <div>
            <h1 className="text-2xl leading-tight font-bold">チケット作戦室</h1>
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
