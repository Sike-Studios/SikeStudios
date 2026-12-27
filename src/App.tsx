import { useEffect, useState, type ReactNode } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ContactForm } from "@/components/contact-form"
import { Calculator, Industries } from "@/components/sections"
import { Go, Hero } from "@/hero/hero"
import { Reveal } from "@/components/motion"
import { MotionConfig, motion } from "motion/react"
import { useActiveSection } from "@/lib/use-active-section"
import { cn } from "@/lib/utils"
import { COMPANY_LINKEDIN, CONTACT_EMAIL, CTA, faqs, founders, nav, principles, services, steps, work } from "@/content"

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8"

// Plain type until the new logo is ready.
function Logo() {
  return <a href="#top" className="text-[19px] font-semibold tracking-[-0.03em]">Sike Studios</a>
}

function Header({ past }: { past: boolean }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <header data-solid={past || open || undefined} className="site-head fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-[68px] w-[min(100%-32px,1240px)] items-center justify-between min-[900px]:w-[min(100%-80px,1240px)]">
        <Logo />
        <div className="flex items-center gap-8">
          <nav aria-label="Main" className="hidden items-center gap-8 text-[16px] font-medium md:flex">
            {nav.map((n) => <a key={n.href} href={n.href} aria-current={n.href === `#${active}` ? "true" : undefined} className="nav-link">{n.label}</a>)}
          </nav>
          <div data-show={past || undefined} inert={!past} className="head-cta hidden md:block"><Go href="#contact" className="go-small">{CTA}</Go></div>
          <button type="button" className="-mr-3 grid size-12 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-current md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="px-4 pb-5 md:hidden">
          {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-3 font-display text-4xl font-normal tracking-[-0.03em]">{n.label}</a>)}
        </nav>
      )}
    </header>
  )
}

function Section({ id, title, intro, children, className }: { id: string; title: string; intro?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("py-24 sm:py-36", className)}>
      <div className={container}>
        <Reveal>
          <h2 className="max-w-3xl text-4xl font-normal leading-[1.04] tracking-[-0.035em] sm:text-6xl">{title}</h2>
          {intro && <p className="mt-5 max-w-xl text-lg leading-relaxed opacity-65">{intro}</p>}
        </Reveal>
        <div className="mt-14">{children}</div>
      </div>
    </section>
  )
}

/** On phones the button stays within thumb reach, all the way to the form. */
function MobileCta() {
  const [atForm, setAtForm] = useState(false)
  useEffect(() => {
    const sight = new IntersectionObserver(([e]) => setAtForm(e.isIntersecting || e.boundingClientRect.top < 0))
    sight.observe(document.getElementById("contact")!)
    return () => sight.disconnect()
  }, [])
  const show = !atForm
  return (
    <div data-show={show || undefined} inert={!show} className="thumb-cta fixed inset-x-4 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 md:hidden">
      <Go href="#contact" className="w-full">{CTA}</Go>
    </div>
  )
}

export default function App() {
  const [past, setPast] = useState(false)
  return (
    <MotionConfig reducedMotion="user">
    <div id="top">
      <a href="#main" className="sr-only rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]">Skip to content</a>
      <Header past={past} />
      <main id="main">
        <Hero onPast={setPast} />

        <Section id="services" title="Real tools, set up for real work.">
          <ul className="border-t border-foreground">
            {services.map((s) => (
              <li key={s.title} className="border-b">
                <Reveal className="group grid gap-3 py-9 transition-[padding,background-color] duration-300 hover:bg-foreground hover:px-6 hover:text-white md:grid-cols-[1fr_1.2fr] md:gap-10">
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-4xl">{s.title}</h3>
                  <div>
                    <p className="text-lg leading-relaxed opacity-70">{s.body}</p>
                    <p className="mt-3 text-sm font-medium text-accent group-hover:text-lime">{s.examples.join(" / ")}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="industries" title="Where it helps." className="pt-0 sm:pt-0">
          <Industries />
        </Section>

        <Section id="work" title="Work you can click through." intro="One client website, one demo and one concept study." className="bg-muted">
          <div className="grid gap-20">
            {work.map((w, i) => (
              <Reveal key={w.name}>
                <a href={w.url} target="_blank" rel="noreferrer" className="group grid items-center gap-7 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring lg:grid-cols-[1.7fr_1fr] lg:gap-12">
                  <div className={cn("overflow-hidden rounded-2xl bg-foreground p-1.5 shadow-xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:shadow-2xl", i % 2 && "lg:order-2")}>
                    <div aria-hidden="true" className="flex gap-1.5 px-3 py-2.5">{[0, 1, 2].map((d) => <span key={d} className="size-2 rounded-full bg-white/25" />)}</div>
                    <div className="aspect-[16/10] overflow-hidden rounded-xl">
                      <img src={w.image} alt={`Screenshot of the ${w.name} website`} loading="lazy" width={1200} height={750} className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-accent">{w.tag}, {w.meta}</p>
                    <h3 className="mt-3 text-3xl font-medium tracking-[-0.03em] sm:text-4xl">{w.name}</h3>
                    <p className="mt-4 leading-relaxed text-muted-foreground">{w.body}</p>
                    <span className="mt-6 inline-flex items-center gap-2 border-b-2 border-foreground pb-1 font-medium transition-[gap] group-hover:gap-4">Visit site <ArrowUpRight className="size-4" /></span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="process" title="Start small. Keep what works." intro="If the right answer is something small, we will tell you that instead of selling you something bigger.">
          <ol className="relative grid gap-12 md:grid-cols-4 md:gap-8">
            <motion.span aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: "easeInOut" }} className="absolute inset-x-0 top-5 hidden h-0.5 origin-left bg-foreground md:block" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <Reveal delay={i * 0.18}>
                  <span className="grid size-10 place-items-center rounded-full bg-foreground font-display font-semibold text-white">{i + 1}</span>
                  <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <dl className="mt-20 grid gap-x-10 gap-y-6 border-t pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => (
              <Reveal key={p.title}>
                <dt className="font-semibold">{p.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</dd>
              </Reveal>
            ))}
          </dl>
        </Section>

        <Section id="cost" title="What is one task costing you?" className="bg-foreground text-white">
          <Calculator />
        </Section>

        <Section id="founders" title="You work directly with us.">
          <div className="grid gap-14 md:grid-cols-2">
            {founders.map((f, i) => (
              <Reveal key={f.name} delay={i * 0.15} className="border-t border-foreground pt-8">
                {f.photo ? (
                  <img src={f.photo} alt={f.name} width={112} height={112} loading="lazy" className="size-28 rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className={cn("grid size-28 place-items-center rounded-full font-display text-3xl font-bold", i ? "bg-lime" : "bg-accent text-white")}>{f.initials}</span>
                )}
                <h3 className="mt-6 text-3xl font-medium tracking-[-0.03em]">{f.name}</h3>
                <p className="mt-1 text-muted-foreground">{f.role}</p>
                <p className="mt-4 max-w-md leading-relaxed">{f.bio}</p>
                <a href={f.linkedin} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 font-medium text-accent hover:underline">
                  LinkedIn<ArrowUpRight className="size-4" /><span className="sr-only">for {f.name} (opens in a new tab)</span>
                </a>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="faq" title="Fair questions." className="pt-0 sm:pt-0">
          <Accordion type="single" collapsible className="max-w-3xl border-t border-foreground">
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
              <h2 className="text-4xl font-normal leading-[1.04] tracking-[-0.035em] sm:text-6xl">Tell us what eats your week.</h2>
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
    </MotionConfig>
  )
}
