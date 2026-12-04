// Read-only public endpoint checks; no credentials or account files are used.
import {chromium} from '../../math/node_modules/@playwright/test/index.mjs';
import {writeFile} from 'node:fs/promises';
const browser = await chromium.launch({channel: 'chrome'}), results = [];
try {
  const page = await browser.newPage();
  for (const url of ['https://berry-dictionary.vercel.app/api/stdict?status=1', 'https://berry-dictionary.yangyeontae.workers.dev/api/stdict?status=1', 'https://berry-dictionary.yangyeontae.workers.dev/api/stdict?q=' + encodeURIComponent('나무'), 'https://yeontae.com/go/dict']) {
    try {
      const response = await page.goto(url, {timeout: 15000, waitUntil: 'domcontentloaded'});
      const contentType = response.headers()['content-type'] || '';
      results.push({url, finalUrl: page.url(), status: response.status(), contentType, body: contentType.includes('json') ? await response.json() : 'non-JSON response'});
    } catch (error) { results.push({url, error: error.message.split('\n')[0]}); }
  }
} finally { await browser.close(); }
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
