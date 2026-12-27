import { Figure } from "@/components/figure";

export function EntranceArt() {
  const advocates = ["tyrion-lannister", "jon-snow", "daenerys-targaryen", "grey-worm"] as const;
  return (
    <div className="entrance-illustration">
      <div className="entrance-court" />
      <div className="entrance-advocates">
        {advocates.map(who => <Figure key={who} who={who} className="entrance-portrait" />)}
      </div>
    </div>
  );
}
