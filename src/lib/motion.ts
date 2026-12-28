import { useEffect, useRef, useState, type RefObject } from "react"

export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** Calls draw with a smoothed 0 to 1 while the element is on screen. `at` turns its position into progress. */
export function useScrub(ref: RefObject<HTMLElement | null>, at: (rect: DOMRect, vh: number) => number, draw: (p: number) => void) {
  const fns = useRef({ at, draw })
  const held = useRef(0)
  fns.current = { at, draw }
  useEffect(() => {
    const el = ref.current!
    if (still()) { held.current = 1; fns.current.draw(1); return }
    let raf = 0, seen = false, last = 0, p = -1, shown = -1
    const tick = (now: number) => {
      const goal = clamp(fns.current.at(el.getBoundingClientRect(), innerHeight))
      p = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-Math.min(0.05, (now - (last || now)) / 1000) * 10))
      last = now
      if (Math.abs(p - shown) > 0.0002) { shown = held.current = p; fns.current.draw(p) }
      raf = seen ? requestAnimationFrame(tick) : 0
    }
    const again = () => { shown = -1 }
    const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; if (seen && !raf) raf = requestAnimationFrame(tick) }, { rootMargin: "20% 0px" })
    fns.current.draw(held.current = clamp(fns.current.at(el.getBoundingClientRect(), innerHeight)))
    sight.observe(el)
    addEventListener("resize", again)
    return () => { cancelAnimationFrame(raf); sight.disconnect(); removeEventListener("resize", again) }
  }, [ref])
  // A new size or layout means a new draw: repeat it where we are.
  useEffect(() => { fns.current.draw(held.current) }, [draw])
}

export function useSeen(ref: RefObject<Element | null>, amount = 0.4) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const sight = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: amount })
    sight.observe(ref.current!)
    return () => sight.disconnect()
  }, [ref, amount])
  return seen
}

/** Walks through steps, waiting the given seconds in each, then starts over. Starts fresh every time it comes on, and rests on the last step for reduced motion. */
export function useLoop(waits: number[], on: boolean) {
  const [quiet] = useState(still)
  const [step, setStep] = useState(quiet ? waits.length - 1 : 0)
  const wait = waits[step]
  useEffect(() => {
    if (quiet) return
    const id = on ? setTimeout(() => setStep((s) => (s + 1) % waits.length), wait * 1000) : setTimeout(() => setStep(0), 700)
    return () => clearTimeout(id)
  }, [quiet, on, step, wait, waits.length])
  return step
}
