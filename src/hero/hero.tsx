import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ArrowRight, CalendarDays, Globe, LayoutGrid, MessageSquare, Receipt, Star, Users } from "lucide-react"
import { CTA, hero } from "@/content"
import { Chat, Hours, Invoices, Leads, Review, Schedule, Website, type CardProps } from "./cards"
import { BEATS, LAST, WHERE, businesses, since, type Business } from "./data"
import { IDS, boardFor, looseFor, modeFor, type Board, type CardId } from "./layout"
import "./hero.css"

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)
const out = (t: number) => 1 - (1 - t) ** 4

const CARDS: Record<CardId, (p: CardProps) => ReactNode> = { hours: Hours, leads: Leads, chat: Chat, bills: Invoices, site: Website, slot: Schedule, review: Review }
/** How much each card drifts and leans toward the pointer while loose. */
const DEPTH: Record<CardId, number> = { site: 0.7, review: 1.1, leads: 0.9, chat: 1, bills: 0.75, slot: 1.2, hours: 0.85 }

/** Vanta's opening: count, a small window opens fast to a thin border, then crawls to full. */
const INTRO = { count: 620, open: 920, cards: 1180, done: 2760 }

export function Hero({ onPast }: { onPast: (past: boolean) => void }) {
  const wrap = useRef<HTMLElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const nodes = useRef<Partial<Record<CardId, HTMLDivElement | null>>>({})
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  const [size, setSize] = useState(() => ({ vw: innerWidth, vh: innerHeight }))
  const layout = boardFor(size.vw), mode = modeFor(size.vw)
  const [biz, setBiz] = useState(0)
  const [step, setStep] = useState(still ? LAST : 0)
  const [picked, setPicked] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [docked, setDocked] = useState(false)
  const [intro, setIntro] = useState<"count" | "open" | "done">(still || scrollY > 40 ? "done" : "count")
  const byScroll = mode === "feed" && docked && !still

  // The loop: one customer goes through every card, then the next kind of business takes over.
  useEffect(() => {
    if (still || !playing || byScroll) return
    const from = step === 0 ? 0 : BEATS[step - 1][1]
    const wait = (step < BEATS.length ? BEATS[step][1] : 0) - from
    const id = setTimeout(() => {
      if (step < LAST) return setStep(step + 1)
      if (!picked) setBiz((biz + 1) % businesses.length)
      setStep(0)
    }, Math.max(60, wait * 1000))
    return () => clearTimeout(id)
  }, [still, playing, byScroll, step, biz, picked])

  const choose = useCallback((i: number) => { setPicked(true); setBiz(i); if (!still) setStep((s) => (matchMedia("(max-width: 759px)").matches ? s : 0)) }, [still])

  useEffect(() => {
    const fit = () => setSize((s) => {
      // Phone browsers resize when their toolbar hides. Only width changes should move things.
      const vh = wrap.current?.querySelector<HTMLElement>(".pin")?.clientHeight ?? innerHeight
      return s.vw === innerWidth && Math.abs(s.vh - vh) < 2 ? s : { vw: innerWidth, vh }
    })
    fit()
    addEventListener("resize", fit)
    return () => removeEventListener("resize", fit)
  }, [])

  useLayoutEffect(() => {
    const el = wrap.current!, bd = board.current!
    const { vw, vh } = size
    const loose = looseFor(vw, vh, layout)
    const head = 68, bar = mode === "feed" ? 60 : 72, foot = mode === "feed" ? 92 : 26
    const room = vh - head - bar - foot
    const s = mode === "feed" ? 1 : Math.min(1.2, (vw - 48) / layout.w, room / layout.h)
    // On phones the page is longer than the screen, so scrolling moves through it.
    const pan = mode === "feed" ? Math.max(0, layout.h - room) : 0
    const bx = vw / 2, by = head + bar + (mode === "feed" ? layout.h / 2 : Math.max(0, (room - layout.h * s) / 2) + (layout.h * s) / 2)
    const dockPx = vh * (mode === "feed" ? 0.85 : 1.05), holdPx = mode === "feed" ? pan * 1.15 + vh * 0.25 : vh * 0.95
    el.style.height = still ? "" : `${vh + dockPx + holdPx}px`
    bd.style.setProperty("--scale", `${s}`)
    title.current!.style.setProperty("--w", `${layout.w * s}px`)
    if (still) {
      el.style.setProperty("--dock", "1")
      const gone = new IntersectionObserver(([e]) => onPast(!e.isIntersecting), { rootMargin: "-68px 0px 0px" })
      gone.observe(copy.current!)
      return () => gone.disconnect()
    }

    const st = { p: 0, mx: 0, my: 0, tx: 0, ty: 0, last: 0, raf: 0, seen: true, dock: false, past: false, step: 0, at: 0 }
    // How far down the page each beat happens on a phone.
    const marks = BEATS.map(([beat], i) => {
      const c = layout.cards[WHERE[beat]], first = BEATS.findIndex(([x]) => WHERE[x] === WHERE[beat])
      return Math.min(pan * 0.96, c.y + c.h / 2 - room * (0.76 - (i - first) * 0.07))
    })
    const born = Number(el.dataset.born || 0)
    const goal = () => clamp(-el.getBoundingClientRect().top / dockPx) + Math.max(0, (-el.getBoundingClientRect().top - dockPx) / holdPx)
    st.p = goal()

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - (st.last || now)) / 1000), t = now / 1000
      st.last = now
      const k = 1 - Math.exp(-dt * 11)
      st.p += (goal() - st.p) * k
      st.mx += (st.tx - st.mx) * k * 0.35
      st.my += (st.ty - st.my) * k * 0.35
      const p = clamp(st.p), over = Math.max(0, st.p - 1)
      const age = born ? now - born : 1e6
      const y = -clamp((over * holdPx) / (pan * 1.15 || 1)) * pan
      bd.style.transform = `translate3d(${bx - layout.w / 2}px, ${by - layout.h / 2 + y}px, 0) scale(${s})`
      el.style.setProperty("--dock", ease(range(p, 0.5, 0.95)).toFixed(4))
      const lift = range(p, 0, 0.42)
      copy.current!.style.transform = `translate3d(0, ${(-lift * vh * 0.2).toFixed(1)}px, 0)`
      copy.current!.style.opacity = (1 - range(p, 0.1, 0.38)).toFixed(3)
      copy.current!.style.visibility = p > 0.4 ? "hidden" : ""
      const tl = ease(range(p, 0.6, 0.96))
      title.current!.style.opacity = tl.toFixed(3)
      title.current!.style.transform = `translate3d(0, ${((1 - tl) * 26).toFixed(1)}px, 0)`

      IDS.forEach((id, i) => {
        const node = nodes.current[id]
        if (!node) return
        const slot = layout.cards[id], at = loose[id], d = DEPTH[id]
        const e = out(range(age, INTRO.cards - INTRO.open + i * 55, INTRO.cards - INTRO.open + i * 55 + 1250))
        const j = ease(range(p, 0.04 + i * 0.025, 0.8 + i * 0.025))
        const free = 1 - j
        const sway = Math.sin(t * 0.62 * d + i * 1.9) * 5 * free, roll = Math.cos(t * 0.5 * d + i * 2.3) * 3.5 * free
        // Cards open outward from the middle of the screen, then travel to their place on the page.
        const lx = mix(vw / 2 + (at.x - vw / 2) * 0.35, at.x, e) + roll - st.mx * 12 * d * free
        const ly = mix(vh * 0.52 + (at.y - vh * 0.52) * 0.35, at.y, e) + sway - st.my * 9 * d * free
        const cx = slot.x + slot.w / 2, cy = slot.y + slot.h / 2
        const X = (lx - bx) / s + layout.w / 2, Y = (ly - by - y) / s + layout.h / 2
        const size = mix((at.k / s) * mix(0.8, 1, e), 1, j)
        node.style.transform = `translate3d(${((X - cx) * free).toFixed(2)}px, ${((Y - cy) * free).toFixed(2)}px, 0) scale(${size.toFixed(4)})`
        node.style.opacity = Math.min(1, e * 1.6).toFixed(3)
        node.style.setProperty("--lift", free.toFixed(3))
      })
      const dock = p > 0.62
      if (dock !== st.dock) { st.dock = dock; setDocked(dock) }
      const past = p > 0.3
      if (past !== st.past) { st.past = past; onPast(past) }
      if (mode === "feed" && dock) {
        // Phones: whichever card is on screen is the one doing something.
        const goalStep = Math.min(LAST, marks.filter((m) => m <= -y).length)
        // One step at a time, so a fast flick still shows each thing happen.
        if (goalStep !== st.step && now - st.at > (goalStep > st.step ? 260 : 70)) {
          st.step += Math.sign(goalStep - st.step)
          st.at = now
          setStep(st.step)
        }
      }
    }
    const tick = (now: number) => { st.raf = 0; draw(now); if (st.seen) wake() }
    const wake = () => { st.raf ||= requestAnimationFrame(tick) }
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { st.tx = (e.clientX / vw) * 2 - 1; st.ty = (e.clientY / vh) * 2 - 1 } }
    const sight = new IntersectionObserver(([e]) => { st.seen = e.isIntersecting; st.last = 0; setPlaying(e.isIntersecting); if (st.seen) wake() })
    sight.observe(el)
    addEventListener("pointermove", move, { passive: true })
    draw(performance.now())
    return () => { cancelAnimationFrame(st.raf); sight.disconnect(); removeEventListener("pointermove", move) }
  }, [size, layout.w, mode, still, onPast, intro])

  useEffect(() => {
    if (intro === "done") return
    const root = document.documentElement
    root.classList.add("intro")
    const timers = [
      setTimeout(() => { wrap.current!.dataset.born = String(performance.now()); setIntro("open") }, INTRO.open),
      setTimeout(() => setIntro("done"), INTRO.done),
    ]
    return () => { timers.forEach(clearTimeout); root.classList.remove("intro") }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { document.documentElement.classList.toggle("intro", intro === "count") }, [intro])

  const b = businesses[biz]
  return (
    <section ref={wrap} className="hero" data-mode={mode} data-intro={intro} data-still={still || undefined} data-docked={docked || still || undefined} aria-label="Introduction">
      {intro !== "done" && <Loader />}
      <div className="pin">
        <div ref={copy} className="hero-copy">
          <h1>{hero.title.map((l) => <span key={l}><b>{l}</b> </span>)}</h1>
          <p>{hero.text}</p>
          <Go href="#contact" className="hero-go">{CTA}</Go>
        </div>
        <div ref={title} className="hero-title">
          <h2>{hero.docked}</h2>
          <Switch biz={biz} choose={choose} />
        </div>
        <p className="sr-only">An example page showing a website, chat, leads, calendar, invoices, Google reviews and hours saved, all in one place.</p>
        <div ref={board} className="board" aria-hidden style={{ width: layout.w, height: layout.h }}>
          <Frame layout={layout} b={b} step={step} />
          {IDS.map((id) => {
            const Card = CARDS[id], { x, y, w, h } = layout.cards[id]
            return <div key={id} ref={(n) => { nodes.current[id] = n }} className={`card is-${id}`} style={{ left: x, top: y, width: w, height: h }}><Card b={b} step={step} h={h} /></div>
          })}
        </div>
      </div>
    </section>
  )
}

