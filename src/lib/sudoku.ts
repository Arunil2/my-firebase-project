import { GRID_SIZE, BOX_SIZE, ELEMENTS, type ElementSymbol } from './constants';
import type { SudokuGrid, CellValue } from '@/types';

// Utility to shuffle an array
const shuffle = <T>(array: T[]): T[] => {
  let currentIndex = array.length,
    randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }

  return array;
};

// Check if a number can be placed at a given position
const isSafe = (grid: number[][], row: number, col: number, num: number): boolean => {
  for (let x = 0; x < GRID_SIZE; x++) {
    if (grid[row][x] === num || grid[x][col] === num) {
      return false;
    }
  }

  const startRow = row - (row % BOX_SIZE);
  const startCol = col - (col % BOX_SIZE);
  for (let i = 0; i < BOX_SIZE; i++) {
    for (let j = 0; j < BOX_SIZE; j++) {
      if (grid[i + startRow][j + startCol] === num) {
        return false;
      }
    }
  }

  return true;
};

// Fill the grid with a valid solution
const fillGrid = (grid: number[][]): boolean => {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) {
        const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of numbers) {
          if (isSafe(grid, i, j, num)) {
            grid[i][j] = num;
            if (fillGrid(grid)) {
              return true;
            }
            grid[i][j] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

// Count solutions for a given puzzle
let solutionCount = 0;
const countSolutions = (grid: number[][]) => {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (solutionCount > 1) break;
          if (isSafe(grid, i, j, num)) {
            grid[i][j] = num;
            countSolutions(grid);
            grid[i][j] = 0; // backtrack
          }
        }
        return;
      }
    }
  }
  solutionCount++;
};

const hasUniqueSolution = (grid: number[][]): boolean => {
  solutionCount = 0;
  const gridCopy = grid.map(row => [...row]);
  countSolutions(gridCopy);
  return solutionCount === 1;
};

const numberToElement = (grid: (number | 0)[][]): SudokuGrid => {
  return grid.map(row =>
    row.map(num => (num === 0 ? null : (ELEMENTS[num - 1] as ElementSymbol)))
  );
};

export const generateSudoku = (clues: number): { puzzle: SudokuGrid; solution: SudokuGrid } => {
  const emptyGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  
  // 1. Create a full solution
  fillGrid(emptyGrid);
  const solution = emptyGrid.map(row => [...row]);

  // 2. Poke holes
  const puzzle = solution.map(row => [...row]);
  const cells = shuffle(Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
    row: Math.floor(i / GRID_SIZE),
    col: i % GRID_SIZE,
  })));

  let removedCount = 0;
  const cellsToRemove = GRID_SIZE * GRID_SIZE - clues;

  for (const { row, col } of cells) {
    if (removedCount >= cellsToRemove) break;

    const backup = puzzle[row][col];
    puzzle[row][col] = 0;
    
    if (!hasUniqueSolution(puzzle)) {
      puzzle[row][col] = backup; // Put it back
    } else {
      removedCount++;
    }
  }

  return {
    puzzle: numberToElement(puzzle),
    solution: numberToElement(solution),
  };
};

export const findConflicts = (grid: SudokuGrid, row: number, col: number): { row: number; col: number }[] => {
  const conflicts: { row: number; col: number }[] = [];
  const value = grid[row][col];

  if (!value) return [];

  // Check row
  for (let c = 0; c < GRID_SIZE; c++) {
    if (c !== col && grid[row][c] === value) {
      conflicts.push({ row, col: c });
    }
  }

  // Check column
  for (let r = 0; r < GRID_SIZE; r++) {
    if (r !== row && grid[r][col] === value) {
      conflicts.push({ row: r, col });
    }
  }

  // Check box
  const startRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const startCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  for (let r = startRow; r < startRow + BOX_SIZE; r++) {
    for (let c = startCol; c < startCol + BOX_SIZE; c++) {
      if ((r !== row || c !== col) && grid[r][c] === value) {
        conflicts.push({ row: r, col: c });
      }
    }
  }

  if (conflicts.length > 0) {
    conflicts.push({ row, col });
  }

  return conflicts;
};

export const checkWin = (grid: SudokuGrid, solution: SudokuGrid): boolean => {
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            if (grid[i][j] !== solution[i][j]) {
                return false;
            }
        }
    }
    return true;
}
