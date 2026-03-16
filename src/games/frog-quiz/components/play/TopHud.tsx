import type { Team } from "../../types";

export default function TopHud({
  title,
  team,
}: {
  title: string;
  team: Team | undefined;
}) {
  const lives = team?.lives ?? 0;
  const score = team?.score ?? 0;

  return (
    <header className="fq2-topHud" role="banner">
      <div className="fq2-topHudSide fq2-topHudLeft">
        <div className="fq2-chip">
          <div className="fq2-chipLabel">Lives</div>
          <div className="fq2-chipValue" aria-label={`Lives: ${lives}`}>
            <span className="fq2-chipIcon" aria-hidden>
              ♥
            </span>
            <span>{lives}</span>
          </div>
        </div>
      </div>

      <div className="fq2-topHudTitle" aria-label={title}>
        {title}
      </div>

      <div className="fq2-topHudSide fq2-topHudRight">
        <div className="fq2-chip">
          <div className="fq2-chipLabel">Score</div>
          <div className="fq2-chipValue" aria-label={`Score: ${score}`}>
            <span className="fq2-chipIcon" aria-hidden>
              ●
            </span>
            <span>{score.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

