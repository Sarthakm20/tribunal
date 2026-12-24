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
      <>
        <h1 className="text-3xl font-semibold tracking-tight">{NO_RUN}</h1>
        <p className="mt-6">
          <Link href="/">Go to the home page</Link>
        </p>
      </>
    );
  }
  if (data.kind === "error") {
    return (
      <>
        <h1 className="text-3xl font-semibold tracking-tight">
          This run could not be loaded
        </h1>
        <p role="alert" className="border-danger mt-6 rounded-md border-2 p-4">
          {data.message}
        </p>
        <p className="mt-6">
          <Link href="/">Go to the home page</Link>
        </p>
      </>
    );
  }
  return <RunPage initialRun={data.run} roster={loadRoster()} />;
}
