"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Arguments } from "@/components/arguments";
import { Reviewers } from "@/components/reviewers";
import { Rulings } from "@/components/rulings";
import { useNow, useRunDriver } from "@/components/use-run-driver";
import type { RunView } from "@/lib/runs/service";
import type { Roster } from "@/lib/view/roster";
import {
  formatUtc,
  questionOf,
  runHeading,
  runModel,
  versionLine,
} from "@/lib/view/run-state";
import { CONNECTION_LOST } from "@/lib/view/text";

export function RunPage({
  initialRun,
  roster,
}: {
  initialRun: RunView;
  roster: Roster;
}) {
  const router = useRouter();
  const { run, settled, connectionLost, problem } = useRunDriver(initialRun);
  const now = useNow(!settled);

  const question = useMemo(() => questionOf(run.chargeSheet), [run.chargeSheet]);
  const heading = runHeading(run, roster);

  // ---- "For reviewers": loaded with ?detail=1 only when opened ----
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rawOpen, setRawOpen] = useState<Record<string, boolean>>({});
  const [scrollTo, setScrollTo] = useState<string | null>(null);
  const [detail, setDetail] = useState<RunView | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const signature = run.agents
    .map((a) => `${a.status}:${a.attempts}:${a.busyWaits}`)
    .join(",");

  useEffect(() => {
    if (!reviewOpen) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/runs/${run.id}?detail=1`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("bad status");
        const body = (await res.json()) as { run: RunView };
        if (!cancelled) {
          setDetail(body.run);
          setDetailError(null);
        }
      } catch {
        if (!cancelled) {
          setDetailError("The reviewer details could not be loaded.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reviewOpen, run.id, signature]);

  useEffect(() => {
    if (scrollTo && detail) {
      document.getElementById(`raw-${scrollTo}`)?.scrollIntoView({
        block: "center",
      });
    }
  }, [scrollTo, detail]);

  function showRaw(key: string) {
    setReviewOpen(true);
    setRawOpen((o) => ({ ...o, [key]: true }));
    setScrollTo(key);
  }

  // ---- Run again: a new run with the same charge sheet ----
  const [again, setAgain] = useState<"idle" | "starting">("idle");
  const [againError, setAgainError] = useState<string | null>(null);

  async function runAgain() {
    setAgain("starting");
    setAgainError(null);
    try {
      const res = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chargeSheet: run.chargeSheet,
          version: run.version,
        }),
      });
      const body = (await res.json().catch(() => null)) as {
        id?: string;
        errors?: string[];
        error?: string;
      } | null;
      if (res.ok && body?.id) {
        router.push(`/runs/${body.id}`);
        return;
      }
      setAgainError(
        body?.errors?.join(" ") ??
          body?.error ??
          "The new run could not be started.",
      );
    } catch {
      setAgainError("The server could not be reached. Try again.");
    }
    setAgain("idle");
  }

  return (
    <div className="court-page">
      <header className="record-card run-header p-5 sm:p-6">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">
          Case {run.caseId}
        </h1>
        {question ? (
          <>
            <h2 className="reading-caps text-muted mt-4 text-base tracking-widest uppercase">
              Question
            </h2>
            <p className="mt-1 text-lg whitespace-pre-wrap wrap-anywhere">
              {question}
            </p>
          </>
        ) : null}
        <p className="text-muted mt-4">
          {versionLine(run.version, runModel(run.agents))}
        </p>
        <p className="text-muted">
          Started <time dateTime={run.createdAt}>{formatUtc(run.createdAt)}</time>
        </p>

        <div role="status" aria-live="polite" className="mt-4">
          <p className="font-display text-2xl font-bold">{heading.label}</p>
          {heading.failures.length > 0 ? (
            <ul className="mt-1 list-disc pl-5">
              {heading.failures.map((f) => (
                <li key={f.agent} className="wrap-anywhere">
                  {f.agent} failed: {f.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div role="status" aria-live="polite" className="mt-1 min-h-6">
          {connectionLost ? <p>{CONNECTION_LOST}</p> : null}
          {problem ? <p className="wrap-anywhere">{problem}</p> : null}
        </div>

        {settled ? (
          <div className="mt-3">
            <button
              type="button"
              className="primary-button"
              onClick={runAgain}
              disabled={again === "starting"}
            >
              {again === "starting" ? "Starting…" : "Run again"}
            </button>
            {againError ? (
              <p role="alert" className="mt-2 wrap-anywhere">
                {againError}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>

      <Rulings
        agents={run.agents}
        version={run.version}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />
      <Arguments
        agents={run.agents}
        version={run.version}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />

      <details className="record-card mt-12">
        <summary className="cursor-pointer p-4 text-lg font-semibold">
          The charge sheet as submitted
        </summary>
        <pre className="border-border mx-4 mb-4 overflow-auto rounded border bg-black/40 p-3 text-[0.95rem] whitespace-pre-wrap wrap-anywhere">
          {run.chargeSheet}
        </pre>
      </details>

      <Reviewers
        run={run}
        detail={detail}
        detailError={detailError}
        roster={roster}
        open={reviewOpen}
        onToggle={setReviewOpen}
        rawOpen={rawOpen}
        onRawToggle={(key, open) => setRawOpen((o) => ({ ...o, [key]: open }))}
      />
    </div>
  );
}
