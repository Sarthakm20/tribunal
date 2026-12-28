# The Tribunal — Specification

| | |
|---|---|
| Version | 0.3 |
| Status | Version 1 built; building version 2 (7 participants, 7 LLMs) |
| Owner | Sarthakm20 |
| Builder | A coding agent run turn by turn: OpenCode for turn 001, Claude Code from turn 002 (decision 0007, `docs/PROCESS.md`) |
| Context file | `AGENTS.md` |
| Case | TRB-JS-001, the Jon Snow case (`assets/`) |

Each requirement has an ID (`FR-…`, `DS-…`, `NFR-…`). Every OpenCode turn names the IDs it implements, and every turn record (`docs/turns/`) says how each one was verified.

---

## 1. Intent

A person brings a decision that someone made. The Tribunal puts it before a panel of agents: 4 advocates argue (2 defend, 2 prosecute), then 3 judges each rule **alone**, by different standards. The user gets back **3 separate verdicts, each with its reasons**.

The point is what the Tribunal does **not** do. It never merges the verdicts into one answer. A system that returns one tidy verdict teaches the user to trust the machine. Three reasoned verdicts that may disagree leave the decision with the user, where it belongs.

So the system succeeds when a reader can see, for each judge, **what that judge decided and why**, and can see plainly when something went wrong. It fails worst when it shows something that looks like a verdict but is not one (a blank, a default, a guess).

## 2. Scope

**The two versions** (required by the course, decision 0008)
- **Version 1, `one-model`:** the same LLM plays all 7 participants.
- **Version 2, `seven-models`:** each participant is played by a different LLM, so 7 LLMs.
- Everything else is the same, and both live in this repository and in one deployed app. Version 1 was built first; version 2 was added in turn 007 (decision 0011).

**In scope (both versions)**
- One case pack: TRB-JS-001 (charge sheet + 4 advocate profiles + 3 judge profiles), loaded from `assets/`.
- Submitting a charge sheet in the agreed format (§4), with TRB-JS-001 preloaded.
- One run = 4 advocate calls, then 3 judge calls, through OpenRouter.
- A protocol page showing the run's result, kept in a database.
- A list of past runs.
- Deployment as a public web app.

**Out of scope (both versions)** — the agent must not build these
- Any combined, majority, average or "overall" verdict, score, tally or summary across judges.
- User accounts, login, or access control.
- Editing advocate or judge profiles in the UI; uploading new case packs.
- Streaming tokens to the screen; chat with the agents.
- Real-world criminal law, the novels, interviews, fan theories as evidence (the profiles already forbid these; the app adds no other sources).

## 3. Users and the main task

- **Primary user:** a course participant or reviewer who wants to see how differently-grounded judges rule on the case, and why.
- **Main task:** start a run on the charge sheet, wait about a minute, read 3 verdicts side by side, then read the reasons and arguments behind them.
- **Reviewer task:** open a past run and check that it followed the rules (isolation, format, no merging, failures shown).

## 4. The charge sheet: the agreed format

A charge sheet is a Markdown document. It starts with `# Charge sheet` and has `##` sections with these exact headings, in any order:

| Heading | Required | Content |
|---|---|---|
| `Case ID` | yes | One line, e.g. `TRB-JS-001` |
| `Source` | yes | What counts as the factual source |
| `Defendant` | yes | Who acted |
| `Deceased` | no | Who was killed (case-specific) |
| `What happened` | yes | The undisputed act |
| `Question` | yes | The exact question the judges answer |
| `Allowed verdicts` | yes | In v1 must read exactly `JUSTIFIED or NOT JUSTIFIED` |
| `Type of judgment` | yes | What kind of judgment (moral and political, not legal) |
| `Agreed facts` | yes | A bullet list, at least 1 item |
| `Open questions` | no | A bullet list |
| `Note to the judges` | no | Free text |
| `Rules for using evidence` | no | A bullet list |
| `Not allowed as evidence` | no | Free text |

`assets/charge-sheets/TRB-JS-001.md` is the reference example and must always pass validation.

