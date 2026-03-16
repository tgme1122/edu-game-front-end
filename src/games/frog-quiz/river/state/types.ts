import type { Question } from "../../types";

export type TeamId = "team1" | "team2";

export type GamePhase =
  | "idle"
  | "question-active"
  | "team1-locked"
  | "team2-locked"
  | "both-locked"
  | "resolving"
  | "transition"
  | "finale"
  | "endgame";

export type TeamRuntimeState = {
  id: TeamId;
  name: string;
  score: number;
  lives: number;
  eliminated: boolean;
  progress: number; // lily pad index for gameplay lane
  lockedAnswerIndex: number | null;
  lastResult: "correct" | "wrong" | null;
};

export type TeamResolution = {
  pickedIndex: number;
  isCorrect: boolean;
  fromProgress: number;
  toProgress: number;
  livesBefore: number;
  livesAfter: number;
};

export type TurnResolution = {
  questionId: string;
  correctIndex: number;
  team1: TeamResolution;
  team2: TeamResolution;
};

export type GameConfig = {
  maxLives: number;
  pointsPerCorrect: number;
  maxProgress: number; // last pad index
};

export type GameState = {
  phase: GamePhase;
  config: GameConfig;
  questions: Question[];
  questionIndex: number;
  turnId: number;
  teams: Record<TeamId, TeamRuntimeState>;
  resolution: TurnResolution | null;
  winner: TeamId | "tie" | null;
};

export type GameEvent =
  | { type: "GAME/START"; payload: { questions: Question[]; team1Name: string; team2Name: string; maxLives: number } }
  | { type: "GAME/RESET" }
  | { type: "TEAM/PICK"; payload: { teamId: TeamId; pickedIndex: number } }
  | { type: "TURN/BEGIN_RESOLVE" }
  | { type: "TURN/RESOLVE_DONE" }
  | { type: "TURN/NEXT_QUESTION" }
  | { type: "GAME/FINALE_DONE" };

