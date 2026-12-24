import Link from "next/link";
import { HomeForm } from "@/components/home-form";
import { loadChargeSheetText } from "@/lib/assets/load";
import { VERSION_1_LINE } from "@/lib/view/text";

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
      <p className="text-muted mt-4">{VERSION_1_LINE}</p>
      <HomeForm initialText={chargeSheet} />
      <p className="mt-8">
        <Link href="/runs">Past runs</Link>
      </p>
    </>
  );
}
