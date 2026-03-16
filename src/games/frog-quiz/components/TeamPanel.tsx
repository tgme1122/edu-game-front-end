import { type Team } from "../types";

function hearts(n: number) {
  if (n <= 0) return "—";
  return "❤".repeat(n);
}

export default function TeamPanel({
  team,
  active,
  faded,
}: {
  team: Team;
  active: boolean;
  faded?: boolean;
}) {
  return (
    <div
      className={[
        "fq-team-card",
        active ? "is-active" : "",
        faded ? "is-faded" : "",
        team.eliminated ? "is-dead" : "",
      ].join(" ")}
    >
      <div className="fq-team-name">{team.name}</div>
      <div className="fq-team-hearts">{hearts(team.lives)}</div>
      <div className="fq-team-score">{team.score}</div>
    </div>
  );
}