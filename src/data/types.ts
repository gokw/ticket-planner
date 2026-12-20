export type SeatId = "VVIP" | "VIP" | "SS" | "S" | "A";
export type RoundId = "CD" | "FC" | "MOBILE";

export interface Seat {
  id: SeatId;
  price: number;
  /** 申込ページの区分。同じ公演でも区分ごとに1回ずつ申し込める */
  form: "VVIP/VIP" | "SS/S/A";
}

export interface Show {
  id: string;
  date: string;
  city: string;
  venue: string;
  start: string;
  reason: string;
  seats: SeatId[];
}

export interface Round {
  id: RoundId;
  name: string;
  who: string;
  joinBy: string;
  entryStart: string;
  entryEnd: string;
  result: string;
  payBy: string;
  tip?: string;
}

export type Odds = Record<RoundId, Record<string, Partial<Record<SeatId, number>>>>;

export interface LiveEvent {
  id: string;
  title: string;
  /** ファンに向けた言葉 */
  fan: { call: string; wish: string; cheer: string };
  officialUrl: string;
  checkedOn: string;
  seats: Seat[];
  shows: Show[];
  rounds: Round[];
  odds: Odds;
}
