// Run against the static preview server described in the README.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8000/';
const moving = '.previewing, .motion-layer';

async function desktop(browser) {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  const requests = [];
  page.on('request', request => {
    if (/\.(gif|mp4)$/.test(request.url())) requests.push(request.url());
  });
  await page.goto(url);
  assert.deepEqual(requests, []);
  const board = page.locator('.board');
  const visibleMoves = count => page.waitForFunction(expected =>
    [...document.querySelectorAll('.board use')].slice(1)
      .filter(stone => getComputedStyle(stone).opacity === '1').length === expected, count);
  await page.locator('#game-name').hover();
  for (const count of [0, 1, 2, 3]) await visibleMoves(count);
  const replay = page.locator('.pastime .action').first();
  assert.equal(await board.getAttribute('href'), await replay.getAttribute('href'));

  await page.locator('#watch-name').hover();
  await page.waitForSelector('.face .motion-layer');
  assert.equal(await page.locator(moving).count(), 1);
  await page.locator('.ocean').hover();
  await page.waitForFunction(() => document.querySelector('.ocean video')?.ended);
  assert.equal(await page.locator(moving).count(), 1);
  await page.mouse.move(0, 0);
  await page.waitForSelector(moving, { state: 'detached' });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const before = requests.length;
  await page.locator('.face').hover();
  await page.waitForTimeout(400);
  assert.equal(await page.locator(moving).count(), 0);
  assert.equal(requests.length, before);
  await page.close();
}

async function phone(browser) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
    reducedMotion: 'no-preference'
  });
  await page.goto(url);
  const centre = selector => page.locator(selector).evaluate(element =>
    element.scrollIntoView({ block: 'center' }));
  for (const [card, preview] of [
    ['.board', '.previewing .board'],
    ['.face', '.face .motion-layer'],
    ['.ocean', '.ocean video']
  ]) {
    await centre(card);
    await page.waitForSelector(preview);
    assert.equal(await page.locator(moving).count(), 1);
    if (card === '.ocean') {
      await page.waitForFunction(() => document.querySelector('video')?.currentTime > 2);
    }
    await page.waitForSelector(moving, { state: 'detached' });
  }
  await centre('.face');
  await page.waitForTimeout(600);
  assert.equal(await page.locator(moving).count(), 0);
  const watch = await page.locator('.face').evaluate(link => link.href);
  await page.locator('.face').tap();
  await page.waitForURL(watch);
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await desktop(browser);
    await phone(browser);
    console.log('Homepage previews passed');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
