import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchFrogQuizQuestions } from "./service";
import type { GameStatus, LivesMode, Question, Team } from "./types";

export type Phase =
  | "round-enter" // pads enter
  | "waiting" // input enabled
  | "jumping" // frog in air
  | "resolve-correct" // short success beat
  | "resolve-wrong" // sinking animation
  | "round-exit"; // pads exit

const ROUND_SECONDS = 10;
const ENTER_MS = 650;
const EXIT_MS = 520;
const CORRECT_HOLD_MS = 520;

function delay(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function isCorrectAnswer(q: Question, pickedIndex: number) {
  return pickedIndex === q.correctIndex;
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function getStartPadIndex(optionCount: number) {
  const safeCount = clamp(optionCount, 1, 5);
  return Math.floor(safeCount / 2);
}

function getNextAliveTeamIndex(currentIdx: number, teams: Team[]) {
  if (teams.length === 0) return 0;
  if (teams.filter((t) => !t.eliminated).length <= 1) return currentIdx;

  let next = (currentIdx + 1) % teams.length;
  let guard = 0;
  while (teams[next]?.eliminated && guard < teams.length) {
    next = (next + 1) % teams.length;
    guard += 1;
  }
  return next;
}

export type FrogQuizGame = {
  status: GameStatus;
  error: string;
  start: (cfg: { team1: string; team2: string; livesMode: LivesMode; subject?: string }) => Promise<void>;
  restart: () => void;

  teams: Team[];
  activeTeam: number;

  currentQuestion: Question | null;
  questionNumber: number;
  questionCount: number;

  phase: Phase;
  locked: boolean;
  timeLeft: number;

  selectedOpt: number | null;
  sinkingOpt: number | null;

  roundKey: number;

  answer: (pickedIndex: number) => void;
  onJumpAnimationComplete: () => void;
  onSinkAnimationComplete: () => void;
};

export function useFrogQuiz(): FrogQuizGame {
  const [status, setStatus] = useState<GameStatus>("start");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<Phase>("round-enter");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);

  const [teams, setTeams] = useState<Team[]>([]);
  const [activeTeam, setActiveTeam] = useState(0);

  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [locked, setLocked] = useState(true);

  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [sinkingOpt, setSinkingOpt] = useState<number | null>(null);

  const [roundKey, setRoundKey] = useState(0);

  const busyRef = useRef(false);

  const currentQuestion = questions[questionIndex] ?? null;
  const questionCount = questions.length;
  const questionNumber = questionIndex + 1;

  const startPadIndex = useMemo(() => {
    const optionCount = currentQuestion?.options.length ?? 3;
    return getStartPadIndex(optionCount);
  }, [currentQuestion?.options.length]);

  const finishGame = useCallback((finalTeams: Team[]) => {
    setTeams(finalTeams);
    setLocked(true);
    setStatus("result");
  }, []);

  const openRound = useCallback(async () => {
    setPhase("round-enter");
    setLocked(true);
    setSelectedOpt(null);
    setSinkingOpt(null);
    setTimeLeft(ROUND_SECONDS);
    setRoundKey((v) => v + 1);

    await delay(ENTER_MS);

    setPhase("waiting");
    setLocked(false);
  }, []);

  const advanceToNextQuestion = useCallback(
    async (updatedTeams: Team[]) => {
      const aliveCount = updatedTeams.filter((t) => !t.eliminated).length;
      if (aliveCount <= 0) {
        finishGame(updatedTeams);
        busyRef.current = false;
        return;
      }

      const nextIndex = questionIndex + 1;
      if (nextIndex >= questions.length) {
        finishGame(updatedTeams);
        busyRef.current = false;
        return;
      }

      const nextActive = getNextAliveTeamIndex(activeTeam, updatedTeams);

      setPhase("round-exit");
      await delay(EXIT_MS);

      setTeams(updatedTeams);
      setActiveTeam(nextActive);
      setQuestionIndex(nextIndex);

      await openRound();
      busyRef.current = false;
    },
    [activeTeam, finishGame, openRound, questionIndex, questions.length]
  );

  const answer = useCallback(
    (pickedIndex: number) => {
      if (!currentQuestion || locked || busyRef.current || phase !== "waiting") return;

      busyRef.current = true;
      setLocked(true);
      setSelectedOpt(pickedIndex);
      setSinkingOpt(null);
      setPhase("jumping");
    },
    [currentQuestion, locked, phase]
  );

  const onJumpAnimationComplete = useCallback(() => {
    if (!currentQuestion || selectedOpt == null) {
      busyRef.current = false;
      return;
    }

    const correct = isCorrectAnswer(currentQuestion, selectedOpt);

    if (correct) {
      setPhase("resolve-correct");

      const updatedTeams = teams.map((t, idx) =>
        idx === activeTeam ? { ...t, score: t.score + 100 } : t
      );

      window.setTimeout(() => {
        void advanceToNextQuestion(updatedTeams);
      }, CORRECT_HOLD_MS);

      return;
    }

    setPhase("resolve-wrong");
    setSinkingOpt(selectedOpt);
  }, [activeTeam, advanceToNextQuestion, currentQuestion, selectedOpt, teams]);

  const onSinkAnimationComplete = useCallback(() => {
    const current = teams[activeTeam];
    if (!current) {
      busyRef.current = false;
      return;
    }

    const nextLives = Math.max(0, current.lives - 1);
    const updatedTeams = teams.map((t, idx) =>
      idx === activeTeam ? { ...t, lives: nextLives, eliminated: nextLives <= 0 } : t
    );

    void advanceToNextQuestion(updatedTeams);
  }, [activeTeam, advanceToNextQuestion, teams]);

  const handleTimeout = useCallback(() => {
    if (!currentQuestion || locked || busyRef.current || phase !== "waiting") return;

    busyRef.current = true;
    setLocked(true);
    setSelectedOpt(null);
    setSinkingOpt(startPadIndex);
    setPhase("resolve-wrong");
  }, [currentQuestion, locked, phase, startPadIndex]);

  useEffect(() => {
    if (status !== "playing" || phase !== "waiting" || locked) return;

    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }

    const id = window.setInterval(() => {
      setTimeLeft((v) => v - 1);
    }, 1000);

    return () => window.clearInterval(id);
  }, [handleTimeout, locked, phase, status, timeLeft]);

  const start = useCallback(
    async (cfg: { team1: string; team2: string; livesMode: LivesMode; subject?: string }) => {
      try {
        setStatus("loading");
        setError("");
        busyRef.current = false;

        const qs = await fetchFrogQuizQuestions(cfg.subject);
        if (!qs.length) {
          setStatus("error");
          setError("Questions not found");
          return;
        }

        setQuestions(qs);
        setQuestionIndex(0);
        setTeams([
          {
            id: "team1",
            name: cfg.team1.trim() || "Team 1",
            lives: cfg.livesMode,
            score: 0,
            eliminated: false,
          },
          {
            id: "team2",
            name: cfg.team2.trim() || "Team 2",
            lives: cfg.livesMode,
            score: 0,
            eliminated: false,
          },
        ]);
        setActiveTeam(0);

        setTimeLeft(ROUND_SECONDS);
        setLocked(true);
        setSelectedOpt(null);
        setSinkingOpt(null);
        setPhase("round-enter");
        setRoundKey(0);

        setStatus("playing");

        await openRound();
      } catch (err) {
        console.error(err);
        setStatus("error");
        setError("Failed to load game");
      }
    },
    [openRound]
  );

  const restart = useCallback(() => {
    busyRef.current = false;
    setStatus("start");
    setError("");
    setPhase("round-enter");
    setQuestions([]);
    setQuestionIndex(0);
    setTeams([]);
    setActiveTeam(0);
    setTimeLeft(ROUND_SECONDS);
    setLocked(true);
    setSelectedOpt(null);
    setSinkingOpt(null);
    setRoundKey(0);
  }, []);

  return {
    status,
    error,
    start,
    restart,

    teams,
    activeTeam,

    currentQuestion,
    questionNumber,
    questionCount,

    phase,
    locked,
    timeLeft,

    selectedOpt,
    sinkingOpt,

    roundKey,

    answer,
    onJumpAnimationComplete,
    onSinkAnimationComplete,
  };
}

export default useFrogQuiz;
