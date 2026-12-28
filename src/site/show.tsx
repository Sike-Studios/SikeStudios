import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { Lock, Pause, Play } from "lucide-react"
import { demos, services, servicesTitle, websites } from "@/content"
import { MAC, WIN, glass, keysFor, shoot, type Cam, type Keys, type Lengths, type Scene } from "@/hero/camera"
import type { Business } from "@/hero/data"
import { mix, range, still } from "@/lib/motion"
import { PARTS } from "@/site/tools"

export interface ShowHandle {
  /** Draws the shot at a point in the scroll. Returns the camera, where it started, and whether it hides the dashboard. */
  draw: (u: number) => { cam: Cam; from: Cam; covered: boolean }
}
interface Props {
  at: Lengths
  b: Business
  /** Start loading the site demos and the laptop. */
  near: boolean
  /** The hero is on screen. */
  live: boolean
  scene: Omit<Scene, "text" | "a" | "b">
  jump: (service: number) => void
}

/** The shot after the dashboard: into the address bar, out to the site, out to the laptop, out to everything else. */
export const Show = forwardRef<ShowHandle, Props>(function Show({ at, b, near, live, scene, jump }, handle) {
  const root = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const win = useRef<HTMLDivElement>(null)
  const omni = useRef<HTMLDivElement>(null)
  const load = useRef<HTMLElement>(null)
  const bar = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const sceneA = useRef<HTMLDivElement>(null)
  const sceneB = useRef<HTMLDivElement>(null)
  const keys = useRef<Keys | null>(null)
  const shown = useRef(-1)
  const [quiet] = useState(still)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [on, setOn] = useState(false)
  const [active, setActive] = useState(quiet ? 0 : -1)
  const [demo, setDemo] = useState(0)
  const [paused, setPaused] = useState(quiet)

  const measure = useCallback(() => {
    const home = root.current!.getBoundingClientRect(), local = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return new DOMRect(r.left - home.left, r.top - home.top, r.width, r.height) }
    const word = omni.current!.querySelector("span")!
    const text = (word.offsetWidth / parseFloat(getComputedStyle(omni.current!).fontSize)) * WIN.text
    const b = local(stage.current!)
    keys.current = keysFor({ ...scene, text, a: local(room.current!), b })
    shown.current = -1
    setBox((o) => (Math.abs(o.w - b.width) < 1 && Math.abs(o.h - b.height) < 1 ? o : { w: b.width, h: b.height }))
  }, [scene])

  const draw = useCallback((u: number) => {
    if (!keys.current) measure()
    const k = keys.current!, cam = shoot(u, at, k), covered = u > mix(...at.push, 0.62)
    if (Math.abs(u - shown.current) < 1e-5) return { cam, from: k.tab, covered }
    shown.current = u
    const el = root.current!, first = mix(...at.tab, 0.5), feed = scene.mode === "feed"
    el.style.visibility = u > first ? "visible" : "hidden"
    const grow = range(u, first, at.tab[1])
    const h = u < at.push[0] ? mix(k.cardH, k.tabH, grow) : u < at.load[0] ? k.tabH : WIN.h
    const pinned = range(u, ...at.fill), g = glass(pinned, h)
    rig.current!.style.transform = `translate(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px) scale(${cam.z.toFixed(5)})`
    rig.current!.style.opacity = feed ? range(u, mix(...at.push, 0.04), mix(...at.push, 0.3)).toFixed(3) : range(grow, 0, 0.16).toFixed(3)
    const w = win.current!.style
    w.height = `${h.toFixed(1)}px`
    w.transform = pinned ? g.css : ""
    w.setProperty("--top", u > at.fill[0] ? "0" : range(u, mix(...at.push, 0.3), mix(...at.push, 0.58)).toFixed(3))
    w.setProperty("--glare", range(u, mix(...at.out, 0.3), mix(...at.out, 0.8)).toFixed(3))
    // The site loads from left to right, and the browser goes dark behind the same edge.
    const run = range(u, mix(...at.push, 0.9), at.load[1]), edge = run < 1 ? run * scene.vw : 1e5
    const thin = range(u, mix(...at.pull, 0.55), mix(...at.out, 0.3)), high = mix(WIN.bar, WIN.slim, thin)
    w.setProperty("--cut", `${((edge - cam.x) / cam.z).toFixed(1)}px`)
    w.setProperty("--dot", run < 1 ? "#cdd5d0" : "#34413a")
    w.setProperty("--high", `${high.toFixed(2)}px`)
    w.setProperty("--round", `${mix(12, 24, pinned).toFixed(1)}px`)
    rig.current!.style.setProperty("--mac", pinned > 0 ? "1" : "0")
    // The address is laid out at its real size every frame, so it stays sharp however close the camera gets.
    const spot = (x: number, y: number) => (pinned ? g.point(x, y) : { x, y }), p = spot(WIN.w / 2, high / 2), q = spot(WIN.w / 2 + 200, high / 2), o = omni.current!.style
    const size = ((q.x - p.x) / 200) * mix(WIN.text, WIN.small, thin) * cam.z, mid = cam.x + p.x * cam.z
    o.fontSize = `${size.toFixed(3)}px`
    o.transform = `translate(${mid.toFixed(2)}px, ${(cam.y + p.y * cam.z).toFixed(2)}px) translate(-50%, -50%)`
    o.setProperty("--cut", `${(edge - mid + 13.5 * size).toFixed(1)}px`)
    o.setProperty("--cut-text", `${(edge - mid + (k.text * size) / WIN.text / 2).toFixed(1)}px`)
    o.setProperty("--lock", run < 1 ? "#87918c" : "#86948d")
    o.opacity = rig.current!.style.opacity
    o.setProperty("--pick", range(u, mix(...at.push, 0.45), mix(...at.push, 0.86)).toFixed(3))
    const l = load.current!.style
    l.transform = `translateY(${(cam.y + WIN.bar * cam.z - 4).toFixed(1)}px) scaleX(${run.toFixed(4)})`
    l.opacity = run > 0 && run < 1 ? "1" : "0"
    // The heading comes with the laptop, and steps aside for the list.
    const a = range(u, mix(...at.out, 0.62), mix(...at.out, 0.95)) * (1 - range(u, at.side[0], mix(...at.side, 0.3))), b = range(u, mix(...at.side, 0.55), at.side[1])
    for (const [scene, v] of [[sceneA, a], [sceneB, b]] as const) {
      scene.current!.style.setProperty("--in", v.toFixed(3))
      scene.current!.style.visibility = v ? "inherit" : "hidden"
    }
    setOn(u > mix(...at.pull, 0.4))
    if (!quiet) setActive(u < mix(...at.side, 0.5) ? -1 : Math.min(services.length - 1, Math.max(0, Math.floor((u - at.list[0]) / at.step))))
    return { cam, from: k.tab, covered }
  }, [at, measure, quiet, scene.mode])
  useImperativeHandle(handle, () => ({ draw }), [draw])

  useLayoutEffect(() => {
    measure()
    if (quiet) draw(at.stops[1])
    let off = false
    document.fonts.ready.then(() => { if (!off) { measure(); if (quiet) draw(at.stops[1]) } })
    return () => { off = true }
  }, [measure, draw, quiet, at])

  const away = active > 0
  return (
    <div ref={root} className="show" data-quiet={quiet || undefined}>
      <div className="shot" data-away={away || undefined} aria-hidden>
        <div ref={rig} className="rig">
          {near && <picture><source srcSet="laptop/slim.avif" type="image/avif" /><img className="mac" src="laptop/slim.webp" alt="" style={{ left: MAC.x, top: MAC.y, width: MAC.w, height: MAC.h }} /></picture>}
          <div ref={win} className="win">
            <div className="win-bar"><i /><i /><i /></div>
            <div className="win-page"><div><b /><span /><span /><span /></div><h4>{b.site.title}</h4><em>{b.site.button}</em><i /></div>
            <div className="win-site">{near && <Demo key={demos[demo].id} demo={demos[demo]} playing={on && !away && live && !paused} bar={bar} onEnd={() => setDemo((demo + 1) % demos.length)} />}</div>
          </div>
        </div>
        <div ref={omni} className="omni"><Lock /><span><b>{b.site.url}</b></span></div>
        <i ref={load} className="load" />
      </div>

      <div ref={sceneA} className="scene-a">
        <div className="a-text"><h2>{websites.title}</h2><p>{websites.text}</p></div>
        <div ref={room} className="a-room" />
        <div className="picks">
          <div role="group" aria-label="Site on the laptop">
            {demos.map((d, i) => <button key={d.id} type="button" aria-pressed={i === demo} onClick={() => setDemo(i)}>{i === demo && <i ref={bar} />}{d.name}<small>{d.what}</small></button>)}
          </div>
          <button type="button" className="pause" aria-label={paused ? "Play the demos" : "Pause the demos"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
        </div>
      </div>

      <div ref={sceneB} className="scene-b">
        <div className="b-text">
          <h2>{servicesTitle}</h2>
          <ul>
            {services.map((s, i) => (
              <li key={s.id} data-on={i === Math.max(0, active) || undefined}>
                <button type="button" aria-pressed={i === Math.max(0, active)} onClick={() => (quiet ? setActive(i) : jump(i))}>{s.name}</button>
                <div><p>{s.text}</p></div>
              </li>
            ))}
          </ul>
          <p className="b-now" aria-hidden key={active}>{services[Math.max(0, active)].text}</p>
        </div>
        <div ref={stage} className="stage" aria-hidden>
          {box.w > 0 && services.slice(1).map((s, i) => {
            const Part = PARTS[s.id as keyof typeof PARTS], [w, h] = Part.size(box.w), n = i + 1
            return (
              <div key={s.id} className={`piece p-${s.id}`} data-at={active === n ? "on" : active > n ? "past" : "next"}>
                <div style={{ width: w, height: h, zoom: Math.min(1.7, (box.w * 0.96) / w, (box.h * 0.92) / h) }}><Part.View on={active === n && live} /></div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})

function Demo({ demo, playing, bar, onEnd }: { demo: (typeof demos)[number]; playing: boolean; bar: RefObject<HTMLElement | null>; onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const clocks = useRef<Animation[]>([])
  const end = useRef(onEnd)
  end.current = onEnd

  useEffect(() => {
    const line = bar.current!.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: demo.secs * 1000, fill: "both" })
    clocks.current = [line]
    line.pause()
    if (image.current) {
      const drift = image.current.animate([{ transform: "scale(1.02)" }, { transform: "scale(1.16)" }], { duration: demo.secs * 1000, fill: "both", easing: "cubic-bezier(0.3, 0, 0.6, 1)" })
      drift.pause()
      clocks.current.push(drift)
      line.onfinish = () => end.current()
    }
    return () => clocks.current.forEach((c) => c.cancel())
  }, [demo, bar])

  useEffect(() => {
    clocks.current.forEach((c) => { if (c.playState !== "finished") playing ? c.play() : c.pause() })
    if (playing) video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [playing])

  // The line follows the video, even when the video has to wait for data.
  const sync = () => { const v = video.current!; if (clocks.current[0]) clocks.current[0].currentTime = v.currentTime / (v.duration || demo.secs) * demo.secs * 1000 }
  return demo.video
    ? <video ref={video} src={demo.large && innerWidth * devicePixelRatio > 1200 && innerWidth > 900 ? demo.large : demo.video} poster={demo.image} muted playsInline preload="auto" onTimeUpdate={sync} onEnded={() => end.current()} />
    : <img ref={image} src={demo.image} alt="" />
}
