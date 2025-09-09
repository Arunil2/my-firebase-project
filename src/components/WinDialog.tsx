'use client';

import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { useGame } from '@/store/game-context';

export function WinDialog() {
  const { state, startNewGame } = useGame();
  const { isSolved, timer } = state;

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}m ${seconds}s`;
  };

  return (
    <AlertDialog open={isSolved}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-2xl text-primary">Congratulations!</AlertDialogTitle>
          <AlertDialogDescription className="text-center text-lg">
            You have successfully completed the Alchematrix puzzle.
            <br />
            Your time was <span className="font-bold text-foreground">{formatTime(timer)}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={startNewGame} className="w-full">
            Play New Puzzle
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
