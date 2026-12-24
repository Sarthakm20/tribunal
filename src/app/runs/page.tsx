import Link from "next/link";
import { JUDGE_SHORT_NAMES } from "@/lib/view/roster";
import { loadRunList } from "@/lib/runs/page-data";
import {
  formatUtc,
  runListStatus,
  versionName,
} from "@/lib/view/run-state";
import { NO_RUNS_YET } from "@/lib/view/text";

export const dynamic = "force-dynamic";
export const metadata = { title: "Past runs — The Tribunal" };

export default async function PastRuns() {
  const data = await loadRunList();
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Past runs</h1>
      {data.kind === "error" ? (
        <p role="alert" className="border-danger mt-6 rounded-md border-2 p-4">
          {data.message}
        </p>
      ) : data.runs.length === 0 ? (
        <p className="mt-6">
          {NO_RUNS_YET} <Link href="/">Start one.</Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {data.runs.map((run) => (
            <li key={run.id} className="border-border rounded-md border p-4">
              <p className="text-lg font-semibold">
                <Link href={`/runs/${run.id}`}>
                  Case {run.caseId}
                  <span className="sr-only">
                    , started {formatUtc(run.createdAt)}
                  </span>
                </Link>
              </p>
              <p className="text-muted mt-1 text-sm">
                <time dateTime={run.createdAt}>{formatUtc(run.createdAt)}</time>
                {" · "}
                {versionName(run.version)}
                {" · "}
                {runListStatus(run.status)}
              </p>
              {run.verdicts ? (
                <ul className="mt-3 space-y-1">
                  {run.verdicts.map((v) => (
                    <li key={v.judge}>
                      <span className="text-muted">
                        {JUDGE_SHORT_NAMES[v.judge]}:
                      </span>{" "}
                      <span className="font-semibold">{v.verdict}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
