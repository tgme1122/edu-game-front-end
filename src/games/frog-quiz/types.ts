export type TeamId = "team1" | "team2";

export type TurnPhase =
  | "idle"
  | "question-active"
  | "team1-locked"
  | "team2-locked"
  | "both-locked"
  | "resolving"
  | "transition"
  | "endgame";

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
};

export type FrogGameQuestionApi = {
  id?: string;
  game_key?: string;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  difficulty?: string | null;
  is_public?: boolean;
  subject?: string | null;
  owner_user_id?: string | null;
};

export type Vec2 = {
  x: number;
  y: number;
};

export type TeamState = {
  id: TeamId;
  name: string;
  score: number;
  lives: number;
  lockedAnswer: string | null;
  isLocked: boolean;
  lastCorrect: boolean | null;
};

export type FrogState = {
  teamId: TeamId;
  step: number;
  sunk: boolean;
};

export type Winner = TeamId | "draw" | null;

export type ResolutionResult = {
  teamId: TeamId;
  isCorrect: boolean;
  nextStep: number;
  isEliminated: boolean;
};

export type FrogActorHandle = {
  jumpToPad: (pad: Vec2) => Promise<void>;
  sink: () => Promise<void>;
  resetTo: (pad: Vec2) => void;
  finalRunToLand: (path: Vec2[]) => Promise<void>;
  pulseLock: () => Promise<void>;
};