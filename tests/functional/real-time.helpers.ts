import { expect, type Page, type TestInfo } from '@playwright/test';
import { openStable, start, board } from '../../helpers/questlab.helpers';
import { attachJSON, capture } from '../accessibility/a11y.helpers';

export async function realTimeContext(page: Page, info: TestInfo) {
  const {baseURL,viewport,userAgent,deviceScaleFactor,isMobile,hasTouch}=info.project.use;
  return page.context().browser()!.newContext({baseURL,viewport,userAgent,deviceScaleFactor,isMobile,hasTouch});
}

export async function timerValue(page: Page) {
  return Number((await page.getByTestId('stat-timer').innerText()).replace('s',''));
}

export async function sampleCountdown(page: Page, info: TestInfo, name: string, paused = false) {
  const initial=await timerValue(page), began=Date.now(), samples=[];
  for (let second=0; second<5; second++) {
    await page.waitForTimeout(1050); // The workbook explicitly requires elapsed wall-clock observation.
    const current=await timerValue(page), elapsed=(Date.now()-began)/1000;
    samples.push({elapsed,current});
    expect(Math.abs(initial-current-(paused?0:elapsed)),`${name}: at most one second display-sampling tolerance`).toBeLessThanOrEqual(paused?0:1);
  }
  await attachJSON(info,name,{initial,samples,clock:'real wall clock; no page.clock installed'});
}

export async function realTimerCase(page: Page, info: TestInfo, mode: 'start' | 'paused' | 'cycles') {
  // Clock emulation is context-wide. Isolate real time in a separate context,
  // preserving the original virtual-clock assertions and project device options.
  const context=await realTimeContext(page,info), real=await context.newPage();
  try {
    await openStable(real);
    await expect(real.getByTestId('stat-timer')).toHaveText('120s');
    await start(real); const before=await board(real);
    if (mode==='paused') await real.getByTestId('btn-pause-game').click();
    if (mode==='cycles') for (let i=0;i<3;i++) {
      await real.getByTestId('btn-pause-game').click();
      await expect(real.getByTestId('game-state-pill')).toHaveText('PAUSED');
      await real.getByTestId('overlay-resume-btn').click();
      await expect(real.getByTestId('game-state-pill')).toHaveText('PLAYING');
    }
    await sampleCountdown(real,info,`wall-clock-${mode}`,mode==='paused');
    expect(await board(real)).toEqual(before);
    await expect(real.getByTestId('stat-moves')).toHaveText('0');
    await expect(real.getByTestId('game-state-pill')).toHaveText(mode==='paused'?'PAUSED':'PLAYING');
  } finally { await capture(real,info,`wall-clock-${mode}`); await context.close(); }
}
