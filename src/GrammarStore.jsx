// GrammarStore.js
// Central state manager using React Context

import { createContext, useContext, useReducer, useCallback } from 'react';
import { runFullSimplification, parseGrammar } from './GrammarLogic.jsx';

const GrammarContext = createContext(null);

const DEFAULT_GRAMMAR_TEXT = `S -> aA | bB | ε
A -> aS | bAA
B -> bS | aBB`;

const initialState = {
  grammarText: DEFAULT_GRAMMAR_TEXT,
  snapshots: [],
  currentStep: 0,
  isPlaying: false,
  playbackSpeed: 1500, // ms between steps
  error: null,
  hasRun: false,
  theme: 'dark',
};

function grammarReducer(state, action) {
  switch (action.type) {
    case 'SET_GRAMMAR_TEXT':
      return { ...state, grammarText: action.payload, error: null };

    case 'SET_ERROR':
      return { ...state, error: action.payload, hasRun: false };

    case 'RUN_SIMPLIFICATION': {
      return {
        ...state,
        snapshots: action.payload,
        currentStep: 0,
        isPlaying: false,
        error: null,
        hasRun: true,
      };
    }

    case 'SET_STEP':
      return {
        ...state,
        currentStep: Math.max(0, Math.min(action.payload, state.snapshots.length - 1)),
        isPlaying: false,
      };

    case 'STEP_FORWARD':
      if (state.currentStep >= state.snapshots.length - 1) {
        return { ...state, isPlaying: false };
      }
      return { ...state, currentStep: state.currentStep + 1 };

    case 'STEP_BACKWARD':
      return {
        ...state,
        currentStep: Math.max(0, state.currentStep - 1),
        isPlaying: false,
      };

    case 'PLAY':
      return { ...state, isPlaying: true };

    case 'PAUSE':
      return { ...state, isPlaying: false };

    case 'SET_SPEED':
      return { ...state, playbackSpeed: action.payload };

    case 'RESET':
      return {
        ...state,
        currentStep: 0,
        isPlaying: false,
      };

    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };

    default:
      return state;
  }
}

export function GrammarProvider({ children }) {
  const [state, dispatch] = useReducer(grammarReducer, initialState);

  const setGrammarText = useCallback((text) => {
    dispatch({ type: 'SET_GRAMMAR_TEXT', payload: text });
  }, []);

  const runSimplification = useCallback((text) => {
    try {
      const grammar = parseGrammar(text || state.grammarText);
      const snapshots = runFullSimplification(grammar);
      dispatch({ type: 'RUN_SIMPLIFICATION', payload: snapshots });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    }
  }, [state.grammarText]);

  const stepForward = useCallback(() => {
    dispatch({ type: 'STEP_FORWARD' });
  }, []);

  const stepBackward = useCallback(() => {
    dispatch({ type: 'STEP_BACKWARD' });
  }, []);

  const play = useCallback(() => {
    dispatch({ type: 'PLAY' });
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
  }, []);

  const setStep = useCallback((step) => {
    dispatch({ type: 'SET_STEP', payload: step });
  }, []);

  const setPlaybackSpeed = useCallback((speed) => {
    dispatch({ type: 'SET_SPEED', payload: speed });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const toggleTheme = useCallback(() => {
    dispatch({ type: 'TOGGLE_THEME' });
  }, []);

  const currentSnapshot = state.snapshots[state.currentStep] || null;
  const prevSnapshot = state.snapshots[state.currentStep - 1] || null;

  const value = {
    ...state,
    currentSnapshot,
    prevSnapshot,
    totalSteps: state.snapshots.length,
    isAtStart: state.currentStep === 0,
    isAtEnd: state.currentStep === state.snapshots.length - 1,
    // Actions
    setGrammarText,
    runSimplification,
    stepForward,
    stepBackward,
    play,
    pause,
    setStep,
    setPlaybackSpeed,
    reset,
    toggleTheme,
  };

  return (
    <GrammarContext.Provider value={value}>
      {children}
    </GrammarContext.Provider>
  );
}

export function useGrammar() {
  const ctx = useContext(GrammarContext);
  if (!ctx) throw new Error('useGrammar must be used within a GrammarProvider');
  return ctx;
}
