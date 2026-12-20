import type { LiveEvent } from "../data/types";

/** 公演が2つ以上あるときの入口。公演を選ぶと ?e=<id> で開く */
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
              href={`?e=${ev.id}`}
              className="flex min-h-16 flex-col justify-center rounded-xl px-4 py-3 text-white"
              style={{ background: ev.theme.deep }}
            >
              <b className="text-lg">{ev.title}</b>
              <span className="text-sm">{ev.artist}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
