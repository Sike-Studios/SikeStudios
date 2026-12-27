import { useEffect, useRef, type ReactNode } from "react"
import { animate, motion, useInView, useReducedMotion } from "motion/react"

const ease = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease }}>
      {children}
    </motion.div>
  )
}

export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(0)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    const format = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`
    if (reduce) { el.textContent = format(value); from.current = value; return }
    const controls = animate(from.current, value, { duration: 0.6, ease, onUpdate: (n) => { from.current = n; el.textContent = format(n) } })
    return () => controls.stop()
  }, [value, inView, reduce])
  return <span ref={ref}>$0</span>
}
