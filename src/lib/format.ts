export const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;

export const dayOf = (iso: string) =>
  new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", weekday: "short", timeZone: "Asia/Tokyo" }).format(
    new Date(`${iso}T12:00:00+09:00`)
  );

export const at = (iso: string) =>
  new Intl.DateTimeFormat("ja-JP", {
    month: "numeric", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Tokyo",
  }).format(new Date(iso));
