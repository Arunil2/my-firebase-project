export const ELEMENTS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F'] as const;
export type ElementSymbol = typeof ELEMENTS[number];

export const ELEMENT_NAMES: Record<ElementSymbol, string> = {
  H: 'Hydrogen',
  He: 'Helium',
  Li: 'Lithium',
  Be: 'Beryllium',
  B: 'Boron',
  C: 'Carbon',
  N: 'Nitrogen',
  O: 'Oxygen',
  F: 'Fluorine',
};

export const GRID_SIZE = 9;
export const BOX_SIZE = 3;

export const DIFFICULTY = {
  easy: 45,
  medium: 32,
  hard: 28,
};
