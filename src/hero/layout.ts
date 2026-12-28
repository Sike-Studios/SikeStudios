export type CardId = "site" | "chat" | "leads" | "slot" | "bills" | "review" | "hours"
export interface Box { x: number; y: number; w: number; h: number }
export interface Board { w: number; h: number; side: number; top: number; cards: Record<CardId, Box> }

export const IDS: CardId[] = ["review", "site", "chat", "hours", "bills", "slot", "leads"]

/** Where every card lives once it has joined the page. */
const desk: Board = {
  w: 1180, h: 690, side: 184, top: 56,
  cards: {
    site: { x: 200, y: 56, w: 260, h: 190 }, hours: { x: 200, y: 258, w: 260, h: 200 }, slot: { x: 200, y: 470, w: 260, h: 204 },
    review: { x: 472, y: 56, w: 380, h: 286 }, leads: { x: 472, y: 354, w: 380, h: 320 },
    chat: { x: 864, y: 56, w: 300, h: 330 }, bills: { x: 864, y: 398, w: 300, h: 276 },
  },
}
const pair: Board = {
  w: 732, h: 1110, side: 0, top: 52,
  cards: {
    review: { x: 16, y: 52, w: 344, h: 286 }, leads: { x: 16, y: 350, w: 344, h: 320 }, hours: { x: 16, y: 682, w: 344, h: 204 }, site: { x: 16, y: 898, w: 344, h: 196 },
    chat: { x: 372, y: 52, w: 344, h: 330 }, bills: { x: 372, y: 394, w: 344, h: 380 }, slot: { x: 372, y: 786, w: 344, h: 308 },
  },
}
/** Phones: one column, in the order the story happens. The website is last, because the camera goes into it from there. */
const feed = (w: number): Board => {
  const cards = {} as Board["cards"]
  let y = 48
  const tall: [CardId, number][] = [["chat", 326], ["leads", 268], ["slot", 206], ["bills", 278], ["review", 288], ["hours", 214], ["site", 210]]
  for (const [id, h] of tall) { cards[id] = { x: 8, y, w: w - 16, h }; y += h + 10 }
  return { w, h: y - 2, side: 0, top: 48, cards }
}

/** The same board, with its columns stretched until it is w wide. Heights stay. */
export function widen(b: Board, w: number): Board {
  if (w <= b.w) return b
  const cols = [...new Map(Object.values(b.cards).map((c) => [c.x, c.w]))].sort((m, n) => m[0] - n[0])
  const grow = 1 + (w - b.w) / cols.reduce((n, [, cw]) => n + cw, 0)
  let shift = 0
  const at = new Map(cols.map(([x, cw]) => { const place = { x: x + shift, w: cw * grow }; shift += cw * (grow - 1); return [x, place] as const }))
  const cards = Object.fromEntries(Object.entries(b.cards).map(([id, c]) => [id, { ...c, ...at.get(c.x)! }])) as Board["cards"]
  return { ...b, w, cards }
}

/** Width of the page column. The same numbers as --page in index.css. */
export const pageFor = (vw: number, room: number) => Math.min(room - (vw >= 900 ? 80 : 40), 1240)

export type Mode = "desk" | "pair" | "feed"
export const modeFor = (vw: number): Mode => (vw >= 1000 ? "desk" : vw >= 760 ? "pair" : "feed")
export const boardFor = (vw: number) => ({ desk: () => desk, pair: () => pair, feed: () => feed(Math.min(vw - 24, 480)) })[modeFor(vw)]()

export interface Loose { x: number; y: number; k: number }
/** Centre and size of each card while it is still loose around the headline, in screen pixels. */
export function looseFor(vw: number, vh: number, b: Board, mode: Mode): Record<CardId, Loose> {
  const c = vw / 2
  const make = (id: CardId, left: number, top: number, k: number): Loose => ({ x: left + (b.cards[id].w * k) / 2, y: top + (b.cards[id].h * k) / 2, k })
  if (mode === "desk") {
    const k = Math.min(1.08, Math.max(0.7, Math.min(vw / 1440, vh / 880)))
    const kx = Math.min(vw, 1680) / 1440
    // Positions are drawn on a 1440 by 900 sheet: some hang from the top, some stand on the bottom.
    const from = (id: CardId, X: number, Y: number, low = false) => {
      const w = b.cards[id].w * k, right = X > 720
      const edge = c + (X - 720) * kx
      return make(id, right ? edge - w : edge, low ? vh - (900 - Y) * k + Math.max(0, 820 - vh) * 0.22 : 68 + (Y - 68) * k, k)
    }
    return {
      site: from("site", 58, 104), hours: from("hours", 22, 344), slot: from("slot", 54, 656, true),
      chat: from("chat", 1384, 96), bills: from("bills", 1424, 578, true),
      leads: from("leads", 338, 568, true), review: from("review", 1108, 604, true),
    }
  }
  if (mode === "pair") {
    const k = 0.74, w = 344 * k, at = (n: number) => 20 + n * (w + 14), top = vh * 0.46, tall = (id: CardId) => b.cards[id].h * k
    return {
      review: make("review", at(0), top, k), leads: make("leads", at(0), top + tall("review") + 14, k),
      hours: make("hours", at(1), top + 56, k), site: make("site", at(1), top + tall("hours") + 70, k), slot: make("slot", at(1), top + tall("hours") + tall("site") + 84, k),
      chat: make("chat", at(2), top + 20, k), bills: make("bills", at(2), top + tall("chat") + 34, k),
    }
  }
  // Phones: two columns. The right one runs off the screen, so every title stays readable.
  const w = b.cards.hours.w, k = 0.61, left = 12, right = left + w * k + 10
  const top = 84 + Math.min(58, vw * 0.119) * 2.04 + (vw < 440 ? 152 : 128), tall = (id: CardId) => b.cards[id].h * k
  return {
    review: make("review", left, top, k), hours: make("hours", left, top + tall("review") + 10, k), slot: make("slot", left, top + tall("review") + tall("hours") + 20, k),
    bills: make("bills", right, top + 34, k), chat: make("chat", right, top + tall("bills") + 44, k),
    leads: make("leads", left, vh + 40, k), site: make("site", right, vh + 40, k),
  }
}
