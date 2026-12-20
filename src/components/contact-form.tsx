import { useState, type FormEvent } from "react"
import { ArrowRight, CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/field"
import { CONTACT_EMAIL, services } from "@/content"

type Status = "idle" | "sending" | "sent" | "error"

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus("sending")
    const data = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: `New consultation request: ${data.business || data.name}`, _template: "table" }),
      })
      const json = await res.json()
      if (!res.ok || String(json.success) !== "true") throw new Error(json.message)
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <Card className="flex min-h-96 flex-col items-center justify-center p-8 text-center" role="status">
        <CircleCheck className="size-10 text-accent" />
        <h3 className="mt-4 text-xl font-semibold">Request sent</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">Thank you. We will reply to the email address you entered.</p>
      </Card>
    )
  }

  return (
    <Card className="p-6 shadow-sm sm:p-8">
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" autoComplete="name" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="business">Business name <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="business" name="business" autoComplete="organization" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="interest">What can we help with?</Label>
          <NativeSelect id="interest" name="interest" defaultValue="Not sure yet">
            <option>Not sure yet</option>
            {services.map((s) => <option key={s.title}>{s.title}</option>)}
          </NativeSelect>
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="message">What takes up too much of your time?</Label>
          <Textarea id="message" name="message" required maxLength={2000} placeholder="For example: we miss calls while we are with customers." />
        </div>
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        {status === "error" && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            Your request did not send. Please try again, or email us at{" "}
            <a className="font-medium underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        )}
        <Button type="submit" size="lg" className="sm:col-span-2" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : <>Request a free consultation <ArrowRight /></>}
        </Button>
        <p className="text-center text-xs text-muted-foreground sm:col-span-2">
          Your details are sent to us by email through FormSubmit and used only to reply to you.
        </p>
      </form>
    </Card>
  )
}