function Loader() {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf = 0, start = 0
    const run = (t: number) => {
      start ||= t
      const p = Math.min(1, (t - start) / INTRO.count)
      setN(Math.round(p * p * (3 - 2 * p) * 100))
      if (p < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [])
  // Swap the words for the new logo when it is ready.
  return <div className="loader" aria-hidden data-full={n === 100 || undefined}><span className="loader-name">Sike Studios</span><span className="loader-count">{n}</span></div>
}

function Switch({ biz, choose }: { biz: number; choose: (i: number) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const place = () => { const on = row.current!.querySelectorAll("button")[biz]; setThumb({ x: on.offsetLeft, w: on.offsetWidth }) }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(row.current!)
    return () => watch.disconnect()
  }, [biz])
  return (
    <div ref={row} className="switch" role="group" aria-label="Show the page for">
      <i style={{ transform: `translateX(${thumb.x}px)`, width: thumb.w }} />
      {businesses.map((b, i) => <button key={b.id} type="button" aria-pressed={i === biz} onClick={() => choose(i)}>{b.tab}</button>)}
    </div>
  )
}

const said = (b: Business, step: number) =>
  since(step, "hours") ? b.log.hours : since(step, "review") ? b.log.review : since(step, "paid") ? b.log.paid : since(step, "sent") ? b.log.sent
  : since(step, "slot") ? b.log.slot : since(step, "lead") ? b.log.lead : since(step, "reply") ? b.log.chat : since(step, "live") ? b.log.site : "Good morning"

function Frame({ layout, b, step }: { layout: Board; b: Business; step: number }) {
  const line = said(b, step)
  const items = [[LayoutGrid, "Overview"], [Users, b.words.leads], [CalendarDays, b.words.calendar], [Receipt, b.words.invoices], [MessageSquare, "Chat"], [Star, "Reviews"], [Globe, "Website"]] as const
  return (
    <div className="frame">
      {layout.side > 0 && (
        <div className="side" style={{ width: layout.side }}>
          <div className="org"><b>Y</b>Your company</div>
          {items.map(([Icon, label], i) => <span key={i} data-on={i === 0 || undefined}><Icon />{label}</span>)}
          <small>Example data</small>
        </div>
      )}
      <div className="top" style={{ height: layout.top, left: layout.side }}>
        <span>{layout.side > 0 ? "Overview" : "Your company"}</span>
        <em key={line}>{line}</em>
      </div>
    </div>
  )
}

export function Go({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} className={`go ${className}`}><span>{children}</span><ArrowRight aria-hidden /></a>
}
