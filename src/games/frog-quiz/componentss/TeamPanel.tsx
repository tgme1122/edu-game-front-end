import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { TeamId } from "../types";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import { cn } from "@/lib/utils";

type Props = {
  teamId: TeamId;
};

export function TeamPanel({ teamId }: Props) {
  const team = useFrogQuizStore((s) => s.teams[teamId]);
  const question = useFrogQuizStore((s) => s.questions[s.questionIndex]);
  const phase = useFrogQuizStore((s) => s.phase);
  const selectAnswer = useFrogQuizStore((s) => s.selectAnswer);

  if (!question) return null;

  const canSelect =
    ["question-active", "team1-locked", "team2-locked"].includes(phase) &&
    !team.isLocked &&
    team.lives > 0;

  const accent =
    teamId === "team1"
      ? "from-emerald-400/25 to-cyan-400/10 border-emerald-300/30"
      : "from-violet-400/25 to-sky-400/10 border-violet-300/30";

  return (
    <Card
      className={cn(
        "relative z-20 h-full rounded-3xl border bg-gradient-to-b p-5 shadow-2xl backdrop-blur-xl",
        accent,
        "bg-slate-950/55"
      )}
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-white/60">
            {teamId === "team1" ? "Left Side" : "Right Side"}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">{team.name}</h2>
        </div>

        <Badge className="bg-white/10 text-white hover:bg-white/10">
          {team.isLocked ? "Locked" : "Choosing"}
        </Badge>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-wide text-white/55">Score</p>
          <p className="mt-1 text-3xl font-black text-white">{team.score}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-wide text-white/55">Lives</p>
          <p className="mt-1 text-3xl font-black text-white">{team.lives}</p>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-white/75">Choose answer</p>
        {team.lockedAnswer && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Badge className="bg-amber-400/20 text-amber-200 hover:bg-amber-400/20">
              {team.lockedAnswer}
            </Badge>
          </motion.div>
        )}
      </div>

      <div className="space-y-3">
        {question.options.map((option) => {
          const isSelected = team.lockedAnswer === option;

          return (
            <Button
              key={option}
              type="button"
              disabled={!canSelect}
              onClick={() => selectAnswer(teamId, option)}
              className={cn(
                "h-auto min-h-14 w-full justify-start rounded-2xl border px-4 py-4 text-left text-base font-semibold transition-all",
                isSelected
                  ? "border-amber-300/50 bg-amber-400/20 text-white hover:bg-amber-400/20"
                  : "border-white/10 bg-slate-900/70 text-white hover:border-white/25 hover:bg-slate-800/80",
                !canSelect && !isSelected && "opacity-70"
              )}
              variant="ghost"
            >
              <span className="line-clamp-2">{option}</span>
            </Button>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-black/15 p-4">
        <p className="text-sm text-white/80">
          {phase === "resolving"
            ? "Resolving turn..."
            : team.isLocked
            ? "Answer locked. Waiting for turn resolution."
            : "Select one answer to lock your team choice."}
        </p>
      </div>
    </Card>
  );
}