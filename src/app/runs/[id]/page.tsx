import Link from "next/link";
import { RunPage } from "@/components/run-page";
import { loadRoster } from "@/lib/assets/roster";
import { loadRunForPage } from "@/lib/runs/page-data";
import { NO_RUN } from "@/lib/view/text";

export const dynamic = "force-dynamic";
export const metadata = { title: "Run — The Tribunal" };

export default async function RunRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await loadRunForPage(id);

  if (data.kind === "missing") {
    return (
      <div className="court-page">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">{NO_RUN}</h1>
        <p className="mt-6">
          <Link href="/">Go to the home page</Link>
        </p>
      </div>
    );
  }
  if (data.kind === "error") {
    return (
      <div className="court-page">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">
          This run could not be loaded
        </h1>
        <p role="alert" className="failed-box mt-6 p-4">
          {data.message}
        </p>
        <p className="mt-6">
          <Link href="/">Go to the home page</Link>
        </p>
      </div>
    );
  }
  return <RunPage initialRun={data.run} roster={loadRoster()} />;
}
