# Turn 001 — Project skeleton

Phase 2 of `docs/PLAN.md`. Requirements: NFR-2 (and the stack in SPEC §6 / AGENTS.md).

Read `AGENTS.md` and `SPEC.md` first. Start your answer with a short plan, and end with the report described in `AGENTS.md`.

## Goal

Turn this repository into a working, empty Next.js application that builds, type-checks, lints, and runs tests — the base every later turn builds on. No Tribunal features yet.

## Do

1. Set up a Next.js app (App Router) **in the repository root**, with:
   - TypeScript in strict mode
   - Tailwind CSS
   - ESLint (Next.js's recommended config)
   - the `src/` directory layout and the `@/*` import alias pointing to `src/*`
   - npm as the package manager (commit-ready `package-lock.json`)
   - Do not use `create-next-app` in a way that overwrites existing files. If the tool refuses a non-empty folder, scaffold in a temporary folder outside the repository and copy across only what is needed, or set the project up by hand.
2. Add Vitest, configured for TypeScript and the `@/*` alias, running in a Node environment.
3. `package.json` scripts, exactly these names (AGENTS.md "Commands"):
   - `dev`, `build`, `start`, `typecheck` (`tsc --noEmit`), `lint`, `test` (`vitest run`, not watch mode)
4. Replace the default home page (`src/app/page.tsx`) with a plain page that shows:
   - the heading **The Tribunal**
   - this text: "A decision is put before a panel of agents. Four advocates argue it, then three judges each rule alone. Their verdicts are shown side by side and never combined — the final judgment is yours."
   - the line "Case TRB-JS-001 — coming soon."
   Remove the default Next.js demo content, images, and fonts that are not used. Set the page `<title>` to "The Tribunal".
5. Add `src/lib/assets/paths.ts` exporting the absolute path of the `assets/` folder (resolved from the project root with `process.cwd()`), and one test `src/lib/assets/paths.test.ts` that checks `assets/charge-sheets/TRB-JS-001.md` exists there and its first line is `# Charge sheet`. This proves Vitest runs and that assets are reachable from code.
6. Add `.env.example` listing `OPENROUTER_API_KEY=`, `TRIBUNAL_MODEL=`, `DATABASE_URL=` with **empty values** and a one-line comment each.
7. Make sure `.gitignore` still contains everything it has now; add entries only if the tooling needs new ones.

## Do not

- Do not edit `AGENTS.md`, `SPEC.md`, `README.md`, `opencode.json`, anything in `docs/` or `assets/`.
- Do not add a database, OpenRouter client, UI library, or any dependency not listed above.
- Do not create folders for later turns.
- Do not run git commands that change history or remotes (commit, push, reset, checkout, config).

## Done when

- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all succeed.
- `npm test` runs the one assets test and it passes.
- The home page shows exactly the text in step 4.
