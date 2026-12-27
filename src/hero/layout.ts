export type CardId = "site" | "chat" | "leads" | "slot" | "bills" | "review" | "hours"
export interface Box { x: number; y: number; w: number; h: number }
export interface Board { w: number; h: number; side: number; top: number; cards: Record<CardId, Box> }

export const IDS: CardId[] = ["site", "chat", "review", "bills", "slot", "leads", "hours"]

/** Where every card lives once it has joined the page. */
const desk: Board = {
  w: 1180, h: 690, side: 184, top: 56,
  cards: {
    site: { x: 200, y: 56, w: 260, h: 196 }, review: { x: 200, y: 264, w: 260, h: 186 }, slot: { x: 200, y: 462, w: 260, h: 212 },
    hours: { x: 472, y: 56, w: 380, h: 228 }, leads: { x: 472, y: 296, w: 380, h: 378 },
    chat: { x: 864, y: 56, w: 300, h: 330 }, bills: { x: 864, y: 398, w: 300, h: 276 },
  },
}
const pair: Board = {
  w: 732, h: 1080, side: 0, top: 52,
  cards: {
    hours: { x: 16, y: 52, w: 344, h: 228 }, leads: { x: 16, y: 292, w: 344, h: 330 }, slot: { x: 16, y: 634, w: 344, h: 214 }, review: { x: 16, y: 860, w: 344, h: 204 },
    chat: { x: 372, y: 52, w: 344, h: 330 }, bills: { x: 372, y: 394, w: 344, h: 328 }, site: { x: 372, y: 734, w: 344, h: 330 },
  },
}
/** Phones: one column, in the order the story happens. */
const feed = (w: number): Board => {
  const cards = {} as Board["cards"]
  let y = 48
  const tall: [CardId, number][] = [["site", 210], ["chat", 326], ["leads", 268], ["slot", 206], ["bills", 278], ["review", 172], ["hours", 236]]
  for (const [id, h] of tall) { cards[id] = { x: 8, y, w: w - 16, h }; y += h + 10 }
  return { w, h: y - 2, side: 0, top: 48, cards }
}

export type Mode = "desk" | "pair" | "feed"
export const modeFor = (vw: number): Mode => (vw >= 1000 ? "desk" : vw >= 760 ? "pair" : "feed")
export const boardFor = (vw: number) => ({ desk: () => desk, pair: () => pair, feed: () => feed(Math.min(vw - 24, 480)) })[modeFor(vw)]()

export interface Loose { x: number; y: number; k: number }
/** Centre and size of each card while it is still loose around the headline, in screen pixels. */
export function looseFor(vw: number, vh: number, b: Board): Record<CardId, Loose> {
  const mode = modeFor(vw), c = vw / 2
  const make = (id: CardId, left: number, top: number, k: number): Loose => ({ x: left + (b.cards[id].w * k) / 2, y: top + (b.cards[id].h * k) / 2, k })
  if (mode === "desk") {
    const k = Math.min(1.08, Math.max(0.7, Math.min(vw / 1440, vh / 880)))
    const kx = Math.min(vw, 1680) / 1440
    // Positions are drawn on a 1440 by 900 sheet: some hang from the top, some stand on the bottom.
    const from = (id: CardId, X: number, Y: number, low = false) => {
      const w = b.cards[id].w * k, right = X > 720
      const edge = c + (X - 720) * kx
      return make(id, right ? edge - w : edge, low ? vh - (900 - Y) * k : 68 + (Y - 68) * k, k)
    }
    return {
      site: from("site", 56, 112), review: from("review", 20, 332), slot: from("slot", 68, 542),
      leads: from("leads", 338, 622, true), hours: from("hours", 1120, 690, true),
      chat: from("chat", 1388, 104), bills: from("bills", 1434, 458),
    }
  }
  if (mode === "pair") {
    const k = 0.74, w = 344 * k, at = (n: number) => 20 + n * (w + 14), top = vh * 0.46, tall = (id: CardId) => b.cards[id].h * k
    return {
      review: make("review", at(0), top, k), leads: make("leads", at(0), top + tall("review") + 14, k), site: make("site", at(0), vh + 40, k),
      hours: make("hours", at(1), top + 56, k), slot: make("slot", at(1), top + tall("hours") + 70, k),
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
