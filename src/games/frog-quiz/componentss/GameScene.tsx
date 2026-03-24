import type { MutableRefObject } from "react";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import type { TeamId } from "../types";
import { QuestionBanner } from "./QuestionBanner";
import { CanvasRiverBoard, type CanvasRiverBoardHandle } from "./RiverBoard";
import { TopGameHud } from "./TopQuestionHUD";

function TeamPickerCard({
  teamId,
}: {
  teamId: TeamId;
}) {
  const team = useFrogQuizStore((s) => s.teams[teamId]);
  const activeSelector = useFrogQuizStore((s) => s.activeSelector);
  const phase = useFrogQuizStore((s) => s.phase);
  const activateTeam = useFrogQuizStore((s) => s.activateTeam);

  const isActive = activeSelector === teamId;
  const locked = team.isLocked;
  const disabled =
    locked || phase === "resolving" || phase === "transition" || phase === "endgame";

  const tone =
    teamId === "team1"
      ? isActive
        ? "border-emerald-400 bg-emerald-500/18"
        : "border-emerald-200/40 bg-white/14"
      : isActive
      ? "border-violet-400 bg-violet-500/18"
      : "border-violet-200/40 bg-white/14";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => activateTeam(teamId)}
      className={`rounded-[22px] border-2 px-4 py-3 text-left shadow-[0_12px_24px_rgba(0,0,0,0.16)] backdrop-blur transition ${
        disabled ? "cursor-default opacity-80" : "hover:scale-[1.01]"
      } ${tone}`}
    >
      <div className="mb-1 flex items-center justify-between gap-3">
        <div className="text-[12px] font-black uppercase tracking-[0.2em] text-white/85">
          {team.name}
        </div>
        <div className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-black text-white">
          {locked ? "Locked" : isActive ? "Active" : "Waiting"}
        </div>
      </div>

      <div className="text-sm font-bold text-white/95">
        Lives: {team.lives} · Score: {team.score}
      </div>

      <div className="mt-1 text-xs text-white/80">
        {team.lockedAnswer
          ? `Selected: ${team.lockedAnswer}`
          : "Choose this team, then click a central lily pad."}
      </div>
    </button>
  );
}

function EndgameOverlay() {
  const phase = useFrogQuizStore((s) => s.phase);
  const winner = useFrogQuizStore((s) => s.winner);
  const teams = useFrogQuizStore((s) => s.teams);

  if (phase !== "endgame") return null;

  const title =
    winner === "draw"
      ? "Draw Game"
      : winner
      ? `${teams[winner].name} Wins`
      : "Game Over";

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-black/20">
      <div className="rounded-[28px] border-2 border-white/30 bg-black/35 px-8 py-6 text-center shadow-2xl backdrop-blur-md">
        <div className="text-[14px] font-black uppercase tracking-[0.28em] text-lime-200">
          Finale
        </div>
        <div className="mt-2 text-4xl font-black text-white">{title}</div>
      </div>
    </div>
  );
}

type BoardRef = MutableRefObject<CanvasRiverBoardHandle | null>;

type Props = {
  boardRef: BoardRef;
  team1Frog?: React.ReactNode;
  team2Frog?: React.ReactNode;
};

export function GameScene({ boardRef }: Props) {
  const question = useFrogQuizStore((s) => s.questions[s.questionIndex]);
  const activeSelector = useFrogQuizStore((s) => s.activeSelector);
  const phase = useFrogQuizStore((s) => s.phase);
  const teams = useFrogQuizStore((s) => s.teams);
  const selectAnswer = useFrogQuizStore((s) => s.selectAnswer);

  const options = question?.options ?? [];

  const lockedSelections = {
    team1: teams.team1.lockedAnswer
      ? options.findIndex((o) => o === teams.team1.lockedAnswer)
      : null,
    team2: teams.team2.lockedAnswer
      ? options.findIndex((o) => o === teams.team2.lockedAnswer)
      : null,
  };

  const normalizedLockedSelections = {
    team1: lockedSelections.team1 !== -1 ? lockedSelections.team1 : null,
    team2: lockedSelections.team2 !== -1 ? lockedSelections.team2 : null,
  };

  const handlePickOption = (index: number) => {
    const answer = options[index];
    if (!answer) return;
    selectAnswer(answer);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#68c7ef]">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#4abde8_0%,#77d5f7_100%)]" />
      <TopGameHud />
      <QuestionBanner />

      <div className="relative z-10 px-4 pb-4 md:px-6">
        <CanvasRiverBoard
          ref={boardRef}
          options={options}
          activeTeam={activeSelector}
          lockedSelections={normalizedLockedSelections}
          phase={phase}
          onPickOption={handlePickOption}
        />

        <div className="pointer-events-none absolute left-4 top-[140px] z-20 hidden md:block">
          <TeamPickerCard teamId="team1" />
        </div>

        <div className="pointer-events-none absolute right-4 top-[140px] z-20 hidden md:block">
          <TeamPickerCard teamId="team2" />
        </div>

        <div className="relative z-20 mx-auto mt-4 grid max-w-[1660px] grid-cols-1 gap-3 md:hidden md:grid-cols-2">
          <TeamPickerCard teamId="team1" />
          <TeamPickerCard teamId="team2" />
        </div>
      </div>

      <EndgameOverlay />
    </main>
  );
}
