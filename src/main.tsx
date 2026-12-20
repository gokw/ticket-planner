import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import EventList from "./components/EventList";
import { events } from "./data/events";
import type { LiveEvent } from "./data/types";
import "./index.css";

/** ?e=<公演のid> で公演を選ぶ。公演が1つだけなら、指定がなくてもそれを開く */
function pick(): LiveEvent | null {
  const id = new URLSearchParams(location.search).get("e");
  return events.find((e) => e.id === id) ?? (events.length === 1 ? events[0] : null);
}

/** 公演のテーマ色を、画面全体の色(index.css の --color-*)に当てる */
function applyTheme(ev: LiveEvent) {
  const { lights: _, ...colors } = ev.theme;
  for (const [name, value] of Object.entries(colors)) document.documentElement.style.setProperty(`--color-${name}`, value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", ev.theme.deep);
  document.title = `${ev.title} | チケットプランナー`;
}

const ev = pick();
if (ev) applyTheme(ev);

createRoot(document.getElementById("root")!).render(<StrictMode>{ev ? <App ev={ev} /> : <EventList events={events} />}</StrictMode>);
