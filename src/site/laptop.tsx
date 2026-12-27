import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react"
import { range, still, useScrub } from "@/lib/motion"
import corners from "@/site/laptop.json"

const LAST = corners.length - 1
const RATIO = 0.7
const SCREEN = [1120, 700]

/** Pins a flat box of w by h to four corners: top left, top right, bottom right, bottom left. */
function pin([x0, y0, x1, y1, x2, y2, x3, y3]: number[], w: number, h: number) {
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = ax * by - bx * ay
  const g = (sx * by - bx * sy) / det, k = (ax * sy - sx * ay) / det
  const m = [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0, x0, y0, 0, 1,
  ]
  return `matrix3d(${m.map((n) => +n.toFixed(8)).join()})`
}

/** First, last, then the gaps between them, so it can already move while the rest arrives. */
function order() {
  const out = new Set([LAST, 0])
  for (let step = 16; step >= 1; step /= 2) for (let i = 0; i <= LAST; i += step) out.add(i)
  return [...out]
}

async function load(src: string) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

/**
 * A rendered laptop that turns to face you and opens as you scroll. It is a set of small pictures,
 * and the site on its screen is real page content held to the screen's corners.
 */
export function Laptop({ track, near, onOpen, children }: { track: RefObject<HTMLElement | null>; near: boolean; onOpen: (open: boolean) => void; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const pics = useRef<(HTMLImageElement | undefined)[]>([])
  const sharp = useRef<HTMLImageElement>(null)
  const held = useRef(0)

  const draw = useCallback((p: number) => {
    held.current = p
    const c = canvas.current!, w = frame.current!.clientWidth
    let at = Math.round(p * LAST), pic: HTMLImageElement | null | undefined = at === LAST ? sharp.current ?? pics.current[at] : pics.current[at]
    // Not here yet: use the closest one that is.
    for (let d = 1; !pic && d <= LAST; d++) {
      if (pics.current[at - d]) { pic = pics.current[at - d]; at -= d } else if (pics.current[at + d]) { pic = pics.current[at + d]; at += d }
    }
    if (!pic && sharp.current) { pic = sharp.current; at = LAST }
    onOpen(!!pic && p > 0.74)
    if (!pic || !w) return
    const px = Math.round(w * Math.min(1.8, devicePixelRatio)), key = `${pic.src}|${px}`
    if (c.dataset.key === key) return
    if (c.width !== px) { c.width = px; c.height = Math.round(px * RATIO) }
    const ctx = c.getContext("2d")!
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.drawImage(pic, 0, 0, c.width, c.height)
    c.dataset.key = key
    const q = corners[at].map((n, i) => n * w * (i % 2 ? RATIO : 1))
    // A hair bigger than the glass, so none of its edge shows around the picture.
    const mx = (q[0] + q[2] + q[4] + q[6]) / 4, my = (q[1] + q[3] + q[5] + q[7]) / 4
    const face = (q[4] - q[0]) * (q[7] - q[3]) - (q[6] - q[2]) * (q[5] - q[1])
    const s = screen.current!.style
    s.visibility = face > w * w * 0.02 ? "visible" : "hidden"
    s.transform = pin(q.map((n, i) => { const m = i % 2 ? my : mx; return m + (n - m) * 1.0045 }), SCREEN[0], SCREEN[1])
    s.setProperty("--wake", range(at / LAST, 0.5, 0.74).toFixed(3))
  }, [onOpen])

  useScrub(track, (r, vh) => {
    if (innerWidth < 760) { const s = frame.current!.getBoundingClientRect(); return (vh * 1.02 - s.top) / (vh * 0.66) }
    return (vh * 0.85 - r.top) / (vh * 1.45)
  }, draw)

  useEffect(() => {
    if (!near) return
    let off = false
    const show = () => { if (!off) draw(held.current) }
    load("laptop/open.avif").catch(() => load("laptop/open.webp")).then((img) => { sharp.current = img; show() }, () => {})
    if (!still()) (async () => {
      const todo = order()
      await Promise.all(Array.from({ length: 6 }, async () => {
        for (let i = todo.shift(); i !== undefined && !off; i = todo.shift()) {
          try { pics.current[i] = await load(`laptop/${String(i).padStart(3, "0")}.avif`); show() } catch { return }
        }
      }))
    })()
    const size = new ResizeObserver(show)
    size.observe(frame.current!)
    return () => { off = true; size.disconnect() }
  }, [near, draw])

  return (
    <div ref={frame} className="w-frame" aria-hidden>
      <canvas ref={canvas} />
      <div ref={screen} className="screen">{children}</div>
    </div>
  )
}
