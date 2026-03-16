// export type Team = {
//   id: "team1" | "team2";
//   name: string;
//   lives: number;
//   score: number;
//   eliminated: boolean;
// };

// export type FrogGameQuestionApi = {
//   id: string;
//   game_key: string;
//   question_text: string;
//   options: string[] | null;
//   correct_answer: string;
//   difficulty?: string | null;
//   subject?: string | null;
//   is_public: boolean;
//   owner_user_id?: string | null;
// };

// export type Question = {
//   id: string;
//   question: string;
//   options: string[];
//   correctIndex: number;
// };

// export type GameStatus = "start" | "loading" | "playing" | "result" | "error";
// export type LivesMode = 3 | 5;
// export type AnswerResult = "correct" | "wrong" | "timeout";
// export type FrogSlot = "home" | `opt-${number}` | "land";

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

export type AnswerResult = "correct" | "wrong" | null;

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
};

export type TeamState = {
  id: TeamId;
  name: string;
  score: number;
  lives: number;
  lockedAnswer: string | null;
  isLocked: boolean;
  lastResult: AnswerResult;
};

export type FrogStatus =
  | "ready"
  | "jumping"
  | "sinking"
  | "recovering"
  | "celebrating"
  | "finished";

export type FrogState = {
  teamId: TeamId;
  padIndex: number;
  status: FrogStatus;
  sunk: boolean;
};

export type Vec2 = {
  x: number; // percent
  y: number; // percent
};

export type ResolutionResult = {
  teamId: TeamId;
  answer: string | null;
  isCorrect: boolean;
  nextPadIndex: number;
  willLoseLife: boolean;
  isEliminated: boolean;
};

export type Winner = TeamId | "draw" | null;

export type FrogActorHandle = {
  jumpToPad: (pad: Vec2) => Promise<void>;
  sink: () => Promise<void>;
  resetTo: (pad: Vec2) => void;
  finalRunToLand: (path: Vec2[]) => Promise<void>;
  pulseLock: () => Promise<void>;
};