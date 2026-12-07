import test from 'node:test';
import assert from 'node:assert/strict';
import {loadState, saveState} from '../src/store';
import {ITEMS, SKILLS, FEED_COST, FEED_XP, DAILY_BERRIES, SKILL_COSTS, SKILL_XP_BONUS, MAX_SKILL_LV, levelOf, earnBerries, claimDailyBerries, feedBbo, buyItem, equipItem, isOwned, upgradeSkill, totalSkillLv, feedXpOf, dailyAmountOf, bboFullSvg, overlaySvg, previewSvg, skillSvg} from '../src/berry';
import {PAL, ITEM_SPRITES, ITEM_BACK_SPRITES, SKILL_SPRITES, BG_SPRITES} from '../src/pixel';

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
  assert.ok(ITEMS.length >= 30);
  for (const item of ITEMS) {
    const svg = previewSvg(item);
    assert.ok(svg.includes('<svg'), `${item.id} preview should be SVG`);
    if (item.slot !== 'bg' && item.cost > 0) {
      assert.ok(overlaySvg(item.id).length > 0, `${item.id} overlay should be non-empty`);
    }
  }
  const full = bboFullSvg({hat: 'hat-wizard', acc: 'acc-wings', bg: 'bg-castle'});
  assert.ok(full.includes('<svg') && full.includes('<rect'));
  // 모든 도트 스프라이트 행 길이 균일성·팔레트 유효성 검증
  const checkRows = (name: string, rows: readonly string[]) => {
    assert.ok(rows.length > 0, `${name} empty`);
    const w = rows[0].length;
    for (let y = 0; y < rows.length; y++) {
      assert.equal(rows[y].length, w, `${name} row ${y} width mismatch (${rows[y].length} !== ${w})`);
      for (const ch of rows[y]) {
        assert.ok(ch === '.' || ch in PAL, `${name} row ${y} unknown palette char '${ch}'`);
      }
    }
  };
  for (const [k, sp] of Object.entries(ITEM_SPRITES)) checkRows(`item:${k}`, sp.rows);
  for (const [k, sp] of Object.entries(ITEM_BACK_SPRITES)) checkRows(`back:${k}`, sp.rows);
  for (const [k, rows] of Object.entries(SKILL_SPRITES)) checkRows(`skill:${k}`, rows);
  for (const [k, rows] of Object.entries(BG_SPRITES)) {
    assert.equal(rows.length, 40, `bg:${k} must be 40 rows`);
    checkRows(`bg:${k}`, rows);
  }
});

test('뽀짝이 능력 레벨업은 베리를 소비해 능력을 올리고 실제 보너스·경험치를 적용한다', () => {
  const storage = memStorage();
  const s = loadState(storage);
  earnBerries(s, 30);

  // 열매 따기 Lv.1 업그레이드
  const up1 = upgradeSkill(s, 'berry');
  assert.equal(up1.ok, true);
  if (up1.ok) { assert.equal(up1.nextLv, 1); assert.equal(up1.cost, SKILL_COSTS[0]); }
  assert.equal(s.skills.berry, 1);
  assert.equal(s.xp, SKILL_XP_BONUS);
  // 활동 보상 시 +1 보너스 적용
  assert.equal(earnBerries(s, 3, 'test:1'), 4);

  // 쑥쑥 간식 Lv.1 → 간식 1회당 XP +13
  assert.equal(upgradeSkill(s, 'growth').ok, true);
  assert.equal(feedXpOf(s), FEED_XP + 3);
  const fed = feedBbo(s);
  assert.equal(fed.ok, true);
  if (fed.ok) assert.equal(fed.gained, FEED_XP + 3);

  // 아침 숲 선물 Lv.1 → 출석 베리 4개
  assert.equal(upgradeSkill(s, 'daily').ok, true);
  assert.equal(dailyAmountOf(s), DAILY_BERRIES + 1);
  assert.equal(claimDailyBerries(s, 20261209), DAILY_BERRIES + 1);

  assert.equal(totalSkillLv(s), 3);
  for (const sk of SKILLS) assert.ok(skillSvg(sk.key).includes('<svg'));

  // 저장·불러오기 왕복 및 최대 레벨 제한 확인
  saveState(s, storage);
  const reloaded = loadState(storage);
  assert.equal(reloaded.skills.berry, 1);
  assert.equal(reloaded.skills.growth, 1);
  assert.equal(reloaded.skills.daily, 1);
  reloaded.skills.hint = MAX_SKILL_LV;
  const maxed = upgradeSkill(reloaded, 'hint');
  assert.deepEqual(maxed, {ok: false, reason: 'max'});
});
