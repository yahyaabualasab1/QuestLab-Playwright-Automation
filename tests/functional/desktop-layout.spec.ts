import { test, expect, type Locator } from '@playwright/test';
import { openStable, start, shop, add, coupon, products, totals } from '../../helpers/questlab.helpers';
import { withinWidth, geometry } from '../mobile/mobile.helpers';
import { capture, attachJSON } from '../accessibility/a11y.helpers';

async function readableWithin(container: Locator) {
  const observations=await container.evaluate(el => {
    const bounds=el.getBoundingClientRect(), walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), texts=[];
    while (walker.nextNode()) {
      const node=walker.currentNode;
      if (!node.textContent?.trim() || !(node.parentElement?.getClientRects().length)) continue;
      const range=document.createRange(); range.selectNodeContents(node);
      for (const r of Array.from(range.getClientRects())) texts.push({text:node.textContent.trim(),
        left:r.left-bounds.left,right:r.right-bounds.left,top:r.top-bounds.top,bottom:r.bottom-bounds.top});
    }
    return {width:bounds.width,height:bounds.height,texts};
  });
  expect(observations.texts.length).toBeGreaterThan(0);
  for (const text of observations.texts) {
    expect.soft(text.left,`${text.text}: left clipping`).toBeGreaterThanOrEqual(-1);
    expect.soft(text.right,`${text.text}: right clipping`).toBeLessThanOrEqual(observations.width+1);
    expect.soft(text.top,`${text.text}: top clipping`).toBeGreaterThanOrEqual(-1);
    expect.soft(text.bottom,`${text.text}: bottom clipping`).toBeLessThanOrEqual(observations.height+1);
  }
  return observations;
}

async function separateSiblings(container: Locator) {
  const rects=await container.locator(':scope > *').evaluateAll(elements=>elements.filter(e=>e.getClientRects().length).map(e=>{
    const r=e.getBoundingClientRect(); return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
  }));
  for (let a=0;a<rects.length;a++) for(let b=a+1;b<rects.length;b++) {
    const x=Math.min(rects[a].right,rects[b].right)-Math.max(rects[a].left,rects[b].left);
    const y=Math.min(rects[a].bottom,rects[b].bottom)-Math.max(rects[a].top,rects[b].top);
    expect.soft(x>1 && y>1,'Distinct sibling regions must not overlap').toBe(false);
  }
  return rects;
}

test.beforeEach(async ({page})=>{await page.setViewportSize({width:1280,height:800});await openStable(page);});

test('GA-S19-TC-001 - desktop Grid Arena has a square board, readable statistics and separated usable controls', async ({page},info)=>{
  await start(page); await page.getByTestId('btn-pause-game').click();
  const wrapper=page.locator('#grid-wrapper'), r=await geometry(wrapper);
  expect(Math.abs(r.width-r.height)).toBeLessThanOrEqual(1);
  const metrics=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);
  const regions=await separateSiblings(page.getByTestId('view-game'));
  const observations=[];
  for (const id of ['stat-score','stat-timer','stat-moves','stat-lives','stat-boost',
    'btn-new-game','btn-pause-game','btn-undo-move','dpad-up','dpad-left','dpad-down','dpad-right']) {
    const control=page.getByTestId(id); await withinWidth(control,1280);
    observations.push({id,...await readableWithin(control)});
  }
  await wrapper.scrollIntoViewIfNeeded(); await expect(wrapper).toBeInViewport();
  await capture(page,info,'desktop-grid-layout');
  await attachJSON(info,'desktop-grid-geometry',{board:r,metrics,regions,observations});
});

test('PS-S12-TC-001 - desktop mixed cart and coupons keep text, quantity controls and checkout unclipped', async ({page},info)=>{
  await shop(page); const observations=[];
  for(const p of products) await add(page,p.id);
  await coupon(page,'QUEST10'); await coupon(page,'SAVE20'); await totals(page,240,30,210);
  for(const p of products) {
    for(const prefix of ['shop-item','cart-row']) {
      const item=page.getByTestId(`${prefix}-${p.id}`); await item.scrollIntoViewIfNeeded();
      await withinWidth(item,1280); observations.push({id:`${prefix}-${p.id}`,...await readableWithin(item)});
      await separateSiblings(item);
    }
    for(const id of [`add-to-cart-${p.id}`,`qty-dec-${p.id}`,`qty-inc-${p.id}`]) {
      await page.getByTestId(id).click({trial:true});
    }
    await expect(page.getByTestId(`qty-val-${p.id}`)).toHaveText('1');
    await expect(page.getByTestId(`shop-item-${p.id}`)).toContainText(p.name);
    await expect(page.getByTestId(`shop-item-${p.id}`)).toContainText(`${p.price} Coins`);
  }
  for(const id of ['coupon-input','apply-coupon-btn','cart-subtotal','cart-discount','cart-total','checkout-btn']) {
    const control=page.getByTestId(id); await control.scrollIntoViewIfNeeded(); await withinWidth(control,1280);
    await expect(control).toBeInViewport();
    if(id!=='coupon-input') observations.push({id,...await readableWithin(control)});
  }
  await page.getByTestId('checkout-btn').click({trial:true});
  const metrics=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);
  await capture(page,info,'desktop-shop-layout'); await attachJSON(info,'desktop-shop-readability',{metrics,observations});
});
