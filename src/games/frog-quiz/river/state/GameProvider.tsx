import * as React from "react";
import { createInitialGameState, gameReducer } from "./machine";
import type { GameEvent, GameState, TeamId } from "./types";

type GameActions = {
  startGame: (args: { questions: GameState["questions"]; team1Name: string; team2Name: string; maxLives: number }) => void;
  reset: () => void;
  pick: (teamId: TeamId, pickedIndex: number) => void;
  beginResolve: () => void;
  resolveDone: () => void;
  nextQuestion: () => void;
  finaleDone: () => void;
  dispatch: React.Dispatch<GameEvent>;
};

const GameContext = React.createContext<{ state: GameState; actions: GameActions } | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(gameReducer, undefined, () => createInitialGameState());

  const actions = React.useMemo<GameActions>(() => {
    return {
      startGame: (args) =>
        dispatch({
          type: "GAME/START",
          payload: {
            questions: args.questions,
            team1Name: args.team1Name,
            team2Name: args.team2Name,
            maxLives: args.maxLives,
          },
        }),
      reset: () => dispatch({ type: "GAME/RESET" }),
      pick: (teamId, pickedIndex) => dispatch({ type: "TEAM/PICK", payload: { teamId, pickedIndex } }),
      beginResolve: () => dispatch({ type: "TURN/BEGIN_RESOLVE" }),
      resolveDone: () => dispatch({ type: "TURN/RESOLVE_DONE" }),
      nextQuestion: () => dispatch({ type: "TURN/NEXT_QUESTION" }),
      finaleDone: () => dispatch({ type: "GAME/FINALE_DONE" }),
      dispatch,
    };
  }, []);

  const value = React.useMemo(() => ({ state, actions }), [actions, state]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = React.useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within <GameProvider>");
  return ctx;
}

