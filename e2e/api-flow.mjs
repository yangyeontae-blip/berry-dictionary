// UI contract test with explicitly mocked API data. This does not verify the live API.
import {chromium} from '../../math/node_modules/@playwright/test/index.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base = process.argv[2] || 'http://127.0.0.1:4180/';
const out = process.argv[3];
if (out) await mkdir(out, {recursive: true});
const browser = await chromium.launch({channel: 'chrome'});
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({viewport: {width, height: 900}});
    let mode = 'ok';
    const queries = [];
    await page.route('**/api/stdict?*', async route => {
      const q = new URL(route.request().url()).searchParams.get('q');
      if (!q) return route.fulfill({json: {on: true}});
      queries.push(q);
      if (mode === 'failure') return route.fulfill({status: 502, json: {error: 'upstream'}});
      if (mode === 'empty') return route.fulfill({json: {items: []}});
      const rows = await page.evaluate(q => window.__dict.same(q).map(r => ({w: r.w, n: r.n, p: r.p, d: `테스트 API 뜻풀이: ${q}`})), q);
      await route.fulfill({json: {items: rows}});
    });
    await page.goto(base); await page.waitForSelector('.book');
    await page.waitForFunction(() => document.querySelector('.today-source')?.textContent.includes('표준국어대사전 API'));
    assert.match(await page.textContent('.today-def'), /테스트 API 뜻풀이/);
    if (out) await page.screenshot({path: `${out}/api-mock-${width}-today.png`, fullPage: true});
    await page.fill('#q', '나무'); await page.locator('.search button').click();
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('테스트 API 뜻풀이: 나무'));
    assert.equal(await page.inputValue('#q'), '나무');
    assert.match(await page.textContent('.api-results'), /출처 · 국립국어원 표준국어대사전 API/);
    if (out) await page.screenshot({path: `${out}/api-mock-${width}-search.png`, fullPage: true});
    await page.fill('#q', '먹었어요'); await page.locator('.search button').click();
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('테스트 API 뜻풀이: 먹다'));
    assert.ok(queries.includes('먹다'));
    mode = 'failure';
    await page.fill('#q', '바다'); await page.locator('.search button').click();
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('연결하지 못했어요'));
    assert.ok(await page.locator('.result-list .row').count());
    assert.ok(!(await page.textContent('.api-results')).includes('찾지 못했어요'));
    mode = 'empty';
    await page.fill('#q', '없는낱말'); await page.locator('.search button').click();
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('온라인 사전에서도 찾지 못했어요'));
    mode = 'failure'; await page.reload();
    await page.waitForFunction(() => document.querySelector('.today-source')?.textContent.includes('불러오지 못했어요'));
    assert.ok(!(await page.textContent('.today-def')).includes('테스트 API'));
    await page.locator('.view-toggle').click(); await page.waitForSelector('dialog[open]');
    const small = await page.locator('dialog').evaluate(el => [...el.querySelectorAll('*')].filter(e => e.checkVisibility() && [...e.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 18).map(e => e.textContent));
    assert.deepEqual(small, []);
    await page.close();
    console.log(`${width}px API UI contract passed (mock responses)`);
  }
} finally { await browser.close(); }
