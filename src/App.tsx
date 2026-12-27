import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Go, Hero, type Stage } from "@/hero/hero"
import { LeadBoard } from "@/site/leads"
import { Start } from "@/site/start"
import { Timeline } from "@/site/timeline"
import { Tools } from "@/site/tools"
import { Websites } from "@/site/websites"
import { useActiveSection } from "@/lib/use-active-section"
import { COMPANY_LINKEDIN, CONTACT_EMAIL, CTA, about, faqs, founders, leadsText, nav, process, toolsTitle } from "@/content"
import "@/site/site.css"

// Plain type until the new logo is ready.
const Logo = () => <a href="#top" className="logo">Sike Studios</a>

function Header({ stage }: { stage: Stage }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection()
  const past = stage > 0
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])
  return (
    <header data-solid={stage === 2 || open || undefined} className="site-head">
      <div className="head-in">
        <Logo />
        <nav aria-label="Main" className="head-nav">
          {nav.map((n) => <a key={n.href} href={n.href} aria-current={n.href === `#${active}` ? "true" : undefined} className="nav-link">{n.label}</a>)}
        </nav>
        <div data-show={past || undefined} inert={!past} className="head-cta"><Go href="#start" className="go-small">{CTA}</Go></div>
        <button type="button" className="head-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav aria-label="Mobile" className="head-sheet">{nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>)}</nav>}
    </header>
  )
}

/** On phones the button stays within thumb reach until the questions start. */
function MobileCta() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const sight = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top > 0))
    sight.observe(document.getElementById("start")!)
    return () => sight.disconnect()
  }, [])
  return <div data-show={show || undefined} inert={!show} className="thumb-cta"><Go href="#start">{CTA}</Go></div>
}

/** Headings settle into place once, the first time they are seen. */
function SectionHead({ title, text, center }: { title: string; text?: string; center?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const sight = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); sight.disconnect() } }, { rootMargin: "0px 0px -12% 0px" })
    sight.observe(ref.current!)
    return () => sight.disconnect()
  }, [])
  return <div ref={ref} className={`s-head rise ${center ? "center" : ""}`} data-seen={seen || undefined}><h2>{title}</h2>{text && <p>{text}</p>}</div>
}
const Section = ({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) => <section id={id} className={`s ${className}`}><div className="wrap">{children}</div></section>

export default function App() {
  const [stage, setStage] = useState<Stage>(0)
  return (
    <div id="top">
      <a href="#main" className="skip">Skip to content</a>
      <Header stage={stage} />
      <main id="main">
        <Hero onPast={setStage} />
        <Websites />

        <Section id="leads"><SectionHead title={leadsText.title} text={leadsText.text} /><LeadBoard /></Section>
        <Section id="tools" className="fog"><SectionHead title={toolsTitle} /><Tools /></Section>

        <section id="process" className="process"><div className="wrap"><SectionHead title={process.title} /></div><Timeline /></section>
        <Start />

        <Section id="about">
          <div className="about">
            <SectionHead title={about.title} text={about.text} />
            <ul>
              {founders.map((f) => (
                <li key={f.name}>
                  <img src={f.photo} alt="" width={448} height={448} loading="lazy" />
                  <div><h3>{f.name}</h3><p>{f.role}</p></div>
                  <a href={f.linkedin} target="_blank" rel="noreferrer" aria-label={`${f.name} on LinkedIn (opens in a new tab)`}><ArrowUpRight /></a>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="questions" className="last">
          <div className="faq">
            <SectionHead title="Before you write." />
            <Accordion type="single" collapsible>
              {faqs.map((f) => <AccordionItem key={f.q} value={f.q}><AccordionTrigger>{f.q}</AccordionTrigger><AccordionContent>{f.a}</AccordionContent></AccordionItem>)}
            </Accordion>
          </div>
        </Section>
      </main>
      <footer className="foot">
        <div className="wrap">
          <Logo />
          <nav aria-label="Footer"><a href={`mailto:${CONTACT_EMAIL}`}>Email</a><a href={COMPANY_LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a><a href="privacy.html">Privacy</a></nav>
          <p>© {new Date().getFullYear()} Sike Studios</p>
        </div>
      </footer>
      <MobileCta />
    </div>
  )
}
