import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react"
import { ArrowRight, CalendarDays, Globe, LayoutGrid, MessageSquare, Receipt, Star, Users } from "lucide-react"
import { CTA, hero, services } from "@/content"
import { Show, type ShowHandle } from "@/site/show"
import { lengths } from "./camera"
import { makePager } from "./pager"
import { Chat, Hours, Invoices, Leads, Review, Schedule, Website, type Answer, type CardProps } from "./cards"
import { BEATS, DONE, LAST, WHERE, businesses, since, type Business } from "./data"
import { IDS, boardFor, looseFor, modeFor, pageFor, widen, type Board, type CardId } from "./layout"
import "./hero.css"

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)
const out = (t: number) => 1 - (1 - t) ** 4

const CARDS: Record<CardId, (p: CardProps) => ReactNode> = { hours: Hours, leads: Leads, chat: Chat, bills: Invoices, site: Website, slot: Schedule, review: Review }

/** Vanta's opening: count, a small window opens fast to a thin border, then crawls to full. */
const INTRO = { count: 620, open: 920, cards: 1180, done: 2760 }

/** 0: the headline and its button are up. 1: they are gone. 2: the whole hero has scrolled by. 3: the camera is inside the site, so nothing else shows. */
export type Stage = 0 | 1 | 2 | 3

