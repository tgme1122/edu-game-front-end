import "../styles/frogQuizPlay.css";
import GameLayout from "./play/GameLayout";
import type { FrogQuizGame } from "../useFrogQuiz";

export default function GameBoard({ game }: { game: FrogQuizGame }) {
  return <GameLayout game={game} />;
}
