'use client';

import React from 'react';
import { useGame } from '@/store/game-context';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Undo, Redo, RefreshCw, Sparkles, TimerIcon } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function GameControls() {
  const { state, dispatch, startNewGame } = useGame();
  const { timer, historyIndex, history, isConflictFeedbackOn, isSolved } = state;

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <Card className="p-4">
      <CardHeader className="p-0 mb-4">
        <CardTitle className="text-center text-lg">Controls</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 p-0">
        <div className="flex items-center justify-center bg-muted p-2 rounded-md">
          <TimerIcon className="mr-2 h-5 w-5 text-muted-foreground" />
          <span className="text-xl font-mono font-semibold">{formatTime(timer)}</span>
        </div>

        <TooltipProvider delayDuration={300}>
        <div className="grid grid-cols-3 gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => dispatch({ type: 'UNDO' })} disabled={historyIndex <= 0 || isSolved}>
                  <Undo className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Undo</p></TooltipContent>
            </Tooltip>
             <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => dispatch({ type: 'REDO' })} disabled={historyIndex >= history.length - 1 || isSolved}>
                  <Redo className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Redo</p></TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => dispatch({ type: 'RESET_GAME' })} disabled={isSolved}>
                  <RefreshCw className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Reset</p></TooltipContent>
            </Tooltip>
        </div>
        </TooltipProvider>

        <div className="flex items-center justify-between p-2 bg-muted rounded-md">
          <Label htmlFor="conflict-feedback" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span>Conflict Hint</span>
          </Label>
          <Switch
            id="conflict-feedback"
            checked={isConflictFeedbackOn}
            onCheckedChange={() => dispatch({ type: 'TOGGLE_CONFLICT_FEEDBACK' })}
          />
        </div>

        <Button onClick={startNewGame}>New Puzzle</Button>
      </CardContent>
    </Card>
  );
}
