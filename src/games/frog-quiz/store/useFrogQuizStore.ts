import { create } from "zustand";
import { computeWinner } from "../lib/computeWinner";
import type {
  FrogState,
  Question,
  ResolutionResult,
  TeamId,
  TeamState,
  TurnPhase,
  Winner,
} from "../types";

type FrogQuizStore = {
  phase: TurnPhase;
  questions: Question[];
  questionIndex: number;
  winner: Winner;
  teams: Record<TeamId, TeamState>;
  frogs: Record<TeamId, FrogState>;

  initialize: (questions: Question[], teamNames?: Partial<Record<TeamId, string>>) => void;
  selectAnswer: (teamId: TeamId, answer: string) => void;
  beginResolving: () => void;
  finishResolution: (results: ResolutionResult[]) => void;
  prepareNextQuestion: () => void;
  setPhase: (phase: TurnPhase) => void;
  resetGame: () => void;
};

const createInitialTeams = (
  teamNames?: Partial<Record<TeamId, string>>
): Record<TeamId, TeamState> => ({
  team1: {
    id: "team1",
    name: teamNames?.team1 ?? "Team 1",
    score: 0,
    lives: 3,
    lockedAnswer: null,
    isLocked: false,
    lastResult: null,
  },
  team2: {
    id: "team2",
    name: teamNames?.team2 ?? "Team 2",
    score: 0,
    lives: 3,
    lockedAnswer: null,
    isLocked: false,
    lastResult: null,
  },
});

const createInitialFrogs = (): Record<TeamId, FrogState> => ({
  team1: { teamId: "team1", padIndex: 0, status: "ready", sunk: false },
  team2: { teamId: "team2", padIndex: 0, status: "ready", sunk: false },
});

export const useFrogQuizStore = create<FrogQuizStore>((set, get) => ({
  phase: "idle",
  questions: [],
  questionIndex: 0,
  winner: null,
  teams: createInitialTeams(),
  frogs: createInitialFrogs(),

  initialize: (questions, teamNames) =>
    set({
      phase: questions.length ? "question-active" : "idle",
      questions,
      questionIndex: 0,
      winner: null,
      teams: createInitialTeams(teamNames),
      frogs: createInitialFrogs(),
    }),

  selectAnswer: (teamId, answer) => {
    const state = get();
    if (!["question-active", "team1-locked", "team2-locked"].includes(state.phase)) return;

    const team = state.teams[teamId];
    if (team.isLocked) return;

    const nextTeams = {
      ...state.teams,
      [teamId]: {
        ...team,
        lockedAnswer: answer,
        isLocked: true,
      },
    };

    const bothLocked = nextTeams.team1.isLocked && nextTeams.team2.isLocked;

    let nextPhase: TurnPhase = state.phase;
    if (bothLocked) nextPhase = "both-locked";
    else nextPhase = teamId === "team1" ? "team1-locked" : "team2-locked";

    set({
      teams: nextTeams,
      phase: nextPhase,
    });
  },

  beginResolving: () => set({ phase: "resolving" }),

  finishResolution: (results) => {
    const state = get();

    const nextTeams = {
      ...state.teams,
    };

    const nextFrogs = {
      ...state.frogs,
    };

    for (const result of results) {
      const team = nextTeams[result.teamId];
      const frog = nextFrogs[result.teamId];

      if (result.isCorrect) {
        nextTeams[result.teamId] = {
          ...team,
          score: team.score + 1,
          lastResult: "correct",
        };
        nextFrogs[result.teamId] = {
          ...frog,
          padIndex: result.nextPadIndex,
          status: "ready",
          sunk: false,
        };
      } else {
        nextTeams[result.teamId] = {
          ...team,
          lives: Math.max(0, team.lives - 1),
          lastResult: "wrong",
        };
        nextFrogs[result.teamId] = {
          ...frog,
          status: result.isEliminated ? "sinking" : "recovering",
          sunk: result.isEliminated,
        };
      }
    }

    const isLastQuestion = state.questionIndex >= state.questions.length - 1;
    const someoneDead =
      nextTeams.team1.lives <= 0 || nextTeams.team2.lives <= 0;

    const shouldEnd = isLastQuestion || someoneDead;

    set({
      teams: nextTeams,
      frogs: nextFrogs,
      phase: shouldEnd ? "endgame" : "transition",
      winner: shouldEnd ? computeWinner(nextTeams, nextFrogs) : null,
    });
  },

  prepareNextQuestion: () => {
    const state = get();
    set({
      questionIndex: state.questionIndex + 1,
      phase: "question-active",
      teams: {
        team1: {
          ...state.teams.team1,
          lockedAnswer: null,
          isLocked: false,
          lastResult: null,
        },
        team2: {
          ...state.teams.team2,
          lockedAnswer: null,
          isLocked: false,
          lastResult: null,
        },
      },
      frogs: {
        team1: {
          ...state.frogs.team1,
          status: state.teams.team1.lives > 0 ? "ready" : "sinking",
          sunk: state.teams.team1.lives <= 0,
        },
        team2: {
          ...state.frogs.team2,
          status: state.teams.team2.lives > 0 ? "ready" : "sinking",
          sunk: state.teams.team2.lives <= 0,
        },
      },
    });
  },

  setPhase: (phase) => set({ phase }),

  resetGame: () =>
    set({
      phase: "idle",
      questions: [],
      questionIndex: 0,
      winner: null,
      teams: createInitialTeams(),
      frogs: createInitialFrogs(),
    }),
}));