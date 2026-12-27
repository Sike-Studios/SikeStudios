/** Example data for the hero. One customer runs through every card, for four kinds of business. */
export interface Business {
  id: string
  tab: string
  /** What this business calls things. */
  words: { leads: string; calendar: string; invoices: string }
  site: { url: string; title: string; button: string }
  chat: [string, string, string]
  note: string
  lead: Row
  leads: Row[]
  slot: { day: number; at: number; time: string }
  week: [day: number, at: number, len: number][]
  invoice: Bill
  invoices: Bill[]
  paid: number
  /** The reply is drafted for the owner, who posts it or skips it. */
  review: { name: string; text: string; reply: string }
  older: { name: string; text: string; reply: string }
  reviews: number
  hours: number[]
  log: { site: string; chat: string; lead: string; slot: string; sent: string; paid: string; review: string; draft: string; hours: string }
}
export interface Row { name: string; what: string; worth: string }
export interface Bill { name: string; no: string; amount: number }

export const businesses: Business[] = [
  {
    id: "contractor", tab: "Contractor",
    words: { leads: "Leads", calendar: "Jobs", invoices: "Invoices" },
    site: { url: "yourcompany.com", title: "Cool again by tonight.", button: "Book a visit" },
    chat: ["Our AC died. Can anyone come this week?", "Yes. Thursday at 3:30 is open. Want it?", "Please!"],
    note: "Maya T. AC dead!! call back",
    lead: { name: "Maya Torres", what: "AC repair", worth: "$420" },
    leads: [
      { name: "Owen Blake", what: "New furnace", worth: "$6,800" },
      { name: "Priya Shah", what: "Duct cleaning", worth: "$540" },
      { name: "Luis Romero", what: "Heat pump quote", worth: "$9,200" },
      { name: "Hana Kim", what: "Tune-up", worth: "$180" },
      { name: "Tom Avery", what: "Thermostat", worth: "$260" },
      { name: "Rosa Diaz", what: "Vent repair", worth: "$310" },
    ],
    slot: { day: 3, at: 3, time: "3:30" },
    week: [[0, 0, 2], [0, 3, 1], [1, 1, 3], [2, 0, 1], [2, 2, 2], [3, 0, 2], [4, 1, 2]],
    invoice: { name: "Maya Torres", no: "1042", amount: 420 },
    invoices: [{ name: "Priya Shah", no: "1041", amount: 540 }, { name: "Hana Kim", no: "1040", amount: 180 }, { name: "Owen Blake", no: "1039", amount: 3400 }, { name: "Tom Avery", no: "1038", amount: 260 }],
    paid: 18240,
    review: { name: "Maya T.", text: "Booked in two minutes, fixed the same week.", reply: "Thanks, Maya. Glad the cold air is back on. We are a message away if anything changes." },
    older: { name: "Hana K.", text: "On time, and the invoice came right after.", reply: "Thank you, Hana. See you at the next tune-up." },
    reviews: 213,
    hours: [2, 3.5, 5, 6, 8.5, 9.5, 12, 14.5],
    log: { site: "New website is live", chat: "Answered Maya on the website", lead: "Maya Torres added to leads", slot: "Thursday 3:30 booked", sent: "Invoice 1042 sent", paid: "Invoice 1042 paid", review: "New 5 star review from Maya", draft: "A reply to Maya is waiting for your OK", hours: "14.5 hours back this week" },
  },
  {
    id: "clinic", tab: "Clinic",
    words: { leads: "New patients", calendar: "Appointments", invoices: "Bills" },
    site: { url: "yourclinic.com", title: "Seen this week, not next month.", button: "Book online" },
    chat: ["Do you have anything for a cleaning on Tuesday?", "Tuesday at 10:00 just opened up. Shall I hold it?", "Yes, thank you"],
    note: "Ben? cleaning, tues?? ring him",
    lead: { name: "Ben Okafor", what: "Cleaning", worth: "New" },
    leads: [
      { name: "Sara Lind", what: "First visit", worth: "New" },
      { name: "Marcus Hale", what: "Whitening", worth: "Quoted" },
      { name: "Ines Duarte", what: "Checkup", worth: "Booked" },
      { name: "Joel Park", what: "Crown", worth: "Quoted" },
      { name: "Amy Winters", what: "Consult", worth: "Booked" },
      { name: "Leo Grant", what: "Retainer", worth: "Quoted" },
    ],
    slot: { day: 1, at: 1, time: "10:00" },
    week: [[0, 0, 1], [0, 2, 2], [1, 3, 2], [2, 0, 3], [3, 1, 1], [3, 3, 1], [4, 0, 2]],
    invoice: { name: "Ben Okafor", no: "2208", amount: 160 },
    invoices: [{ name: "Ines Duarte", no: "2207", amount: 95 }, { name: "Joel Park", no: "2206", amount: 1150 }, { name: "Sara Lind", no: "2205", amount: 130 }, { name: "Amy Winters", no: "2204", amount: 75 }],
    paid: 42610,
    review: { name: "Ben O.", text: "Asked at midnight, had a slot by morning.", reply: "Thank you for the kind words. Making it easy to get in is the whole idea." },
    older: { name: "Ines D.", text: "No phone tag, and the paperwork was already done.", reply: "Thank you. Nobody should do paperwork twice." },
    reviews: 386,
    hours: [4, 5, 8, 9, 12, 15, 17, 21],
    log: { site: "New website is live", chat: "Answered Ben after hours", lead: "Ben Okafor added as a patient", slot: "Tuesday 10:00 booked", sent: "Bill 2208 sent", paid: "Bill 2208 paid", review: "New 5 star review from Ben", draft: "A reply to Ben is waiting for your OK", hours: "21 hours back this week" },
  },
  {
    id: "restaurant", tab: "Restaurant",
    words: { leads: "Event requests", calendar: "Private events", invoices: "Deposits" },
    site: { url: "yourrestaurant.com", title: "The long table is yours.", button: "Plan an event" },
    chat: ["Can you host a dinner for 24 on a Friday?", "We can. Friday the 14th at 7:00 is free. Hold it?", "Perfect, yes"],
    note: "24 ppl friday, Nadia, menu?",
    lead: { name: "Nadia Rossi", what: "Dinner for 24", worth: "$2,900" },
    leads: [
      { name: "Eli Turner", what: "Rehearsal dinner", worth: "$4,100" },
      { name: "Grace Wu", what: "Team lunch", worth: "$860" },
      { name: "Andre Cole", what: "Birthday, 16", worth: "$1,450" },
      { name: "Molly Hart", what: "Wine tasting", worth: "$1,200" },
      { name: "Sam Ortiz", what: "Catering", worth: "$2,300" },
      { name: "Ivy Chen", what: "Holiday party", worth: "$5,600" },
    ],
    slot: { day: 4, at: 3, time: "7:00" },
    week: [[0, 2, 1], [1, 1, 2], [2, 0, 1], [2, 3, 2], [3, 2, 3], [4, 0, 2]],
    invoice: { name: "Nadia Rossi", no: "318", amount: 725 },
    invoices: [{ name: "Grace Wu", no: "317", amount: 215 }, { name: "Andre Cole", no: "316", amount: 360 }, { name: "Eli Turner", no: "315", amount: 1025 }, { name: "Sam Ortiz", no: "314", amount: 575 }],
    paid: 27480,
    review: { name: "Nadia R.", text: "Planned the whole night without one call.", reply: "Thank you, Nadia. The long table is yours any time you want it back." },
    older: { name: "Grace W.", text: "Quick replies, and the table was perfect for us.", reply: "Thank you, Grace. Come back and see us soon." },
    reviews: 1204,
    hours: [3, 3, 5, 7, 8, 11, 12, 16],
    log: { site: "New website is live", chat: "Answered Nadia during service", lead: "Nadia Rossi added to requests", slot: "Friday 7:00 held", sent: "Deposit 318 sent", paid: "Deposit 318 paid", review: "New 5 star review from Nadia", draft: "A reply to Nadia is waiting for your OK", hours: "16 hours back this week" },
  },
  {
    id: "sales", tab: "Sales team",
    words: { leads: "Pipeline", calendar: "Demos", invoices: "Contracts" },
    site: { url: "yourcompany.com", title: "See it on your own data.", button: "Get a demo" },
    chat: ["Does this work for a team of 200?", "It does. I can show you Wednesday at 11:00. Good?", "Works for me"],
    note: "200 seats! Theo, call b4 wed",
    lead: { name: "Theo Lang", what: "200 seats", worth: "$48,000" },
    leads: [
      { name: "Rina Patel", what: "Renewal", worth: "$22,000" },
      { name: "Colin Moss", what: "Pilot, 40 seats", worth: "$9,600" },
      { name: "Dana Ruiz", what: "Expansion", worth: "$31,500" },
      { name: "Noah Berg", what: "Security review", worth: "$54,000" },
      { name: "Kate Olsen", what: "Trial", worth: "$7,200" },
      { name: "Hugo Stein", what: "Referral", worth: "$18,400" },
    ],
    slot: { day: 2, at: 2, time: "11:00" },
    week: [[0, 0, 2], [0, 3, 1], [1, 2, 2], [2, 0, 1], [3, 0, 1], [3, 2, 2], [4, 1, 3]],
    invoice: { name: "Theo Lang", no: "77", amount: 48000 },
    invoices: [{ name: "Rina Patel", no: "76", amount: 22000 }, { name: "Colin Moss", no: "75", amount: 9600 }, { name: "Dana Ruiz", no: "74", amount: 31500 }, { name: "Kate Olsen", no: "73", amount: 7200 }],
    paid: 186400,
    review: { name: "Theo L.", text: "Straight answers, and a demo the same week.", reply: "Thanks, Theo. Good luck with the rollout. We are here if the team has questions." },
    older: { name: "Rina P.", text: "Follow-up that never felt like chasing.", reply: "Thank you, Rina. That is the goal." },
    reviews: 92,
    hours: [5, 8, 9, 13, 16, 18, 24, 28],
    log: { site: "New website is live", chat: "Answered Theo on the website", lead: "Theo Lang added to pipeline", slot: "Wednesday 11:00 booked", sent: "Contract 77 sent", paid: "Contract 77 signed and paid", review: "New 5 star review from Theo", draft: "A reply to Theo is waiting for your OK", hours: "28 hours back this week" },
  },
]

