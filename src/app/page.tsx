import { CourtHome } from "@/components/court-home";
import { loadChargeSheetText } from "@/lib/assets/load";
import { loadRoster } from "@/lib/assets/roster";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return <CourtHome initialText={chargeSheet} roster={loadRoster()} />;
}
