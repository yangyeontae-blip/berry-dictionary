import {test} from 'node:test';
import assert from 'node:assert/strict';
import {onlineSearch} from '../src/online';

test('online search uses the server route and returns actual API definitions', async t => {
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(url, '/api/stdict?q=' + encodeURIComponent('나무'));
    return Response.json({items: [{w: '나무', n: 0, p: '명사', d: '줄기와 가지가 있는 식물.'}]});
  });
  assert.equal((await onlineSearch('나무'))[0].d, '줄기와 가지가 있는 식물.');
});

test('offline, missing credentials, HTML and upstream errors never become empty search results', async t => {
  for (const response of [new Response('bad', {status: 502}), new Response('<html>SPA</html>', {headers: {'content-type': 'text/html'}}), Response.json({off: true}), Response.json({error: 'upstream'}), Response.json({})]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => response);
    await assert.rejects(onlineSearch('나무'));
    mock.mock.restore();
  }
});
