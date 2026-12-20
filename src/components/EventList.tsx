import type { LiveEvent } from "../data/types";
import { logoUrl } from "../lib/logo";

/** トップの入口(rootEvent が null のとき)。公演を選ぶと /ticket-planner/<id>/ で開く */
export default function EventList({ events }: { events: LiveEvent[] }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <div className="flex items-center gap-3">
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={48} height={48} className="size-12 rounded-xl" />
        <h1 className="text-2xl font-bold">チケットプランナー</h1>
      </div>
      <p className="mt-3 text-sub">予算と席の希望から、抽選の申し込み方を考えます。公演を選んでください。</p>
      <ul className="mt-6 space-y-3">
        {events.map((ev) => (
          <li key={ev.id}>
            <a
              href={`${import.meta.env.BASE_URL}${ev.id}/`}
              className="flex min-h-16 items-center gap-3 rounded-xl px-4 py-3 text-white"
              style={{ background: ev.theme.deep }}
            >
              <img src={logoUrl(ev.theme)} alt="" width={40} height={40} className="size-10 rounded-lg ring-1 ring-white/40" />
              <span className="flex flex-col">
                <b className="text-lg">{ev.title}</b>
                <span className="text-sm">{ev.artist}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
