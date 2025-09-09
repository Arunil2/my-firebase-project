'use client';

import React from 'react';
import { useGame } from '@/store/game-context';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ELEMENTS, ELEMENT_NAMES, ElementSymbol } from '@/lib/constants';
import { Eraser } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ElementPad() {
  const { state, dispatch } = useGame();
  const { selectedCell, initialGrid, isSolved } = state;

  const handleElementClick = (element: ElementSymbol | null) => {
    dispatch({ type: 'SET_CELL_VALUE', payload: { value: element } });
  };
  
  const isDisabled = !selectedCell || (selectedCell && initialGrid[selectedCell.row][selectedCell.col] !== null) || isSolved;

  return (
    <Card className="p-4">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="text-center text-lg">Elements</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TooltipProvider delayDuration={300}>
          <div className="grid grid-cols-5 gap-2">
            {ELEMENTS.map((el) => (
              <Tooltip key={el}>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    className="aspect-square text-lg font-bold"
                    onClick={() => handleElementClick(el)}
                    disabled={isDisabled}
                  >
                    {el}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{ELEMENT_NAMES[el]}</p>
                </TooltipContent>
              </Tooltip>
            ))}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  className="aspect-square"
                  onClick={() => handleElementClick(null)}
                  disabled={isDisabled}
                  aria-label="Erase"
                >
                  <Eraser className="h-6 w-6" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Erase</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}

// Dummy Card components to avoid creating new files
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
