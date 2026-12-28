# Redesign notes

## Decided
- Never say "small businesses". That is who we target, not how we describe ourselves.
- For every kind of business. Not car shops first.
- Do not promise to connect to whatever software a client already runs.
- Loco Exotics is a demo site, not a client. Site examples are demos.
- One main button: "See what we can do for you". The header shows it only after the hero's button is gone.
- The current logo is going away. Nothing is designed around it; the header uses plain type for now.
- Customer information is visible to us and the client. Copy must also name any outside tool that handles it.

- The look: minimal, serious, results. Ink on white, serif headlines, real product pieces. No characters, no illustrations, no loud colors.
- Green only appears when something got done (booked, paid, live). The sticky note is the one other color: it is the old way.
- References: steep.app and Notion for the approach, not to copy. Vanta for the opening.
- The laptop is our own render: unbranded, one picture (`public/laptop/slim`). The site on its screen is real page content, held to the glass by `src/hero/camera.ts`.
- Demos on the laptop: Vanta, Flower Studio, Loco Exotics. No real company's name on any of them.
- The hero story: loose pieces around the headline become one page built for that business. All numbers in it are example data and labeled so.

- Page order: hero, one continuous shot, the line, the questions, about, common questions.
- The shot (`src/hero/camera.ts` and `src/site/show.tsx`) runs on one scroll value: the pointer clicks Website in the dashboard, the camera goes into the address, comes back out to a demo site filling the screen, then the laptop, then "We build the site.", then the services list. No cuts between sections.
- From "We build the site." on, one swipe, wheel turn or arrow key moves one stop (`src/hero/pager.ts`; CSS scroll snapping on touch). Never let a hard swipe skip a service.
- The browser goes dark behind the loading line, left to right, and its bar slims down on the laptop.
- The green behind the questions starts when the heading is mid-screen and ends as the panel leaves. Measured by position, because observer margins do nothing inside an iframe.
- Services are one list with one stage. A name and one sentence each, and the working piece beside it.
- No true black. The darkest color is a very dark green (`--ink`, #0d1f17), and the page fades to the same green behind the questions.
- One light on the whole page: a faint blur behind the hero headline, green into pink, that barely drifts. It is gone once the shot starts. Grain everywhere. No glows on cards, no sparkles.
- One column (--page) for the header, the hero's page and every section.
- The questions darken the page behind them, like a dialog, because everything before them is a demo to watch. Only things that can be clicked look clickable.
- The yearly number in the questions is what the time costs today. It is never worded as a saving we promise.

## Later
- Where form entries and bookings go. Today the form goes to our inbox through FormSubmit, and the page says so.
- Voice demo.
- New logo. It goes in the opening (Loader in src/hero/hero.tsx), the header, the share image, favicon and touch icon.
- Phone number.
- The domain is sikestudios.com (Squarespace DNS, GitHub Pages). After it works, send a test through the form: FormSubmit may ask to confirm the new address.
