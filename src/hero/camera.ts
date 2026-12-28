import { clamp, mix, range } from "@/lib/motion"
import type { Board, Mode } from "./layout"

/** The browser window everything turns around, in its own pixels. */
export const WIN = { w: 1120, h: 700, bar: 52, text: 17, slim: 32, small: 12 }
/** The rendered laptop, drawn so its screen is exactly as big as the window. */
export const MAC = { w: 1714, h: 1200, x: -297, y: -181, mid: 0.367, tall: 0.545 }
/** Corners of the laptop's glass around the window: top left, top right, bottom right, bottom left. */
const GLASS = [0.17621, 0.15352, 0.82379, 0.15352, 0.82964, 0.73243, 0.17036, 0.73243].map((n, i) => (i % 2 ? n * MAC.h + MAC.y : n * MAC.w + MAC.x))
const FLAT = [0, 0, WIN.w, 0, WIN.w, WIN.h, 0, WIN.h]

/** Where the window's top left corner is on screen, and how big one of its pixels is. */
export interface Cam { x: number; y: number; z: number }

/** How long each part of the shot lasts, in screens of scrolling. */
export const lengths = (mode: Mode, services: number) => {
  // Touch screens move by the finger, so each service gets a little more room there.
  const step = mode === "feed" ? 0.5 : 0.42
  const parts = { tab: mode === "feed" ? 0.26 : 0.42, push: 0.5, load: 0.2, pull: 0.46, fill: 0.08, out: 0.7, rest: mode === "feed" ? 0.2 : 0.24, side: mode === "feed" ? 0.28 : 0.42, list: services * step, tail: 0.1 }
  let sum = 0
  const at = {} as Record<keyof typeof parts, [number, number]>
  for (const [k, v] of Object.entries(parts)) { at[k as keyof typeof parts] = [sum, sum + v]; sum += v }
  // Where the page comes to rest: the heading, then every service.
  const stops = [mix(...at.rest, 0.5), ...Array.from({ length: services }, (_, i) => at.list[0] + (i + 0.5) * step)]
  return { ...at, total: sum, step, stops }
}
export type Lengths = ReturnType<typeof lengths>

const soft = (t: number) => mix(t, t * t * (3 - 2 * t), 0.9)
/** A real zoom: size changes by ratio, and the point it zooms on stays put. */
function glide(a: Cam, b: Cam, t: number): Cam {
  const z = a.z * (b.z / a.z) ** t, u = Math.abs(b.z - a.z) < 1e-4 ? t : (z - a.z) / (b.z - a.z)
  return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z }
}

export interface Keys { card: Cam; tab: Cam; url: Cam; close: Cam; fill: Cam; rest: Cam; side: Cam; cardH: number; tabH: number; text: number }
export interface Scene {
  vw: number; vh: number; mode: Mode; board: Board; scale: number
  /** Screen position of a point on the dashboard. */
  on: (x: number, y: number) => { x: number; y: number }
  /** Width of the address at its own size. */
  text: number
  /** Free space for the laptop: under the heading, then in the services list. */
  a: DOMRect; b: DOMRect
}

/** Every place the camera stops. */
export function keysFor({ vw, vh, mode, board, scale, on, text, a, b }: Scene): Keys {
  const site = board.cards.site, centre = (x: number, y: number, z: number): Cam => ({ x: x - (WIN.w / 2) * z, y: y - (WIN.bar / 2) * z, z })
  let card: Cam, tab: Cam, cardH: number = WIN.h, tabH: number = WIN.h
  if (mode === "feed") {
    // On a phone the card already fills the width, so the camera goes straight for its address.
    const p = on(site.x + 11 + 31 + 7 + (text * 12.5) / WIN.text / 2, site.y + 17)
    card = tab = centre(p.x, p.y, (12.5 * scale) / WIN.text)
  } else {
    const left = board.side ? board.side + 16 : 16, w = board.w - 16 - left, h = board.h - 16 - board.top
    const cz = (site.w * scale) / WIN.w, tz = (w * scale) / WIN.w
    card = { ...on(site.x, site.y), z: cz }
    tab = { ...on(left, board.top), z: tz }
    cardH = (site.h * scale) / cz
    tabH = (h * scale) / tz
  }
  const url = centre(vw / 2, vh * 0.43, (vw * (mode === "feed" ? 0.84 : 0.64)) / text)
  const close = centre(vw / 2, vh * 0.43, url.z * 1.05)
  // Big enough that no edge or rounded corner shows.
  const cover = Math.max(vw / WIN.w, vh / WIN.h) * 1.03
  const fill: Cam = { x: (vw - WIN.w * cover) / 2, y: -cover * 4, z: cover }
  const place = (r: DOMRect, w: number): Cam => {
    const z = Math.min(1220, w, r.height / MAC.tall) / MAC.w
    return { x: r.left + r.width / 2 - (WIN.w / 2) * z, y: r.top + r.height / 2 - MAC.w * MAC.mid * z - MAC.y * z, z }
  }
  return { card, tab, url, close, fill, rest: place(a, vw * 1.14), side: place(b, b.width * 1.2), cardH, tabH, text }
}

export function shoot(u: number, at: Lengths, k: Keys): Cam {
  const t = (part: keyof Omit<Lengths, "total" | "step" | "stops">) => range(u, ...at[part])
  if (u < at.push[0]) return glide(k.card, k.tab, soft(range(u, mix(...at.tab, 0.52), at.tab[1])))
  if (u < at.load[0]) return glide(k.tab, k.url, soft(t("push")))
  if (u < at.pull[0]) return glide(k.url, k.close, t("load"))
  const near: Cam = { ...k.fill, x: k.fill.x - WIN.w * k.fill.z * 0.025, z: k.fill.z * 1.05 }
  if (u < at.fill[0]) return glide(k.close, near, soft(t("pull")))
  if (u < at.out[0]) return glide(near, k.fill, t("fill"))
  if (u < at.side[0]) return glide(k.fill, k.rest, soft(t("out")))
  return glide(k.rest, k.side, soft(t("side")))
}

/** Holds the window to the laptop's glass. 0 is a flat window, 1 is pinned to the glass. */
export function glass(t: number, h: number) {
  // A hair bigger than the glass, so none of its edge shows around the picture.
  const q = GLASS.map((n, i) => mix(FLAT[i], (i % 2 ? WIN.h / 2 : WIN.w / 2) + (n - (i % 2 ? WIN.h / 2 : WIN.w / 2)) * 1.0045, clamp(t)))
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q, w = WIN.w
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = ax * by - bx * ay
  const g = (sx * by - bx * sy) / det, j = (ax * sy - sx * ay) / det
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, g / w, (x3 - x0 + j * x3) / h, (y3 - y0 + j * y3) / h, j / h, x0, y0]
  return {
    css: `matrix3d(${[m[0], m[1], 0, m[2], m[3], m[4], 0, m[5], 0, 0, 1, 0, m[6], m[7], 0, 1].map((n) => +n.toFixed(8)).join()})`,
    point: (x: number, y: number) => { const d = m[2] * x + m[5] * y + 1; return { x: (m[0] * x + m[3] * y + m[6]) / d, y: (m[1] * x + m[4] * y + m[7]) / d } },
  }
}
