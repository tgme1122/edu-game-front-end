import { useEffect, useRef } from "react";
import { demoQuestions } from "../data/demoQuestions";
import { useGameAudio } from "../hooks/useGameAudio";
import { useTurnResolution } from "../hooks/useTurnResolution";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import type { FrogActorHandle, TeamId } from "../types";
import { GameScene } from "./GameScene";

export default function FrogQuizGame() {
  const initialize = useFrogQuizStore((s) => s.initialize);
  const frogRefs = useRef<Record<TeamId, FrogActorHandle | null>>({
    team1: null,
    team2: null,
  });

  const audio = useGameAudio();

  useEffect(() => {
    initialize(demoQuestions, {
      team1: "Team Alpha",
      team2: "Team Beta",
    });

    audio.startAmbient();
    return () => audio.stopAmbient();
  }, [initialize, audio]);

  useTurnResolution(frogRefs, audio);

  return <GameScene frogRefs={frogRefs} />;
}