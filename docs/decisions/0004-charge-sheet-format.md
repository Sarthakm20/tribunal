# 0004 — The charge sheet is Markdown with fixed section headings

- Date: 2026-12-21
- Status: accepted

## Context
The definition of done says "the user submits a charge sheet in the agreed format". The course's charge sheet is a table of fields followed by agreed facts, open questions, a note to the judges, and evidence rules.

## Decision
The agreed format is a Markdown document starting with `# Charge sheet`, with `##` sections whose headings match the course's field names (SPEC §4). Required sections are validated on the server, and every problem is reported at once. `assets/charge-sheets/TRB-JS-001.md` is the reference example and is preloaded in the editor.

## Alternatives considered
- A form with one input per field: more controls than the task needs, and harder to paste a prepared case into.
- JSON: precise but unpleasant to read and write by hand.

## Consequences
The text agents receive is exactly the Markdown the user submitted — readable in prompts and in the stored record.
