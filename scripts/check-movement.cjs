const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    for (const denyCapture of [true, false]) {
      const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      if (denyCapture) await page.addInitScript(() => {
        HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(
          new DOMException('Mouse capture denied', 'NotAllowedError'));
      });
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5173/');
      await page.click('#begin');
      await page.keyboard.down('ShiftLeft');
      await page.keyboard.down('KeyW');
      await page.waitForFunction(() => document.querySelector('#zone').textContent.includes('MEDICAL BAY'), null, { timeout: 30000 });
      await page.keyboard.up('KeyW');
      await page.keyboard.up('ShiftLeft');
      await page.keyboard.press('KeyI');
      assert.equal(await page.locator('#inventory').isVisible(), true);
      assert.equal(await page.locator('.slot').count(), 32);
      await page.keyboard.press('KeyI');
      assert.equal(await page.locator('#inventory').isHidden(), true);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.querySelector('#controlStatus').textContent.includes('PAUSED'));
      const zone = await page.locator('#zone').textContent();
      await page.keyboard.down('KeyW');
      await page.waitForTimeout(1200);
      await page.keyboard.up('KeyW');
      assert.equal(await page.locator('#zone').textContent(), zone);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#controlStatus').textContent.includes('PAUSED'));
      await page.keyboard.down('KeyW');
      await page.keyboard.down('ShiftLeft');
      await page.waitForFunction(() => document.querySelector('#zone').textContent.includes('WEAPON CACHE'), null, { timeout: 30000 });
      await page.keyboard.up('KeyW');
      await page.keyboard.up('ShiftLeft');
      assert.deepEqual(errors, []);
      console.log(`PASS: ${denyCapture ? 'denied' : 'normal'} capture: traverse two rooms, inventory, pause/resume, no page errors`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
