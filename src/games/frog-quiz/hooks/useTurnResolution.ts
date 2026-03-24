import { useEffect, useRef } from "react";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import type { MutableRefObject } from "react";
import type { ResolutionResult, TeamId } from "../types";
import type { CanvasRiverBoardHandle } from "../componentss/RiverBoard";

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Keep in sync with the gameplay path length inside `CanvasRiverBoard`.
const MAX_STEP = 4;

type BoardRef = MutableRefObject<CanvasRiverBoardHandle | null>;

export function useTurnResolution(boardRef: BoardRef) {
  const phase = useFrogQuizStore((s) => s.phase);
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
            isCorrect,
            nextStep: isCorrect
              ? Math.min(frog.step + 1, MAX_STEP)
              : frog.step,
            isEliminated,
          };
        }
      );

      await Promise.all(
        results.map(async (result) => {
          if (result.isCorrect) {
            await boardRef.current?.jumpTeam(result.teamId, result.nextStep);
          } else {
            await boardRef.current?.sinkTeam(result.teamId);

            if (!result.isEliminated) {
              await wait(160);
              boardRef.current?.resetTeam(
                result.teamId,
                store.frogs[result.teamId].step
              );
            }
          }
        })
      );

      store.finishResolution(results);

      const after = useFrogQuizStore.getState();

      if (after.phase === "endgame") {
        if (after.winner && after.winner !== "draw") {
          const winTeam = after.winner;
          await boardRef.current?.finaleTeam(winTeam, after.frogs[winTeam].step);
        }
        return;
      }

      await wait(650);
      useFrogQuizStore.getState().prepareNextRound();
    };

    run().finally(() => {
      runningRef.current = false;
    });
  }, [phase, boardRef]);
}
