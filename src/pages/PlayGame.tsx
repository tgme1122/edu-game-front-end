import { useParams } from "react-router-dom";
import ComingSoon from "../games/coming-soon/ComingSoon";

import WordSearchPage from "../games/word-search/WordSearchPage";
import QuickMathPage from "../games/quick-math/QuickMathPage";
import GrammarRushPage from "../games/grammar-rush/GrammarRushPage";
import LugatDuelPage from "../games/lugat-duel/LugatDuelPage";
import MathPuzzlePage from "../games/math-puzzle/MathPuzzlePage";
import BarabanPage from "../games/baraban/BarabanPage";
import MemoryGame from "../games/memory-game-page/MemoryGame";
import FrogQuizGame from "../games/frog-quiz/componentss/FrogQuizGame";

export default function PlayGame() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) return <ComingSoon title="O‘yin topilmadi" />;

  // slug -> component mapping
  switch (slug) {
    case "soz-qidiruv":
      return <WordSearchPage />;
    case "tez-hisobla":
      return <QuickMathPage />;
    case "grammar-rush":
      return <GrammarRushPage />;
    case "lugat-duel":
      return <LugatDuelPage />;
    case "math-puzzle":
      return <MathPuzzlePage />;
    case "baraban":
      return <BarabanPage />;
    case "memory-game":
      return <MemoryGame />;
    case "frog-quiz":
      return <FrogQuizGame />;
    default:
      return <ComingSoon title="O‘yin topilmadi (yoki tez kunda)" />;
  }
}