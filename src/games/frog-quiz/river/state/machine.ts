import type { Question } from "../../types";
import type {
  GameConfig,
  GameEvent,
  GamePhase,
  GameState,
  TeamId,
  TeamResolution,
  TeamRuntimeState,
  TurnResolution,
} from "./types";

function clampInt(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function computePhaseAfterPick(args: { phase: GamePhase; justLocked: TeamId; otherLocked: boolean }): GamePhase {
  if (args.otherLocked) return "both-locked";
  return args.justLocked === "team1" ? "team1-locked" : "team2-locked";
}

function isPhasePickable(phase: GamePhase) {
  return phase === "question-active" || phase === "team1-locked" || phase === "team2-locked";
}

function makeTeam(id: TeamId, name: string, maxLives: number): TeamRuntimeState {
  return {
    id,
    name,
    score: 0,
    lives: maxLives,
    eliminated: false,
    progress: 0,
    lockedAnswerIndex: null,
    lastResult: null,
  };
}

export function createInitialGameState(config?: Partial<GameConfig>): GameState {
  return {
    phase: "idle",
    config: {
      maxLives: config?.maxLives ?? 3,
      pointsPerCorrect: config?.pointsPerCorrect ?? 100,
      maxProgress: config?.maxProgress ?? 6,
    },
    questions: [],
    questionIndex: 0,
    turnId: 0,
    teams: {
      team1: makeTeam("team1", "Team 1", config?.maxLives ?? 3),
      team2: makeTeam("team2", "Team 2", config?.maxLives ?? 3),
    },
    resolution: null,
    winner: null,
  };
}

function currentQuestion(state: GameState): Question | null {
  return state.questions[state.questionIndex] ?? null;
}

function computeTeamResolution(args: {
  team: TeamRuntimeState;
  pickedIndex: number;
  correctIndex: number;
  config: GameConfig;
}): TeamResolution {
  const isCorrect = args.pickedIndex === args.correctIndex;
  const fromProgress = args.team.progress;
  const toProgress = isCorrect
    ? clampInt(fromProgress + 1, 0, args.config.maxProgress)
    : fromProgress;

  const livesBefore = args.team.lives;
  const livesAfter = isCorrect ? livesBefore : Math.max(0, livesBefore - 1);

  return {
    pickedIndex: args.pickedIndex,
    isCorrect,
    fromProgress,
    toProgress,
    livesBefore,
    livesAfter,
  };
}

function computeTurnResolution(state: GameState, q: Question): TurnResolution | null {
  const t1 = state.teams.team1;
  const t2 = state.teams.team2;
  if (t1.lockedAnswerIndex == null || t2.lockedAnswerIndex == null) return null;

  return {
    questionId: q.id,
    correctIndex: q.correctIndex,
    team1: computeTeamResolution({
      team: t1,
      pickedIndex: t1.lockedAnswerIndex,
      correctIndex: q.correctIndex,
      config: state.config,
    }),
    team2: computeTeamResolution({
      team: t2,
      pickedIndex: t2.lockedAnswerIndex,
      correctIndex: q.correctIndex,
      config: state.config,
    }),
  };
}

function decideWinner(args: { team1: TeamRuntimeState; team2: TeamRuntimeState }): TeamId | "tie" {
  if (args.team1.eliminated && !args.team2.eliminated) return "team2";
  if (args.team2.eliminated && !args.team1.eliminated) return "team1";
  if (args.team1.score > args.team2.score) return "team1";
  if (args.team2.score > args.team1.score) return "team2";
  return "tie";
}

function shouldEnd(state: GameState) {
  const outOfQuestions = state.questionIndex >= Math.max(0, state.questions.length - 1);
  const team1Dead = state.teams.team1.eliminated;
  const team2Dead = state.teams.team2.eliminated;
  return outOfQuestions || team1Dead || team2Dead;
}

function applyResolutionToTeams(args: {
  state: GameState;
  resolution: TurnResolution;
}): Record<TeamId, TeamRuntimeState> {
  const { state, resolution } = args;
  const cfg = state.config;

  const apply = (team: TeamRuntimeState, r: TeamResolution) => {
    const nextScore = r.isCorrect ? team.score + cfg.pointsPerCorrect : team.score;
    const nextLives = r.livesAfter;
    const eliminated = nextLives <= 0;
    const lastResult = r.isCorrect ? "correct" : "wrong";
    return {
      ...team,
      score: nextScore,
      lives: nextLives,
      eliminated,
      progress: r.toProgress,
      lastResult,
    } satisfies TeamRuntimeState;
  };

  return {
    team1: apply(state.teams.team1, resolution.team1),
    team2: apply(state.teams.team2, resolution.team2),
  };
}

export function gameReducer(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case "GAME/RESET": {
      return createInitialGameState({ maxLives: state.config.maxLives });
    }

    case "GAME/START": {
      const cfgMaxLives = clampInt(event.payload.maxLives, 1, 9);
      return {
        ...createInitialGameState({
          maxLives: cfgMaxLives,
          maxProgress: state.config.maxProgress,
          pointsPerCorrect: state.config.pointsPerCorrect,
        }),
        phase: "question-active",
        questions: event.payload.questions,
        questionIndex: 0,
        turnId: 1,
        teams: {
          team1: makeTeam("team1", event.payload.team1Name.trim() || "Team 1", cfgMaxLives),
          team2: makeTeam("team2", event.payload.team2Name.trim() || "Team 2", cfgMaxLives),
        },
      };
    }

    case "TEAM/PICK": {
      if (!isPhasePickable(state.phase)) return state;
      const q = currentQuestion(state);
      if (!q) return state;

      const team = state.teams[event.payload.teamId];
      if (team.eliminated) return state;
      if (team.lockedAnswerIndex != null) return state;

      const pickedIndex = clampInt(event.payload.pickedIndex, 0, q.options.length - 1);
      const nextTeams = {
        ...state.teams,
        [event.payload.teamId]: { ...team, lockedAnswerIndex: pickedIndex },
      } as Record<TeamId, TeamRuntimeState>;

      const otherId: TeamId = event.payload.teamId === "team1" ? "team2" : "team1";
      const otherLocked = nextTeams[otherId].lockedAnswerIndex != null;

      const nextPhase = computePhaseAfterPick({
        phase: state.phase,
        justLocked: event.payload.teamId,
        otherLocked,
      });

      return {
        ...state,
        phase: nextPhase,
        teams: nextTeams,
      };
    }

    case "TURN/BEGIN_RESOLVE": {
      if (state.phase !== "both-locked") return state;
      const q = currentQuestion(state);
      if (!q) return state;

      const resolution = computeTurnResolution(state, q);
      if (!resolution) return state;

      return {
        ...state,
        phase: "resolving",
        resolution,
      };
    }

    case "TURN/RESOLVE_DONE": {
      if (state.phase !== "resolving" || !state.resolution) return state;

      const updatedTeams = applyResolutionToTeams({ state, resolution: state.resolution });
      const nextState = {
        ...state,
        teams: updatedTeams,
      };

      if (shouldEnd(nextState)) {
        const winner = decideWinner({ team1: updatedTeams.team1, team2: updatedTeams.team2 });
        return {
          ...nextState,
          phase: "finale",
          winner,
        };
      }

      return {
        ...nextState,
        phase: "transition",
      };
    }

    case "TURN/NEXT_QUESTION": {
      if (state.phase !== "transition") return state;
      const nextIndex = state.questionIndex + 1;
      if (nextIndex >= state.questions.length) {
        const winner = decideWinner({ team1: state.teams.team1, team2: state.teams.team2 });
        return { ...state, phase: "finale", winner };
      }

      return {
        ...state,
        phase: "question-active",
        questionIndex: nextIndex,
        turnId: state.turnId + 1,
        resolution: null,
        teams: {
          team1: { ...state.teams.team1, lockedAnswerIndex: null, lastResult: null },
          team2: { ...state.teams.team2, lockedAnswerIndex: null, lastResult: null },
        },
      };
    }

    case "GAME/FINALE_DONE": {
      if (state.phase !== "finale") return state;
      return { ...state, phase: "endgame" };
    }

    default: {
      const _exhaustive: never = event;
      return state;
    }
  }
}

