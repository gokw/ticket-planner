import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import EventList from "./components/EventList";
import { events, rootEvent } from "./data/events";
import type { LiveEvent } from "./data/types";
import { logoUrl } from "./lib/logo";
import "./index.css";

/** URLの /ticket-planner/<id>/ から公演を選ぶ。トップなら rootEvent の公演を開き、URLもその公演のものにする */
function pick(): LiveEvent | null {
  const id = location.pathname.slice(import.meta.env.BASE_URL.length).split("/")[0];
  const found = events.find((e) => e.id === id);
  if (found) return found;
  const fallback = events.find((e) => e.id === rootEvent) ?? null;
  if (fallback) history.replaceState(null, "", `${import.meta.env.BASE_URL}${fallback.id}/`);
  return fallback;
}

/** 公演のテーマ色を、画面全体の色(index.css の --color-*)に当てる */
function applyTheme(ev: LiveEvent) {
  const { lights: _, ...colors } = ev.theme;
  for (const [name, value] of Object.entries(colors)) document.documentElement.style.setProperty(`--color-${name}`, value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", ev.theme.deep);
  document.querySelector('link[rel="icon"]')?.setAttribute("href", logoUrl(ev.theme));
  document.title = `${ev.title} | チケットプランナー`;
}

const ev = pick();
if (ev) applyTheme(ev);

createRoot(document.getElementById("root")!).render(<StrictMode>{ev ? <App ev={ev} /> : <EventList events={events} />}</StrictMode>);
