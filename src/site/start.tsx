import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react"
import { CONTACT_EMAIL, kinds, start, tasks, type TaskId } from "@/content"

const GRAYS = ["#0d1f17", "#5a636b", "#8f979e", "#bcc2c7"]
const GREENS = ["#1d6b47", "#3a9466", "#74bd94", "#aedcc2"]
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], ROWS = 10
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US")
type Status = "idle" | "sending" | "sent" | "error"

/** Three short questions, then what the answers add up to, with the form already filled in. */
export function Start() {
  const [step, setStep] = useState(0)
  const [kind, setKind] = useState<string | null>(null)
  const [hours, setHours] = useState<Partial<Record<TaskId, number>>>({})
  const [rate, setRate] = useState(40)
  const title = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const k = kinds.find((x) => x.id === kind)
  const picked = useMemo(() => (Object.keys(hours) as TaskId[]).map((id) => ({ id, hours: hours[id]!, ...tasks[id], name: k?.names?.[id] ?? tasks[id].name })), [hours, k])
  const total = picked.reduce((n, t) => n + t.hours, 0)

  // Once the heading is well in view the page goes dark behind this section, the way it does behind a dialog, and
  // it comes back as soon as the panel is on its way out. Measured by hand: observer margins do nothing in an iframe.
  const heading = useRef<HTMLHeadingElement>(null)
  const [night, setNight] = useState(false)
  useEffect(() => {
    let raf = 0
    const look = () => { raf = 0; setNight(heading.current!.getBoundingClientRect().top < innerHeight * 0.52 && panel.current!.getBoundingClientRect().bottom > innerHeight * 0.5) }
    const ask = () => { raf ||= requestAnimationFrame(look) }
    look()
    addEventListener("scroll", ask, { passive: true })
    addEventListener("resize", ask)
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask) }
  }, [])
  useEffect(() => {
    document.documentElement.toggleAttribute("data-night", night)
    return () => document.documentElement.removeAttribute("data-night")
  }, [night])

  const go = (n: number) => { moved.current = true; setStep(n) }
  useEffect(() => {
    if (!moved.current) return
    // Keep the new question in view: on phones the last one may have been taller.
    title.current!.focus({ preventScroll: true })
    if (title.current!.getBoundingClientRect().top < 80) panel.current!.scrollIntoView({ block: "start" })
  }, [step])
  const toggle = (id: TaskId) => setHours((h) => {
    const next = { ...h }
    if (id in next) delete next[id]
    else if (Object.keys(next).length < 4) next[id] = 5
    return next
  })

  const heads = [start.kind, start.tasks, start.hours, picked.length ? start.result : start.skipped]
  return (
    <section id="start" className="start" aria-labelledby="start-title">
      <div className="night" aria-hidden />
      <div className="s-head center"><h2 ref={heading} id="start-title">{start.title}</h2><p>{start.text}</p></div>
      <div ref={panel} className="panel" data-step={step}>
        <div className="q">
          <div className="q-top">
            <div className="dots" role="img" aria-label={`Step ${step + 1} of 4`}>{[0, 1, 2, 3].map((i) => <i key={i} data-on={i <= step || undefined} />)}</div>
            {step < 3 && <button type="button" className="q-skip" onClick={() => go(3)}>Skip to the form</button>}
          </div>
          <h3 ref={title} tabIndex={-1}>{heads[step]}</h3>

          {step === 0 && (
            <div className="opts" role="group" aria-label={start.kind}>
              {kinds.map((x) => <button key={x.id} type="button" className="opt" aria-pressed={x.id === kind} onClick={() => { if (x.id !== kind) setHours({}); setKind(x.id); go(1) }}>{x.name}<ArrowRight /></button>)}
            </div>
          )}
          {step === 1 && (
            <>
              <div className="opts" role="group" aria-label={start.tasks}>
                {(k ?? kinds[kinds.length - 1]).tasks.map((id) => {
                  const on = id in hours
                  return <button key={id} type="button" className="opt" aria-pressed={on} disabled={!on && picked.length >= 4} onClick={() => toggle(id)}>{k?.names?.[id] ?? tasks[id].name}<Check /></button>
                })}
              </div>
              <Nav back={() => go(0)} next={() => go(2)} ready={picked.length > 0} hint="Pick up to four" />
            </>
          )}
          {step === 2 && (
            <>
              <div className="dials">
                {picked.map((t, i) => (
                  <div key={t.id} className="dial">
                    <i style={{ background: GRAYS[i] }} /><span id={`t-${t.id}`}>{t.name}</span>
                    <div role="group" aria-labelledby={`t-${t.id}`}>
                      <button type="button" aria-label="Fewer hours" onClick={() => setHours({ ...hours, [t.id]: Math.max(1, t.hours - 1) })}><Minus /></button>
                      <output>{t.hours}<small>h</small></output>
                      <button type="button" aria-label="More hours" onClick={() => setHours({ ...hours, [t.id]: Math.min(20, t.hours + 1) })}><Plus /></button>
                    </div>
                  </div>
                ))}
                <label className="rate"><span>{start.rate}<b>{money(rate)}</b></span><input type="range" min={15} max={200} step={5} value={rate} onChange={(e) => setRate(+e.target.value)} style={{ ["--at" as string]: `${((rate - 15) / 185) * 100}%` }} /></label>
              </div>
              <Nav back={() => go(1)} next={() => go(3)} ready label="Show me" />
            </>
          )}
          {step === 3 && picked.length > 0 && (
            <div className="found">
              <div className="tot"><div className="sums"><p><b>{total}</b>hours a week</p><p><b>{money(total * rate * 50)}</b>of time a year</p></div><Week picked={picked} step={step} won /></div>
              <ul>{[...picked].sort((a, b) => b.hours - a.hours).map((t) => <li key={t.id}><i style={{ background: GREENS[picked.findIndex((x) => x.id === t.id)] }} /><span>{t.fix}<small>{t.name}, {t.hours} hours a week</small></span></li>)}</ul>
              <small className="fine">{start.fine}</small>
              <button type="button" className="q-back" onClick={() => go(2)}><ArrowLeft />Change my answers</button>
            </div>
          )}
          {step === 3 && !picked.length && <div className="found"><p className="lead">{start.skippedText}</p><button type="button" className="q-back" onClick={() => go(0)}><ArrowLeft />Answer the questions instead</button></div>}
        </div>
        <div className="side-pane">
          {step < 3 ? <Week picked={picked} step={step} /> : <Form kind={k?.name} picked={picked} total={total} rate={rate} />}
        </div>
      </div>
    </section>
  )
}

