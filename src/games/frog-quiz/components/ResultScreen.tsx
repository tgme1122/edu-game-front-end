import { type Team } from "../types";

function winnerOf(t1: Team, t2: Team) {
  if (t1.score === t2.score) return null;
  return t1.score > t2.score ? t1 : t2;
}

export default function ResultScreen({
  teams,
  onRestart,
}: {
  teams: Team[];
  onRestart: () => void;
}) {
  const w = teams[0] && teams[1] ? winnerOf(teams[0], teams[1]) : null;

  return (
    <div className="fq-screen fq-result">
      <div className="fq-win-card">
        <div className="fq-win-title">YOU WON!</div>
        <div className="fq-win-sub">CONGRATULATIONS!</div>

        <div className="fq-trophy">🏆</div>

        <div className="fq-score-row">
          <div className="fq-total-label">TOTAL SCORE</div>
          <div className="fq-total-value">
            {(
              w ? w.score : Math.max(teams[0]?.score ?? 0, teams[1]?.score ?? 0)
            ).toLocaleString()}
          </div>
        </div>

        <div className="fq-winner">
          {w ? (
            <>
              <div className="fq-winner-name">{w.name}</div>
              <div className="fq-winner-note">Winner team 🎉</div>
            </>
          ) : (
            <div className="fq-winner-name">Draw 🤝</div>
          )}
        </div>

        <div className="fq-result-scores">
          {teams.map((t) => (
            <div key={t.id} className="fq-result-line">
              <span>{t.name}</span>
              <span>{t.score.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <button className="fq-primary" onClick={onRestart}>
          Play again
        </button>
      </div>
    </div>
  );
}

