import test from 'node:test';
import assert from 'node:assert/strict';
import {loadState, saveState} from '../src/store';
import {ITEMS, FEED_COST, FEED_XP, DAILY_BERRIES, levelOf, earnBerries, claimDailyBerries, feedBbo, buyItem, equipItem, isOwned, overlaySvg, previewSvg} from '../src/berry';

function memStorage(initial?: Record<string, string>) {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
  };
}

test('기존 저장 데이터에 베리 필드가 없으면 도장·공책 기록에 맞춰 환영 베리를 지급한다', () => {
  const s = loadState(memStorage({'berry-dictionary-v1': JSON.stringify({stamps: 4, pouch: [{w: '사과', n: 1, k: 1, at: 1}]})}));
  assert.equal(s.berries, 13);
  assert.equal(s.xp, 0);
  assert.deepEqual(s.wear, {hat: 'hat-none', acc: 'acc-none', bg: 'bg-meadow'});
});

test('베리 지급은 onceKey로 중복 지급을 막고 오늘의 출석 베리는 하루 1회만 지급된다', () => {
  const s = loadState(memStorage());
  assert.equal(earnBerries(s, 3, 'mine:10'), 3);
  assert.equal(earnBerries(s, 3, 'mine:10'), 0);
  assert.equal(earnBerries(s, 5), 5);
  assert.equal(claimDailyBerries(s, 20261207), DAILY_BERRIES);
  assert.equal(claimDailyBerries(s, 20261207), 0);
  assert.equal(claimDailyBerries(s, 20261208), DAILY_BERRIES);
  assert.equal(s.berries, 3 + 5 + DAILY_BERRIES * 2);
});

test('베리 간식을 주면 경험치가 오르고 목표 경험치에서 뽀짝이가 레벨업한다', () => {
  const s = loadState(memStorage());
  assert.deepEqual(feedBbo(s), {ok: false, reason: 'berries'});
  earnBerries(s, FEED_COST * 2);
  const first = feedBbo(s);
  assert.equal(first.ok, true);
  if (first.ok) { assert.equal(first.leveledUp, false); assert.equal(first.nextLv, 1); }
  assert.equal(s.xp, FEED_XP);
  const second = feedBbo(s);
  assert.equal(second.ok, true);
  if (second.ok) { assert.equal(second.leveledUp, true); assert.equal(second.nextLv, 2); }
  assert.equal(levelOf(s.xp).lv, 2);
});

test('베리로 꾸미기 아이템을 사고 입히고 벗을 수 있으며 레벨 제한을 지킨다', () => {
  const storage = memStorage();
  const s = loadState(storage);
  earnBerries(s, 50);

  // 레벨 제한 아이템은 Lv.1에서 잠금
  const locked = buyItem(s, 'hat-explorer');
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.reason, 'level');

  // Lv.1 아이템 구매 후 즉시 착용
  const bought = buyItem(s, 'hat-leaf');
  assert.equal(bought.ok, true);
  assert.equal(isOwned(s, 'hat-leaf'), true);
  assert.equal(s.wear.hat, 'hat-leaf');
  assert.equal(s.berries, 47);

  // 다시 누르면 기본값으로 해제, 다시 누르면 착용
  assert.equal(equipItem(s, 'hat-leaf'), true);
  assert.equal(s.wear.hat, 'hat-none');
  assert.equal(equipItem(s, 'hat-leaf'), true);
  assert.equal(s.wear.hat, 'hat-leaf');

  // 저장·불러오기 왕복 유지
  saveState(s, storage);
  const reloaded = loadState(storage);
  assert.equal(reloaded.berries, 47);
  assert.equal(reloaded.wear.hat, 'hat-leaf');
  assert.ok(reloaded.owned.includes('hat-leaf'));
});

test('모든 꾸미기 아이템은 미리보기 SVG와 오버레이를 안전하게 생성한다', () => {
  assert.ok(ITEMS.length >= 15);
  for (const item of ITEMS) {
    const svg = previewSvg(item);
    assert.ok(svg.includes('<svg'), `${item.id} preview should be SVG`);
    if (item.slot !== 'bg' && item.cost > 0) {
      assert.ok(overlaySvg(item.id).length > 0, `${item.id} overlay should be non-empty`);
    }
  }
});