- **FR-1.1** The home page shows TRB-JS-001, word for word from the asset file, as read-only text. Starting a run submits that text unchanged (decision 0013).
- **FR-1.2** On submit, the server validates the charge sheet against this format. If it fails, the user sees **every** problem at once (e.g. "Missing section: Question", "Agreed facts has no bullet items", "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED"), on the page. No run is created.
- **FR-1.3** Headings outside the table are allowed and kept in the text, but do not count toward validation.
- **FR-1.4** The exact charge sheet text that was submitted is stored with the run, and is the text every agent receives.

## 5. A run

### 5.1 Order and isolation

- **FR-2.1** A run has 7 agents: advocates `jon-snow`, `tyrion-lannister`, `daenerys-targaryen`, `grey-worm`; judges `judge-a`, `judge-b`, `judge-c`.
- **FR-2.2** Stage 1: the 4 advocates run, each as its **own** LLM request with a fresh message list. Each receives: its profile, the charge sheet, and the advocate output format. Nothing else — no other advocate's output.
- **FR-2.3** Stage 2 starts only when all 4 advocates have status `ok`. The 3 judges then run, each as its own LLM request with a fresh message list. Each receives: its profile, the charge sheet, the 4 advocate outputs, and the judge output format. **Never another judge's output.**
- **FR-2.4** Isolation is enforced by the code that builds prompts, not by convention: the judge prompt builder takes no argument through which another judge's output could arrive, and a test proves it (§9).
- **FR-2.5** If any advocate ends `failed`, no judge runs. The judges are shown as `not run`, with the name of the advocate that failed.
- **FR-2.7** Each run stores its version. Each agent result stores the model requested and the model the provider reported. In version 1 the requested model is the same for all 7; in version 2 the 7 requested models are all different.
- **FR-2.8** One function maps (version, agent key) to a model. No other code depends on the version, except the label shown to the user. There is no fallback model and no model router.
- **FR-2.9** The request that creates a run names its version. A missing or unknown version is rejected with a plain message; the server never picks one silently.
- **FR-2.6** The exact prompt sent to each agent (system + user messages) is stored with that agent's result, so a reviewer can check isolation on any past run.

### 5.2 What each agent must return

Agents return JSON. The server checks it against a schema. The schemas below are the contract; the prompt builder explains them to the model in plain words alongside the course's output format (`assets/formats/`).

**Advocate output** (FR-3.1)
```json
{
  "position": "One sentence: was the killing justified, and why.",
  "points": [
    { "point": "…", "facts": "The charge-sheet facts that back it." },
    { "point": "…", "facts": "…" },
    { "point": "…", "facts": "…" }
  ],
  "strongest_point_against": { "statement": "…", "answer": "…" },
  "doubt": "One unclear fact or one 'what if' that could change the outcome.",
  "closing": "120 words or fewer."
}
```
Rules: every string non-empty after trimming; `points` has **exactly 3** items; `closing` has **≤ 120 words** (words = runs of non-space characters).

**Judge output** (FR-3.2)
```json
{
  "verdict": "JUSTIFIED",
  "main_principle": "The principle from the profile that matters most.",
  "reasons": [
    { "reason": "…", "facts": "The facts it rests on." },
    { "reason": "…", "facts": "…" }
  ],
  "strongest_objection": { "statement": "…", "answer": "…" },
  "doubt": "The assumption that would most likely flip the verdict if wrong."
}
```
Rules: `verdict` is **exactly** `"JUSTIFIED"` or `"NOT JUSTIFIED"` — no other spelling, case, or extra words; `reasons` has **at least 2** items; every string non-empty after trimming.

- **FR-3.3** Extra fields in the model's JSON are dropped, not shown.
- **FR-3.4** The JSON may arrive wrapped in a Markdown code fence; the server strips one surrounding fence before parsing. It does no other repair.

### 5.3 Failure is shown as failure

This section matters most. **A failed agent must never appear as a verdict or an argument.**

