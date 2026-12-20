// 公演の一覧。新しい公演はファイルを足して、ここに並べる。
// 各公演は https://gokw.github.io/ticket-planner/<id>/ で開く。
import type { LiveEvent } from "../types";
import { bts2027 } from "./bts-2027";

export const events: LiveEvent[] = [bts2027];

/**
 * トップのURL(https://gokw.github.io/ticket-planner/)を開いたときに出す公演。
 * 以前に送ったトップのURLから、そのまま公演を開けるようにしておくためのもの。
 * null にすると、トップは公演を選ぶ画面になる。
 */
export const rootEvent: string | null = "bts-2027";
