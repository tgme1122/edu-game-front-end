import { useEffect, useRef } from "react";
import { FINALE_PATHS, GAMEPLAY_PATHS } from "../data/gameplayPaths";
import { wait } from "../lib/wait";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import type {
  FrogActorHandle,
  ResolutionResult,
  TeamId,
  Winner,
} from "../types";

type FrogRefs = React.MutableRefObject<Record<TeamId, FrogActorHandle | null>>;

type AudioApi = {
  playJump: () => void;
  playSplash: () => void;
  playSuccess: () => void;
  playWin: () => void;
};

export function useTurnResolution(frogRefs: FrogRefs, audio: AudioApi) {
  const phase = useFrogQuizStore((s) => s.phase);
  const questionIndex = useFrogQuizStore((s) => s.questionIndex);
  const runningRef = useRef(false);

  useEffect(() => {
    if (phase !== "both-locked" || runningRef.current) return;

    runningRef.current = true;

    const run = async () => {
      const store = useFrogQuizStore.getState();
      const question = store.questions[store.questionIndex];
      if (!question) return;

      store.beginResolving();

      const results: ResolutionResult[] = (["team1", "team2"] as TeamId[]).map(
        (teamId) => {
          const team = store.teams[teamId];
          const frog = store.frogs[teamId];
          const isCorrect = team.lockedAnswer === question.correctAnswer;
          const isEliminated = !isCorrect && team.lives - 1 <= 0;

          return {
            teamId,
            answer: team.lockedAnswer,
            isCorrect,
            nextPadIndex: isCorrect
              ? Math.min(frog.padIndex + 1, GAMEPLAY_PATHS[teamId].length - 1)
              : frog.padIndex,
            willLoseLife: !isCorrect,
            isEliminated,
          };
        }
      );

      await Promise.all(
        results.map(async (result) => {
          const actor = frogRefs.current[result.teamId];
          if (!actor) return;

          await actor.pulseLock();

          if (result.isCorrect) {
            audio.playJump();
            await actor.jumpToPad(GAMEPLAY_PATHS[result.teamId][result.nextPadIndex]);
            audio.playSuccess();
          } else {
            audio.playSplash();
            await actor.sink();

            if (!result.isEliminated) {
              await wait(220);
              actor.resetTo(
                GAMEPLAY_PATHS[result.teamId][store.frogs[result.teamId].padIndex]
              );
            }
          }
        })
      );

      store.finishResolution(results);
      const after = useFrogQuizStore.getState();

      if (after.phase === "endgame") {
        if (after.winner && after.winner !== "draw") {
          const winner = after.winner as Exclude<Winner, "draw" | null>;
          const actor = frogRefs.current[winner];
          if (actor) {
            audio.playWin();
            const start = GAMEPLAY_PATHS[winner][after.frogs[winner].padIndex];
            await actor.finalRunToLand([start, ...FINALE_PATHS[winner]]);
          }
        }
        return;
      }

      await wait(500);
      useFrogQuizStore.getState().prepareNextQuestion();
    };

    run().finally(() => {
      runningRef.current = false;
    });
  }, [phase, questionIndex, frogRefs, audio]);
}