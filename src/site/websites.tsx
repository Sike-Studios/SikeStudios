import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { Pause, Play } from "lucide-react"
import { demos, websites } from "@/content"
import { Glow } from "@/hero/hero"
import { still, useSeen } from "@/lib/motion"
import { Laptop } from "@/site/laptop"

/** The websites we build, playing on a laptop. */
export function Websites() {
  const wrap = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(still)
  const seen = useSeen(stage, 0.3)

  // Nothing for this section loads until it is about a screen away.
  useEffect(() => {
    const sight = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); sight.disconnect() } }, { rootMargin: "120% 0px" })
    sight.observe(wrap.current!)
    return () => sight.disconnect()
  }, [])

  const next = useCallback(() => setAt((i) => (i + 1) % demos.length), [])
  return (
    <section ref={wrap} id="services" className="websites" aria-labelledby="websites-title">
      <div className="w-pin">
        <Glow className="mid" />
        <div className="wrap w-top">
          <div className="w-text">
            <h2 id="websites-title">{websites.title}</h2>
            <p>{websites.text}</p>
          </div>
          <div className="w-picks">
            <div role="group" aria-label="Site on the laptop">
              {demos.map((d, i) => <button key={d.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{i === at && <i ref={bar} />}{d.name}<small>{d.what}</small></button>)}
            </div>
            <button type="button" className="w-pause" aria-label={paused ? "Play the demos" : "Pause the demos"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
          </div>
        </div>
        <div ref={stage} className="w-stage">
          <Laptop track={wrap} near={near} onOpen={setOpen}>
            {near && <Demo key={demos[at].id} demo={demos[at]} playing={open && seen && !paused} bar={bar} onEnd={next} />}
          </Laptop>
        </div>
      </div>
    </section>
  )
}

function Demo({ demo, playing, bar, onEnd }: { demo: (typeof demos)[number]; playing: boolean; bar: RefObject<HTMLElement | null>; onEnd: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const clocks = useRef<Animation[]>([])

  useEffect(() => {
    const line = bar.current!.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: demo.secs * 1000, fill: "both" })
    clocks.current = [line]
    line.pause()
    if (image.current) {
      const drift = image.current.animate([{ transform: "scale(1.02)" }, { transform: "scale(1.16)" }], { duration: demo.secs * 1000, fill: "both", easing: "cubic-bezier(0.3, 0, 0.6, 1)" })
      drift.pause()
      clocks.current.push(drift)
      line.onfinish = onEnd
    }
    return () => clocks.current.forEach((c) => c.cancel())
  }, [demo, bar, onEnd])

  useEffect(() => {
    clocks.current.forEach((c) => { if (c.playState !== "finished") playing ? c.play() : c.pause() })
    if (playing) video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [playing])

  // The line follows the video, even when the video has to wait for data.
  const sync = () => { const v = video.current!; if (clocks.current[0]) clocks.current[0].currentTime = v.currentTime / (v.duration || demo.secs) * demo.secs * 1000 }
  return demo.video
    ? <video ref={video} src={demo.video} poster={demo.image} muted playsInline preload="auto" onTimeUpdate={sync} onEnded={onEnd} />
    : <img ref={image} src={demo.image} alt="" />
}
