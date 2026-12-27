import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { steps } from "@/content"
import { Go } from "@/hero/hero"
import { CTA } from "@/content"
import { useScrub } from "@/lib/motion"

interface Plan { w: number; h: number; d: string; at: [number, number][] }
// One line from the edge of the screen, through each step, into the button.
const WIDE: Plan = {
  w: 1160, h: 1240,
  at: [[742, 150], [300, 440], [690, 730], [372, 1000]],
  d: "M1500 -60 C1180 -70 750 -20 742 150 C736 240 540 318 640 366 C716 402 742 268 626 262 C480 256 312 330 300 440 C286 580 380 620 520 622 C640 624 690 650 690 730 C690 830 590 846 500 852 C410 858 372 910 372 1000 C372 1130 380 1215 456 1215",
}
const TALL: Plan = {
  w: 350, h: 1010,
  at: [[152, 96], [128, 336], [158, 576], [120, 800]],
  d: "M420 -50 C330 -50 160 -20 152 96 C152 200 130 226 210 232 C290 238 330 254 300 284 C270 312 128 270 128 336 C128 440 108 474 190 480 C280 486 330 500 296 526 C260 548 158 510 158 576 C158 680 120 704 190 708 C280 712 326 726 290 752 C250 776 120 734 120 800 C120 910 175 900 175 962",
}

export function Timeline() {
  const wrap = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const head = useRef<SVGGElement>(null)
  const map = useRef<{ total: number; at: (y: number) => number; stops: number[] } | null>(null)
  const [tall, setTall] = useState(() => innerWidth < 900)
  const [lit, setLit] = useState(0)
  const plan = tall ? TALL : WIDE
  useEffect(() => {
    const fit = () => setTall(innerWidth < 900)
    addEventListener("resize", fit)
    return () => removeEventListener("resize", fit)
  }, [])

  useLayoutEffect(() => {
    // How much of the line is drawn when the reader's eye is at a given height. Loops go up, so only count new lows.
    const p = line.current!, total = p.getTotalLength(), n = 500
    let low = -1e9
    const ys: number[] = []
    const dist = plan.at.map(() => 1e9), stops = plan.at.map(() => 0)
    for (let i = 0; i <= n; i++) {
      const { x, y } = p.getPointAtLength((i / n) * total)
      low = Math.max(low, y)
      ys.push(low)
      plan.at.forEach(([ax, ay], k) => { const d = Math.hypot(x - ax, y - ay); if (d < dist[k]) { dist[k] = d; stops[k] = (i / n) * total } })
    }
    map.current = { total, stops, at: (y) => { let i = ys.findIndex((v) => v > y); if (i < 0) i = n; return (i / n) * total } }
    p.style.strokeDasharray = `${total}`
  }, [plan])

  useScrub(wrap, (r, vh) => {
    const m = map.current!
    return m.at(((vh * 0.66 - r.top) / r.height) * plan.h) / m.total
  }, useCallback((p: number) => {
    const m = map.current!, len = p * m.total
    line.current!.style.strokeDashoffset = `${m.total - len}`
    const at = line.current!.getPointAtLength(len)
    head.current!.setAttribute("transform", `translate(${at.x} ${at.y})`)
    head.current!.style.opacity = p > 0.995 ? "0" : "1"
    setLit(m.stops.filter((s) => len > s - 46).length)
  }, []))

  return (
    <div ref={wrap} className="tl" data-tall={tall || undefined} style={{ width: plan.w, height: plan.h }}>
      <svg viewBox={`0 0 ${plan.w} ${plan.h}`} aria-hidden>
        <path className="tl-track" d={plan.d} />
        <path ref={line} className="tl-line" d={plan.d} />
        <g ref={head} className="tl-head"><circle r={tall ? 11 : 15} /><circle r={tall ? 4.5 : 6} /></g>
      </svg>
      <ol>
        {steps.map((s, i) => (
          <li key={s.a} data-on={lit > i || undefined} style={{ left: plan.at[i][0], top: plan.at[i][1] }}>
            <h3><span>{s.a}</span> <span>{s.b}</span></h3>
            <i aria-hidden><Mark kind={i} /></i>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <Go href="#start" className="tl-go">{CTA}</Go>
    </div>
  )
}

/** The small object that opens each step. */
function Mark({ kind }: { kind: number }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {kind === 0 && <><rect x="10" y="30" width="9" height="22" rx="3" fill="#d9dedb" /><rect x="23" y="12" width="9" height="40" rx="3" fill="var(--done)" /><rect x="36" y="24" width="9" height="28" rx="3" fill="#d9dedb" /><rect x="49" y="38" width="6" height="14" rx="3" fill="#d9dedb" /></>}
      {kind === 1 && <><rect x="10" y="12" width="44" height="10" rx="5" fill="#e6eae8" /><rect x="10" y="27" width="44" height="12" rx="6" fill="var(--done)" /><path d="M16 33l3 3 5-6" stroke="#fff" strokeWidth="2.6" /><rect x="10" y="44" width="44" height="10" rx="5" fill="#e6eae8" /></>}
      {kind === 2 && <><rect x="8" y="12" width="48" height="38" rx="7" fill="#fff" stroke="var(--ink)" strokeWidth="2.6" /><path d="M8 22h48" stroke="var(--ink)" strokeWidth="2.6" /><rect x="15" y="29" width="16" height="13" rx="3" fill="#cfe5d8" /><path d="M37 32l15 6-6.500 2-2.500 6.500z" fill="var(--done)" stroke="#fff" strokeWidth="1.6" /></>}
      {kind === 3 && <><rect x="9" y="20" width="46" height="24" rx="12" fill="var(--done)" /><circle cx="43" cy="32" r="8.500" fill="#fff" /><path d="M17 32l3.500 3.500 6.500-7" stroke="#fff" strokeWidth="2.800" /></>}
    </svg>
  )
}
