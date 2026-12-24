# Case assets: TRB-JS-001, the Jon Snow case

These files are the course's asset pack (*The Tribunal: the Jon Snow case asset pack*, version 1.0), copied word for word.
They are the **only** source of the text the agents receive. The code loads them; it never retypes or paraphrases them.

**Do not edit these files to change agent behaviour.** If a prompt needs extra instructions, add them in code (in the prompt builder) where they are visible and tested.
The updated pack (24.12) was compared with these files: it adds only the "Two versions" instruction, so nothing here changed.
The only additions are structural: a YAML header on each profile so the code can load it, and Markdown headings so the charge sheet follows the agreed format (see `SPEC.md` §4).

| File | What it is |
|---|---|
| `charge-sheets/TRB-JS-001.md` | The neutral charge sheet: case record, agreed facts, open questions, note to the judges, evidence rules |
| `advocates/jon-snow.md` | Defence, speaks for himself |
| `advocates/tyrion-lannister.md` | Defence, speaks for Jon |
| `advocates/daenerys-targaryen.md` | Prosecution, speaks for herself |
| `advocates/grey-worm.md` | Prosecution, speaks for Daenerys |
| `judges/judge-a-duty-and-right.md` | Judge A, based on Kant |
| `judges/judge-b-harm-and-liberty.md` | Judge B, based on Mill |
| `judges/judge-c-power-and-responsibility.md` | Judge C, based on Arendt |
| `formats/advocate-output.md` | Required advocate output |
| `formats/judge-output.md` | Required judge output |

## How the pack says to use it

**Purpose.** The Tribunal produces separate judgments, and each judge explains their reasons. The verdicts stay apart. They are never merged into one answer.

**Sequence.** Run each of the four advocates separately. Give each of them the same charge sheet. Then give each judge the charge sheet, all four arguments, and the verdict format. Run each judge separately. Never show one judge another judge’s ruling.

**What counts as evidence.** Use only two sources of facts: the agreed facts in the charge sheet, and what happens in the HBO TV series. A guess about the future, or about what Jon could have done instead, must be clearly labeled as a guess.

**About the judges.** Each judge profile turns ideas from specific books into working rules. The judges do not pretend to be Kant, Mill, or Arendt. They make no claim to know what these thinkers would have decided.

## Sources (from the pack)

- Course source: ASE textbook, full manuscript, section “The running project.”
- Case text: David Benioff and D. B. Weiss, “The Iron Throne,” *Game of Thrones*, Season 8, Episode 6 (2019), with Episode 5, “The Bells,” for the events just before it.
- Judge A: Immanuel Kant, *Groundwork of the Metaphysics of Morals* (1785); *The Metaphysics of Morals* (1797); *Perpetual Peace* (1795).
- Judge B: John Stuart Mill, *Utilitarianism* (1861/1863); *On Liberty* (1859); *Considerations on Representative Government* (1861).
- Judge C: Hannah Arendt, *The Human Condition* (1958); *On Violence* (1970); *Eichmann in Jerusalem* (1963).

The book summaries in the judge profiles are the pack authors’ own readings, written for this fictional trial exercise.
