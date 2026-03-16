import { useFrogQuiz } from "./useFrogQuiz";
import StartScreen from "./components/StartScreen";
import GameBoard from "./components/GameBoard";
import ResultScreen from "./components/ResultScreen";
import type { Team } from "./types";
import "./styles/frogQuiz.css";

export default function FrogQuiz() {
  const game = useFrogQuiz();

  if (game.status === "start") {
    return <StartScreen onStart={game.start} />;
  }

  if (game.status === "loading") {
    return <StartScreen onStart={game.start} loading />;
  }   

  if (game.status === "error") {
    return <StartScreen onStart={game.start} error={game.error} />;
  }

  if (game.status === "playing") {
    return <GameBoard game={game} />;
  }

  return <ResultScreen teams={game.teams as Team[]} onRestart={game.restart} />;
}