/** Seconds into the loop when each thing happens. */
export const BEATS = [
  ["page", 0.25], ["page2", 0.65], ["page3", 1.05], ["live", 1.6],
  ["typing", 2.3], ["reply", 3.3], ["yes", 4.4], ["booked", 5.0],
  ["lead", 5.9], ["slot", 7.3], ["sent", 8.5], ["paid", 9.8], ["review", 10.9], ["draft", 12.0], ["posted", 15.6], ["hours", 16.8], ["rest", 20.4],
] as const
export type Beat = (typeof BEATS)[number][0]
/** The card each beat happens in, in order. */
export const WHERE: Record<Beat, "site" | "chat" | "leads" | "slot" | "bills" | "review" | "hours"> = {
  page: "site", page2: "site", page3: "site", live: "site", typing: "chat", reply: "chat", yes: "chat", booked: "chat",
  lead: "leads", slot: "slot", sent: "bills", paid: "bills", review: "review", draft: "review", posted: "review", hours: "hours", rest: "hours",
}
const names = BEATS.map(([n]) => n)
/** Beats where something gets finished. The card it happens in lights up. */
export const DONE: readonly Beat[] = ["live", "booked", "lead", "slot", "paid", "posted", "hours"]
/** Has this beat happened yet? */
export const since = (step: number, beat: Beat) => step > names.indexOf(beat)
export const LAST = names.indexOf("rest")
