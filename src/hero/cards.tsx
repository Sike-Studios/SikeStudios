import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowUp, Check, X } from "lucide-react"
import { since, type Bill, type Business, type Row } from "./data"

export type Answer = "post" | "skip" | null
export interface CardProps { b: Business; step: number; h: number; answer: Answer; onAnswer: (a: Answer) => void }

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US")
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2)

/** Eases a number toward its target, so counters and lines travel instead of jumping. */
function useTween(target: number, ms = 900, steady = false) {
  const [value, setValue] = useState(target)
  const now = useRef(target)
  useEffect(() => {
    const from = now.current
    if (from === target) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { now.current = target; setValue(target); return }
    let raf = 0, start = 0
    const run = (t: number) => {
      start ||= t
      const p = ms ? Math.min(1, (t - start) / ms) : 1, e = steady ? p : 1 - (1 - p) ** 4
      now.current = from + (target - from) * e
      setValue(now.current)
      if (p < 1) raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  return value
}

const Head = ({ title, side }: { title: string; side?: ReactNode }) => <div className="c-head"><span>{title}</span>{side && <span className="c-side">{side}</span>}</div>

/** Rows open and close by height, so everything below moves with them. */
const Fold = ({ open, children, className = "" }: { open: boolean; children: ReactNode; className?: string }) => (
  <div className={`fold ${className}`} data-open={open || undefined}><div>{children}</div></div>
)

export function Hours({ b, step }: CardProps) {
  const all = b.hours, done = since(step, "hours")
  const drawn = useTween(done ? 1 : (all.length - 2) / (all.length - 1), 1200)
  const value = useTween(done ? all[all.length - 1] : all[all.length - 2], 1200)
  const top = Math.max(...all) * 1.08, w = 320, h = 86
  const at = (u: number) => {
    // Smooth curve through the weekly points.
    const f = u * (all.length - 1), i = Math.min(all.length - 2, Math.floor(f)), t = f - i
    const p = (k: number) => all[Math.min(all.length - 1, Math.max(0, k))]
    const [a, c, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    const y = 0.5 * (2 * c + (d - a) * t + (2 * a - 5 * c + 4 * d - e) * t * t + (3 * c - a - 3 * d + e) * t ** 3)
    return [u * w, h - (y / top) * h] as const
  }
  const n = 72, pts = Array.from({ length: n + 1 }, (_, i) => at((i / n) * drawn))
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")
  const [ex, ey] = pts[n]
  return (
    <>
      <Head title="Hours back this week" />
      <div className="tally"><span className="big">{value.toFixed(1)}</span><span className="gain">+{(value - all[0]).toFixed(1).replace(".0", "")} since week one</span></div>
      <div className="chart">
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
          <defs><linearGradient id="hours-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--done)" stopOpacity=".16" /><stop offset="1" stopColor="var(--done)" stopOpacity="0" /></linearGradient></defs>
          <path d={`${line}L${ex} ${h}L0 ${h}Z`} fill="url(#hours-fill)" />
          <path d={line} fill="none" stroke="var(--done)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <i style={{ left: `${(ex / w) * 100}%`, top: `${(ey / h) * 100}%` }} />
      </div>
      <div className="weeks"><span>Week 1</span><span>Week 4</span><span>This week</span></div>
    </>
  )
}

function LeadRow({ row, fresh }: { row: Row; fresh?: boolean }) {
  return <div className="row" data-fresh={fresh || undefined}><b className="face">{initials(row.name)}</b><span className="who">{row.name}<small>{row.what}</small></span><span className="worth">{row.worth}</span></div>
}
export function Leads({ b, step, h }: CardProps) {
  const filed = since(step, "lead")
  return (
    <>
      <Head title={b.words.leads} side={`${b.leads.length + (filed ? 1 : 0)} open`} />
      <div className="note" data-filed={filed || undefined} key={b.id}><span>{b.note}</span></div>
      <div className="rows" style={{ maxHeight: Math.floor((h - 58) / 52) * 52 }}>
        <Fold open={filed} className="slow"><LeadRow row={b.lead} fresh /></Fold>
        {b.leads.map((r) => <LeadRow key={r.name} row={r} />)}
      </div>
    </>
  )
}

export function Chat({ b, step }: CardProps) {
  const [ask, reply, yes] = b.chat
  const typing = since(step, "typing") && !since(step, "reply")
  return (
    <>
      <Head title="Website chat" />
      <div className="talk" key={b.id}>
        <Fold open><p className="them">{ask}</p></Fold>
        <Fold open={typing || since(step, "reply")}><p className="us" data-typing={typing || undefined}><span>{reply}</span><i /><i /><i /></p></Fold>
        <Fold open={since(step, "yes")}><p className="them">{yes}</p></Fold>
        <Fold open={since(step, "booked")}><p className="ok"><Check />Booked for {b.slot.time}</p></Fold>
      </div>
      <div className="reply"><span>Reply</span><ArrowUp /></div>
    </>
  )
}

function BillRow({ bill, paid }: { bill: Bill; paid: boolean }) {
  return <div className="row bill"><span className="who">{bill.name}<small>No. {bill.no}</small></span><span className="worth">{money(bill.amount)}</span><span className="state" data-paid={paid || undefined}><em>Sent</em><em>Paid</em></span></div>
}
export function Invoices({ b, step, h }: CardProps) {
  const paid = since(step, "paid"), sent = since(step, "sent")
  const total = useTween(b.paid + (paid ? b.invoice.amount : 0), 1000)
  return (
    <>
      <Head title={b.words.invoices} side="Paid this month" />
      <div className="big">{money(total)}</div>
      <div className="meter"><i style={{ transform: `scaleX(${paid ? 0.93 : 0.81})` }} /></div>
      <div className="rows" style={{ maxHeight: Math.floor((h - 118) / 52) * 52 }}>
        <Fold open={sent}><BillRow bill={b.invoice} paid={paid} /></Fold>
        {b.invoices.map((r) => <BillRow key={r.no} bill={r} paid />)}
      </div>
    </>
  )
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]
export function Schedule({ b, step }: CardProps) {
  const place = (day: number, at: number, len = 1) => ({ left: `calc(${day * 20}% + 2px)`, top: `calc(${at * 20}% + 2px)`, height: `calc(${len * 20}% - 4px)` })
  return (
    <>
      <Head title={b.words.calendar} side="This week" />
      <div className="week">
        <div className="days">{DAYS.map((d, i) => <span key={d} data-on={(since(step, "slot") && i === b.slot.day) || undefined}>{d}</span>)}</div>
        <div className="slots" key={b.id}>
          {b.week.map(([d, at, len], i) => <i key={i} style={{ ...place(d, at, len), transitionDelay: `${i * 30}ms` }} />)}
          <b data-in={since(step, "slot") || undefined} style={place(b.slot.day, b.slot.at)}>{b.slot.time}</b>
        </div>
      </div>
    </>
  )
}

const Star = () => <svg viewBox="0 0 20 20"><path d="M10 1.6l2.5 5.3 5.8.8-4.2 4 1 5.7L10 14.6l-5.1 2.8 1-5.7-4.2-4 5.8-.8z" /></svg>
const Stars = ({ on = true }: { on?: boolean }) => <span className="stars" data-on={on || undefined}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}</span>
/** Writes the reply out the way the assistant would. */
function Typed({ text, on, all }: { text: string; on: boolean; all: boolean }) {
  const typed = Math.round(useTween(on ? text.length : 0, on ? 2100 : 0, true)), n = all ? text.length : typed
  return <span className="typed"><span>{text.slice(0, n)}</span><span aria-hidden>{text.slice(n)}</span></span>
}
export function Review({ b, step, answer, onAnswer }: CardProps) {
  const fresh = since(step, "review"), draft = since(step, "draft")
  const said: Answer = answer ?? (since(step, "posted") ? "post" : null)
  const state = !fresh ? "post" : !draft ? "writing" : said ?? "ask"
  const count = Math.round(useTween(b.reviews + (fresh ? 1 : 0), 500))
  return (
    <>
      <Head title="Google reviews" side={count.toLocaleString("en-US")} />
      <div className="rating"><span className="big">4.9</span><Stars /></div>
      <div className="said">
        <Fold open={fresh} className="slow"><p><b>{b.review.name}<Stars on={fresh} /></b>{b.review.text}</p></Fold>
        <Fold open={!fresh} className="slow"><p><b>{b.older.name}<Stars /></b>{b.older.text}</p></Fold>
      </div>
      <div className="draft" data-state={state} key={`${b.id}${fresh}`}>
        <div className="d-head"><span>{state === "writing" ? "Writing a reply" : "Reply drafted for you"}</span><span><Check />Reply posted</span><span>Skipped, nothing sent</span></div>
        <p>{fresh ? <Typed text={b.review.reply} on={draft} all={said !== null} /> : b.older.reply}</p>
        {fresh && (
          <Fold open={state === "ask"}>
            <div className="d-go">
              <button type="button" disabled={state !== "ask"} onClick={() => onAnswer("post")}><Check />Post reply</button>
              <button type="button" disabled={state !== "ask"} onClick={() => onAnswer("skip")}><X />Skip</button>
            </div>
          </Fold>
        )}
      </div>
    </>
  )
}

export function Website({ b, step }: CardProps) {
  const at = since(step, "live") ? 4 : since(step, "page3") ? 3 : since(step, "page2") ? 2 : since(step, "page") ? 1 : 0
  return (
    <div className="web" data-at={at} key={b.id}>
      <div className="bar"><i /><i /><i /><span>{b.site.url}</span><em>Live</em></div>
      <div className="pagelet">
        <div className="p-nav"><b /><span /><span /><span /></div>
        <div className="p-title">{b.site.title}</div>
        <div className="p-btn">{b.site.button}</div>
        <div className="p-art" />
        <svg className="p-cursor" viewBox="0 0 16 18"><path d="M1.5 1l12 7.2-5.6 1.3-2.8 5.4z" /></svg>
      </div>
    </div>
  )
}
