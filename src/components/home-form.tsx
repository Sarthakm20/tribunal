"use client";

import { useRouter } from "next/navigation";
import { useState, type Ref } from "react";
import { ChargeSheetDocument } from "@/components/charge-sheet-document";
import { PARTICIPANT_COLOURS, Seal, WAX_RED } from "@/components/figure";
import type { Version } from "@/lib/models";
import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";

const SERVER_UNREACHABLE =
  "The server could not be reached. Check your connection and try again.";

const CHOICES: ReadonlyArray<{
  value: Version;
  line: string;
  seals: readonly string[];
}> = [
  {
    value: "one-model",
    line: VERSION_1_LINE,
    // Version 1: 7 identical seals, one model.
    seals: Array.from({ length: 7 }, () => WAX_RED),
  },
  {
    value: "seven-models",
    line: VERSION_2_LINE,
    // Version 2: 7 seals of different colours, one model each.
    seals: PARTICIPANT_COLOURS,
  },
];

/** The choice step: pick a version, optionally read the charge sheet, start. */
export function HomeForm({
  text,
  version,
  onVersionChange,
  onHearAgain,
  headingRef,
}: {
  text: string;
  version: Version;
  onVersionChange: (version: Version) => void;
  onHearAgain: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);

  function reject(list: string[]) {
    setProblems(list);
    setSheetOpen(true); // show the sheet next to the problems
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setProblems([]);
    try {
      const res = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chargeSheet: text, version }),
      });
      const body = (await res.json().catch(() => null)) as {
        id?: string;
        errors?: string[];
        error?: string;
      } | null;
      if (res.ok && body?.id) {
        router.push(`/runs/${body.id}`);
        return; // stay disabled until the run page opens
      }
      if (body?.errors && body.errors.length > 0) {
        reject(body.errors);
      } else {
        reject([
          body?.error ?? "Something went wrong on the server. Please try again.",
        ]);
      }
    } catch {
      reject([SERVER_UNREACHABLE]);
    }
    setSubmitting(false);
  }

  const hasProblems = problems.length > 0;
  return (
    <form
      onSubmit={submit}
      className="flex w-full flex-1 flex-col items-center justify-center gap-6 py-4"
    >
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-accent text-center text-4xl font-bold sm:text-5xl"
      >
        Choose how the court is formed
      </h1>

      <fieldset className="version-grid" disabled={submitting}>
        <legend className="sr-only">Version</legend>
        {CHOICES.map(({ value, line, seals }) => (
          <label key={value} className="version-card">
            <input
              type="radio"
              name="version"
              value={value}
              checked={version === value}
              onChange={() => onVersionChange(value)}
            />
            <span className="version-mark" aria-hidden="true" />
            <span className="reading-caps text-2xl">
              {line}
            </span>
            <span className="seal-row" aria-hidden="true">
              {seals.map((colour, i) => (
                <Seal key={i} colour={colour} />
              ))}
            </span>
          </label>
        ))}
      </fieldset>

      <details
        className="record-card w-full max-w-[52rem]"
        open={sheetOpen}
        onToggle={(e) => setSheetOpen(e.currentTarget.open)}
      >
        <summary className="cursor-pointer p-4 text-lg font-semibold">
          Read the charge sheet
        </summary>
        <div className="px-4 pb-4">
          <ChargeSheetDocument text={text} />
        </div>
      </details>

      <div role="alert" className="w-full max-w-[52rem]">
        {hasProblems ? (
          <div className="failed-box p-4">
            <p className="text-danger font-semibold">
              {problems.length === 1
                ? "There is a problem:"
                : `There are ${problems.length} problems:`}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {problems.map((p) => (
                <li key={p} className="wrap-anywhere">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <button type="submit" className="primary-button" disabled={submitting}>
        {submitting ? "Starting…" : "Start the tribunal"}
      </button>

      <button
        type="button"
        className="link-button"
        onClick={onHearAgain}
        disabled={submitting}
      >
        Hear the introduction again
      </button>
    </form>
  );
}
