import type { LiveEvent, SeatId } from "../data/types";
import type { Input } from "../lib/plan";
import { dayOf } from "../lib/format";

type State = "on" | "off" | "held";
const LABEL: Record<State, string> = { on: "行ける", off: "行けない", held: "約束・当選" };

interface Props {
  ev: LiveEvent;
  off: Input["off"];
  held: Input["held"];
  onChange: (v: Pick<Input, "off" | "held">) => void;
}

export default function ShowPicker({ ev, off, held, onChange }: Props) {
  /** 「約束・当選」にしたときの席の初期値。その公演にない席なら、いちばん安い席 */
  const firstSeat = (showId: string) => {
    const open = ev.shows.find((s) => s.id === showId)!.seats;
    if (open.includes(ev.defaults.heldSeat)) return ev.defaults.heldSeat;
    return ev.seats.filter((x) => open.includes(x.id)).sort((a, b) => a.price - b.price)[0].id;
  };
  const set = (id: string, state: State, seat: SeatId = firstSeat(id)) => {
    const rest = Object.fromEntries(Object.entries(held).filter(([k]) => k !== id));
    const others = off.filter((x) => x !== id);
    onChange({
      off: state === "off" ? [...others, id] : others,
      held: state === "held" ? { ...rest, [id]: seat } : rest,
    });
  };
  return (
    <ul className="divide-y divide-line">
      {ev.shows.map((s) => {
        const state: State = s.id in held ? "held" : off.includes(s.id) ? "off" : "on";
        const name = `${dayOf(s.date)} ${s.city}`;
        return (
          <li key={s.id} className="py-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className={state === "off" ? "text-sub line-through" : "font-bold"}>{name}</span>
              <div role="radiogroup" aria-label={name} className="flex overflow-hidden rounded-lg border border-line">
                {(Object.keys(LABEL) as State[]).map((k) => (
                  <label
                    key={k}
                    className={`relative flex min-h-11 cursor-pointer items-center px-2.5 text-sm has-focus-visible:underline ${
                      state === k ? "bg-deep font-bold text-white" : "bg-white"
                    }`}
                  >
                    <input type="radio" name={`show-${s.id}`} className="sr-only" checked={state === k} onChange={() => set(s.id, k)} />
                    {LABEL[k]}
                  </label>
                ))}
              </div>
            </div>
            {state === "held" && (
              <label className="mt-2 flex items-center justify-end gap-2 text-sm">
                自分の席
                <select
                  value={held[s.id]}
                  onChange={(e) => set(s.id, "held", e.target.value as SeatId)}
                  className="min-h-11 rounded-lg border border-line bg-white px-2 text-base"
                >
                  {ev.seats
                    .filter((x) => s.seats.includes(x.id))
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.id}席 {x.price.toLocaleString("ja-JP")}円
                      </option>
                    ))}
                </select>
              </label>
            )}
          </li>
        );
      })}
    </ul>
  );
}
