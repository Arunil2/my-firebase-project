'use client';

import React from 'react';
import { useGame } from '@/store/game-context';
import { cn } from '@/lib/utils';
import { GRID_SIZE, BOX_SIZE } from '@/lib/constants';

export function SudokuGrid() {
  const { state, dispatch } = useGame();
  const { currentGrid, selectedCell, conflicts, initialGrid, isSolved } = state;

  const handleCellClick = (row: number, col: number) => {
    if (isSolved) return;
    dispatch({ type: 'SELECT_CELL', payload: { row, col } });
  };

  return (
    <div className="grid grid-cols-9 bg-card border-2 border-accent rounded-lg shadow-lg p-1 aspect-square w-full max-w-sm sm:max-w-md">
      {currentGrid.map((row, r) =>
        row.map((value, c) => {
          const isSelected = selectedCell?.row === r && selectedCell?.col === c;
          const isConflict = conflicts.some(p => p.row === r && p.col === c);
          const isPrefilled = initialGrid[r][c] !== null;
          const isSameValue = selectedCell && currentGrid[selectedCell.row][selectedCell.col] && currentGrid[selectedCell.row][selectedCell.col] === value;

          return (
            <button
              key={`${r}-${c}`}
              onClick={() => handleCellClick(r, c)}
              disabled={isPrefilled || isSolved}
              className={cn(
                "flex items-center justify-center aspect-square text-lg sm:text-2xl font-bold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary focus:z-10",
                "border-border/50",
                (c + 1) % BOX_SIZE === 0 && c < GRID_SIZE - 1 ? "border-r-2 border-r-accent/80" : "border-r",
                (r + 1) % BOX_SIZE === 0 && r < GRID_SIZE - 1 ? "border-b-2 border-b-accent/80" : "border-b",
                 c === 0 ? "border-l-0" : "",
                 r === 0 ? "border-t-0" : "",
                 c === GRID_SIZE -1 ? "border-r-0" : "",
                 r === GRID_SIZE -1 ? "border-b-0" : "",

                isPrefilled ? 'text-primary-foreground' : 'text-accent',
                isSelected && !isPrefilled ? 'bg-primary/30' : 'bg-transparent',
                isConflict && !isPrefilled ? 'bg-destructive/70 !text-destructive-foreground animate-pulse' : '',
                !isSelected && !isConflict && isSameValue && !isPrefilled ? 'bg-primary/10' : '',
                'hover:bg-primary/10 disabled:hover:bg-transparent'
              )}
            >
              {value}
            </button>
          );
        })
      )}
    </div>
  );
}
