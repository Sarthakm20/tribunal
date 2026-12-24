"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RunView } from "@/lib/runs/service";
import { agentsToStart, isSettled } from "@/lib/view/run-state";

const POLL_MS = 2000;

/**
 * Drives one run from the browser (SPEC 6.1): starts the agents, then keeps
 * the run fresh until it is settled. Every agent is requested at most once
 * per page, so React strict mode and repeated renders start nothing twice
 * (the server guards this too).
 */
export function useRunDriver(initial: RunView) {
  const runId = initial.id;
  const [run, setRun] = useState<RunView>(initial);
  const [connectionLost, setConnectionLost] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const requested = useRef(new Set<string>());
  const refreshing = useRef(false);

  const refresh = useCallback(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    try {
      const res = await fetch(`/api/runs/${runId}`, { cache: "no-store" });
      if (!res.ok) throw new Error("bad status");
      const body = (await res.json()) as { run: RunView };
      setRun(body.run);
      setConnectionLost(false);
    } catch {
      // Say so and keep trying. Never mark an agent failed because of this.
      setConnectionLost(true);
    } finally {
      refreshing.current = false;
    }
  }, [runId]);

  const start = useCallback(
    async (key: string) => {
      try {
        const res = await fetch(`/api/runs/${runId}/agents/${key}`, {
          method: "POST",
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          setProblem(
            body?.error ?? "The server could not start part of this run.",
          );
        }
        await refresh();
      } catch {
        // The request never reached the server. Allow another try on the next poll.
        requested.current.delete(key);
        setConnectionLost(true);
      }
    },
    [runId, refresh],
  );

  useEffect(() => {
    for (const key of agentsToStart(run.agents, requested.current)) {
      requested.current.add(key);
      void start(key);
    }
  }, [run, start]);

  const settled = isSettled(run.agents);
  useEffect(() => {
    if (settled) return;
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [settled, refresh]);

  return { run, settled, connectionLost, problem };
}

/** The browser clock, ticking each second while `active`. Null until the first tick. */
export function useNow(active: boolean): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [active]);
  return now;
}
