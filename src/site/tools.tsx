import { useRef, type ReactNode } from "react"
import { BellRing, Check, Clock, Image, PhoneMissed, Star } from "lucide-react"
import { tools } from "@/content"
import { useLoop, useSeen } from "@/lib/motion"

const Fold = ({ open, children }: { open: boolean; children: ReactNode }) => <div className="fold" data-open={open || undefined}><div>{children}</div></div>

const PARTS: Record<string, (p: { on: boolean }) => ReactNode> = { calls: Calls, google: Google, invoices: Money, booking: Booking, review: Bottleneck, system: System }

export function Tools() {
  return <div className="tools" role="list" tabIndex={-1}>{tools.map((t) => <Tile key={t.id} {...t} />)}</div>
}
function Tile({ id, title, text }: (typeof tools)[number]) {
  const ref = useRef<HTMLDivElement>(null)
  const on = useSeen(ref, 0.45)
  const Part = PARTS[id]
  return (
    <div ref={ref} role="listitem" className={`tile t-${id}`}>
      <div className="t-art" aria-hidden><Part on={on} /></div>
      <div className="t-text"><h3>{title}</h3><p>{text}</p></div>
    </div>
  )
}

function Calls({ on }: { on: boolean }) {
  const s = useLoop([1.6, 1.1, 1.5, 1.6, 4], on)
  return (
    <div className="ui phone" data-lit={s === 4 || undefined}>
      <div className="p-call" data-missed={s > 0 || undefined}><i><PhoneMissed /></i><span>{s ? "Missed call" : "Incoming call"}<small>(555) 010-0142, 7:42 PM</small></span></div>
      <div className="p-talk">
        <Fold open={s > 1}><p className="us">Sorry we missed you. Want a time this week?</p></Fold>
        <Fold open={s > 2}><p className="them">Thursday morning?</p></Fold>
        <Fold open={s > 3}><p className="us">9:30 is yours. See you then.</p></Fold>
      </div>
    </div>
  )
}

function Google({ on }: { on: boolean }) {
  const s = useLoop([1.4, 1.5, 1.5, 4], on)
  const rows = [[Clock, "Holiday hours", "Closes 2 PM Friday"], [Image, "Photos", "Six from last week"], [Star, "Reviews", "All answered"]] as const
  return (
    <>
      <svg className="map" viewBox="0 0 640 340" preserveAspectRatio="xMidYMid slice">
        <rect width="640" height="340" fill="#eef1f0" />
        <path d="M-10 250C90 216 150 268 250 262S420 330 660 296V350H-10Z" fill="#dbe8ec" />
        <path d="M392 -10h150l28 96-132 34Z" fill="#dcebdf" />
        <g fill="none" stroke="#fff" strokeLinecap="round"><path d="M-10 118L660 176M212 -10L292 350M476 -10L430 350" strokeWidth="13" /><path d="M-10 44L660 82M80 -10L120 260M356 -10L372 350M580 -10L560 350M-10 196L560 236" strokeWidth="6" /></g>
      </svg>
      <div className="pin-spot" data-in={on || undefined}><i /></div>
      <div className="ui gcard" data-lit={s === 3 || undefined}>
        <b>Your company</b><span className="g-rate">4.9<Star /><small>214 reviews</small></span>
        {rows.map(([Icon, name, now], i) => <div key={name} className="g-row" data-done={s > i || undefined}><Icon /><span>{name}<small>{s > i ? now : "Out of date"}</small></span><em><Check /></em></div>)}
      </div>
    </>
  )
}

function Money({ on }: { on: boolean }) {
  const s = useLoop([1.8, 1.7, 1.7, 1.7, 3.6], on)
  const open = [7240, 7240, 4040, 640, 640][s]
  const rows = [["Priya Shah", 3200, 2], ["Owen Blake", 3400, 3], ["Tom Avery", 640, 9]] as const
  return (
    <div className="ui money" data-lit={s === 4 || undefined}>
      <div className="m-top"><span>Waiting to be paid<b key={open}>${open.toLocaleString("en-US")}</b></span><span>Paid this month<b key={open}>${(21460 - open).toLocaleString("en-US")}</b></span></div>
      <div className="m-bar"><i style={{ flexGrow: 21460 - open }} /><i style={{ flexGrow: open }} /></div>
      {rows.map(([name, amount, paidAt], i) => {
        const paid = s >= paidAt, told = s > 0
        return <div key={name} className="m-row"><span>{name}</span><span className="m-say" data-paid={paid || undefined}>{paid ? <><Check />Paid</> : told && i < 3 ? <><BellRing />Reminder sent</> : "12 days late"}</span><b>${amount.toLocaleString("en-US")}</b></div>
      })}
    </div>
  )
}

