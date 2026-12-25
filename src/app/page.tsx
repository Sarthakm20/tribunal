import { CourtHome } from "@/components/court-home";
import { loadChargeSheetText } from "@/lib/assets/load";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return <CourtHome initialText={chargeSheet} />;
}
