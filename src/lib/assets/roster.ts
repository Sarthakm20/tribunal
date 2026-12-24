import type { Roster } from "../view/roster";
import { loadAdvocates, loadJudges } from "./load";

/** The names from the profile headers in assets/, as plain data for the pages. */
export function loadRoster(): Roster {
  const advocates = {} as Roster["advocates"];
  for (const a of loadAdvocates()) {
    advocates[a.key] = {
      name: a.name,
      side: a.side,
      speaksFor: a.speaksFor,
      title: a.title,
    };
  }
  const judges = {} as Roster["judges"];
  for (const j of loadJudges()) {
    judges[j.key] = { name: j.name, basedOn: j.basedOn };
  }
  return { advocates, judges };
}
