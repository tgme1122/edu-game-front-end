import { useMemo } from "react";
import { RotateCcw, Trophy, Clock3, Target, Share2 } from "lucide-react";
import { useFrogQuizStore } from "../store/useFrogQuizStore";

export default function ResultScreen({
  onRestart,
}: {
  onRestart: () => void;
}) {
  const winner = useFrogQuizStore((s) => s.winner);
  const teamsMap = useFrogQuizStore((s) => s.teams);
  const questionIndex = useFrogQuizStore((s) => s.questionIndex);
  const questions = useFrogQuizStore((s) => s.questions);

  const teams = [teamsMap.team1, teamsMap.team2];
  const winnerTeam = winner && winner !== "draw" ? teamsMap[winner] : null;

  const totalScore = winnerTeam
    ? winnerTeam.score
    : Math.max(teamsMap.team1.score, teamsMap.team2.score);

  const totalAnswered = useMemo(
    () => teamsMap.team1.score + teamsMap.team2.score,
    [teamsMap.team1.score, teamsMap.team2.score]
  );

  const totalQuestions = questions.length || questionIndex || 0;

  const confetti = [
    "left-[8%] top-[10%] bg-pink-500 rotate-12",
    "left-[14%] top-[28%] bg-sky-400 -rotate-12",
    "left-[22%] top-[18%] bg-lime-400 rotate-45",
    "left-[35%] top-[8%] bg-fuchsia-500 -rotate-12",
    "left-[47%] top-[20%] bg-yellow-300 rotate-12",
    "left-[58%] top-[12%] bg-red-400 rotate-45",
    "left-[67%] top-[25%] bg-cyan-400 -rotate-12",
    "left-[78%] top-[9%] bg-violet-500 rotate-12",
    "left-[86%] top-[20%] bg-yellow-400 -rotate-45",
    "left-[92%] top-[12%] bg-pink-500 rotate-12",
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#173d02] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(88,160,37,0.38),transparent_45%),linear-gradient(180deg,#173d02_0%,#143501_35%,#123000_100%)]" />

      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.08),transparent_18%),radial-gradient(circle_at_80%_22%,rgba(255,255,255,0.08),transparent_16%),radial-gradient(circle_at_50%_10%,rgba(255,255,255,0.06),transparent_20%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(255,255,255,0.05)_35%,transparent_55%,rgba(255,255,255,0.04)_75%,transparent_100%)]" />
      </div>

      {confetti.map((item, i) => (
        <span
          key={i}
          className={`absolute z-10 h-3 w-3 rounded-sm ${item}`}
        />
      ))}

      <div className="relative z-20 mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-10 pt-8 md:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <div className="text-center">
            <div className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-1 text-sm font-black uppercase tracking-[0.25em] text-lime-200 ring-1 ring-white/10 backdrop-blur">
              Achieved!
            </div>

            <h1 className="mt-4 text-5xl font-black uppercase tracking-wide text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] md:text-7xl">
              {winnerTeam ? "Victory!" : "Draw Game"}
            </h1>

            <div className="mx-auto mt-4 w-full max-w-xl rounded-full bg-black/30 px-6 py-2 text-base font-extrabold uppercase tracking-[0.22em] text-lime-100 shadow-inner ring-1 ring-white/10">
              {winnerTeam
                ? `${winnerTeam.name} is the winner`
                : "Both teams finished equally"}
            </div>

            <div className="mx-auto mt-6 flex max-w-2xl items-center justify-between border-y border-lime-300/50 py-3">
              <div className="text-left">
                <div className="text-sm font-black uppercase tracking-[0.2em] text-lime-200/90">
                  Score
                </div>
              </div>
              <div className="text-4xl font-black tracking-wide text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)] md:text-5xl">
                {totalScore.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="relative mt-10 overflow-hidden rounded-[32px] border border-white/10 bg-black/20 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-md md:p-7">
            <div className="absolute inset-x-0 top-0 h-px bg-white/20" />
            <div className="grid gap-4 md:grid-cols-2">
              {teams.map((team, index) => {
                const isWinner = winnerTeam?.id === team.id;
                const accent = index === 0 ? "emerald" : "violet";

                return (
                  <div
                    key={team.id}
                    className={`relative rounded-[28px] border p-5 shadow-lg ${
                      accent === "emerald"
                        ? "border-emerald-300/20 bg-emerald-500/10"
                        : "border-violet-300/20 bg-violet-500/10"
                    }`}
                  >
                    {isWinner && (
                      <div className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full bg-lime-300 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-[#1e3a08]">
                        <Trophy className="h-3.5 w-3.5" />
                        Winner
                      </div>
                    )}

                    <div className="pr-24">
                      <div className="text-xs font-black uppercase tracking-[0.25em] text-white/65">
                        {team.id === "team1" ? "Team 1" : "Team 2"}
                      </div>
                      <div className="mt-2 text-3xl font-black text-white">
                        {team.name}
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                        <span className="text-sm font-bold uppercase tracking-[0.14em] text-white/70">
                          Score
                        </span>
                        <span className="text-3xl font-black text-white">
                          {team.score}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/15 px-4 py-3">
                        <span className="text-sm font-bold uppercase tracking-[0.14em] text-white/70">
                          Lives Left
                        </span>
                        <span className="text-2xl font-black text-lime-200">
                          {team.lives}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4">
                <div className="flex items-center gap-2 text-white/70">
                  <Target className="h-4 w-4" />
                  <span className="text-xs font-black uppercase tracking-[0.18em]">
                    Total Correct
                  </span>
                </div>
                <div className="mt-2 text-3xl font-black text-white">
                  {totalAnswered}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4">
                <div className="flex items-center gap-2 text-white/70">
                  <Clock3 className="h-4 w-4" />
                  <span className="text-xs font-black uppercase tracking-[0.18em]">
                    Questions
                  </span>
                </div>
                <div className="mt-2 text-3xl font-black text-white">
                  {totalQuestions}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/15 px-4 py-4">
                <div className="flex items-center gap-2 text-white/70">
                  <Trophy className="h-4 w-4" />
                  <span className="text-xs font-black uppercase tracking-[0.18em]">
                    Result
                  </span>
                </div>
                <div className="mt-2 text-2xl font-black text-white">
                  {winnerTeam ? winnerTeam.name : "Draw"}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-center gap-4">
              <button
                onClick={onRestart}
                className="inline-flex min-w-[260px] items-center justify-center gap-3 rounded-full bg-lime-300 px-8 py-4 text-xl font-black text-[#163300] shadow-[0_14px_28px_rgba(0,0,0,0.25)] transition hover:scale-[1.02] hover:bg-lime-200 active:scale-[0.98]"
              >
                <RotateCcw className="h-5 w-5" />
                Retry
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm font-bold text-white/85 backdrop-blur transition hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
                Share result
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}