function Nav({ back, next, ready, hint, label = "Next" }: { back: () => void; next: () => void; ready: boolean; hint?: string; label?: string }) {
  return (
    <div className="q-nav">
      <button type="button" className="q-back" onClick={back}><ArrowLeft />Back</button>
      {!ready && hint && <span>{hint}</span>}
      <button type="button" className="go go-small" disabled={!ready} onClick={next}><span>{label}</span><ArrowRight /></button>
    </div>
  )
}

/** Their week, one block an hour. It fills in as they answer. */
function Week({ picked, step, won }: { picked: { id: TaskId; name: string; hours: number }[]; step: number; won?: boolean }) {
  const cells: (number | null)[] = Array(DAYS.length * ROWS).fill(null)
  // Spread each job over the week the way it really lands: a bit every day.
  const order = Array.from({ length: cells.length }, (_, i) => (i * 7 + Math.floor(i / 10) * 3) % 50).filter((v, i, a) => a.indexOf(v) === i)
  for (let i = 0; order.length < 50; i++) if (!order.includes(i)) order.push(i)
  let at = 0
  picked.forEach((t, i) => { for (let h = 0; h < t.hours && at < 50; h++) cells[order[at++]] = i })
  const total = picked.reduce((n, t) => n + t.hours, 0)
  if (won) return <div className="wk-grid mini" aria-hidden>{DAYS.map((d, x) => <div key={d}>{Array.from({ length: ROWS }, (_, y) => { const c = cells[x * ROWS + y]; return <i key={y} data-on={c !== null || undefined} style={c !== null ? { background: GREENS[c], ["--from" as string]: GRAYS[c], animationDelay: `${300 + (x * ROWS + y) * 22}ms` } : undefined} /> })}</div>)}</div>
  return (
    <div className="wk" aria-hidden>
      <div className="c-head"><span>Your week</span><span className="c-side">{total ? `${total} hours on busywork` : "50 hours"}</span></div>
      <div className="wk-days">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
      <div className="wk-grid">{DAYS.map((d, x) => <div key={d}>{Array.from({ length: ROWS }, (_, y) => { const c = cells[x * ROWS + y]; return <i key={y} data-on={c !== null || undefined} style={{ background: c !== null ? GRAYS[c] : undefined, transitionDelay: `${(x + y) * 14}ms` }} /> })}</div>)}</div>
      <div className="wk-key">{picked.length ? picked.map((t, i) => <span key={t.id}><i style={{ background: GRAYS[i] }} />{t.name}</span>) : <span>{step ? "Pick what eats it" : "Each block is one hour"}</span>}</div>
    </div>
  )
}

function Form({ kind, picked, total, rate }: { kind?: string; picked: { name: string; hours: number }[]; total: number; rate: number }) {
  const [status, setStatus] = useState<Status>("idle")
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus("sending")
    const data = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...data,
          ...(kind && { "Kind of business": kind }),
          ...(picked.length && { "What eats the week": picked.map((t) => `${t.name}: ${t.hours}h`).join(", "), "Hours a week": total, "Value of an hour": money(rate) }),
          _subject: `New request: ${data.business || data.name}`, _template: "table",
        }),
      })
      const json = await res.json()
      if (!res.ok || String(json.success) !== "true") throw new Error(json.message)
      setStatus("sent")
    } catch { setStatus("error") }
  }
  if (status === "sent") return <div className="sent" role="status"><i><Check /></i><h3>Got it.</h3><p>One of us will write back to the email you gave.</p></div>
  return (
    <form onSubmit={send} className="form">
      <Field name="name" label="Your name" auto="name" required />
      <Field name="email" label="Email" type="email" auto="email" required />
      <div className="two">
        <Field name="business" label="Business" auto="organization" optional />
        <Field name="phone" label="Phone" type="tel" auto="tel" optional />
      </div>
      <label className="field"><span>{picked.length ? "Anything else" : "What takes too much of your time"}{picked.length > 0 && <small>Optional</small>}</span><textarea name="message" rows={3} maxLength={2000} required={!picked.length} /></label>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" hidden />
      {status === "error" && <p role="alert" className="bad">That did not send. Try again, or email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>}
      <button type="submit" className="go" disabled={status === "sending"}><span>{status === "sending" ? "Sending" : "Send it to us"}</span><ArrowRight /></button>
      <small className="fine">{picked.length ? "Your answers go with it. " : ""}It reaches our email through FormSubmit, and we only use it to reply.</small>
    </form>
  )
}
function Field({ name, label, type = "text", auto, required, optional }: { name: string; label: ReactNode; type?: string; auto: string; required?: boolean; optional?: boolean }) {
  return <label className="field"><span>{label}{optional && <small>Optional</small>}</span><input name={name} type={type} autoComplete={auto} required={required} /></label>
}
