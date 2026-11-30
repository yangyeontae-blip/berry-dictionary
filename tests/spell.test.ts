import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Dictionary} from '../src/dict';
import {suggest, looseKey} from '../src/spell';

const load = () => new Dictionary(async p => JSON.parse(readFileSync('public/' + p, 'utf8'))).load();

test('소리 나는 대로 쓴 말을 같은 열쇠로 묶는다', () => {
  assert.equal(looseKey('구지'), looseKey('굳이'));
  assert.equal(looseKey('몇일'), looseKey('며칠'));
  assert.equal(looseKey('설겆이'), looseKey('설거지'));
  assert.equal(looseKey('조타'), looseKey('좋다'));
});

test('철자가 틀려도 사전 낱말을 제안한다', async () => {
  const d = await load();
  const cases: [string, string][] = [['구지', '굳이'], ['몇일', '며칠'], ['설겆이', '설거지'], ['어떻게', ''], ['떡뽁이', '떡볶이'], ['외냐하면', '왜냐하면'], ['맛있게', ''], ['깨끗히', '깨끗이'], ['희안하다', '희한하다'], ['곰곰히', '곰곰이']];
  for (const [q, want] of cases) {
    const s = suggest(q, d.rows);
    if (!want) continue;
    if (d.has(want)) assert.ok(s.includes(want), `${q} → ${want} (got ${s.join(',')})`);
  }
  assert.deepEqual(suggest('사과', d.rows), []);
  assert.ok(suggest('사가', d.rows).length > 0);
});

test('사전에서 뺀 낱말은 제안하지 않는다', async () => {
  const d = await load();
  for (const q of ['마약', '마야크', '창여']) for (const w of suggest(q, d.rows)) assert.ok(d.has(w));
  assert.ok(!suggest('마약', d.rows).includes('마약'));
});
