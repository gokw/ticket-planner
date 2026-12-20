import type { Theme } from "../data/types";

/** チケット型のロゴを、公演のテーマ色で描く(public/icon.svg と同じ形) */
export function logoSvg({ deep, glow }: Pick<Theme, "deep" | "glow">): string {
  const dots = [22.4, 25.6, 28.8, 32, 35.2, 38.4, 41.6].map((y) => `<circle cx="41" cy="${y}" r="1.15"/>`).join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${deep}"/>` +
    `<g transform="rotate(-12 32 32)"><path d="M11 19h42v8a5 5 0 0 0 0 10v8H11v-8a5 5 0 0 0 0-10z" fill="${glow}"/>` +
    `<g fill="${deep}">${dots}<path d="M26 39.5c-5-3.6-8-6.300-8-9.500a4.200 4.200 0 0 1 8-1.900 4.200 4.200 0 0 1 8 1.900c0 3.200-3 5.900-8 9.500z"/></g></g></svg>`
  );
}

export const logoUrl = (theme: Pick<Theme, "deep" | "glow">) => `data:image/svg+xml,${encodeURIComponent(logoSvg(theme))}`;
