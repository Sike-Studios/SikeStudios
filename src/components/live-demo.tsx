import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"
import { CalendarCheck, MessageSquare, PhoneMissed, RotateCcw, UserCheck } from "lucide-react"

const events = [
  { icon: PhoneMissed, title: "Missed call", body: "A customer calls while you are with another one." },
  { icon: MessageSquare, title: "Text sent back", body: "\"Sorry we missed you. What can we help with?\"" },
  { icon: MessageSquare, title: "Customer replies", body: "\"Brakes are squeaking. Could I come Thursday?\"" },
  { icon: CalendarCheck, title: "Request logged", body: "Thursday added to your calendar as pending." },
  { icon: UserCheck, title: "You confirm", body: "A person on your team has the final say." },
]

export function LiveDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reduce = useReducedMotion()
  const [step, setStep] = useState(1)
  const done = step >= events.length

  useEffect(() => {
    if (!inView || done || reduce) return
    const t = setTimeout(() => setStep((s) => s + 1), 1500)
    return () => clearTimeout(t)
  }, [inView, step, done, reduce])

  return (
    <div ref={ref} className="rounded-3xl bg-foreground p-5 text-white shadow-2xl shadow-accent/20 sm:p-7">
      <div className="flex items-center justify-between text-xs text-white/60">
        <span className="flex items-center gap-2"><span className="size-2 animate-pulse rounded-full bg-lime" />Example: a missed call at a repair shop</span>
        <button type="button" onClick={() => setStep(1)} className="flex items-center gap-1.5 rounded-md px-2 py-1 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-lime">
          <RotateCcw className="size-3" />Replay
        </button>
      </div>
      {/* Fixed height so the page does not jump as messages arrive. */}
      <ol className="mt-4 flex h-[27rem] flex-col gap-2.5 sm:h-[25rem]">
        <AnimatePresence initial={false}>
          {events.slice(0, reduce ? events.length : step).map(({ icon: Icon, title, body }, i) => (
            <motion.li key={title} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className={`flex gap-3 rounded-2xl p-3.5 ${i === events.length - 1 ? "bg-lime text-foreground" : "bg-white/8"}`}>
              <Icon className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-sm opacity-70">{body}</p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      <p className="text-xs text-white/50">An illustration. What is possible depends on the tools you use.</p>
    </div>
  )
}