export function Hero({ onPast }: { onPast: (stage: Stage) => void }) {
  const wrap = useRef<HTMLElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const show = useRef<ShowHandle>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const nodes = useRef<Partial<Record<CardId, HTMLDivElement | null>>>({})
  const [still] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  // vw is what media queries see. wide leaves out the scrollbar, so things centre with the rest of the page.
  const [size, setSize] = useState(() => ({ vw: innerWidth, wide: document.documentElement.clientWidth, vh: innerHeight }))
  const mode = modeFor(size.vw)
  const { base, layout, head, bar, room, scale } = useMemo(() => {
    const base = boardFor(size.vw), feed = mode === "feed"
    const head = 68, bar = feed ? 60 : 72, room = size.vh - head - bar - (feed ? 92 : 26), page = pageFor(size.vw, size.wide)
    const scale = feed ? 1 : Math.min(page / base.w, room / base.h)
    return { base, layout: feed ? base : widen(base, page / scale), head, bar, room, scale }
  }, [size, mode])
  const { at, scene, dockPx, holdPx, pan, bx, by } = useMemo(() => {
    const { wide: vw, vh } = size, feed = mode === "feed", s = scale
    // On phones the page is longer than the screen, so scrolling moves through it.
    const pan = feed ? Math.max(0, layout.h - room) : 0
    const bx = vw / 2, by = head + bar + (feed ? layout.h / 2 : Math.max(0, (room - layout.h * s) / 2) + (layout.h * s) / 2)
    const on = (x: number, y: number) => ({ x: bx + (x - layout.w / 2) * s, y: by + (y - layout.h / 2) * s - pan })
    return { at: lengths(mode, services.length), scene: { vw, vh, mode, board: layout, scale: s, on }, pan, bx, by, dockPx: vh * (feed ? 0.85 : 1.05), holdPx: feed ? pan * 1.15 + vh * 0.1 : vh * 0.42 }
  }, [size, mode, layout, room, head, bar, scale])
  const jump = useCallback((i: number) => scrollTo({ top: wrap.current!.offsetTop + dockPx + holdPx + at.stops[i + 1] * size.vh }), [at, dockPx, holdPx, size.vh])
  const [biz, setBiz] = useState(0)
  const [step, setStep] = useState(still ? LAST : 0)
  const [picked, setPicked] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [docked, setDocked] = useState(false)
  // The shot has clicked the Website tab.
  const [tab, setTab] = useState(false)
  const [near, setNear] = useState(still)
  const [intro, setIntro] = useState<"count" | "open" | "done">(still || scrollY > 40 ? "done" : "count")
  // The visitor can post or skip the drafted reply. Pointing at the card gives them time to.
  const [answer, setAnswer] = useState<Answer>(null)
  const [hold, setHold] = useState(false)
  const beat = step ? BEATS[step - 1][0] : null
  const byScroll = mode === "feed" && docked && !still

  // The loop: one customer goes through every card, then the next kind of business takes over.
  useEffect(() => {
    if (still || !playing || tab || byScroll || (beat === "draft" && hold && !answer)) return
    const from = step === 0 ? 0 : BEATS[step - 1][1]
    const wait = beat === "draft" && answer ? 1.3 : (step < BEATS.length ? BEATS[step][1] : 0) - from
    const id = setTimeout(() => {
      if (step < LAST) return setStep(step + 1)
      if (!picked) setBiz((biz + 1) % businesses.length)
      setStep(0)
    }, Math.max(60, wait * 1000))
    return () => clearTimeout(id)
  }, [still, playing, tab, byScroll, step, biz, picked, beat, hold, answer])
  useEffect(() => { if (!still && step < 3) setAnswer(null) }, [step, biz, still])

  const choose = useCallback((i: number) => { setPicked(true); setBiz(i); if (!still) setStep((s) => (matchMedia("(max-width: 759px)").matches ? s : 0)) }, [still])

  useEffect(() => {
    const fit = () => setSize((s) => {
      // Phone browsers resize when their toolbar hides. Only width changes should move things.
      const vh = wrap.current?.querySelector<HTMLElement>(".pin")?.clientHeight ?? innerHeight
      const wide = document.documentElement.clientWidth
      return s.vw === innerWidth && s.wide === wide && Math.abs(s.vh - vh) < 2 ? s : { vw: innerWidth, wide, vh }
    })
    fit()
    addEventListener("resize", fit)
    // The scrollbar showing up after the opening changes the width without a resize event.
    const watch = new ResizeObserver(fit)
    watch.observe(wrap.current!.parentElement!)
    return () => { removeEventListener("resize", fit); watch.disconnect() }
  }, [])

  useLayoutEffect(() => {
    const el = wrap.current!, bd = board.current!
    const { wide: vw, vh } = size, s = scale
    const loose = looseFor(vw, vh, base, mode)
    el.style.height = still ? "" : `${vh * (1 + at.total) + dockPx + holdPx}px`
    bd.style.setProperty("--scale", `${s}`)
    const low: CardId[] = mode === "desk" ? ["leads", "review"] : ["review"]
    copy.current!.style.setProperty("--room", `${Math.min(...low.map((id) => loose[id].y - (layout.cards[id].h * loose[id].k) / 2)) - 8}px`)
    if (still) {
      el.style.setProperty("--dock", "1")
      const gone = new IntersectionObserver(([e]) => onPast(e.isIntersecting ? 0 : 2), { rootMargin: "-68px 0px 0px" })
      gone.observe(copy.current!)
      return () => gone.disconnect()
    }

    const st = { px: 0, tab: false, covered: false, last: 0, raf: 0, seen: true, dock: false, stage: 0 as Stage, step: 0, at: 0, w: {} as Partial<Record<CardId, number>> }
    // How far down the page each beat happens on a phone.
    const marks = BEATS.map(([beat], i) => {
      if (WHERE[beat] === "site") return -1
      const c = layout.cards[WHERE[beat]], first = BEATS.findIndex(([x]) => WHERE[x] === WHERE[beat])
      return Math.min(pan * 0.96, c.y + c.h / 2 - room * (0.76 - (i - first) * 0.07))
    })
    const born = Number(el.dataset.born || 0)
    const goal = () => Math.max(0, -el.getBoundingClientRect().top)
    st.px = goal()
    // Where the shot's pointer starts, and what it clicks.
    const tabItem = bd.querySelector<HTMLElement>(".side > span:last-of-type"), site = layout.cards.site
    const press = tabItem ? { x: tabItem.offsetLeft + tabItem.offsetWidth * 0.42, y: tabItem.offsetTop + tabItem.offsetHeight * 0.55 } : { x: site.x + site.w * 0.62, y: site.y + site.h * 0.5 }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - (st.last || now)) / 1000), t = now / 1000
      st.last = now
      const held = pager?.held() ?? null
      if (held !== null) st.px = held - (el.getBoundingClientRect().top + scrollY)
      else {
        st.px += (goal() - st.px) * (1 - Math.exp(-dt * 16))
        if (Math.abs(goal() - st.px) < 0.3) st.px = goal()
      }
      const p = clamp(st.px / dockPx), over = clamp((st.px - dockPx) / holdPx), u = Math.max(0, (st.px - dockPx - holdPx) / vh)
      if (p > 0.4) setNear(true)
      const age = born ? now - born : 1e6
      const y = -clamp((over * holdPx) / (pan * 1.15 || 1)) * pan
      const shot = show.current!.draw(u), zoom = shot.cam.z / shot.from.z
      if (shot.covered !== st.covered) { st.covered = shot.covered; bd.style.visibility = shot.covered ? "hidden" : ""; el.toggleAttribute("data-inside", shot.covered) }
      // During the push the dashboard moves with the camera, so the window never leaves its place on it.
      if (u > at.push[0] && !shot.covered) {
        const X = bx - (layout.w * s) / 2 - shot.from.x, Y = by - (layout.h * s) / 2 - pan - shot.from.y
        bd.style.transform = `translate(${shot.cam.x + X * zoom + (layout.w * (s * zoom - 1)) / 2}px, ${shot.cam.y + Y * zoom + (layout.h * (s * zoom - 1)) / 2}px) scale(${s * zoom})`
      } else bd.style.transform = `translate3d(${bx - layout.w / 2}px, ${by - layout.h / 2 + y}px, 0) scale(${s})`
      const [t0, t1] = at.tab, reach = ease(range(u, t0, mix(t0, t1, 0.42))), hit = range(u, mix(t0, t1, 0.42), mix(t0, t1, 0.56))
      const tab = u > mix(t0, t1, 0.47)
      if (tab !== st.tab) { st.tab = tab; setTab(tab) }
      const ptr = pointer.current!.style
      ptr.opacity = Math.min(range(u, t0, mix(t0, t1, 0.12)), 1 - range(u, mix(t0, t1, 0.72), mix(t0, t1, 0.9))).toFixed(3)
      ptr.transform = `translate(${mix(tabItem ? layout.w * 0.44 : press.x + 60, press.x, reach).toFixed(1)}px, ${mix(tabItem ? layout.h * 0.72 : press.y + 90, press.y, reach).toFixed(1)}px) scale(${(1 - Math.sin(hit * Math.PI) * 0.22).toFixed(3)})`
      ptr.setProperty("--hit", hit.toFixed(3))
      const others = mode === "feed" ? 1 : 1 - ease(range(u, mix(t0, t1, 0.48), mix(t0, t1, 0.82)))
      el.style.setProperty("--dock", ease(range(p, 0.5, 0.95)).toFixed(4))
      const lift = range(p, 0, 0.42)
      copy.current!.style.transform = `translate3d(0, ${(-lift * vh * 0.2).toFixed(1)}px, 0)`
      copy.current!.style.opacity = (1 - range(p, 0.1, 0.38)).toFixed(3)
      copy.current!.style.visibility = p > 0.4 ? "hidden" : ""
      const tl = ease(range(p, 0.6, 0.96))
      title.current!.style.opacity = (tl * (1 - range(u, at.push[0], mix(...at.push, 0.22)))).toFixed(3)
      title.current!.style.visibility = u > mix(...at.push, 0.22) ? "hidden" : ""
      title.current!.style.transform = `translate3d(0, ${((1 - tl) * 26).toFixed(1)}px, 0)`

      if (!shot.covered) IDS.forEach((id, i) => {
        const node = nodes.current[id]
        if (!node) return
        const slot = layout.cards[id], at = loose[id]
        const e = out(range(age, INTRO.cards - INTRO.open + i * 55, INTRO.cards - INTRO.open + i * 55 + 1250))
        const j = ease(range(p, 0.04 + i * 0.025, 0.8 + i * 0.025))
        const free = 1 - j
        // Loose cards only breathe up and down. Any sideways drift reads as a glitch.
        const sway = Math.sin(t * 0.5 + i * 1.9) * 4 * free
        // Cards open outward from the middle of the screen, then travel to their place on the page.
        const lx = mix(vw / 2 + (at.x - vw / 2) * 0.35, at.x, e)
        const ly = mix(vh * 0.52 + (at.y - vh * 0.52) * 0.35, at.y, e) + sway
        const cx = slot.x + slot.w / 2, cy = slot.y + slot.h / 2
        const X = (lx - bx) / s + layout.w / 2, Y = (ly - by - y) / s + layout.h / 2
        const size = mix((at.k / s) * mix(0.8, 1, e), 1, j)
        // Loose cards keep their own width and stretch to the column as they land.
        const cw = Math.round(mix(base.cards[id].w, slot.w, j))
        if (st.w[id] !== cw) { st.w[id] = cw; node.style.width = `${cw}px` }
        node.style.transform = `translate3d(${((X - cx) * free + (slot.w - cw) / 2).toFixed(2)}px, ${((Y - cy) * free).toFixed(2)}px, 0) scale(${size.toFixed(4)})`
        node.style.opacity = (Math.min(1, e * 1.6) * (id === "site" ? 1 : others)).toFixed(3)
        node.style.setProperty("--lift", free.toFixed(3))
      })
      const dock = p > 0.62
      if (dock !== st.dock) { st.dock = dock; setDocked(dock) }
      const stage: Stage = p <= 0.3 ? 0 : u > mix(...at.push, 0.2) && u < mix(...at.out, 0.72) ? 3 : (mode === "feed" && !shot.covered) || el.getBoundingClientRect().bottom < innerHeight - 6 ? 2 : 1
      if (stage !== st.stage) { st.stage = stage; onPast(stage) }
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
    const sight = new IntersectionObserver(([e]) => { st.seen = e.isIntersecting; st.last = 0; if (!e.isIntersecting) { st.stage = 2; onPast(2) } setPlaying(e.isIntersecting); if (st.seen) wake() })
    sight.observe(el)
    const pager = matchMedia("(pointer: coarse)").matches ? null : makePager(() => { const top = el.getBoundingClientRect().top + scrollY; return at.stops.map((s) => Math.round(top + dockPx + holdPx + s * vh)) })
    draw(performance.now())
    return () => { cancelAnimationFrame(st.raf); sight.disconnect(); pager?.stop() }
  }, [size, base, layout, room, head, bar, scale, at, dockPx, holdPx, pan, bx, by, mode, still, onPast, intro])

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
      {/* "What we do" lands on the list. */}
      {!still && <span id="services" className="place" style={{ top: dockPx + holdPx + at.stops[1] * size.vh }} />}
      {!still && at.stops.map((s, i) => <i key={i} className="place stop" style={{ top: dockPx + holdPx + s * size.vh }} />)}
      <div className="pin">
        <Glow />
        <div ref={copy} className="hero-copy">
          <h1>{hero.title.map((l) => <span key={l}><b>{l}</b> </span>)}</h1>
          <p>{hero.text}</p>
          <Go href="#start" className="hero-go">{CTA}</Go>
        </div>
        <div ref={title} className="hero-title">
          <h2>{hero.docked}</h2>
          <Switch biz={biz} choose={choose} />
        </div>
        {!still && <Show ref={show} at={at} b={b} near={near} live={playing} scene={scene} jump={jump} />}
        <p className="sr-only">An example page showing a website, chat, leads, calendar, invoices, Google reviews and hours saved, all in one place.</p>
        <div ref={board} className="board" style={{ width: layout.w, height: layout.h }}>
          <Frame layout={layout} b={b} step={step} tab={tab} />
          {IDS.map((id) => {
            const Card = CARDS[id], { x, y, w, h } = layout.cards[id]
            return (
              <div key={id} ref={(n) => { nodes.current[id] = n }} className={`card is-${id}`} aria-hidden={id !== "review" || undefined} style={{ left: x, top: y, width: w, height: h }}
                {...(id === "review" && { onPointerEnter: (e: PointerEvent) => setHold(e.pointerType === "mouse"), onPointerLeave: () => setHold(false), onFocus: () => setHold(true), onBlur: () => setHold(false) })}>
                <Card b={b} step={tab && id === "site" ? LAST : step} h={h} answer={answer} onAnswer={setAnswer} />
              </div>
            )
          })}
          <div ref={pointer} className="pointer" data-touch={layout.side === 0 || undefined} aria-hidden><i /><svg viewBox="0 0 16 18"><path d="M1.5 1l12 7.2-5.6 1.3-2.8 5.4z" /></svg></div>
        </div>
      </div>
      {still && <Show at={at} b={b} near live={false} scene={scene} jump={jump} />}
      {!still && <div data-spy="services" className="place" style={{ top: dockPx + holdPx + at.out[1] * size.vh, bottom: 0 }} />}
    </section>
  )
}

