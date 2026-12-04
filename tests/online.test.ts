import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterOnlineItems, onlineSearch} from '../src/online';
import type {OnlineItem} from '../src/online';

const appleItems: OnlineItem[] = [
  {w: '사과', n: 1, p: '명사', d: '조선 시대에 둔 오위의 정육품 군직.'},
  {w: '사과', n: 2, p: '명사', d: '소승 불교에서 수행하여 얻는 네 가지 깨달음.'},
  {w: '사과', n: 3, p: '명사', d: '사과나무의 열매.'},
  {w: '사과', n: 4, p: '동사', d: '잘못을 인정하고 용서를 빌다.'},
  {w: '사과', n: 5, p: '명사', d: '자기의 잘못을 인정하고 용서를 빎.'},
  {w: '사과', n: 6, p: '명사', d: '세 번째 일반적인 뜻.'},
];

test('사과 keeps at most two everyday API senses with the local part of speech', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({items: appleItems}));
  assert.deepEqual(await onlineSearch('사과', [{p: '명사'}]), [appleItems[2], appleItems[4]]);
});

test('all local homonym parts of speech are accepted, but missing parts are excluded', () => {
  assert.deepEqual(filterOnlineItems([appleItems[3], {...appleItems[2], p: ''}, appleItems[2]], [{p: '동사'}, {p: '명사'}]), [appleItems[3], appleItems[2]]);
});

test('historical, Buddhist, legal and specialist definitions are excluded with or without local entries', () => {
  const definitions = ['조선 시대의 군직.', '고려 시대에 둔 벼슬.', '소승 불교의 깨달음.', '법률에 따라 정한 권리.', '『의학』 조직의 일부.', '수학에서 이르는 말.', '전문어로 쓰는 말.', '전문 용어의 하나.'];
  const items = definitions.map(d => ({w: '사과', n: 0, p: '명사', d}));
  assert.deepEqual(filterOnlineItems(items, [{p: '명사'}]), []);
  assert.deepEqual(filterOnlineItems(items), []);
  assert.deepEqual(filterOnlineItems([appleItems[3]], [{p: '명사'}]), []);
});

test('words absent from local data keep at most three ordinary senses after filtering', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({items: [...appleItems, {...appleItems[2], d: ''}, {...appleItems[2], d: '   '}]}));
  assert.deepEqual(await onlineSearch('사과'), [appleItems[2], appleItems[3], appleItems[4]]);
});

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