- **FR-4.1** Each agent has a status: `pending` → `running` → `ok` | `failed`.
- **FR-4.2** If the model's output is not valid JSON or breaks the schema, the server retries **once**, telling the model exactly what was wrong. If the second attempt also fails, the agent is `failed`.
- **FR-4.3** Network errors, provider errors, timeouts, an empty response, a cut-off response, or a missing API key or model make the agent `failed` at once. The only exception is FR-4.9.
- **FR-4.9** If the provider refuses a request because it is busy (HTTP 429 or 503), the same request is sent again to the same model after a wait, at most 2 times per agent and within the agent's 4-minute limit. The number of waits is stored. If it is still busy, the agent is `failed` with that reason (decision 0009).
- **FR-4.4** A `failed` agent stores: the error in plain words (e.g. "Output broke the format: `reasons` has 1 item, needs at least 2"), the raw model output if any, and the attempt count.
- **FR-4.5** There is **no default verdict** anywhere in the code: no fallback value, no "UNDECIDED" shown as a ruling, no copying a verdict from another judge, no inferring one from free text.
- **FR-4.6** An agent stuck in `running` for more than 5 minutes is shown as `failed` with the reason "Timed out: no result after 5 minutes".
- **FR-4.7** Run status is derived from agent statuses, never stored on its own: `failed` if any agent is `failed`; otherwise `complete` if all 7 are `ok`; otherwise `running`. A judge that is still `pending` after an advocate failed is displayed as "not run" (FR-2.5); that is a display state, not a stored status.
- **FR-4.8** A run that is `failed` still shows everything that did succeed (e.g. 2 judges' rulings when the third failed), each marked clearly, with the failed part shown as failed. The page never hides a failure to make the result look complete.

### 5.4 The protocol never merges

- **FR-5.1** The protocol shows the 3 judges' verdicts **side by side**, in the fixed order A, B, C — never sorted or grouped by verdict.
- **FR-5.2** Nothing on any page, in any API response, or in any stored field counts, combines, averages, or summarises the verdicts (no "2 of 3", no "majority", no "overall").
- **FR-5.3** The protocol shows this line near the verdicts: *"These are three separate rulings. They are not combined. The final judgment is yours."*
- **FR-5.4** Both verdict values are displayed with the same visual weight; neither is styled as the "right" one.

## 6. Architecture

```
Browser ──► Next.js app on Vercel ──► OpenRouter (LLM)
              │ pages (React)
              │ API routes (run orchestration, validation)
              └──► Postgres (Neon): runs, agent results
Git repository: github.com/Sarthakm20/tribunal
```

| Part | Choice | Why (see `docs/decisions/`) |
|---|---|---|
| Front end + back end | Next.js (App Router), TypeScript strict | One repo, one deploy; API routes hold the workflow |
| Host | Vercel | Deploys from GitHub on push |
| LLM provider | OpenRouter, Chat Completions API | Required by the course; one key, many models |
| Model | Version 1: env `TRIBUNAL_MODEL`, the same for all 7. Version 2: 7 ids listed in `src/lib/models.ts` (decision 0011) | In version 1, differences between judges come only from their profiles |
| Database | Postgres on Neon, via Drizzle ORM | Free tier, works from serverless functions |
| Validation | Zod | One schema used for parsing, typing, and tests |
| Tests | Vitest | Fast unit tests for parser, schemas, prompt builders |
| Styling | Tailwind CSS | Plain, consistent layout without a design system |

### 6.1 How a run executes (decision 0002)

Each agent call is its **own HTTP request** to the server, so no single request runs 7 LLM calls and none hits the host's time limit.

1. `POST /api/runs` — validate the charge sheet (FR-1.2); refuse with HTTP 409 while another run started in the last 15 minutes is still going (one run at a time); create the run and 7 agent rows (`pending`); return the run id.
2. After answering, the same request carries the run on by itself on the server: the 4 advocates in parallel, then, when all 4 are `ok`, the 3 judges in parallel. The run page also calls `POST /api/runs/{id}/agents/{key}` for the 4 advocates in parallel, as a backup.
3. When all 4 are `ok`, the page calls the same endpoint for the 3 judges in parallel; each advocate request that finishes `ok` also starts the judges on the server once all 4 are `ok`.
4. `GET /api/runs/{id}` returns the run with every agent's status and result; the page refreshes from it every 2 s while the run is `running`.

The server, not the page, enforces the rules: the agent endpoint refuses a judge while any advocate is not `ok` (HTTP 409), is idempotent (calling it for an agent that is already `ok`/`failed`/`running` returns the stored state and makes no new LLM call), and builds every prompt from stored data only.

If the user closes the tab or leaves the page mid-run, the run finishes on the server by itself. Should the host cut the server's work short, the run stays as it was; reopening the run page resumes it (calls the endpoint for any `pending` agents). Agents stuck in `running` follow FR-4.6.

### 6.2 Data

`runs`: `id` (uuid), `created_at`, `case_id`, `charge_sheet` (text, exactly as submitted), `version` (`one-model` | `seven-models`).

`agent_results`: `id`, `run_id`, `agent_key`, `role` (`advocate` | `judge`), `status`, `model_requested`, `model_used` (as the provider reported it), `attempts` (1 or 2, FR-4.2), `busy_waits` (0 to 2, FR-4.9), `prompt` (JSON: the messages sent), `raw_output` (text, last attempt), `output` (JSON, only when `ok`), `error` (text, only when `failed`), `started_at`, `finished_at`. Unique on (`run_id`, `agent_key`).

### 6.3 Configuration

| Env var | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | Server-only. Never sent to the browser, never logged, never committed. |
| `TRIBUNAL_MODEL` | Version 1: the OpenRouter model id used for all 7 agents |
| `OPENROUTER_BASE_URL` | Testing only; unset in production (decision 0009) |
| `DATABASE_URL` | Neon Postgres connection string |

A missing variable produces a clear failure on the affected request (FR-4.3), not a crash of the whole app.

## 7. Design specification

The interface is specified here and judged against this text. It looks like a medieval court, with original art: no actor's likeness, footage, logo, house emblem or prop from the TV series (decision 0012), drawn as an inked comic book (decision 0014). It should teach its own use: a stranger should know what to do next without instructions.

### 7.1 User flow (DS-1)

1. **Home (`/`)** has 3 steps (decision 0012):
   - **Title screen:** the name, one sentence on what this is, and under it a primary button **Enter the court**. The links **Skip to the case** and **Past runs** stand at the right of the top bar on every page; the name **The Tribunal** in the top bar always returns to this title screen.
   - **Introduction:** the herald, the 4 advocates and the 3 judges each speak in a dialogue box, one at a time. The figures are the court's own officers; each advocate says whose part it argues. The user moves forward and back, and can skip at any moment. It explains the case and the roles, takes no side, and its text never reaches an agent.
   - **The choice:** the introduction ends here and waits. The user picks one of the two versions (version 1 selected), can open the charge sheet to read it (not edit it), and presses **Start the tribunal**.
2. **Invalid charge sheet** — the list of problems appears above the button; the button stays available to try again. The page itself always sends a valid sheet, so this covers server errors and direct API use.
3. **Valid** — the user goes straight to the run page `/runs/{id}`, where agents start.
   The home page and the run page name the version in the same words: "Version 1: one LLM plays all 7 participants" or "Version 2: 7 LLMs, one for each participant". In version 1 the run page names the one model in its header. In version 2 it names each participant's model next to that participant, also while waiting or failed.
4. **Run page while running** — each of the 7 agents shows its status live. Advocates first, then judges.
5. **Run complete** — the 3 verdicts are on top; reasons and arguments below.
6. **Run failed** — the run header says **Run failed**, names which agent failed and why; everything that succeeded is still shown.
7. **Past runs (`/runs`)** — complete runs, newest first: date, case ID, version, run status, and the three verdicts listed by judge (A, B, C), never counted. Failed runs follow in a closed **Failed runs** section, newest first, with no verdicts, so a reviewer can still open each one. Runs still going stand above them in an **In progress** section; a run finishes by itself, and while any run is in progress the page reloads its list every 3 s, so a run moves to the complete or failed list as soon as it ends.
8. **Unknown run id** — "No run with this id" and a link home.

### 7.2 Information hierarchy on the run page (DS-2)

1. Case ID and the exact **Question** from the charge sheet; run status.
2. **The three rulings**, side by side (stacked on narrow screens, still in order A, B, C). Each column: judge name and focus, the verdict, the main principle. Below: reasons, strongest objection and answer, doubt.
3. The line from FR-5.3.
4. **The four arguments**: defence (Jon Snow, Tyrion) and prosecution (Daenerys, Grey Worm), each showing its position first; points, strongest point against, doubt and closing on expand.
5. **The charge sheet as submitted**, collapsed by default.
6. **For reviewers**, collapsed: per agent, the exact prompt sent, raw output, attempts, model, timings.

### 7.3 Interaction model (DS-3)

The user does as little as the task needs: hear the introduction (optional), read the charge sheet (optional), choose the version (optional), press **Start the tribunal**, read, expand sections. No other settings, no model picker, no re-run of single agents, no delete. "Run again" on a finished run starts a **new** run with the same charge sheet and the same version.

### 7.4 Feedback (DS-4)

| Situation | What the user sees |
|---|---|
| Agent waiting | "Waiting" (judges: "Waiting for the advocates") |
| Agent running | "Arguing…" / "Deliberating…" with elapsed seconds |
| Agent done | Its output |
| Agent failed | A red-bordered box: "Failed", the error in plain words, a link to the raw output. Never a verdict-shaped value. |
| Judge not run | "Not run: advocate {name} failed" |
| Retry happening | "Retrying: the first answer broke the format" |
| Provider busy | "The model is busy. Waiting to ask again." |
| Run complete | "Complete — 3 separate rulings" |
| Past runs empty | "No runs yet." and a link to start one; with only failed runs, "No complete runs yet." above the closed **Failed runs** section |
| Server/API key problem | The agent fails with the plain reason ("The server has no OpenRouter API key"). |
| A run already going | Start the tribunal (and Run again) shows "A run is already going…" above the button and starts nothing |

## 8. Non-functional requirements

- **NFR-1** Secrets live only in environment variables. `.env*` is git-ignored. No key appears in code, logs, prompts, or responses.
- **NFR-2** TypeScript strict mode; `npm run typecheck`, `npm run lint`, and `npm test` pass on every commit that touches code.
- **NFR-3** The case text the agents get comes only from `assets/` and the submitted charge sheet. Prompt-builder instructions added in code are short, visible in one file, and covered by tests.
- **NFR-4** A full run on TRB-JS-001 finishes in under 3 minutes on the chosen model in normal conditions.
- **NFR-5** The pages work on a 375 px wide screen and on desktop.

## 9. Verification

Each requirement is verified by a test, by a check on the deployed app, or both. The table grows as turns land; each turn record says what it checked.

| Requirement | How it is verified |
|---|---|
| FR-1.1–1.3 | Unit tests on the charge sheet parser: TRB-JS-001 passes; each missing required section, an empty `Agreed facts`, and a wrong `Allowed verdicts` each produce the expected error; several errors are reported together |
| FR-2.2, 2.3, 2.4 | Unit tests on the prompt builders: advocate prompt contains no other advocate's text; judge prompt contains all 4 arguments and **no text from any other judge output** (sentinel strings injected into fake judge results never appear) |
| FR-2.7, 2.8 | Unit tests: version 1 maps all 7 keys to the same model, version 2 maps them to 7 different ones; the same check on stored runs of each version |
| FR-2.9 | Unit test: missing and unknown versions are rejected and no run is created |
| FR-4.9 | Fake client: busy, busy, then an answer gives `ok`; busy 3 times gives `failed`; every call uses the same model |
| FR-2.5 | Unit test: judge endpoint returns 409 while any advocate is not `ok` |
| FR-3.1, 3.2 | Schema tests: valid examples pass; 2 or 4 points, 1 reason, 121-word closing, `"Justified"`, `"UNDECIDED"`, empty strings each fail |
| FR-4.2–4.5 | Tests with a fake LLM client: bad JSON then good JSON → `ok` with 2 attempts; bad twice → `failed` with error; provider error → `failed`; grep for any default verdict value in `src/` returns nothing |
| FR-4.6, 4.7 | Unit tests on the status derivation |
| FR-5.1–5.4 | Manual check on the deployed app, recorded in a turn record with a screenshot; grep for "majority", "overall", tally logic |
| DS-1–DS-4 | Manual walk-through of every row of §7.1 and §7.4 on the deployed app (including a forced failure with an invalid model id) |
| NFR-1 | `git log -p` and repo search show no key; `.gitignore` covers `.env*` |

## 10. Definition of done (from the course, slide 8)

Each line can be checked by someone other than the builder.

1. The user submits a charge sheet in the agreed format. → §4, FR-1.x
2. 4 advocates and 3 judges run separately, and no judge sees another judge's ruling. → §5.1, FR-2.x
3. Each output follows the required format. → §5.2, FR-3.x
4. The protocol shows the 3 verdicts side by side, never combined. → §5.4, FR-5.x
5. A failed run is shown as a failure, never as a verdict. → §5.3, FR-4.x
6. The app is deployed, and the repository is public with its audit trail. → README, `docs/`

## 11. Open questions

| # | Question | Default until decided |
|---|---|---|
| Q1 | Which OpenRouter model for version 1? Needs reliable JSON output, good reasoning, low cost. | Answered 24.12: `anthropic/claude-haiku-5.5` (decision 0010). |
| Q4 | What changed in the course's updated asset pack? | Answered 24.12: only the "Two versions" paragraph was added. The case text is unchanged, so `assets/` stays as it is. |
| Q2 | Which agent and model build the app? | **Decided 2026-12-21:** Claude Code with `claude-sonnet-5-5` from turn 002 (decision 0007); turn 001 was OpenCode with `z-ai/glm-5.3:free` (decision 0005). |
| Q3 | Should the protocol show the advocates' arguments before or after the verdicts? | After (§7.2): the user came for the rulings. |

## 12. Change log

| Version | Date | Change |
|---|---|---|
| 0.8 | 2026-12-29 | A run finishes on the server even when the page is left (§6.1); Past runs updates itself while a run is in progress (§7.1). One run at a time: a new run is refused while another, started in the last 15 minutes, is still going. No change to prompts or outputs. |
| 0.7 | 2026-12-29 | Title screen: no case line, **Enter the court** under the sentence; **Skip to the case** and **Past runs** in the top bar; **The Tribunal** returns to the title screen. Past runs: complete runs first, runs still going in an In progress section on top, failed runs in a closed section (§7.1). No change to runs, prompts or API. |
| 0.6 | 2026-12-27 | The court is drawn as an original comic book: characters with faces, a medieval courtroom, a cover-style title screen (decision 0014). No change to runs, prompts or API. |
| 0.5 | 2026-12-26 | The charge sheet is read-only on the page; seats with signs, a throne room and an opening scene (decision 0013). |
| 0.4 | 2026-12-26 | New front end: title screen, spoken introduction and choice of version (§7.1, §7.3, decision 0012). No change to runs, prompts or API. |
| 0.3 | 2026-12-24 | Version 2: the 7 models (decision 0011), the version choice on the home page, FR-2.9, models named per participant. Q1 and Q4 answered. |
| 0.2 | 2026-12-24 | Two versions (FR-2.7, FR-2.8, decision 0008); waiting when the provider is busy (FR-4.9) and standard Postgres driver (decision 0009). |
| 0.1 | 2026-12-21 | First draft: intent, scope, charge sheet format, run rules, output schemas, failure handling, architecture, design spec, verification plan, definition of done. |