/** The one soft light on the page: green into pink, right behind the headline. */
const Glow = () => <div className="glow" aria-hidden><i /></div>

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
  since(step, "hours") ? b.log.hours : since(step, "posted") ? "Reply posted" : since(step, "draft") ? b.log.draft : since(step, "review") ? b.log.review : since(step, "paid") ? b.log.paid : since(step, "sent") ? b.log.sent
  : since(step, "slot") ? b.log.slot : since(step, "lead") ? b.log.lead : since(step, "reply") ? b.log.chat : since(step, "live") ? b.log.site : "Good morning"

function Frame({ layout, b, step, tab }: { layout: Board; b: Business; step: number; tab: boolean }) {
  const line = said(b, step)
  const items = [[LayoutGrid, "Overview"], [Users, b.words.leads], [CalendarDays, b.words.calendar], [Receipt, b.words.invoices], [MessageSquare, "Chat"], [Star, "Reviews"], [Globe, "Website"]] as const
  return (
    <div className="frame" aria-hidden>
      {layout.side > 0 && (
        <div className="side" style={{ width: layout.side }}>
          <div className="org"><b>Y</b>Your company</div>
          {items.map(([Icon, label], i) => <span key={i} data-on={(tab ? label === "Website" : i === 0) || undefined}><Icon />{label}{label === "Reviews" && since(step, "draft") && !since(step, "posted") && <u>1</u>}</span>)}
          <small>Example data</small>
        </div>
      )}
      <div className="top" style={{ height: layout.top, left: layout.side }}>
        <span>{layout.side > 0 ? (tab ? "Website" : "Overview") : "Your company"}</span>
        <em key={line}>{line}</em>
      </div>
    </div>
  )
}

export function Go({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} className={`go ${className}`}><span>{children}</span><ArrowRight aria-hidden /></a>
}
