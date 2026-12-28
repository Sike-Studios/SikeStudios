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
- The laptop is our own render: unbranded, 36 small pictures in `public/laptop`, played by scroll. The site on its screen is real page content pinned to the corners in `src/site/laptop.json`.
- Demos on the laptop: Vanta, Flower Studio, Loco Exotics. No real company's name on any of them.
- The hero story: loose pieces around the headline become one page built for that business. All numbers in it are example data and labeled so.

- Page order: hero, websites on a laptop, sticky notes that become a lead board, six smaller tools, the line, the questions, about, common questions.
- One light on the whole page: a faint blur behind the hero headline, green into pink, that barely drifts. Grain everywhere. No glows on cards, no sparkles.
- One column (--page) for the header, the hero's page and every section.
- The questions darken the page behind them, like a dialog, because everything before them is a demo to watch. Only things that can be clicked look clickable.
- The yearly number in the questions is what the time costs today. It is never worded as a saving we promise.

## Later
- Where form entries and bookings go. Today the form goes to our inbox through FormSubmit, and the page says so.
- Voice demo.
- New logo. It goes in the opening (Loader in src/hero/hero.tsx), the header, the share image, favicon and touch icon.
- Phone number and domain.
