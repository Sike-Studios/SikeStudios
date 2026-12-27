import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { demos, websites } from "@/content"
import { Glow } from "@/hero/hero"
import { ease, mix, range, still, useScrub, useSeen } from "@/lib/motion"

const KEYS = [14, 14, 13, 12]

/** A laptop that turns to face you and opens. Each demo gets sketched, then becomes the real site. */
export function Websites() {
  const wrap = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const lap = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const lid = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(still)
  const seen = useSeen(stage, 0.3)

  useScrub(wrap, (r, vh) => {
    if (innerWidth < 760) { const s = stage.current!.getBoundingClientRect(); return (vh * 0.98 - s.top) / (vh * 0.62) }
    return (vh * 0.55 - r.top) / (r.height - vh * 0.75)
  }, useCallback((p: number) => {
    const w = lid.current!.offsetWidth, h = stage.current!.clientHeight
    const turn = ease(range(p, 0, 0.88)), up = ease(range(p, 0.1, 0.84))
    const y = mix(h * 0.5 - w * 0.24, h * 0.5 + w * 0.238, up)
    const pose = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${mix(0.8, 1, turn).toFixed(4)}) rotateX(${mix(-36, -8, turn).toFixed(2)}deg) rotateY(${mix(-34, 0, turn).toFixed(2)}deg)`
    lap.current!.style.transform = pose
    top.current!.style.transform = pose
    lid.current!.style.transform = `rotateX(${mix(-88.5, 8, up).toFixed(2)}deg)`
    setOpen(p > 0.6)
  }, []))

  const next = useCallback(() => setAt((i) => (i + 1) % demos.length), [])
  const playing = open && seen && !paused
  return (
    <section ref={wrap} id="services" className="websites" aria-labelledby="websites-title">
      <div className="w-pin">
        <Glow className="mid" />
        <div className="s-head center">
          <h2 id="websites-title">{websites.title}</h2>
          <p>{websites.text}</p>
        </div>
        <div ref={stage} className="w-stage">
          <div ref={lap} className="lap" aria-hidden>
            <div className="lap-shadow" />
            <div className="deck">
              <div className="keys">{KEYS.map((n, r) => <div key={r}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>)}<div className="space"><i /><i /><i /><i /><i /><i /><i /></div></div>
              <div className="pad" />
            </div>
            <div className="lip" />
          </div>
          {/* The lid is its own layer: in one 3D scene, browsers cut it along the hinge once it scrolls off the top. */}
          <div ref={top} className="lap" aria-hidden>
            <div ref={lid} className="lid">
              <div className="lid-back" />
              <div className="lid-front">
                <div className="screen">{open && <Demo key={demos[at].id} demo={demos[at]} playing={playing} onEnd={next} />}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-tabs">
          <div role="group" aria-label="Demo site on the laptop">
            {demos.map((d, i) => <button key={d.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{d.name}<small>{d.what}</small></button>)}
          </div>
          <button type="button" className="w-pause" aria-label={paused ? "Play the demo" : "Pause the demo"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
        </div>
      </div>
    </section>
  )
}

function Demo({ demo, playing, onEnd }: { demo: (typeof demos)[number]; playing: boolean; onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [built, setBuilt] = useState(still)
  useEffect(() => {
    if (built) return
    const id = setTimeout(() => setBuilt(true), 1500)
    return () => clearTimeout(id)
  }, [built])
  useEffect(() => {
    if (!built) return
    const v = video.current
    if (v) { if (playing) v.play().catch(() => {}); else v.pause(); return }
    if (!playing) return
    const id = setTimeout(onEnd, 5200)
    return () => clearTimeout(id)
  }, [built, playing, onEnd])
  return (
    <div className="demo" data-built={built || undefined}>
      {demo.video
        ? <video ref={video} src={demo.video} poster={demo.image} muted playsInline preload="auto" onEnded={onEnd} />
        : <img src={demo.image} alt="" data-move={playing || undefined} />}
      <svg viewBox="0 0 320 200" className="sketch">
        <rect className="sheet" width="320" height="200" />
        {demo.sketch.map(([x, y, w, h, r], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={r} pathLength={1} style={{ animationDelay: `${120 + i * 110}ms` }} />)}
      </svg>
    </div>
  )
}
