import { useState } from "react";
import { type LivesMode } from "../types";
import GenerateQuestionsModal from "./GenerateQuestionsModal";

export default function StartScreen({
  onStart,
  loading,
  error,
}: {
  onStart: (cfg: { team1: string; team2: string; livesMode: LivesMode; subject?: string }) => void;
  loading?: boolean;
  error?: string;
}) {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [livesMode, setLivesMode] = useState<LivesMode>(5);
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <div className="fq-screen fq-start">
      <div className="fq-start-card">
        <div className="fq-brand">
          <div className="fq-logo">🐸</div>
          <div>
            <div className="fq-title">Frog Quiz</div>
            <div className="fq-sub">Two teams • Lily pads • 10s timer</div>
          </div>
        </div>

        <div className="fq-form">
          <label>
            Team 1
            <input
              value={team1}
              onChange={(e) => setTeam1(e.target.value)}
              placeholder="Team 1 name"
            />
          </label>

          <label>
            Team 2
            <input
              value={team2}
              onChange={(e) => setTeam2(e.target.value)}
              placeholder="Team 2 name"
            />
          </label>

          

          <div className="fq-lives-pick">
            <div className="fq-lives-label">Lives</div>
            <div className="fq-lives-buttons">
              <button
                type="button"
                className={livesMode === 3 ? "is-active" : ""}
                onClick={() => setLivesMode(3)}
              >
                3
              </button>
              <button
                type="button"
                className={livesMode === 5 ? "is-active" : ""}
                onClick={() => setLivesMode(5)}
              >
                5
              </button>
            </div>
          </div>

          {error ? <div className="fq-error">{error}</div> : null}

          <button
            className="fq-primary"
            disabled={loading}
            onClick={() =>
              onStart({ team1, team2, livesMode })
            }
          >
            {loading ? "Loading..." : "Start Game"}
          </button>

          <button
            type="button"
            className="fq-secondary"
            onClick={() => setAiOpen(true)}
          >
            AI bilan savol qo‘shish
          </button>
        </div>
      </div>

      <GenerateQuestionsModal open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
