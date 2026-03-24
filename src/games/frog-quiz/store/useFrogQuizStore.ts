import { create } from "zustand";
import type {
  FrogState,
  Question,
  ResolutionResult,
  TeamId,
  TeamState,
  TurnPhase,
  Winner,
} from "../types";

type GameSetup = {
  teamNames?: Partial<Record<TeamId, string>>;
  lives?: number;
};

type FrogQuizStore = {
  phase: TurnPhase;
  questions: Question[];
  questionIndex: number;
  activeSelector: TeamId | null;
  winner: Winner;
  teams: Record<TeamId, TeamState>;
  frogs: Record<TeamId, FrogState>;

initialize: (
  questions: Question[],
  setup?: GameSetup
) => void;

  restartGame: () => void;

  activateTeam: (teamId: TeamId) => void;
  selectAnswer: (answer: string) => void;

  beginResolving: () => void;
  finishResolution: (results: ResolutionResult[]) => void;
  prepareNextRound: () => void;
};

function makeTeams(
  setup?: {
    teamNames?: Partial<Record<TeamId, string>>;
    lives?: number;
  }
): Record<TeamId, TeamState> {
  const initialLives = Math.max(1, setup?.lives ?? 3);

  return {
    team1: {
      id: "team1",
      name: setup?.teamNames?.team1 ?? "Team Alpha",
      score: 0,
      lives: initialLives,
      lockedAnswer: null,
      isLocked: false,
      lastCorrect: null,
    },
    team2: {
      id: "team2",
      name: setup?.teamNames?.team2 ?? "Team Beta",
      score: 0,
      lives: initialLives,
      lockedAnswer: null,
      isLocked: false,
      lastCorrect: null,
    },
  };
}

function makeFrogs(): Record<TeamId, FrogState> {
  return {
    team1: { teamId: "team1", step: 0, sunk: false },
    team2: { teamId: "team2", step: 0, sunk: false },
  };
}

function computeWinner(
  teams: Record<TeamId, TeamState>,
  frogs: Record<TeamId, FrogState>
): Winner {
  if (teams.team1.lives <= 0 && teams.team2.lives > 0) return "team2";
  if (teams.team2.lives <= 0 && teams.team1.lives > 0) return "team1";

  if (teams.team1.score > teams.team2.score) return "team1";
  if (teams.team2.score > teams.team1.score) return "team2";

  if (frogs.team1.step > frogs.team2.step) return "team1";
  if (frogs.team2.step > frogs.team1.step) return "team2";

  if (teams.team1.lives > teams.team2.lives) return "team1";
  if (teams.team2.lives > teams.team1.lives) return "team2";

  return "draw";
}

export const useFrogQuizStore = create<FrogQuizStore>((set, get) => ({
  phase: "idle",
  questions: [],
  questionIndex: 0,
  activeSelector: "team1",
  winner: null,
  teams: makeTeams(),
  frogs: makeFrogs(),

initialize: (questions, setup) =>
  set({
    phase: questions.length ? "question-active" : "idle",
    questions,
    questionIndex: 0,
    activeSelector: "team1",
    winner: null,
    teams: makeTeams(setup),
    frogs: makeFrogs(),
  }),

restartGame: () => {
  const state = get();
  const lives = Math.max(state.teams.team1.lives, state.teams.team2.lives, 1);

  set({
    phase: state.questions.length ? "question-active" : "idle",
    questionIndex: 0,
    activeSelector: "team1",
    winner: null,
    teams: makeTeams({
      teamNames: {
        team1: state.teams.team1.name,
        team2: state.teams.team2.name,
      },
      lives,
    }),
    frogs: makeFrogs(),
  });
},

  activateTeam: (teamId) => {
    const state = get();
    if (!["question-active", "team1-locked", "team2-locked"].includes(state.phase)) {
      return;
    }

    const team = state.teams[teamId];
    if (team.isLocked || team.lives <= 0) return;

    set({ activeSelector: teamId });
  },

  selectAnswer: (answer) => {
    const state = get();
    const activeTeamId = state.activeSelector;

    if (!activeTeamId) return;
    if (!["question-active", "team1-locked", "team2-locked"].includes(state.phase)) {
      return;
    }

    const activeTeam = state.teams[activeTeamId];
    if (activeTeam.isLocked || activeTeam.lives <= 0) return;

    const nextTeams = {
      ...state.teams,
      [activeTeamId]: {
        ...activeTeam,
        lockedAnswer: answer,
        isLocked: true,
      },
    };

    const team1Locked = nextTeams.team1.isLocked;
    const team2Locked = nextTeams.team2.isLocked;

    if (team1Locked && team2Locked) {
      set({
        teams: nextTeams,
        activeSelector: null,
        phase: "both-locked",
      });
      return;
    }

    const nextSelector: TeamId =
      activeTeamId === "team1" ? "team2" : "team1";

    set({
      teams: nextTeams,
      activeSelector: nextSelector,
      phase: activeTeamId === "team1" ? "team1-locked" : "team2-locked",
    });
  },

  beginResolving: () => set({ phase: "resolving", activeSelector: null }),

  finishResolution: (results) => {
    const state = get();

    const nextTeams = { ...state.teams };
    const nextFrogs = { ...state.frogs };

    for (const result of results) {
      const team = nextTeams[result.teamId];
      const frog = nextFrogs[result.teamId];

      if (result.isCorrect) {
        nextTeams[result.teamId] = {
          ...team,
          score: team.score + 1,
          lastCorrect: true,
        };
        nextFrogs[result.teamId] = {
          ...frog,
          step: result.nextStep,
          sunk: false,
        };
      } else {
        const nextLives = Math.max(0, team.lives - 1);

        nextTeams[result.teamId] = {
          ...team,
          lives: nextLives,
          lastCorrect: false,
        };
        nextFrogs[result.teamId] = {
          ...frog,
          sunk: result.isEliminated,
        };
      }
    }

    const isLastQuestion = state.questionIndex >= state.questions.length - 1;
    const someoneOut =
      nextTeams.team1.lives <= 0 || nextTeams.team2.lives <= 0;

    const shouldEnd = isLastQuestion || someoneOut;

    set({
      teams: nextTeams,
      frogs: nextFrogs,
      phase: shouldEnd ? "endgame" : "transition",
      winner: shouldEnd ? computeWinner(nextTeams, nextFrogs) : null,
    });
  },

  prepareNextRound: () => {
    const state = get();

    const nextSelector: TeamId =
      state.teams.team1.lives > 0 ? "team1" : "team2";

    set({
      phase: "question-active",
      questionIndex: state.questionIndex + 1,
      activeSelector: nextSelector,
      teams: {
        team1: {
          ...state.teams.team1,
          lockedAnswer: null,
          isLocked: false,
          lastCorrect: null,
        },
        team2: {
          ...state.teams.team2,
          lockedAnswer: null,
          isLocked: false,
          lastCorrect: null,
        },
      },
      frogs: {
        team1: {
          ...state.frogs.team1,
          sunk: state.teams.team1.lives <= 0,
        },
        team2: {
          ...state.frogs.team2,
          sunk: state.teams.team2.lives <= 0,
        },
      },
    });
  },
}));