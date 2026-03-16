import type { Team } from "../../types";

function Hearts({ count }: { count: number }) {
  if (count <= 0) return <span className="fq2-teamHeartsEmpty">—</span>;
  return (
    <span className="fq2-teamHearts" aria-label={`${count} lives`}>
      {"♥".repeat(Math.min(12, count))}
      {count > 12 ? "…" : ""}
    </span>
  );
}

export default function TeamStatusBar({
  teams,
  activeTeam,
}: {
  teams: Team[];
  activeTeam: number;
}) {
  return (
    <section className="fq2-teams" aria-label="Teams">
      {teams.map((team, idx) => {
        const isActive = idx === activeTeam;
        return (
          <div
            key={team.id}
            className={[
              "fq2-teamCard",
              isActive ? "is-active" : "",
              team.eliminated ? "is-eliminated" : "",
            ].join(" ")}
            aria-current={isActive ? "true" : undefined}
          >
            <div className="fq2-teamTop">
              <div className="fq2-teamName">{team.name}</div>
              <div className="fq2-teamBadge">{isActive ? "Active" : " "}</div>
            </div>
            <div className="fq2-teamMeta">
              <Hearts count={team.lives} />
              <div className="fq2-teamScore">{team.score.toLocaleString()}</div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

