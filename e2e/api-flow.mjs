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
      const rows = await page.evaluate(q => { const s = window.__dict.same(q); return s.length ? s.map(r => ({w: r.w, n: r.n, p: r.p, d: `테스트 API 뜻풀이: ${q}`})) : [{w: q, n: 0, p: '명사', d: `테스트 API 뜻풀이: ${q}`}]; }, q);
      await route.fulfill({json: {items: rows}});
    });
    await page.goto(base); await page.waitForSelector('.book');
    // 12/4 정책: 기본 뜻과 겹치지 않는 API 뜻(같은 소리 다른 낱말)은 오늘의 낱말에 쓰지 않는다
    await page.waitForFunction(() => /한국어기초사전|표준국어대사전 API/.test(document.querySelector('.today-source')?.textContent ?? '') && !document.querySelector('.today-source')?.textContent.includes('찾는 중'));
    await page.waitForTimeout(800);
    assert.ok(!(await page.textContent('.today-def')).includes('테스트 API 뜻풀이'));
    if (out) await page.screenshot({path: `${out}/api-mock-${width}-today.png`, fullPage: true});
    await page.fill('#q', '나무');
    // 기본 자료에 있는 낱말은 3학년용 기본 뜻만
    await page.waitForSelector('.result-list .row'); await page.waitForTimeout(800);
    assert.equal(await page.inputValue('#q'), '나무');
    assert.ok(!((await page.textContent('.api-results')) ?? '').includes('테스트 API'));
    // 기본 자료에 없는 낱말은 온라인 사전에서
    await page.fill('#q', '뭉게낱말');
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('테스트 API 뜻풀이: 뭉게낱말'));
    assert.match(await page.textContent('.api-results'), /출처 · 국립국어원 표준국어대사전 API/);
    if (out) await page.screenshot({path: `${out}/api-mock-${width}-search.png`, fullPage: true});
    mode = 'failure';
    await page.fill('#q', '뀹뀹');
    await page.waitForFunction(() => document.querySelector('.api-results')?.textContent.includes('연결하지 못했어요'));
    assert.ok(!(await page.textContent('.api-results')).includes('찾지 못했어요'));
    mode = 'empty';
    await page.fill('#q', '뀻뀻');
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
