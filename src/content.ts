export const CONTACT_EMAIL = "siddharth.voonna3@gmail.com"

export const COMPANY_LINKEDIN = "https://www.linkedin.com/company/147134570/"

export const nav = [
  { label: "What we do", href: "#services" },
  { label: "How it works", href: "#process" },
  { label: "About", href: "#about" },
]

export const CTA = "See what we can do for you"

export const hero = {
  title: ["Run your business", "from one page."],
  text: "Missed calls, late invoices, leads on sticky notes. We build the systems that take care of them: website, chat, scheduling, invoices and reviews.",
  docked: "Built around how you work.",
}

export const websites = {
  title: "Your website should do some of the work.",
  text: "People book, ask and pay on it without calling you. We design and build it, and it is quick on any phone.",
}
/** Shown on the laptop. Sketch boxes are x, y, width, height and corner radius on a 320 by 200 screen. */
export const demos: { id: string; name: string; what: string; image: string; video?: string; sketch: [number, number, number, number, number][] }[] = [
  { id: "vanta", name: "Vanta", what: "Demo, exotic car repair", image: "work/vanta.jpg", video: "work/vanta.mp4", sketch: [[8, 7, 26, 5, 2], [252, 6, 62, 8, 4], [93, 28, 134, 46, 4], [138, 90, 44, 16, 8], [104, 108, 116, 66, 10]] },
  { id: "flower", name: "Flower studio", what: "Concept, flower subscriptions", image: "work/flower.jpg", sketch: [[10, 8, 26, 5, 2], [252, 8, 56, 5, 2], [118, 36, 84, 46, 4], [124, 88, 72, 10, 3], [90, 112, 140, 74, 10]] },
  { id: "loco", name: "Loco Exotics", what: "Demo, luxury car service", image: "work/loco.jpg", video: "work/loco.mp4", sketch: [[252, 6, 62, 5, 2], [6, 40, 130, 36, 4], [6, 80, 200, 38, 4], [6, 136, 60, 13, 6], [58, 88, 198, 60, 10]] },
]

export const leadsText = {
  title: "Get your leads off the sticky notes.",
  text: "Every name, what they asked for and what happens next, on one board your whole team can see. We build it around how you already sell.",
}
export const board = [{ name: "New" }, { name: "Talking" }, { name: "Quoted" }, { name: "Won" }]
/** from: where the note starts, as a share of the board (desktop x, y, then phone x, y). m: column and row on phones. */
export const leads: { name: string; what: string; worth: string; note: string; at: [number, number]; m?: [number, number]; moves?: boolean; turn: number; from: [number, number, number, number] }[] = [
  { name: "Jen Foster", what: "Kitchen quote", worth: "$8,400", note: "Jen wants a quote??", at: [0, 0], m: [0, 0], turn: -6, from: [0.03, 0.02, 0.03, -0.04] },
  { name: "Chris Boyd", what: "Van wrap", worth: "$2,100", note: "blue van guy. lost his number", at: [0, 1], m: [0, 1], turn: 5, from: [0.2, 0.42, 0.52, 0.08] },
  { name: "Marcus Hale", what: "40 chairs", worth: "$5,200", note: "call Marcus BACK!!", at: [1, 0], m: [1, 0], turn: -4, from: [0.34, -0.1, 0.08, 0.36] },
  { name: "Dee Walker", what: "Team lunch", worth: "$860", note: "tues or weds? ask Dee", at: [1, 1], turn: 7, from: [0.46, 0.5, 0, 0] },
  { name: "Priya Shah", what: "June wedding", worth: "$6,700", note: "wedding 6/14 Priya", at: [1, 2], turn: -3, from: [0.05, 0.62, 0, 0] },
  { name: "Sam Ortiz", what: "Yearly plan", worth: "$12,000", note: "Sam, 2nd message", at: [2, 0], turn: 4, from: [0.62, 0.05, 0, 0] },
  { name: "Rosa Diaz", what: "New sign", worth: "$1,900", note: "Rosa wants the BIG one", at: [2, 1], turn: -7, from: [0.7, 0.55, 0, 0] },
  { name: "Ana Ruiz", what: "Office fit-out", worth: "$14,500", note: "Ana said yes?? check", at: [2, 2], m: [0, 2], moves: true, turn: 6, from: [0.83, 0.2, 0.55, 0.46] },
  { name: "Leo Grant", what: "Repair", worth: "$640", note: "did Leo pay", at: [3, 0], m: [1, 1], turn: -5, from: [0.86, 0.66, 0.22, 0.66] },
]

export const toolsTitle = "And everything else that eats the week."
export const tools = [
  { id: "calls", title: "Missed calls get an answer", text: "A text goes out right away, so they book with you and not the next name on the list." },
  { id: "google", title: "Your Google profile stays right", text: "Hours, photos and posts kept current. Review replies are drafted for your OK." },
  { id: "invoices", title: "Invoices chase themselves", text: "They go out when the job is done, with reminders until they are paid." },
  { id: "booking", title: "Cancellations fill themselves", text: "Someone drops out and the next person waiting gets the offer." },
  { id: "review", title: "Know what to fix first", text: "We map where the week goes and tell you what is worth changing. Sometimes that is nothing." },
  { id: "system", title: "One system, not nine spreadsheets", text: "Jobs, stock, staff, whatever you track. Built for how your team works, and only you decide who sees it." },
]

