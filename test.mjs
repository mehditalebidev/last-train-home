import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

test('the journey, passenger stories, rain, drawing, audio, and mobile layout work', async () => {
  const server = spawn('python3', ['-m', 'http.server', '4174', '--bind', '127.0.0.1', '--directory', 'public'], { stdio: 'ignore' });
  let browser;
  try {
    const url = 'http://127.0.0.1:4174';
    for (let attempt = 0; ; attempt++) {
      try { await fetch(url); break; } catch (error) {
        if (attempt === 30) throw error;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    await page.goto(url);
    assert.match(await page.locator('#story-text').innerText(), /eleven years/);
    await page.clock.runFor(50_100);
    assert.match(await page.locator('#announcement').innerText(), /This is Marlow/);
    await page.click('#pause');
    await page.clock.runFor(60_000);
    assert.match(await page.locator('#announcement').innerText(), /This is Marlow/);
    await page.click('[data-seat="1"]');
    assert.match(await page.locator('#passenger-detail').innerText(), /Theo/);
    assert.match(await page.locator('#story-text').innerText(), /hands stopped shaking/);
    await page.click('#next-stop');
    assert.match(await page.locator('#city-photo').getAttribute('class'), /forest/);
    for (let i = 0; i < 3; i++) await page.click('#next-stop');
    assert.equal(await page.locator('#travel-status').innerText(), 'YOU’VE ARRIVED');
    assert.match(await page.locator('#story-text').innerText(), /paper bags of chips/);
    await page.click('[data-seat="2"]');
    assert.match(await page.locator('#story-text').innerText(), /two cups for Sunday/);
    await page.click('#next-stop');
    assert.match(await page.locator('#fragment-count').innerText(), /01/);
    await page.locator('#rain').fill('0');
    await page.locator('#rain').dispatchEvent('input');
    assert.equal(await page.locator('#rain-description').innerText(), 'Still');
    const pixels = () => page.locator('#condensation').evaluate(canvas => {
      const ctx = canvas.getContext('2d');
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data.reduce((sum, value, i) => sum + (i % 4 === 3 ? value : 0), 0);
    });
    const before = await pixels();
    await page.click('#heart-button');
    assert.ok(await pixels() < before, 'Drawing must actually remove condensation');
    await page.click('#clear-glass');
    assert.equal(await pixels(), before);
    const bounds = await page.locator('#condensation').boundingBox();
    await page.mouse.move(bounds.x + 80, bounds.y + 150);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 180, bounds.y + 200, { steps: 10 });
    await page.mouse.up();
    assert.ok(await pixels() < before, 'Pointer drawing must wipe the glass');
    await page.click('#sound-toggle');
    assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'), 'true');
    await page.click('#sound-toggle');
    assert.equal(await page.locator('#sound-toggle').getAttribute('aria-pressed'), 'false');
    await page.click('#about-button');
    assert.ok(await page.locator('dialog').evaluate(dialog => dialog.open));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog').evaluate(dialog => dialog.open), false);
    await page.screenshot({ path: '/tmp/opencode/last-train-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.runFor(100);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobile must not overflow');
    await page.screenshot({ path: '/tmp/opencode/last-train-mobile.png', fullPage: true });
    await page.reload();
    assert.match(await page.locator('#passenger-detail').innerText(), /Arthur/);
    assert.equal(await page.locator('#rain').inputValue(), '0');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#next-stop');
    assert.match(await page.locator('#fragment-count').innerText(), /02/);
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.kill();
  }
});
