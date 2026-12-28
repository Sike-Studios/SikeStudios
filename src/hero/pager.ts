import { clamp, mix } from "@/lib/motion"

/** How long the wheel has to be silent before the next push counts as a new swipe. */
const QUIET = 140
const wide = (t: number) => 1 - (1 - t) ** 3

/**
 * Makes a stretch of the page move one stop at a time. A swipe on a trackpad or a turn of a wheel goes to the
 * next stop and no further, however hard it was; the next swipe goes to the one after. Touch screens get the
 * same thing from CSS scroll snapping, so this only listens to wheels and keys.
 */
export function makePager(stops: () => number[]) {
  let hold: { from: number; to: number; t0: number; ms: number } | null = null
  let raf = 0, last = -1e4, dir = 0, began = 0, turned = 0, level = 0, peak = 0, low = 0, seen = scrollY

  const at = (now: number) => (hold ? mix(hold.from, hold.to, wide(clamp((now - hold.t0) / hold.ms))) : scrollY)
  const tick = (now: number) => {
    raf = 0
    if (!hold) return
    const y = at(now)
    // The leftover push of a swipe keeps moving the page underneath. What is drawn follows `at`, not the page.
    if (Math.abs(scrollY - y) > 0.5) scrollTo({ top: y, behavior: "instant" })
    if (now - hold.t0 > hold.ms && now - last > QUIET) { hold = null; seen = scrollY; return }
    raf = requestAnimationFrame(tick)
  }
  const go = (to: number) => {
    const now = performance.now(), from = at(now)
    hold = { from, to, t0: now, ms: 360 + 340 * clamp((Math.abs(to - from) / innerHeight - 0.4) / 0.6) }
    began = now
    raf ||= requestAnimationFrame(tick)
  }
  const next = (way: number) => {
    const y = hold ? hold.to : scrollY, all = stops()
    return way > 0 ? all.find((s) => s > y + 4) : all.filter((s) => s < y - 4).pop()
  }
  /** Moves one stop. Says no when there is none that way, so the page scrolls on as usual. */
  const step = (way: number) => {
    const to = next(way)
    if (to === undefined) { hold = null; return false }
    go(to)
    return true
  }
  /** The stop this move would run past from outside, if any. */
  const crossing = (from: number, to: number) => {
    const all = stops(), a = all[0], b = all[all.length - 1]
    return from < a - 4 && to >= a ? a : from > b + 4 && to <= b ? b : undefined
  }
  const inside = (y: number) => { const all = stops(); return y >= all[0] - 4 && y <= all[all.length - 1] + 4 }

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    // The time it happened, not the time a busy page got to it.
    const now = e.timeStamp, way = Math.sign(e.deltaY), delta = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), force = Math.abs(delta)
    const spun = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0, notch = e.deltaMode === 1 || (Math.abs(spun) >= 120 && spun % 120 === 0)
    // Right after a stop takes hold the page may be busy, and a gap then is lag, not a new swipe.
    let fresh = way !== dir || (now - last > QUIET && now - began > 260)
    last = now
    dir = way
    if (fresh) { level = peak = low = force; turned = now }
    else {
      level = (level + force) / 2
      if (level > peak) peak = low = level
      low = Math.min(low, level)
      // A swipe fades out. If it picks up again, that is the next swipe.
      if (low < peak * 0.65 && level > low * 1.7 + 6 && now - turned > 200) { fresh = true; peak = low = level; turned = now }
      // A mouse wheel that keeps turning keeps going, at a pace you can follow.
      if (notch && now - began > 460) fresh = true
    }
    if (hold) {
      if (!fresh || step(way)) { if (e.cancelable) e.preventDefault() }
      return
    }
    const edge = crossing(scrollY, scrollY + delta)
    if (edge !== undefined) go(edge)
    else if (!inside(scrollY) || next(way) === undefined) return
    // The tail of a swipe that already moved a stop does not move another.
    else if (fresh) step(way)
    if (e.cancelable) e.preventDefault()
  }
  // A long swipe that started further up arrives here without the wheel event being ours to stop.
  const onScroll = () => {
    const from = seen
    seen = scrollY
    if (hold || performance.now() - last > 400) return
    const edge = crossing(from, seen)
    if (edge !== undefined) go(edge)
  }
  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement, way = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === " " && !el.closest?.("button, a") ? (e.shiftKey ? -1 : 1) : 0)
    if (!way || e.ctrlKey || e.metaKey || e.altKey || el.closest?.("input, textarea, select, summary")) return
    const y = hold ? hold.to : scrollY, edge = crossing(y, y + way * (e.key.startsWith("Arrow") ? 60 : innerHeight * 0.9))
    if (hold && performance.now() - began < 300) return e.preventDefault()
    if (edge !== undefined) go(edge)
    else if (!inside(y) || !step(way)) return
    e.preventDefault()
  }
  addEventListener("wheel", onWheel, { passive: false })
  addEventListener("scroll", onScroll, { passive: true })
  addEventListener("keydown", onKey)
  return {
    /** Where the page is meant to be, while a stop has hold of it. */
    held: () => (hold ? at(performance.now()) : null),
    stop: () => { cancelAnimationFrame(raf); removeEventListener("wheel", onWheel); removeEventListener("scroll", onScroll); removeEventListener("keydown", onKey) },
  }
}
