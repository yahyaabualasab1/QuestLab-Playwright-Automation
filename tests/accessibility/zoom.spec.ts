import { test, expect } from '@playwright/test';
import { openStable, shop, add, coupon, products, totals, coins } from '../../helpers/questlab.helpers';
import { capture, attachJSON } from './a11y.helpers';

test('PS-S12-TC-008 - measure actual browser zoom capability and verify explicitly limited reflow coverage',
  { tag: '@a11y' }, async ({ page }, info) => {
    await page.setViewportSize({width:1280,height:800}); await openStable(page); await shop(page);
    for(const p of products) await add(page,p.id);
    await coupon(page,'QUEST10'); await coupon(page,'SAVE20'); await totals(page,240,30,210);
    const metrics=()=>page.evaluate(()=>({width:innerWidth,dpr:devicePixelRatio,visualScale:visualViewport?.scale}));
    const before=await metrics();
    await page.keyboard.press('Control+0');
    for(let i=0;i<5;i++)await page.keyboard.press('Control+Equal');
    const after=await metrics();
    const actual200=Math.abs(after.dpr/before.dpr-2)<0.02 && Math.abs(after.width-before.width/2)<=2;
    if(!actual200) {
      info.annotations.push({type:'limitation',description:'Actual 200% browser zoom was not established; 640px viewport reflow is partial coverage only.'});
      await page.setViewportSize({width:640,height:800});
    }
    await attachJSON(info,'browser-zoom-capability',{before,after,actual200,fallback:actual200?null:'640px viewport resize, not browser zoom'});
    for(const id of ['checkout-btn','coupon-input','apply-coupon-btn']) {
      const control=page.getByTestId(id); await control.scrollIntoViewIfNeeded(); await expect(control).toBeInViewport();
      const box=await control.boundingBox(); const width=await page.evaluate(()=>innerWidth);
      expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.x+box!.width).toBeLessThanOrEqual(width+1);
    }
    await page.getByTestId('checkout-btn').click(); await coins(page,40); await totals(page,0);
    await capture(page,info,'zoom-capability-and-reflow');
    await page.keyboard.press('Control+0'); await page.setViewportSize({width:1280,height:800});
  });
