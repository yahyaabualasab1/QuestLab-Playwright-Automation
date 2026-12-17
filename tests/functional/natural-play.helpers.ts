import { expect, type Page, type TestInfo } from '@playwright/test';
import { board, readGame } from '../../helpers/questlab.helpers';
import { attachJSON } from '../accessibility/a11y.helpers';

export const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];

// Independent 2048 projection for choosing keyboard moves and computing merge
// points. These arrays are hypothetical; nothing is written into the application.
export function project(grid: number[], direction: number) {
  const result = Array<number>(16).fill(0); let points = 0;
  for (let i = 0; i < 4; i++) {
    const indices = Array.from({ length: 4 }, (_, j) => direction === 0 ? i*4+j :
      direction === 1 ? j*4+i : direction === 2 ? i*4+3-j : (3-j)*4+i);
    const values = indices.map(k => grid[k]).filter(Boolean), merged: number[] = [];
    for (let j = 0; j < values.length; j++) {
      let value = values[j];
      if (value === values[j+1]) { value *= 2; points += value; j++; }
      merged.push(value);
    }
    indices.forEach((k,j) => result[k] = merged[j] || 0);
  }
  return { grid: result, points, changed: result.some((v,i) => v !== grid[i]) };
}

// Predict the application's documented seed-42 spawns for lookahead only.
// The existing openStable helper enables this supported mode through the UI.
function forecast(grid: number[], seed: number) {
  grid = [...grid]; const empty = grid.flatMap((v,i) => v ? [] : [i]);
  seed = (seed*1664525+1013904223) >>> 0;
  const index = empty[Math.floor(seed/4294967296*empty.length)];
  seed = (seed*1664525+1013904223) >>> 0;
  grid[index] = seed/4294967296 < .85 ? 2 : 4;
  return { grid, seed };
}

const snake = [0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12];
function positionValue(grid: number[]) {
  let best = -Infinity;
  for (let rotation = 0; rotation < 8; rotation++) {
    const path = snake.map(k => {
      let x = k%4, y = k>>2;
      if (rotation&1) x=3-x; if (rotation&2) y=3-y;
      return rotation&4 ? x*4+y : y*4+x;
    });
    best = Math.max(best, path.reduce((sum,k,i) => sum+grid[k]*Math.pow(.55,i),0));
  }
  return best + grid.filter(v => !v).length*8;
}

function choose(grid: number[], seed: number, depth = 5): number {
  function search(g: number[], s: number, remaining: number): number {
    if (!remaining) return positionValue(g);
    let best = -1e10;
    for (let d=0; d<4; d++) {
      const move=project(g,d); if (!move.changed) continue;
      const next=forecast(move.grid,s);
      best=Math.max(best,search(next.grid,next.seed,remaining-1));
    }
    return best;
  }
  let direction=-1, best=-Infinity;
  for (let d=0; d<4; d++) {
    const move=project(grid,d); if (!move.changed) continue;
    const next=forecast(move.grid,seed), value=search(next.grid,next.seed,depth-1);
    if (value>best) { best=value; direction=d; }
  }
  return direction;
}

export async function naturalPlay(page: Page, info: TestInfo, goal: 'milestone' | 'life-loss') {
  let predicted=forecast(Array(16).fill(0),42);
  predicted=forecast(predicted.grid,predicted.seed);
  const records: unknown[]=[]; const began=Date.now();
  try {
    for (let step=0; step<1600; step++) {
      const game=await readGame(page), grid=await board(page);
      if (goal==='milestone' ? grid.includes(2048) : game.lives===2) return game;
      expect(game.status,`Natural ${goal} prerequisite: game must still be playing`).toBe('PLAYING');
      let direction: number;
      if (goal==='milestone') {
        expect(grid,'Observed UI board must match forecast; never inject a replacement').toEqual(predicted.grid);
        direction=choose(grid,predicted.seed);
      } else {
        direction=Array.from({length:4},(_,i)=>(step+i)%4).find(d=>project(grid,d).changed) ?? -1;
      }
      expect(direction,'Natural gameplay requires a legal move').toBeGreaterThanOrEqual(0);
      const projection=project(grid,direction);
      await page.keyboard.press(keys[direction]);
      const after=await readGame(page);
      expect(after.moves).toBe(game.moves+1);
      expect(after.score).toBe(game.score+projection.points);
      records.push({step:step+1,key:keys[direction],before:grid,after:after.grid,
        score:after.score,lives:after.lives,timeLeft:after.timeLeft,elapsedMs:Date.now()-began});
      if (goal==='milestone') predicted=forecast(projection.grid,predicted.seed);
    }
    throw new Error(`Natural ${goal} prerequisite not reached within 1600 legal moves`);
  } finally {
    await attachJSON(info,`natural-${goal}-keyboard-transcript`,{goal,elapsedMs:Date.now()-began,records});
  }
}
