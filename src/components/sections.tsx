import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input, Label } from "@/components/ui/field"
import { industries } from "@/content"

export function Industries() {
  const [active, setActive] = useState(industries[0].id)
  const current = industries.find((i) => i.id === active)!
  return (
    <div>
      <div role="group" aria-label="Business type" className="flex flex-wrap gap-2">
        {industries.map((i) => (
          <Button key={i.id} size="sm" variant={i.id === active ? "default" : "outline"} aria-pressed={i.id === active} onClick={() => setActive(i.id)}>{i.label}</Button>
        ))}
      </div>
      <ul aria-live="polite" className="mt-6 grid gap-4 md:grid-cols-3">
        {current.points.map((p) => <li key={p}><Card className="h-full p-6 font-medium leading-relaxed">{p}</Card></li>)}
      </ul>
    </div>
  )
}

export function Example() {
  const rows = [
    ["A call comes in while you are busy", "It goes to voicemail", "The caller gets a text reply"],
    ["Details are needed", "Someone calls back later", "The reply asks what the job is"],
    ["The request is logged", "Written on a note", "Added to your calendar or CRM for review"],
  ]
  return (
    <Card className="overflow-hidden">
      {rows.map(([moment, before, after]) => (
        <div key={moment} className="grid gap-3 border-b p-6 last:border-b-0 md:grid-cols-3">
          <p className="font-semibold">{moment}</p>
          <p className="text-muted-foreground"><span className="block text-xs font-medium">By hand</span>{before}</p>
          <p><span className="block text-xs font-medium text-accent">With a simple automation</span>{after}</p>
        </div>
      ))}
    </Card>
  )
}

export function Calculator() {
  const [hours, setHours] = useState(5)
  const [rate, setRate] = useState(25)
  const yearly = Math.round(hours * rate * 52)
  return (
    <Card className="grid gap-8 p-6 sm:p-8 md:grid-cols-2">
      <div className="grid content-center gap-6">
        <div className="grid gap-3">
          <Label htmlFor="hours">Hours per week on one repetitive task: <span className="tabular-nums">{hours}</span></Label>
          <input id="hours" type="range" min={1} max={40} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-accent" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rate">Hourly cost of that time (USD)</Label>
          <Input id="rate" type="number" inputMode="decimal" min={0} max={1000} value={rate || ""} onChange={(e) => setRate(Math.min(1000, Math.max(0, Number(e.target.value))))} />
        </div>
      </div>
      <div className="flex flex-col justify-center rounded-xl bg-muted p-6">
        <p className="text-sm text-muted-foreground">That task costs you about</p>
        <output className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">${yearly.toLocaleString("en-US")}</output>
        <p className="text-sm text-muted-foreground">per year</p>
        <p className="mt-4 text-xs text-muted-foreground">Hours x hourly cost x 52 weeks. This is the cost of the task today, not a promised saving.</p>
        <Button asChild className="mt-5 self-start"><a href="#contact">Talk about this task <ArrowRight /></a></Button>
      </div>
    </Card>
  )
}
