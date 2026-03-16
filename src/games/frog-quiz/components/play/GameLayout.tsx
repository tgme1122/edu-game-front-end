import type { FrogQuizGame } from "../../useFrogQuiz";
import TopHud from "./TopHud";
import TeamStatusBar from "./TeamStatusBar";
import QuestionPanel from "./QuestionPanel";
import GameScene from "./GameScene";
import BottomHud from "./BottomHud";

const TITLE = "Animal Wisdom";

export default function GameLayout({ game }: { game: FrogQuizGame }) {
  const q = game.currentQuestion;
  const teams = game.teams;
  const activeTeam = game.activeTeam;

  return (
    <div className="fq2-play">
      <div className="fq2-shell">
        <TopHud title={TITLE} team={teams[activeTeam]} />

        <TeamStatusBar teams={teams} activeTeam={activeTeam} />

        <QuestionPanel
          question={q}
          qNo={game.questionNumber ?? 1}
          total={game.questionCount ?? 1}
        />

        <main className="fq2-stage" aria-label="Game scene">
          <GameScene
            question={q}
            phase={game.phase}
            roundKey={game.roundKey}
            locked={Boolean(game.locked)}
            selectedOpt={game.selectedOpt}
            sinkingOpt={game.sinkingOpt}
            onPick={(i) => game.answer(i)}
            onJumpDone={() => game.onJumpAnimationComplete?.()}
            onSinkDone={
              game.selectedOpt != null || game.sinkingOpt != null
                ? () => game.onSinkAnimationComplete?.()
                : undefined
            }
          />
        </main>

        <BottomHud timeLeft={game.timeLeft ?? 0} />
      </div>
    </div>
  );
}
