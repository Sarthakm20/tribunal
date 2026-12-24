"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Version } from "@/lib/models";
import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";

const SERVER_UNREACHABLE =
  "The server could not be reached. Check your connection and try again.";

export function HomeForm({ initialText }: { initialText: string }) {
  const router = useRouter();
  const [text, setText] = useState(initialText);
  const [version, setVersion] = useState<Version>("one-model");
  const [submitting, setSubmitting] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);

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
        setProblems(body.errors);
      } else {
        setProblems([
          body?.error ?? "Something went wrong on the server. Please try again.",
        ]);
      }
    } catch {
      setProblems([SERVER_UNREACHABLE]);
    }
    setSubmitting(false);
  }

  const hasProblems = problems.length > 0;
  return (
    <form onSubmit={submit} className="mt-8">
      <label htmlFor="charge-sheet" className="text-lg font-semibold">
        Charge sheet
      </label>
      <p id="charge-sheet-help" className="text-muted mt-1 text-sm">
        Case TRB-JS-001 is loaded. Edit it if you like, then start.
      </p>
      <textarea
        id="charge-sheet"
        name="chargeSheet"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={22}
        spellCheck={false}
        aria-describedby="charge-sheet-help"
        aria-invalid={hasProblems}
        className="border-border bg-background mt-2 block w-full rounded-md border p-3 font-mono text-sm leading-6"
      />

      <div role="alert" className="mt-4">
        {hasProblems ? (
          <div className="border-danger rounded-md border-2 p-4">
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

      <fieldset className="mt-4" disabled={submitting}>
        <legend className="text-lg font-semibold">Version</legend>
        {(
          [
            ["one-model", VERSION_1_LINE],
            ["seven-models", VERSION_2_LINE],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="mt-2 flex items-center gap-2">
            <input
              type="radio"
              name="version"
              value={value}
              checked={version === value}
              onChange={() => setVersion(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <button
        type="submit"
        className="primary-button mt-4"
        disabled={submitting}
      >
        {submitting ? "Starting…" : "Start the tribunal"}
      </button>
    </form>
  );
}
