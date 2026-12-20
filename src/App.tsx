import { useEffect, useState, type ReactNode } from "react"
import { ArrowRight, ArrowUpRight, Check, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ContactForm } from "@/components/contact-form"
import { Calculator, Example, Industries } from "@/components/sections"
import { useActiveSection } from "@/lib/use-active-section"
import { cn } from "@/lib/utils"
import { COMPANY_LINKEDIN, CONTACT_EMAIL, faqs, founders, nav, principles, services, steps, work } from "@/content"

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
  const active = useActiveSection()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <div className={cn(container, "flex h-16 items-center justify-between")}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          {nav.map((n) => <a key={n.href} href={n.href} aria-current={n.href === `#${active}` ? "true" : undefined} className="transition-colors hover:text-foreground aria-current:font-medium aria-current:text-foreground">{n.label}</a>)}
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

function MobileCta() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const update = () => {
      const contact = document.getElementById("contact")
      setShow(window.scrollY > 600 && !!contact && contact.getBoundingClientRect().top > window.innerHeight)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  if (!show) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
      <Button asChild size="lg" className="w-full"><a href="#contact">Book a free consultation</a></Button>
    </div>
  )
}

export default function App() {
  return (
    <div id="top">
      <a href="#main" className="sr-only rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">Skip to content</a>
      <Header />
      <main id="main">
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

        <Section id="industries" title="Where we can help" intro="Examples of the kind of work worth looking at, by type of business.">
          <Industries />
        </Section>

        <Section id="example" title="An example: the missed call" intro="An illustration of one small fix. What is possible depends on the tools you use.">
          <Example />
        </Section>

        <Section id="cost" title="What is one task costing you?" intro="Pick something your team does over and over.">
          <Calculator />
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

        <Section id="principles" title="How we decide">
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.title}>
                <h3 className="text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{p.body}</p>
              </div>
            ))}
          </div>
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
          <div className="grid gap-4 md:grid-cols-2">
            {founders.map((f) => (
              <Card key={f.name} className="p-7">
                <div className="flex items-center gap-5">
                  {f.photo ? (
                    <img src={f.photo} alt={f.name} width={80} height={80} loading="lazy" className="size-20 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full bg-muted text-xl font-semibold">{f.initials}</span>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold">{f.name}</h3>
                    <p className="text-sm text-muted-foreground">{f.role}, Sike Studios</p>
                    <a href={f.linkedin} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                      LinkedIn<ArrowUpRight className="size-3.5" /><span className="sr-only">for {f.name} (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
                <p className="mt-5 leading-relaxed text-muted-foreground">{f.bio}</p>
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
              <p className="mt-6 text-sm text-muted-foreground">Prefer email? <a className="font-medium text-foreground underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}?subject=Consultation`}>Write to us directly</a>.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="border-t pb-24 pt-10 sm:pb-10">
        <div className={cn(container, "flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center")}>
          <Logo />
          <div className="flex gap-5">
            <a href={COMPANY_LINKEDIN} target="_blank" rel="noreferrer" className="hover:text-foreground">LinkedIn</a>
            <a href="privacy.html" className="hover:text-foreground">Privacy</a>
          </div>
          <p>© {new Date().getFullYear()} Sike Studios. Real tools, set up for real work.</p>
        </div>
      </footer>
      <MobileCta />
    </div>
  )
}
