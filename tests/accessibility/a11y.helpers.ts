import { expect, type Page, type Locator, type TestInfo } from '@playwright/test';

export async function keyboardTo(page: Page, locator: Locator, reverse = false) {
  for (let step = 0; step < 80; step++) {
    if (await locator.evaluate(el => el === document.activeElement)) return;
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
  }
  throw new Error('Keyboard traversal could not reach the requested control');
}

export async function capture(page: Page, info: TestInfo, name: string, locator?: Locator) {
  const path = info.outputPath(`${name}.png`);
  if (locator) await locator.screenshot({ path });
  else await page.screenshot({ path, fullPage: true });
  await info.attach(name, { path, contentType: 'image/png' });
}

export async function attachJSON(info: TestInfo, name: string, data: unknown) {
  await info.attach(name, { body: Buffer.from(JSON.stringify(data, null, 2)), contentType: 'application/json' });
}

export async function tabAudit(page: Page, reverse = false) {
  const expected = await page.locator('button,a[href],input,textarea,select,[tabindex]').evaluateAll(elements =>
    elements.filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' &&
      !(el as HTMLButtonElement).disabled && (el as HTMLElement).tabIndex >= 0)
      .map(el => ({ key: el.getAttribute('data-testid') || el.id || `dom:${elements.indexOf(el)}`,
        border: getComputedStyle(el).borderColor, shadow: getComputedStyle(el).boxShadow })));
  expect(expected.length).toBeGreaterThan(10);
  expect(expected.every(item => !!item.key), 'Every audited control needs a stable source identifier').toBe(true);
  const samples = [];
  for (let step = 0; step < expected.length * 2 + 2; step++) {
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab');
    samples.push(await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const controls = Array.from(document.querySelectorAll('button,a[href],input,textarea,select,[tabindex]'));
      const s = getComputedStyle(el);
      return { key: el.getAttribute('data-testid') || el.id || `dom:${controls.indexOf(el)}`, tag: el.tagName,
        outline: s.outlineStyle, outlineWidth: parseFloat(s.outlineWidth), outlineColor: s.outlineColor,
        shadow: s.boxShadow, border: s.borderColor, focusVisible: el.matches(':focus-visible') };
    }));
  }
  return { expected, samples };
}

export async function productAccessibility(page: Page, controls: { id: string; product: string }[]) {
  const session = await page.context().newCDPSession(page);
  try {
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    const { root } = await session.send('DOM.getDocument', { depth: 0 });
    const byId = new Map(nodes.map(n => [n.nodeId, n]));
    const results = [];
    for (const control of controls) {
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId,
        selector: `[data-testid="${control.id}"]` });
      const { node } = await session.send('DOM.describeNode', { nodeId });
      const ax = nodes.find(n => n.backendDOMNodeId === node.backendNodeId)!;
      expect(ax, `Chromium accessibility node for ${control.id}`).toBeTruthy();
      const groups = [];
      let parent = ax.parentId ? byId.get(ax.parentId) : undefined;
      while (parent) {
        if (['group','region','form','listitem'].includes(String(parent.role?.value))) {
          groups.push({ role: parent.role?.value, name: String(parent.name?.value || '') });
        }
        parent = parent.parentId ? byId.get(parent.parentId) : undefined;
      }
      results.push({ ...control, name: String(ax.name?.value || ''), role: ax.role?.value, groups });
    }
    return results;
  } finally { await session.detach(); }
}

// WCAG relative luminance, using computed foreground and composited solid
// ancestor backgrounds. No pixel sampling, gradients or full-page audit claim.
export async function textContrast(locator: Locator) {
  // Sample the authored endpoint color, rather than an in-flight hover/focus
  // transition. This does not alter page styles or lower the contrast threshold.
  await locator.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
  return locator.evaluate(el => {
    function rgba(value: string): number[] {
      if (!/^rgba?\(/.test(value)) throw new Error(`Unsupported computed color: ${value}`);
      const values = value.match(/[\d.]+/g)!.map(Number);
      return [values[0], values[1], values[2], values[3] ?? 1];
    }
    function blend(front: number[], back: number[]) {
      return [0,1,2].map(i => front[i] * front[3] + back[i] * (1-front[3])).concat(1);
    }
    function background(node: Element | null): number[] {
      if (!node) return [255,255,255,1];
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none' || Number(style.opacity) !== 1) {
        throw new Error('Selected contrast sample requires solid backgrounds and full opacity');
      }
      const color = rgba(style.backgroundColor);
      return color[3] === 1 ? color : blend(color, background(node.parentElement));
    }
    function luminance(color: number[]) {
      const channels = color.slice(0,3).map(c => c/255).map(c => c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055) ** 2.4);
      return channels[0]*0.2126 + channels[1]*0.7152 + channels[2]*0.0722;
    }
    const style = getComputedStyle(el);
    const bg = background(el); const fg = blend(rgba(style.color), bg);
    const values = [luminance(fg), luminance(bg)].sort((a,b) => b-a);
    const fontSize = parseFloat(style.fontSize); const weight = Number(style.fontWeight);
    return { text: el.textContent?.trim(), foreground: style.color, background: bg,
      fontSize, weight, ratio: (values[0]+0.05)/(values[1]+0.05),
      threshold: fontSize >= 24 || fontSize >= 18.6666666667 && weight >= 700 ? 3 : 4.5 };
  });
}
