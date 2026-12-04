// node e2e/layout.mjs <output-directory> [before|after] [base-url]
import {chromium} from '../../math/node_modules/@playwright/test/index.mjs';
import {mkdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out = process.argv[2], phase = process.argv[3] || 'after';
const base = process.argv[4] || 'http://127.0.0.1:4180/';
await mkdir(out, {recursive: true});
const browser = await chromium.launch({channel: 'chrome'});
const results = [], errors = [];
try {
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion: 'reduce'});
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base); await page.waitForSelector('.book');
    const word = await page.evaluate(() => window.__dict.same('다정하다')[0].k);
    const routes = ['', 'search', `w/${word}`, 'hunt', 'read', 'play', 'play/sort', 'play/order', 'play/pair-a', 'play/pair-s', 'play/honor', 'play/clue', 'play/clue-make', 'play/wrap', 'pouch', 'teacher', 'unit5', 'unit5/1', 'book', 'chart', 'stories', 'mydict', 'team'];
    if (phase === 'after') routes.push('browse/ㄱ', 'play/sort-tb', 'play/sort-my', 'play/open', ...['2', '3', '5', '7', '9', '11', '13'].map(id => 'unit5/' + id));
    for (const route of routes) {
      await page.goto(base + (route === 'search' ? '' : '#' + route));
      await page.waitForSelector('.book');
      if (route === 'search') { await page.fill('#q', '먹었어요'); await page.waitForSelector('.hint-card'); }
      if (route.startsWith('w/')) { await page.waitForSelector('.word-card'); await page.click('[data-guess]'); }
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
      await page.waitForTimeout(200);
      const scan = () => page.evaluate(() => {
        const clip = (rect, el) => {
          let r = {left: Math.max(0, rect.left), top: Math.max(0, rect.top), right: Math.min(innerWidth, rect.right), bottom: Math.min(innerHeight, rect.bottom)};
          for (let p = el.parentElement; p; p = p.parentElement) {
            const s = getComputedStyle(p);
            if (/hidden|auto|scroll|clip/.test(s.overflow + s.overflowX + s.overflowY)) {
              const b = p.getBoundingClientRect(); r = {left: Math.max(r.left, b.left), top: Math.max(r.top, b.top), right: Math.min(r.right, b.right), bottom: Math.min(r.bottom, b.bottom)};
            }
          }
          return r.right > r.left && r.bottom > r.top ? r : null;
        };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), texts = [];
        while (walker.nextNode()) {
          const n = walker.currentNode, el = n.parentElement;
          if (!n.textContent.trim() || el.closest('script,style,.sr,[hidden]') || !el.checkVisibility()) continue;
          const range = document.createRange(); range.selectNodeContents(n);
          for (const rect of range.getClientRects()) { const r = clip(rect, el); if (r) texts.push({text: n.textContent.trim().slice(0, 55), r, font: parseFloat(getComputedStyle(el).fontSize)}); }
        }
        const overlaps = [];
        for (const img of document.querySelectorAll('img:not(.sign-art)')) {
          if (!img.checkVisibility()) continue;
          const r = clip(img.getBoundingClientRect(), img); if (!r) continue;
          for (const t of texts) {
            if (Math.min(r.right, t.r.right) - Math.max(r.left, t.r.left) > 1 && Math.min(r.bottom, t.r.bottom) - Math.max(r.top, t.r.top) > 1) overlaps.push({image: img.className, text: t.text});
          }
        }
        return {overlaps, smallText: texts.filter(t => t.font < 18).map(({text, font}) => ({text, font})), overflow: document.documentElement.scrollWidth > innerWidth};
      });
      const scans = [await scan()];
      await page.screenshot({path: `${out}/${phase}-${width}-${route.replaceAll('/', '-') || 'home'}.png`, fullPage: true});
      const steps = await page.evaluate(() => Math.max(2, Math.ceil(Math.max(document.documentElement.scrollHeight - innerHeight, ...[...document.querySelectorAll('.page')].map(el => el.scrollHeight - el.clientHeight)) / (innerHeight * 0.75))));
      for (let step = 1; step <= steps; step++) {
        const part = step / steps;
        await page.evaluate(part => { for (const el of document.querySelectorAll('.page')) el.scrollTop = (el.scrollHeight - el.clientHeight) * part; window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * part); }, part);
        scans.push(await scan());
      }
      const unique = key => [...new Map(scans.flatMap(s => s[key]).map(x => [JSON.stringify(x), x])).values()];
      results.push({width, route: route || 'home', overlaps: unique('overlaps'), smallText: unique('smallText'), overflow: scans.some(s => s.overflow)});
    }
    await page.close();
  }
} finally { await browser.close(); }
await writeFile(`${out}/${phase}-layout.json`, JSON.stringify({results, errors}, null, 2));
const failures = results.filter(r => r.overlaps.length || r.overflow || (phase === 'after' && r.smallText.length));
console.log(JSON.stringify({phase, screens: results.length, errors, failures: failures.map(({width, route, overlaps, smallText, overflow}) => ({width, route, overlaps, smallText: smallText.slice(0, 4), overflow}))}, null, 2));
if (phase === 'after') { assert.deepEqual(errors, []); assert.equal(failures.length, 0, 'layout/font failures; see layout.json'); }
