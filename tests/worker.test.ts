import {test, type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index';
type Env = Parameters<typeof worker.fetch>[1];
const env = (extra: Partial<Env> = {}) => ({ASSETS: {fetch: async () => new Response('static')}, ...extra}) as Env;
const ctx = {waitUntil: (_p: Promise<unknown>) => {}};
const request = (query: string) => new Request('https://example.test/api/stdict?' + query);
function cache(t: TestContext) {
  Object.defineProperty(globalThis, 'caches', {configurable: true, value: {default: {match: async () => undefined, put: async () => {}}}});
  t.after(() => { Reflect.deleteProperty(globalThis, 'caches'); });
}

test('Worker preserves assets, status and unconfigured behavior', async () => {
  assert.equal(await (await worker.fetch(new Request('https://example.test/'), env(), ctx)).text(), 'static');
  assert.deepEqual(await (await worker.fetch(request('status=1'), env(), ctx)).json(), {on: false});
  assert.deepEqual(await (await worker.fetch(request('q=나무'), env(), ctx)).json(), {off: true});
});

test('service binding calls the dictionary API and marks the source', async t => {
  cache(t);
  const e = env({DICT: {fetch: async r => {
    assert.match(String(r instanceof Request ? r.url : r), /api\/search\?q=/);
    return Response.json({items: [{id: '123', word: '나무', supNo: 0, pos: '명사', senses: ['줄기와 가지가 있는 식물.']}]});
  }}});
  const response = await worker.fetch(request('q=나무'), e, ctx);
  assert.equal(response.status, 200);
  const body = await response.json() as {items: {d: string}[]; source: string};
  assert.equal(body.items[0].d, '줄기와 가지가 있는 식물.');
  assert.match(body.source, /국립국어원/);
});

test('upstream errors and malformed responses return 502 without echoing details', async t => {
  cache(t);
  for (const answer of [Response.json({error: 'private upstream information'}), new Response('down', {status: 503})]) {
    const e = env({DICT: {fetch: async () => answer}});
    const r = await worker.fetch(request('q=나무'), e, ctx);
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), {error: 'upstream'});
  }
});

test('direct API mode rejects an API authentication error instead of reporting no words', async t => {
  cache(t);
  // Deliberately synthetic test credential; no environment or authentication file is read.
  t.mock.method(globalThis, 'fetch', async () => Response.json({error: {error_code: '020'}}));
  const response = await worker.fetch(request('q=나무'), env({STDICT_KEY: 'test-only'}), ctx);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), {error: 'upstream'});
});

test('direct API mode normalizes dictionary data and removes markup', async t => {
  cache(t);
  t.mock.method(globalThis, 'fetch', async () => Response.json({channel: {total: 1, item: {word: '나^무', sup_no: '0', pos: '명사', target_code: '123', sense: {definition: '<b>줄기</b>가 있는 식물.'}}}}));
  const response = await worker.fetch(request('q=나무'), env({STDICT_KEY: 'test-only'}), ctx);
  const body = await response.json() as {items: {w: string; d: string}[]};
  assert.equal(body.items[0].w, '나무');
  assert.equal(body.items[0].d, '줄기가 있는 식물.');
});

test('unsafe queries never reach the upstream dictionary', async () => {
  let calls = 0;
  const e = env({DICT: {fetch: async () => { calls++; return Response.json({items: []}); }}});
  await worker.fetch(request('q=' + encodeURIComponent('성행위')), e, ctx);
  assert.equal(calls, 0);
});

test('detail network failures stay JSON, and search is read-only', async () => {
  const e = env({DICT: {fetch: async () => { throw new Error('network'); }}});
  assert.equal((await worker.fetch(request('id=123'), e, ctx)).status, 502);
  assert.equal((await worker.fetch(new Request('https://example.test/api/stdict', {method: 'POST'}), e, ctx)).status, 405);
});
