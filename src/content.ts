export const CONTACT_EMAIL = "siddharth.voonna3@gmail.com"

export const COMPANY_LINKEDIN = "https://www.linkedin.com/company/147134570/"

export const nav = [
  { label: "What we do", href: "#services" },
  { label: "How it works", href: "#process" },
  { label: "About", href: "#founders" },
]

export const CTA = "See what we can do for you"

export const hero = {
  title: ["Run your business", "from one page."],
  text: "Missed calls, late invoices, leads on sticky notes. We build the systems that take care of them: website, chat, scheduling, invoices and reviews.",
  docked: "Built around how you work.",
}

export const services = [
  { title: "Workflow automation", body: "Set up so information moves on its own and nobody has to type it twice.", examples: ["Intake to CRM", "Invoices and reminders", "Scheduling"] },
  { title: "AI phone and chat", body: "Answer common questions, take booking requests and follow up, with a clear handoff to a person.", examples: ["Missed call follow-up", "Booking requests", "Website chat"] },
  { title: "Websites", body: "Clear, fast sites that explain what you do and make it easy for customers to reach you.", examples: ["Service pages", "Appointment forms", "Mobile first"] },
  { title: "Audits and training", body: "We look at where time goes, say which tools are worth it, and show your team how to use them.", examples: ["Bottleneck review", "Tool evaluation", "Team walkthroughs"] },
]

export const steps = [
  { title: "Examine", body: "We look at how work actually gets done and where it slows down." },
  { title: "Evaluate", body: "We compare the automation tools that could help, including the option of changing very little." },
  { title: "Set up", body: "We set up what is worth using and test it with you." },
  { title: "Hand over", body: "We walk your team through it, so it fits the way you work." },
]

export const work = [
  { name: "Loco Exotics", tag: "Demo site", meta: "Sterling, VA", body: "A demo site for a luxury and exotic car repair shop, with service sections, customer reviews and appointment requests.", image: "work/loco.jpg", url: "https://kemalrahmandesign.github.io/Loco-exotic/" },
  { name: "Alexandria Car Clinic", tag: "Client website", meta: "Alexandria, VA", body: "A site for an auto repair shop operating since 2004, with its services, warranty, team and an appointment form.", image: "work/alexandria.jpg", url: "https://alexandriacarclinic.com/" },
  { name: "Flower studio", tag: "Concept demo", meta: "Unofficial FLOWERBX concept", body: "A design exploration for a flower subscription storefront. Not affiliated with FLOWERBX Ltd.", image: "work/flower.jpg", url: "https://kemalrahmandesign.github.io/flowerdemo/" },
]

// To show a photo, add the file to public/founders/ and set photo, e.g. "founders/siddharth.jpg".
export const founders: { name: string; initials: string; role: string; linkedin: string; photo?: string; bio: string }[] = [
  { name: "Siddharth Voonna", initials: "SV", role: "Co-Founder", photo: "founders/siddharth.jpg", linkedin: "https://www.linkedin.com/in/siddharth-voonna/", bio: "Siddharth co-founded Sike Studios to make AI useful for business owners who do not have a technical team. The starting point is always how the work gets done today, then setting up only what is worth using." },
  { name: "Kemal Rahman", initials: "KR", role: "Co-Founder", photo: "founders/kemal.jpg", linkedin: "https://www.linkedin.com/in/kemal-rahman203/", bio: "Kemal co-founded Sike Studios and brings hands-on web work to the firm, including the projects published on Kemal's GitHub. The goal is tools that fit the software and habits a business already has." },
]

export const industries = [
  { id: "auto", label: "Auto and repair", points: ["Capture appointment requests after hours", "Send status updates without a phone call", "Ask for a review after pickup"] },
  { id: "trades", label: "Home services", points: ["Follow up on missed calls by text", "Turn a site visit into a draft estimate", "Remind customers before the visit"] },
  { id: "office", label: "Professional offices", points: ["Collect intake details once", "Reduce scheduling back and forth", "Draft routine replies for a person to review"] },
  { id: "retail", label: "Retail and food", points: ["Answer hours, stock and order questions", "Keep online listings consistent", "Summarize customer feedback"] },
]

export const principles = [
  { title: "Small first", body: "We start with one bottleneck, not a company-wide overhaul." },
  { title: "Your tools", body: "We look at what you already use before suggesting anything new." },
  { title: "A person stays in charge", body: "Where a mistake would matter, someone on your team reviews before it goes out." },
  { title: "Straight answers", body: "If something is not worth automating, we tell you." },
]

export const faqs = [
  { q: "What does the free consultation involve?", a: "A conversation about how your business runs today and where time gets lost. You do not need to prepare anything or know which tool you want." },
  { q: "Do I have to replace the software I use now?", a: "Not always. It depends on what you run today. We check that first and tell you before any work starts." },
  { q: "What if AI is not the right answer?", a: "Then we say so. If the right answer is something small, we will tell you that instead of selling you something bigger." },
  { q: "What should I bring to the first conversation?", a: "One task that takes too long, and the names of the software involved. That is enough to start." },
  { q: "Who sees my customer information?", a: "Before connecting any tool, ask us where your data goes and who can access it. We go through that with you for each tool we suggest." },
]
