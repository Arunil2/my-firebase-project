'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import type { SudokuGrid, CellValue } from '@/types';
import { generateSudoku, findConflicts, checkWin } from '@/lib/sudoku';
import { GRID_SIZE, DIFFICULTY } from '@/lib/constants';

type GameState = {
  status: 'loading' | 'playing' | 'solved';
  initialGrid: SudokuGrid;
  currentGrid: SudokuGrid;
  solution: SudokuGrid;
  selectedCell: { row: number; col: number } | null;
  conflicts: { row: number; col: number }[];
  history: SudokuGrid[];
  historyIndex: number;
  isSolved: boolean;
  timer: number;
  isTimerRunning: boolean;
  isConflictFeedbackOn: boolean;
  lastMove: { row: number; col: number } | null;
  aiMessage: string;
};

type Action =
  | { type: 'START_NEW_GAME'; payload: { puzzle: SudokuGrid; solution: SudokuGrid } }
  | { type: 'SELECT_CELL'; payload: { row: number; col: number } }
  | { type: 'SET_CELL_VALUE'; payload: { value: CellValue } }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET_GAME' }
  | { type: 'TOGGLE_CONFLICT_FEEDBACK' }
  | { type: 'SET_CONFLICTS'; payload: { row: number; col: number }[] }
  | { type: 'TICK' }
  | { type: 'SET_AI_MESSAGE'; payload: string };

const emptyGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));

const initialState: GameState = {
  status: 'loading',
  initialGrid: emptyGrid,
  currentGrid: emptyGrid,
  solution: emptyGrid,
  selectedCell: null,
  conflicts: [],
  history: [emptyGrid],
  historyIndex: 0,
  isSolved: false,
  timer: 0,
  isTimerRunning: false,
  isConflictFeedbackOn: true,
  lastMove: null,
  aiMessage: '',
};

const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'START_NEW_GAME':
      return {
        ...initialState,
        status: 'playing',
        initialGrid: action.payload.puzzle,
        currentGrid: action.payload.puzzle,
        solution: action.payload.solution,
        history: [action.payload.puzzle],
        isConflictFeedbackOn: state.isConflictFeedbackOn,
      };

    case 'SELECT_CELL':
      return {
        ...state,
        selectedCell: action.payload,
        aiMessage: '',
      };

    case 'SET_CELL_VALUE': {
      if (!state.selectedCell) return state;

      const { row, col } = state.selectedCell;
      if (state.initialGrid[row][col] !== null) return state;

      const newGrid = state.currentGrid.map(r => [...r]);
      const value = action.payload.value;
      newGrid[row][col] = value;

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(newGrid);

      let conflicts: {row: number, col: number}[] = [];
      if (value !== null && value !== state.solution[row][col]) {
        conflicts.push({row, col});
      } else if (state.isConflictFeedbackOn) {
        conflicts = findConflicts(newGrid, row, col);
      }
      
      const isSolved = checkWin(newGrid, state.solution);

      return {
        ...state,
        currentGrid: newGrid,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        conflicts: conflicts,
        isTimerRunning: true,
        isSolved: isSolved,
        status: isSolved ? 'solved' : 'playing',
        lastMove: { row, col },
        aiMessage: '',
      };
    }
    
    case 'UNDO': {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      return {
        ...state,
        currentGrid: state.history[newIndex],
        historyIndex: newIndex,
        conflicts: [],
        selectedCell: null,
        aiMessage: '',
      };
    }

    case 'REDO': {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      return {
        ...state,
        currentGrid: state.history[newIndex],
        historyIndex: newIndex,
        conflicts: [],
        selectedCell: null,
        aiMessage: '',
      };
    }

    case 'RESET_GAME': {
        return {
            ...state,
            currentGrid: state.initialGrid,
            history: [state.initialGrid],
            historyIndex: 0,
            conflicts: [],
            selectedCell: null,
            timer: 0,
            isTimerRunning: false,
            isSolved: false,
            status: 'playing',
            aiMessage: '',
        }
    }
    
    case 'TOGGLE_CONFLICT_FEEDBACK': {
        return {
            ...state,
            isConflictFeedbackOn: !state.isConflictFeedbackOn,
            conflicts: [],
            aiMessage: '',
        }
    }

    case 'SET_CONFLICTS': {
        return {
            ...state,
            conflicts: action.payload,
        }
    }

    case 'TICK': {
        if (!state.isTimerRunning || state.isSolved) return state;
        return {
            ...state,
            timer: state.timer + 1,
        }
    }

    case 'SET_AI_MESSAGE': {
        return {
            ...state,
            aiMessage: action.payload,
        }
    }

    default:
      return state;
  }
};

const GameContext = createContext<{ state: GameState; dispatch: React.Dispatch<Action>; startNewGame: () => void; } | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const startNewGame = useCallback(() => {
    const { puzzle, solution } = generateSudoku(DIFFICULTY.easy);
    dispatch({ type: 'START_NEW_GAME', payload: { puzzle, solution } });
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'TICK' });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch, startNewGame }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
