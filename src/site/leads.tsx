import { useCallback, useEffect, useRef, useState } from "react"
import { board, leads } from "@/content"
import { ease, mix, range, still } from "@/lib/motion"

/** Sticky notes straighten up, turn into cards and file themselves. */
export function LeadBoard() {
  const wrap = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const [width, setWidth] = useState(0)
  const [won, setWon] = useState(false)
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    watch.observe(wrap.current!)
    return () => watch.disconnect()
  }, [])

  const small = width < 700
  const cols = small ? board.slice(0, 2) : board
  const notes = small ? leads.filter((l) => l.m) : leads
  const pad = small ? 8 : 14, gap = small ? 8 : 12, top = small ? 48 : 56, h = small ? 82 : 84
  const cw = (width - pad * 2 - gap * (cols.length - 1)) / cols.length
  const rows = 3, height = top + rows * (h + 8) + pad
  const last = cols.length - 1
  // The lead that gets won once everything is filed: it moves one column to the right.
  const mover = notes.findIndex((l) => l.moves)
  const spot = (l: (typeof leads)[number], done: boolean) => {
    const [c, r] = small ? l.m! : l.at
    const col = l.moves && done ? last : c, row = l.moves && done ? 0 : c === last && done ? r + 1 : r
    return { x: pad + col * (cw + gap), y: top + row * (h + 8) }
  }

  const draw = useCallback((p: number) => {
    const el = wrap.current!
    el.style.setProperty("--in", ease(range(p, 0.3, 0.75)).toFixed(3))
    cards.current.forEach((n, i) => {
      if (!n) return
      const l = notes[i], at = (i * 0.618) % 1
      const t = ease(range(p, 0.18 + at * 0.26, 0.6 + at * 0.26))
      const x0 = l.from[small ? 2 : 0] * width, y0 = l.from[small ? 3 : 1] * height
      n.style.setProperty("--x", `${((1 - t) * (x0 - spot(l, false).x)).toFixed(1)}px`)
      n.style.setProperty("--y", `${((1 - t) * (y0 - spot(l, false).y) - Math.sin(t * Math.PI) * 34).toFixed(1)}px`)
      n.style.setProperty("--r", `${((1 - t) * l.turn).toFixed(2)}deg`)
      n.style.setProperty("--note", (1 - range(t, 0.45, 0.8)).toFixed(3))
      n.style.width = `${mix(small ? 116 : 156, cw, range(t, 0.25, 0.9)).toFixed(1)}px`
      n.style.height = `${mix(small ? 104 : 138, h, range(t, 0.25, 0.9)).toFixed(1)}px`
    })
    setWon(p > 0.97)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width])
  const latest = useRef(draw)
  latest.current = draw
  // It plays by itself as soon as a good part of the board shows, so it is done while the heading is still up.
  const at = useRef(0)
  useEffect(() => { draw(at.current) }, [draw])
  useEffect(() => {
    if (still()) { at.current = 1; draw(1); return }
    let raf = 0, start = 0
    const run = (now: number) => {
      start ||= now
      at.current = Math.min(1, (now - start) / 1900)
      latest.current(at.current)
      if (at.current < 1) raf = requestAnimationFrame(run)
    }
    const sight = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sight.disconnect(); raf = requestAnimationFrame(run) } }, { rootMargin: "0px 0px -24% 0px" })
    sight.observe(wrap.current!)
    return () => { sight.disconnect(); cancelAnimationFrame(raf) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={wrap} className="lb" style={{ height }} data-won={won || undefined}>
      <div className="lb-frame">
        {cols.map((c, i) => <div key={c.name} className="lb-col" style={{ left: pad + i * (cw + gap), width: cw, top: pad, bottom: pad }}><span>{small && i === 1 ? "Won" : c.name}</span></div>)}
      </div>
      {width > 0 && notes.map((l, i) => {
        const s = spot(l, won)
        return (
          <div key={l.name} ref={(n) => { cards.current[i] = n }} className="lb-card" data-lit={(won && i === mover) || undefined} style={{ left: 0, top: 0, translate: `${s.x}px ${s.y}px` }}>
            <div className="lb-row"><b>{l.name}</b><span>{l.worth}</span><small>{l.what}</small></div>
            <p>{l.note}</p>
          </div>
        )
      })}
    </div>
  )
}
