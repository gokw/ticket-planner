// 公演ごとに差し替えるデータの形。アーティストや公演が変わっても、
// アプリ本体(src/lib, src/components)はこの形のデータだけを見て動く。

/** 席種のID。画面では「{id}席」と表示する(例: "VVIP" → VVIP席、"指定" → 指定席) */
export type SeatId = string;
/** 先行のID(例: "CD", "FC", "MOBILE", "PG") */
export type RoundId = string;

export interface Seat {
  id: SeatId;
  price: number;
  /** 申込の区分(forms の id)。同じ公演でも区分ごとに1回ずつ申し込める */
  form: string;
}

/** 申込の区分。区分ごとに、第何希望まで書けるか */
export interface Form {
  id: string;
  wishes: number;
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

/** アーティストごとの見た目 */
export interface Theme {
  /** 見出しの背景やボタンの色 */
  deep: string;
  /** 濃い背景の上で目立たせる色 */
  glow: string;
  /** ハートや入力中の枠の色 */
  accent: string;
  ink: string;
  sub: string;
  line: string;
  paper: string;
  /** 見出しの背景に灯す光の位置([横%, 縦%])。なくてもよい */
  lights?: [number, number][];
}

export interface LiveEvent {
  id: string;
  artist: string;
  /** 画面の上に出す公演名 */
  title: string;
  /** ファンに向けた言葉 */
  fan: {
    call: string;
    wish: string;
    cheer?: string;
    /** cheer の言語(読み上げ用。例: "ko") */
    cheerLang?: string;
  };
  theme: Theme;
  officialUrl: string;
  checkedOn: string;
  forms: Form[];
  seats: Seat[];
  shows: Show[];
  rounds: Round[];
  odds: Odds;
  /** 最初に開いたときの入力 */
  defaults: {
    budget: number;
    main: SeatId | null;
    backup: SeatId[];
    /** 本命を「こだわらない」にして押さえが空になったときに入れる席 */
    anySeats: SeatId[];
    /** 公演を「約束・当選」にしたときの席 */
    heldSeat: SeatId;
  };
  /** この公演の申込ルールに合わせた注意書き */
  notes: {
    /** 席を選ぶところの下 */
    seats?: string;
    /** 予算オーバーのプランに添える */
    overBudget: string;
  };
  /** 利用者の地元と仮定する都市。これ以外の公演には「交通費と宿泊費は別」と添える */
  homeCity?: string;
}
