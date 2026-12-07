import { useCallback, useReducer } from "react";
import { createSession, sessionReducer } from "../engine/session";
import type { SessionSentence } from "../engine/types";

export function usePracticeSession(sentences: SessionSentence[]) {
  const [state, dispatch] = useReducer(sessionReducer, sentences, createSession);

  const reset = useCallback(() => {
    dispatch({ type: "RESET_LEVEL" });
  }, []);

  return { state, dispatch, reset };
}
