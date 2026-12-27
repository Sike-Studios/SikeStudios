import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CountUp } from "@/components/motion"
import { industries } from "@/content"
import { cn } from "@/lib/utils"

export function Industries() {
  const [active, setActive] = useState(industries[0].id)
  const current = industries.find((i) => i.id === active)!
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <div role="group" aria-label="Business type" className="flex flex-wrap content-start gap-2 lg:flex-col lg:items-start">
        {industries.map((i) => (
          <button key={i.id} type="button" aria-pressed={i.id === active} onClick={() => setActive(i.id)}
            className={cn("relative rounded-full px-5 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", i.id === active ? "text-white" : "hover:bg-muted")}>
            {i.id === active && <motion.span layoutId="industry-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span className="relative">{i.label}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="min-h-64">
        <AnimatePresence mode="wait">
          <motion.ul key={current.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
            {current.points.map((p) => <li key={p} className="border-b py-6 font-display text-2xl font-normal tracking-tight first:pt-0 sm:text-3xl">{p}</li>)}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function Calculator() {
  const [hours, setHours] = useState(5)
  const [rate, setRate] = useState(25)
  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:items-end">
      <div className="grid gap-8">
        <label className="grid gap-4">
          <span className="flex justify-between gap-4 text-white/70">Hours a week on one repetitive task <b className="text-white tabular-nums">{hours}</b></span>
          <input type="range" min={1} max={40} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-lime" />
        </label>
        <label className="grid gap-4">
          <span className="flex justify-between gap-4 text-white/70">Hourly cost of that time <b className="text-white tabular-nums">${rate}</b></span>
          <input type="range" min={10} max={200} step={5} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-lime" />
        </label>
      </div>
      <div>
        <p className="text-white/70">That task costs about</p>
        <output className="block font-display text-7xl font-normal tracking-[-0.04em] text-lime tabular-nums sm:text-8xl"><CountUp value={hours * rate * 52} /></output>
        <p className="text-white/70">a year. Hours x cost x 52 weeks. It is the cost today, not a promised saving.</p>
        <Button asChild size="lg" className="mt-8 bg-white text-foreground hover:bg-lime"><a href="#contact">Talk about this task <ArrowRight /></a></Button>
      </div>
    </div>
  )
}
