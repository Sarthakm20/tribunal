import Link from "next/link";
import { RefreshWhile } from "@/components/refresh-while";
import { JUDGE_SHORT_NAMES } from "@/lib/view/roster";
import { loadRunList } from "@/lib/runs/page-data";
import type { RunListItem } from "@/lib/runs/service";
import {
  formatUtc,
  runListStatus,
  splitRunList,
  versionName,
} from "@/lib/view/run-state";
import {
  IN_PROGRESS_NOTE,
  NO_COMPLETE_RUNS_YET,
  NO_RUNS_YET,
} from "@/lib/view/text";

export const dynamic = "force-dynamic";
export const metadata = { title: "Past runs — The Tribunal" };

function RunList({ runs }: { runs: readonly RunListItem[] }) {
  return (
    <ul className="mt-6 space-y-4">
      {runs.map((run) => (
        <li key={run.id} className="record-card p-4">
          <p className="reading-caps text-2xl">
            <Link href={`/runs/${run.id}`}>
              Case {run.caseId}
              <span className="sr-only">
                , started {formatUtc(run.createdAt)}
              </span>
            </Link>
          </p>
          <p className="text-muted mt-1">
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
  );
}

export default async function PastRuns() {
  const data = await loadRunList();
  if (data.kind === "error") {
    return (
      <div className="court-page">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">Past runs</h1>
        <p role="alert" className="failed-box mt-6 p-4">
          {data.message}
        </p>
      </div>
    );
  }
  const { running, complete, failed } = splitRunList(data.runs);
  return (
    <div className="court-page">
      <h1 className="text-accent text-4xl font-bold sm:text-5xl">Past runs</h1>
      {/* While a run is going, the list updates itself as runs finish. */}
      <RefreshWhile active={running.length > 0} />
      {running.length > 0 ? (
        <section aria-labelledby="in-progress" className="mt-6 mb-10">
          <h2 id="in-progress" className="reading-caps text-xl">
            In progress
          </h2>
          <p className="text-muted mt-1">{IN_PROGRESS_NOTE}</p>
          <RunList runs={running} />
        </section>
      ) : null}
      {running.length === 0 && complete.length === 0 && failed.length === 0 ? (
        <p className="mt-6">
          {NO_RUNS_YET} <Link href="/">Start one.</Link>
        </p>
      ) : complete.length === 0 ? (
        <p className="mt-6">
          {NO_COMPLETE_RUNS_YET} <Link href="/">Start one.</Link>
        </p>
      ) : (
        <RunList runs={complete} />
      )}
      {failed.length > 0 ? (
        <details className="mt-10">
          <summary className="reading-caps cursor-pointer text-xl">
            Failed runs ({failed.length})
          </summary>
          <RunList runs={failed} />
        </details>
      ) : null}
    </div>
  );
}
