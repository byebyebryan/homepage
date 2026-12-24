// Use the real production origins, but intercept every request before the network.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const root = 'https://byebyebryan.com/';
const book = 'https://yupu.byebyebryan.com/';
const collector = 'https://yupu-events.byebyebryan.com/api/event';

async function visit(browser, selector, privacy) {
  const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  const counts = [];
  if (privacy) await context.addInitScript(key => {
    Object.defineProperty(navigator, key, { value: key === 'doNotTrack' ? '1' : true });
  }, privacy);
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === collector) {
      counts.push([request.method(), request.postData(), request.headers().referer, request.headers().cookie]);
      return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    if (request.isNavigationRequest() && !url.href.startsWith(root)) {
      return route.fulfill({ contentType: 'text/html', body: '<title>Destination</title>' });
    }
    if (url.href.startsWith(root) && ['/index.html', '/counts.js'].includes(url.pathname)) {
      return route.fulfill({ path: path.join(__dirname, '../docs', url.pathname) });
    }
    return route.abort();
  });
  try {
    const page = await context.newPage();
    await page.goto(root + 'index.html?private=example#main');
    assert.equal(await page.locator('meta[name=referrer]').getAttribute('content'), 'no-referrer');
    assert.equal(await page.locator('a[referrerpolicy="strict-origin"]').count(), privacy ? 0 : 2);
    const link = page.locator(selector);
    const code = await link.getAttribute('data-count');
    const href = await link.getAttribute('href');
    await Promise.all([page.waitForURL(href), link.click()]);
    assert.equal(await page.evaluate(() => document.referrer), href === book && !privacy ? root : '');
    assert.deepEqual(counts, privacy ? [] : ['root', code].map(value => ['POST', value, undefined, undefined]));
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9' } });
  try {
    for (const link of ['.jacket', '.action[data-count="to-yupu"]', '.engineer']) await visit(browser, link);
    for (const signal of ['globalPrivacyControl', 'doNotTrack']) await visit(browser, '.jacket', signal);
    console.log('Book links, unrelated link, counter payloads, GPC and DNT passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