function Booking({ on }: { on: boolean }) {
  const s = useLoop([1.6, 1.4, 1.7, 4], on)
  const day = [["9:00", "Ana Ruiz"], ["10:30", "Leo Grant"], ["1:00", "Dee Walker"], ["2:30", "Joel Park"]]
  return (
    <div className="ui day" data-step={s} data-lit={s === 3 || undefined}>
      <div className="c-head"><span>Thursday</span><span className="c-side">{s === 3 ? "Full" : s ? "1 open" : "Full"}</span></div>
      {day.map(([time, name], i) => (
        <div key={time} className="d-row"><small>{time}</small>
          <div>{i === 2 ? <><span className="gone">{name}</span><span className="offer">Offered to Sam Ortiz</span><span className="taken"><Check />Sam Ortiz</span></> : <span>{name}</span>}</div>
        </div>
      ))}
    </div>
  )
}

function Bottleneck({ on }: { on: boolean }) {
  const s = useLoop([0.5, 1.9, 2.1, 4.2], on)
  const jobs = [["Writing quotes", 11], ["Booking", 7], ["Chasing invoices", 5], ["Ordering", 3]] as const
  return (
    <div className="ui bars" data-step={s} data-lit={s === 3 || undefined}>
      <div className="c-head"><span>Where the week goes</span><span className="c-side">Hours</span></div>
      {jobs.map(([name, hours], i) => {
        const fixed = i === 0 && s === 3
        return (
          <div key={name} className="b-row" data-top={i === 0 || undefined}>
            <span>{name}{i === 0 && <em>{fixed ? "Fixed" : "Start here"}</em>}</span><b>{fixed ? 3 : hours}</b>
            <div><i className="ghost" style={{ transform: `scaleX(${s ? hours / 11 : 0})` }} /><i style={{ transform: `scaleX(${s ? (fixed ? 3 : hours) / 11 : 0})`, transitionDelay: s === 1 ? `${i * 90}ms` : "0ms" }} /></div>
          </div>
        )
      })}
    </div>
  )
}

const CELLS = [
  ["Job", "who", "Status", "due", "notes"],
  ["Harbor office", "JP?", "waiting", "tues", "ask Lee"],
  ["harbor ofice", "", "#REF!", "", "same one??"],
  ["Elm St", "Ana", "DONE", "3/4", ""],
  ["Elm St 2", "ana", "done?", "#REF!", "call"],
  ["Mill rd.", "Joel", "", "soon", "parts late"],
  ["NEW - Pike", "", "waiting", "", "#REF!"],
]
const CLEAN = [["Harbor office", "Joel Park", 0.6, "Tue"], ["Elm Street", "Ana Ruiz", 1, "Done"], ["Mill Road", "Joel Park", 0.35, "Thu"], ["Pike Place", "Dee Walker", 0.1, "Mon"]] as const
function System({ on }: { on: boolean }) {
  const s = useLoop([2, 5.4, 0.9], on)
  return (
    <div className="ui sys" data-on={s === 1 || undefined} data-lit={s === 1 || undefined}>
      <div className="sheet-old"><div className="tabs"><span>jobs_FINAL</span><span>jobs_FINAL_2</span><span>use this one</span></div>{CELLS.map((r, y) => <div key={y}>{r.map((c, x) => <span key={x} data-bad={c === "#REF!" || undefined} data-mark={(y === 2 && x === 0) || (y === 5 && x === 4) || undefined}>{c}</span>)}</div>)}</div>
      <div className="sheet-new"><div className="c-head"><span>Jobs</span><span className="c-side">4 active</span></div>{CLEAN.map(([job, who, p, due], i) => <div key={job} className="n-row"><span>{job}<small>{who}</small></span><div><i style={{ transform: `scaleX(${s === 1 ? p : 0})`, transitionDelay: `${500 + i * 110}ms` }} /></div><b data-done={p === 1 || undefined}>{due}</b></div>)}</div>
      <i className="wipe" />
    </div>
  )
}
