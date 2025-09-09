'use client';

import React from 'react';
import { useGame } from '@/store/game-context';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ELEMENTS, ELEMENT_NAMES, ElementSymbol, GRID_SIZE } from '@/lib/constants';
import { Eraser } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ElementPad() {
  const { state, dispatch } = useGame();
  const { selectedCell, initialGrid, isSolved, currentGrid } = state;
  
  // isClient check for hydration mismatch
  const [isClient, setIsClient] = React.useState(false);
  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const handleElementClick = (element: ElementSymbol | null) => {
    dispatch({ type: 'SET_CELL_VALUE', payload: { value: element } });
  };
  
  const isDisabled = !selectedCell || (selectedCell && initialGrid[selectedCell.row][selectedCell.col] !== null) || isSolved;

  const elementCounts = React.useMemo(() => {
    const counts: { [key in ElementSymbol]: number } = {} as any;
    ELEMENTS.forEach(el => counts[el] = 0);
    currentGrid.flat().forEach(cell => {
      if (cell) {
        counts[cell]++;
      }
    });
    return counts;
  }, [currentGrid]);

  return (
    <Card className="p-4">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="text-center text-lg">Elements</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TooltipProvider delayDuration={300}>
          <div className="grid grid-cols-5 gap-2">
            {ELEMENTS.map((el) => {
              const count = elementCounts[el];
              const remaining = GRID_SIZE - count;
              const isComplete = remaining <= 0;
              return (
              <Tooltip key={el}>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    className="aspect-square text-lg font-bold relative"
                    onClick={() => handleElementClick(el)}
                    disabled={isDisabled || isComplete}
                  >
                    {el}
                    {isClient && (
                      <Badge variant={isComplete ? "default" : "secondary"} className={cn("absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs", isComplete ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                        {remaining < 0 ? 0 : remaining}
                      </Badge>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{ELEMENT_NAMES[el]}</p>
                </TooltipContent>
              </Tooltip>
            )})}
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
