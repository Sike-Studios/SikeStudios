import { useState, type ReactNode } from "react"
import { ArrowRight, ArrowUpRight, Check, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ContactForm } from "@/components/contact-form"
import { cn } from "@/lib/utils"
import { faqs, founders, nav, services, steps, work } from "@/content"

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8"

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 font-semibold tracking-tight">
      <span className="grid size-7 place-items-center rounded-md bg-primary text-sm text-primary-foreground">S</span>
      Sike Studios
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <div className={cn(container, "flex h-16 items-center justify-between")}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          {nav.map((n) => <a key={n.href} href={n.href} className="transition-colors hover:text-foreground">{n.label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex"><a href="#contact">Free consultation</a></Button>
          <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t bg-background md:hidden">
          <div className={cn(container, "flex flex-col py-2")}>
            {[...nav, { label: "Free consultation", href: "#contact" }].map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-3 text-base">{n.label}</a>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}

function Section({ id, title, intro, children, className }: { id: string; title: string; intro?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("border-t py-20 sm:py-28", className)}>
      <div className={container}>
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
          {intro && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{intro}</p>}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        <section className={cn(container, "grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1.15fr_0.85fr]")}>
          <div>
            <p className="text-sm font-medium text-accent">AI consulting for small businesses</p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
              Turn AI into <span className="whitespace-nowrap">real-world</span> results.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Real tools, set up for real work. We examine operational bottlenecks, evaluate automation tools and set up what is worth using, connected to the software you already use.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><a href="#contact">Book a free consultation <ArrowRight /></a></Button>
              <Button asChild size="lg" variant="outline"><a href="#work">See our work</a></Button>
            </div>
          </div>
          <Card className="p-6 shadow-sm sm:p-8">
            <h2 className="font-semibold">Sound familiar?</h2>
            <ul className="mt-5 divide-y">
              {["Missed calls turn into missed jobs", "The same details get typed into two or three places", "Follow-ups depend on someone remembering", "You are not sure which AI tools are worth paying for"].map((t) => (
                <li key={t} className="flex gap-3 py-4 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{t}</li>
              ))}
            </ul>
          </Card>
        </section>

        <Section id="services" title="What we do" intro="We work with business owners to understand how emerging technology can streamline workflows and drive growth.">
          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((s) => (
              <Card key={s.title} className="flex flex-col p-7">
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
                <ul className="mt-6 flex flex-wrap gap-2 sm:mt-auto sm:pt-6">
                  {s.examples.map((e) => <li key={e} className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">{e}</li>)}
                </ul>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="process" title="How it works" intro="If the right answer is something small, we will tell you that instead of selling you something bigger." className="bg-muted">
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-foreground pt-5">
                <span className="text-sm tabular-nums text-muted-foreground">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="work" title="Selected work" intro="Websites we have built, plus one concept study.">
          <div className="grid gap-6 md:grid-cols-3">
            {work.map((w) => (
              <a key={w.name} href={w.url} target="_blank" rel="noreferrer" className="group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Card className="h-full overflow-hidden transition-shadow group-hover:shadow-lg">
                  <div className="aspect-[16/10] overflow-hidden border-b bg-muted">
                    <img src={w.image} alt={`Screenshot of the ${w.name} website`} loading="lazy" width={1200} height={750} className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-accent">{w.tag} · {w.meta}</p>
                    <h3 className="mt-2 flex items-center justify-between text-lg font-semibold">
                      {w.name}<ArrowUpRight className="size-4 text-muted-foreground" /><span className="sr-only">(opens in a new tab)</span>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{w.body}</p>
                  </div>
                </Card>
              </a>
            ))}
          </div>
        </Section>

        <Section id="founders" title="Founders" intro="You work directly with the two of us.">
          <div className="grid gap-4 sm:grid-cols-2">
            {founders.map((f) => (
              <Card key={f.name} className="flex items-center gap-5 p-6">
                <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-muted text-lg font-semibold">{f.initials}</span>
                <div>
                  <h3 className="text-lg font-semibold">{f.name}</h3>
                  <p className="text-sm text-muted-foreground">{f.role}, Sike Studios</p>
                  <a href={f.linkedin} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                    LinkedIn<ArrowUpRight className="size-3.5" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="faq" title="Common questions">
          <Accordion type="single" collapsible className="max-w-3xl border-t">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>

        <section id="contact" className="border-t bg-muted py-20 sm:py-28">
          <div className={cn(container, "grid gap-12 lg:grid-cols-[0.8fr_1.2fr]")}>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Book a free consultation</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Tell us about your business and where work gets stuck. We will reply by email to set up a time.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="border-t py-10">
        <div className={cn(container, "flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center")}>
          <Logo />
          <p>© {new Date().getFullYear()} Sike Studios. Real tools, set up for real work.</p>
        </div>
      </footer>
    </div>
  )
}