/** Each title splits in two where the line passes through it. */
export const process = { title: "How it goes." }
export const steps = [
  { a: "Show us", b: "your week", text: "You walk us through a normal week. We mark where the hours go." },
  { a: "Pick", b: "one thing", text: "We start with the job that gives you the most time back, and agree on what done looks like." },
  { a: "Try it", b: "for real", text: "You use a working version on your own work and tell us what is off." },
  { a: "Run", b: "with it", text: "We walk your team through it until it is just how you work." },
]

export const start = {
  title: "See what we can do for you.",
  text: "Three quick questions. Then we show you where we would start.",
  kind: "What kind of business is it?",
  tasks: "What eats your week?",
  hours: "How many hours a week does it take?",
  rate: "What an hour of that time is worth",
  result: "Here is where we would start.",
  fine: "Your hours at your rate, over 50 weeks. That is what it costs you today, not a promise of what you will save.",
  skipped: "Just tell us what is going on.",
  skippedText: "One of us reads it and writes back. If you would rather see an estimate first, the questions take about a minute.",
}
export type TaskId = "calls" | "questions" | "booking" | "quotes" | "invoices" | "leads" | "follow" | "reviews" | "sheets" | "website" | "updates" | "intake"
export const tasks: Record<TaskId, { name: string; fix: string }> = {
  calls: { name: "Missed calls", fix: "A text back for every missed call, with times to book" },
  questions: { name: "Answering the same questions", fix: "A chat on your site that answers and books" },
  booking: { name: "Booking and rescheduling", fix: "Online booking that refills its own openings" },
  quotes: { name: "Writing quotes", fix: "Quotes drafted from a short form, for you to check" },
  invoices: { name: "Sending and chasing invoices", fix: "Invoices that go out on time and send reminders" },
  leads: { name: "Keeping track of leads", fix: "One lead board, with a nudge when someone goes quiet" },
  follow: { name: "Following up", fix: "Follow-ups that go out until someone answers" },
  reviews: { name: "Google profile and reviews", fix: "A current Google profile, with replies drafted for your OK" },
  sheets: { name: "Updating spreadsheets", fix: "One system in place of the spreadsheets" },
  website: { name: "Updating the website", fix: "A new site people can book, ask and pay on" },
  updates: { name: "Status update calls", fix: "Status texts that go out on their own" },
  intake: { name: "Intake paperwork", fix: "Intake filled in once, before they arrive" },
}
/** names: what this kind of business calls the task. */
export const kinds: { id: string; name: string; tasks: TaskId[]; names?: Partial<Record<TaskId, string>> }[] = [
  { id: "home", name: "Home services", tasks: ["calls", "quotes", "booking", "invoices", "leads", "reviews"] },
  { id: "auto", name: "Auto", tasks: ["updates", "booking", "invoices", "calls", "sheets", "reviews"], names: { sheets: "Tracking jobs and parts", invoices: "Estimates and invoices" } },
  { id: "clinic", name: "Clinic or practice", tasks: ["booking", "intake", "calls", "questions", "invoices", "reviews"], names: { booking: "Appointments and no-shows", invoices: "Bills and reminders" } },
  { id: "food", name: "Restaurant or venue", tasks: ["questions", "booking", "calls", "invoices", "sheets", "reviews"], names: { questions: "Questions about hours and menus", booking: "Reservations and events", invoices: "Deposits and invoices", sheets: "Stock and ordering" } },
  { id: "shop", name: "Shop or online store", tasks: ["questions", "sheets", "website", "reviews", "updates", "leads"], names: { sheets: "Stock and orders", updates: "Where is my order?", leads: "Wholesale leads" } },
  { id: "sales", name: "Sales team", tasks: ["leads", "follow", "booking", "quotes", "invoices", "sheets"], names: { leads: "Keeping the pipeline current", booking: "Setting up demos", quotes: "Writing proposals", invoices: "Contracts and invoices", sheets: "Reports" } },
  { id: "office", name: "Professional office", tasks: ["intake", "booking", "follow", "invoices", "questions", "sheets"], names: { follow: "Chasing documents" } },
  { id: "other", name: "Something else", tasks: ["calls", "questions", "booking", "invoices", "sheets", "website"] },
]

export const about = { title: "It goes straight to the two of us.", text: "No account managers and no handoffs. The people you talk to are the people who build it." }
export const founders = [
  { name: "Siddharth Voonna", role: "Automation, and how the work flows", photo: "founders/siddharth.jpg", linkedin: "https://www.linkedin.com/in/siddharth-voonna/" },
  { name: "Kemal Rahman", role: "Design and websites", photo: "founders/kemal.jpg", linkedin: "https://www.linkedin.com/in/kemal-rahman203/" },
]

export const faqs = [
  { q: "What happens after I send this?", a: "One of us writes back to set up a first call, which is free. We go through your week and tell you what we would fix first. You do not need to prepare anything." },
  { q: "Do I have to replace the software I use now?", a: "Not always. It depends on what you run today. We check that first and tell you before any work starts." },
  { q: "What if AI is not the right answer?", a: "Then we say so. A lot of the time a better form or a cleaner calendar fixes it." },
  { q: "Who sees my customer information?", a: "You and us. If a tool we set up has to handle it too, we name that tool and what it does with the information before you agree to it." },
]
