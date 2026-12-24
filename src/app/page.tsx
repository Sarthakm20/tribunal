import Link from "next/link";
import { HomeForm } from "@/components/home-form";
import { loadChargeSheetText } from "@/lib/assets/load";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">The Tribunal</h1>
      <p className="mt-6 text-lg leading-8">
        A decision is put before a panel of agents. Four advocates argue it,
        then three judges each rule alone. Their verdicts are shown side by
        side and never combined — the final judgment is yours.
      </p>
      <HomeForm initialText={chargeSheet} />
      <p className="mt-8">
        <Link href="/runs">Past runs</Link>
      </p>
    </>
  );
}
