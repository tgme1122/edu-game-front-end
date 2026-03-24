import { useEffect, useRef, useState } from "react";
import { useTurnResolution } from "../hooks/useTurnResolution";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import { GameScene } from "./GameScene";
import FrogSvg from "./FrogStyle";
import { fetchFrogQuizQuestions } from "../data/service";
import ResultScreen from "./ResultScreen";
import type { CanvasRiverBoardHandle } from "./RiverBoard";

type SavedSetup = {
  team1Name?: string;
  team2Name?: string;
  lives?: number;
  subject?: string;
};

function Team1Frog() {
  return (
    <div className="h-full w-full">
      <FrogSvg className="h-full w-full" />
    </div>
  );
}

function Team2Frog() {
  return (
    <div className="h-full w-full">
      <FrogSvg className="h-full w-full" />
    </div>
  );
}

function readSavedSetup(): SavedSetup {
  try {
    const raw = localStorage.getItem("frog-quiz-setup");
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export default function FrogQuizGame({ subject }: { subject?: string }) {
  const initialize = useFrogQuizStore((s) => s.initialize);
  const restartGame = useFrogQuizStore((s) => s.restartGame);
  const phase = useFrogQuizStore((s) => s.phase);

  const boardRef = useRef<CanvasRiverBoardHandle | null>(null);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");

      try {
        const savedSetup = readSavedSetup();

        const finalSubject = subject ?? savedSetup.subject;
        const questions = await fetchFrogQuizQuestions(finalSubject);

        if (cancelled) return;

        initialize(questions, {
          teamNames: {
            team1: savedSetup.team1Name || "Team 1",
            team2: savedSetup.team2Name || "Team 2",
          },
          lives: savedSetup.lives ?? 3,
        });
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "Savollarni yuklashda xatolik");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [initialize, subject]);

  useEffect(() => {
    if (phase === "endgame") {
      const timer = window.setTimeout(() => {
        setShowResult(true);
      }, 1400);

      return () => window.clearTimeout(timer);
    }

    setShowResult(false);
  }, [phase]);

  useTurnResolution(boardRef);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-sky-400 text-white">
        <div className="rounded-3xl bg-black/20 px-6 py-4 text-xl font-bold backdrop-blur">
          Savollar yuklanmoqda...
        </div>
      </main>
    );
  }

  if (err) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-sky-400 px-4 text-white">
        <div className="max-w-xl rounded-3xl bg-red-500/20 px-6 py-5 text-center backdrop-blur">
          <div className="text-2xl font-black">Xatolik</div>
          <div className="mt-2 text-white/90">{err}</div>
        </div>
      </main>
    );
  }

  if (showResult) {
    return <ResultScreen onRestart={restartGame} />;
  }

  return (
    <GameScene
      boardRef={boardRef}
      team1Frog={<Team1Frog />}
      team2Frog={<Team2Frog />}
    />
  );
}
