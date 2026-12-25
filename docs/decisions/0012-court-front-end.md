# 0012 — A medieval court front end with a spoken introduction

- Date: 2026-12-26
- Status: accepted

## Decision
The owner asked for a front end in the spirit of the case: a title screen about the final judgment, an introduction where the participants speak in a role-playing-game dialogue box, then a pause where the user picks version 1 or version 2.

- **The home page has 3 steps:** title screen, introduction, choice of version. The introduction can be skipped at any moment.
- **The art is original.** Dark stone, candlelight and wax seals; each participant is a robed, faceless figure with its own emblem, drawn as SVG in code. The app uses no actor's likeness, footage, music, logo, house emblem or prop from the TV series: that material belongs to its owners and this app is public. The figures are the court's own officers (the Herald, the Shield, the Book, the Sun, the Spear and the 3 judges), not portraits. Each advocate says whose part it argues. Names and facts come from the course's case file.
- **TypeScript only.** React components in `.tsx`, no new package. Fonts come from `next/font`.
- **"Login" means the entrance, not accounts.** Accounts stay out of scope (SPEC §2).
- **The introduction is presentation only.** Its text is never sent to an agent. It states facts from the charge sheet and each participant's role, and takes no side.

## Consequences
- A first-time visitor learns the case before choosing. A reviewer can reach the choice in one click.
- The back end, prompts, API and database do not change.
- One dark theme replaces the light and dark pair.
