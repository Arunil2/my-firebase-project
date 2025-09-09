'use client';

import React, { useEffect, useState } from 'react';
import { GameProvider, useGame } from '@/store/game-context';
import { Header } from '@/components/Header';
import { SudokuGrid } from '@/components/SudokuGrid';
import { ElementPad } from '@/components/ElementPad';
import { GameControls } from '@/components/GameControls';
import { WinDialog } from '@/components/WinDialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { detectConflict } from '@/ai/flows/conflict-detection';
import type { SudokuGrid as GenkiSudokuGrid } from '@/ai/flows/conflict-detection';

function AlchematrixGame() {
  const { state, dispatch } = useGame();
  const { isSolved, aiMessage, currentGrid, lastMove, isConflictFeedbackOn } = state;
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (isConflictFeedbackOn && lastMove && currentGrid[lastMove.row][lastMove.col]) {
      const genkiGrid: GenkiSudokuGrid = currentGrid as GenkiSudokuGrid;

      detectConflict({ grid: genkiGrid, row: lastMove.row, col: lastMove.col })
        .then(result => {
          if (result.hasConflict) {
            dispatch({ type: 'SET_AI_MESSAGE', payload: result.conflictDetails });
          }
        })
        .catch(console.error);
    }
  }, [currentGrid, lastMove, isConflictFeedbackOn, dispatch]);

  if (!isClient) {
    return null;
  }

  return (
    <main className="flex flex-col items-center justify-start min-h-screen bg-background text-foreground p-2 sm:p-4">
      <Header />
      <div className="w-full max-w-4xl mx-auto mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6">
          <div className="flex flex-col items-center">
            <SudokuGrid />
          </div>
          <div className="flex flex-col gap-6">
            <GameControls />
            <ElementPad />
          </div>
        </div>
        {aiMessage && isConflictFeedbackOn && (
           <Alert className="mt-4 max-w-md mx-auto bg-card">
            <Terminal className="h-4 w-4" />
            <AlertDescription>
              {aiMessage}
            </AlertDescription>
          </Alert>
        )}
      </div>
      {isSolved && <WinDialog />}
    </main>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-lg font-semibold">Brewing a new puzzle...</p>
    </div>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <GameStateGate />
    </GameProvider>
  );
}

function GameStateGate() {
  const { state } = useGame();

  if (state.status === 'loading') {
    return <LoadingSpinner />;
  }

  return <AlchematrixGame />;
}
