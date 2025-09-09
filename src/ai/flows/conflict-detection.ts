// Conflict Detection
// Highlights conflicting cells immediately if a row, column, or 3x3 block violates Sudoku rules.

'use server';
/**
 * @fileOverview An AI agent that detects conflicts in a Sudoku grid.
 *
 * - detectConflict - A function that detects conflicts in a Sudoku grid.
 * - DetectConflictInput - The input type for the detectConflict function.
 * - DetectConflictOutput - The return type for the detectConflict function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ElementsSchema = z.enum(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F']);

const SudokuGridSchema = z.array(z.array(ElementsSchema.nullable()).length(9)).length(9);

const DetectConflictInputSchema = z.object({
  grid: SudokuGridSchema.describe('The 9x9 Sudoku grid to check for conflicts. Use null for empty cells.'),
  row: z.number().min(0).max(8).describe('The row index of the cell to check.'),
  col: z.number().min(0).max(8).describe('The column index of the cell to check.'),
});
export type DetectConflictInput = z.infer<typeof DetectConflictInputSchema>;

const DetectConflictOutputSchema = z.object({
  hasConflict: z.boolean().describe('True if the cell at the given row and column has a conflict, false otherwise.'),
  conflictDetails: z.string().describe('Details about the conflict, including which row, column, or block is causing the conflict.'),
});
export type DetectConflictOutput = z.infer<typeof DetectConflictOutputSchema>;

export async function detectConflict(input: DetectConflictInput): Promise<DetectConflictOutput> {
  return detectConflictFlow(input);
}

const detectConflictPrompt = ai.definePrompt({
  name: 'detectConflictPrompt',
  input: {schema: DetectConflictInputSchema},
  output: {schema: DetectConflictOutputSchema},
  prompt: `You are an expert Sudoku validator, specifically for Sudoku grids that use the elements H, He, Li, Be, B, C, N, O, F instead of numbers.

  You will receive a Sudoku grid, a row index, and a column index. Your task is to determine if the cell at the given row and column has a conflict with any other cells in the same row, column, or 3x3 block.

  A conflict exists if the cell at the given row and column contains the same element as another cell in the same row, column, or 3x3 block.

  Return whether a conflict exists or not, and, if a conflict exists, return details about the conflict, including which row, column, or block is causing the conflict.

  Here is the Sudoku grid:
  {{#each grid}}
  {{this}}
  {{/each}}

  Here is the row index: {{row}}
  Here is the column index: {{col}}

  The value in the grid at that location is: {{#if (get grid row col)}}{{(get grid row col)}}{{else}}empty{{/if}}
`,
});

const detectConflictFlow = ai.defineFlow(
  {
    name: 'detectConflictFlow',
    inputSchema: DetectConflictInputSchema,
    outputSchema: DetectConflictOutputSchema,
  },
  async input => {
    // Helper function to get value from the grid at a particular row/col.  Handlebars can't access array indexes directly.
    Handlebars.registerHelper('get', function (grid: string[][], row: number, col: number) {
      if (!grid || !grid[row]) {
        return null;
      }
      return grid[row][col];
    });

    const {output} = await detectConflictPrompt(input);
    return output!;
  }
);

import Handlebars from 'handlebars';
