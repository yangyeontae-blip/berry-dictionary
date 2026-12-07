// 베리 보상 · 뽀짝이 레벨업 · 능력 레벨업 · 뽀짝이 꾸미기(모자·소품·배경)
import type {Skills, State, Wear} from './store';
import {bboFullSvg, itemPreviewSvg, overlayFrontSvg, skillIconSvg} from './pixel';
export {bboFullSvg, overlayBackSvg, overlayFrontSvg, bgSpriteSvg, bboSpriteSvg} from './pixel';

export type Slot = keyof Wear;
export type SkillKey = keyof Skills;
export type BboTab = 'skill' | Slot;

export type LevelInfo = {
  lv: number;
  name: string;
  need: number;
  next: number | null;
  progress: number;
  max: number;
};

export type BboItem = {
  id: string;
  slot: Slot;
  name: string;
  cost: number;
  minLv: number;
  desc: string;
};

export type BboSkill = {
  key: SkillKey;
  name: string;
  short: string;
  effect: (lv: number) => string;
  nextEffect: (nextLv: number) => string;
};

export const FEED_COST = 2;
export const FEED_XP = 10;
export const DAILY_BERRIES = 3;
export const MAX_SKILL_LV = 5;
export const SKILL_COSTS = [4, 6, 8, 12, 16] as const;
export const SKILL_XP_BONUS = 8;

export const SKILLS: readonly BboSkill[] = [
  {
    key: 'berry',
    name: '열매 따기',
    short: '활동할 때마다 베리를 더 많이 따요',
    effect: lv => lv ? `지금 효과: 활동마다 베리 +${lv}개 추가` : '아직 배우지 않았어요',
    nextEffect: n => `Lv.${n}: 활동마다 베리 +${n}개 추가`,
  },
  {
    key: 'growth',
    name: '쑥쑥 간식',
    short: '베리 간식을 먹으면 더 쑥쑥 자라요',
    effect: lv => `지금 효과: 간식 1번에 성장 +${FEED_XP + lv * 3}`,
    nextEffect: n => `Lv.${n}: 간식 1번에 성장 +${FEED_XP + n * 3}`,
  },
  {
    key: 'hint',
    name: '탐정 코',
    short: '찾기 놀이 힌트가 빨라지고 펼치기 점수가 올라요',
    effect: lv => lv ? `지금 효과: 첫 오답부터 상세 힌트 · 펼치기 +${lv * 5}점` : '아직 배우지 않았어요',
    nextEffect: n => `Lv.${n}: 첫 오답부터 상세 힌트 · 펼치기 +${n * 5}점`,
  },
  {
    key: 'daily',
    name: '아침 숲 선물',
    short: '매일 받는 오늘의 숲 베리가 늘어나요',
    effect: lv => `지금 효과: 오늘의 숲 베리 ${DAILY_BERRIES + lv}개`,
    nextEffect: n => `Lv.${n}: 오늘의 숲 베리 ${DAILY_BERRIES + n}개`,
  },
];

export const LEVELS: readonly {lv: number; xp: number; name: string}[] = [
  {lv: 1, xp: 0, name: '아기 뽀짝이'},
  {lv: 2, xp: 20, name: '새싹 뽀짝이'},
  {lv: 3, xp: 50, name: '열매 뽀짝이'},
  {lv: 4, xp: 90, name: '책벌레 뽀짝이'},
  {lv: 5, xp: 140, name: '숲 탐험 뽀짝이'},
  {lv: 6, xp: 200, name: '낱말 지킴이 뽀짝이'},
  {lv: 7, xp: 270, name: '사전 박사 뽀짝이'},
  {lv: 8, xp: 350, name: '별빛 뽀짝이'},
  {lv: 9, xp: 450, name: '황금 베리 뽀짝이'},
  {lv: 10, xp: 570, name: '전설의 숲 대장 뽀짝이'},
];

export const ITEMS: readonly BboItem[] = [
  // 모자·머리장식 (14종)
  {id: 'hat-none', slot: 'hat', name: '기본 베리', cost: 0, minLv: 1, desc: '뽀짝이 원래 머리 위의 산딸기예요.'},
  {id: 'hat-leaf', slot: 'hat', name: '새싹 핀', cost: 3, minLv: 1, desc: '초록 새싹 두 잎이 톡 돋아나요.'},
  {id: 'hat-flower', slot: 'hat', name: '꽃 화관', cost: 6, minLv: 1, desc: '봄꽃으로 엮은 예쁜 화관이에요.'},
  {id: 'hat-ribbon', slot: 'hat', name: '딸기 리본', cost: 8, minLv: 1, desc: '분홍빛 커다란 리본을 달아요.'},
  {id: 'hat-beret', slot: 'hat', name: '화가 베레모', cost: 8, minLv: 2, desc: '따뜻한 딸기빛 화가 베레모예요.'},
  {id: 'hat-cap', slot: 'hat', name: '하늘 야구모자', cost: 9, minLv: 2, desc: '노란 별이 반짝이는 발랄한 모자예요.'},
  {id: 'hat-explorer', slot: 'hat', name: '숲 탐험 모자', cost: 10, minLv: 2, desc: '사전 숲을 누비는 탐험가 모자예요.'},
  {id: 'hat-bunny', slot: 'hat', name: '토끼 귀 머리띠', cost: 12, minLv: 3, desc: '쫑긋 하얀 토끼 귀가 솟아나요.'},
  {id: 'hat-chef', slot: 'hat', name: '꼬마 요리사 모자', cost: 14, minLv: 3, desc: '폭신폭신 하얀 요리사 모자예요.'},
  {id: 'hat-grad', slot: 'hat', name: '박사 학사모', cost: 15, minLv: 4, desc: '낱말 척척박사의 멋진 학사모예요.'},
  {id: 'hat-wizard', slot: 'hat', name: '별빛 마법사 모자', cost: 18, minLv: 5, desc: '황금 별이 수놓인 뾰족 마법 모자예요.'},
  {id: 'hat-cat', slot: 'hat', name: '고양이 귀 비니', cost: 20, minLv: 5, desc: '포근한 보랏빛 고양이 귀 니트 모자예요.'},
  {id: 'hat-crown', slot: 'hat', name: '황금 왕관', cost: 24, minLv: 6, desc: '반짝이는 보석이 박힌 황금 왕관이에요.'},
  {id: 'hat-halo', slot: 'hat', name: '숲 요정 빛고리', cost: 30, minLv: 8, desc: '머리 위로 황금빛 고리가 반짝 떠올라요.'},

  // 소품·목장식 (12종)
  {id: 'acc-none', slot: 'acc', name: '꾸밈 없음', cost: 0, minLv: 1, desc: '가볍고 편안한 원래 모습이에요.'},
  {id: 'acc-bowtie', slot: 'acc', name: '나비넥타이', cost: 4, minLv: 1, desc: '단정하고 귀여운 딸기 나비넥타이예요.'},
  {id: 'acc-scarf', slot: 'acc', name: '베리 목도리', cost: 5, minLv: 1, desc: '포근한 분홍 줄무늬 목도리예요.'},
  {id: 'acc-medal', slot: 'acc', name: '황금 도장 메달', cost: 7, minLv: 2, desc: '열심히 찾은 친구에게 주는 금메달이에요.'},
  {id: 'acc-glasses', slot: 'acc', name: '똑똑이 안경', cost: 8, minLv: 1, desc: '사전을 잘 읽는 동그란 금테 안경이에요.'},
  {id: 'acc-shades', slot: 'acc', name: '멋쟁이 선글라스', cost: 11, minLv: 3, desc: '시크하고 깜찍한 둥근 선글라스예요.'},
  {id: 'acc-bag', slot: 'acc', name: '도토리 크로스백', cost: 13, minLv: 3, desc: '낱말 카드를 쏙 담는 도토리 가방이에요.'},
  {id: 'acc-cape', slot: 'acc', name: '초록 숲 망토', cost: 14, minLv: 3, desc: '나뭇잎 브로치가 달린 탐험 망토예요.'},
  {id: 'acc-book', slot: 'acc', name: '꼬마 국어사전', cost: 15, minLv: 4, desc: '손에 꼭 들고 다니는 빨간 미니 사전이에요.'},
  {id: 'acc-star', slot: 'acc', name: '별빛 요술봉', cost: 18, minLv: 5, desc: '반짝이는 별이 달린 요술봉이에요.'},
  {id: 'acc-wings', slot: 'acc', name: '요정 반짝 날개', cost: 26, minLv: 7, desc: '하늘빛과 보랏빛이 어우러진 요정 날개예요.'},
  {id: 'acc-angel', slot: 'acc', name: '천사 깃털 날개', cost: 34, minLv: 9, desc: '순백의 푹신한 천사 깃털 날개예요.'},

  // 배경 (10종)
  {id: 'bg-meadow', slot: 'bg', name: '햇살 풀밭', cost: 0, minLv: 1, desc: '따뜻한 햇살이 비추는 풀밭이에요.'},
  {id: 'bg-berry', slot: 'bg', name: '산딸기 정원', cost: 6, minLv: 1, desc: '달콤한 산딸기와 꽃잎이 가득해요.'},
  {id: 'bg-cherry', slot: 'bg', name: '벚꽃 흩날리는 길', cost: 9, minLv: 2, desc: '분홍 벚꽃잎이 사르르 날리는 봄길이에요.'},
  {id: 'bg-library', slot: 'bg', name: '숲속 도서관', cost: 10, minLv: 2, desc: '책 냄새가 포근한 나무 도서관이에요.'},
  {id: 'bg-beach', slot: 'bg', name: '푸른 여름 바다', cost: 12, minLv: 3, desc: '하얀 파도와 야자수가 반기는 바닷가예요.'},
  {id: 'bg-autumn', slot: 'bg', name: '단풍 숲 오솔길', cost: 15, minLv: 4, desc: '노을빛 단풍잎이 물든 가을 숲길이에요.'},
  {id: 'bg-star', slot: 'bg', name: '별빛 밤하늘', cost: 16, minLv: 4, desc: '초승달과 별이 반짝이는 밤하늘이에요.'},
  {id: 'bg-snow', slot: 'bg', name: '겨울 눈꽃 마을', cost: 20, minLv: 6, desc: '눈 덮인 소나무와 눈송이가 내리는 마을이에요.'},
  {id: 'bg-rainbow', slot: 'bg', name: '무지개 언덕', cost: 22, minLv: 6, desc: '일곱 빛깔 무지개가 뜬 언덕이에요.'},
  {id: 'bg-castle', slot: 'bg', name: '동화 속 별빛 성', cost: 36, minLv: 10, desc: '불꽃놀이가 반짝이는 전설의 동화 성이에요.'},
];

export const TAB_LABELS: Record<BboTab, string> = {
  skill: '능력',
  hat: '모자',
  acc: '소품',
  bg: '배경',
};
export const SLOT_LABELS: Record<Slot, string> = {
  hat: '모자',
  acc: '소품',
  bg: '배경',
};

export function skillCost(lv: number): number | null {
  return lv >= 0 && lv < MAX_SKILL_LV ? SKILL_COSTS[lv] : null;
}

export function totalSkillLv(s: State): number {
  return s.skills.berry + s.skills.growth + s.skills.hint + s.skills.daily;
}

export function feedXpOf(s: State): number {
  return FEED_XP + s.skills.growth * 3;
}

export function dailyAmountOf(s: State): number {
  return DAILY_BERRIES + s.skills.daily;
}

/** 뽀짝이 능력 레벨업 (베리 소비 + 경험치 보너스). */
export function upgradeSkill(s: State, key: SkillKey): {ok: true; skill: BboSkill; nextLv: number; cost: number; leveledUp: boolean; bboLv: number; bboName: string} | {ok: false; reason: 'missing' | 'max' | 'berries'; need?: number} {
  const skill = SKILLS.find(x => x.key === key);
  if (!skill) return {ok: false, reason: 'missing'};
  const cur = s.skills[key];
  const cost = skillCost(cur);
  if (cost === null) return {ok: false, reason: 'max'};
  if (s.berries < cost) return {ok: false, reason: 'berries', need: cost - s.berries};
  const before = levelOf(s.xp);
  s.berries -= cost;
  s.skills[key] = cur + 1;
  s.xp += SKILL_XP_BONUS;
  const after = levelOf(s.xp);
  return {ok: true, skill, nextLv: cur + 1, cost, leveledUp: after.lv > before.lv, bboLv: after.lv, bboName: after.name};
}

export function skillSvg(key: SkillKey): string {
  return skillIconSvg(key);
}

export function levelOf(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (safeXp >= LEVELS[i].xp) idx = i;
  }
  const cur = LEVELS[idx];
  const nextLv = LEVELS[idx + 1] ?? null;
  return {
    lv: cur.lv,
    name: cur.name,
    need: nextLv ? Math.max(0, nextLv.xp - safeXp) : 0,
    next: nextLv ? nextLv.xp : null,
    progress: nextLv ? safeXp - cur.xp : 1,
    max: nextLv ? nextLv.xp - cur.xp : 1,
  };
}

export function itemById(id: string): BboItem | undefined {
  return ITEMS.find(x => x.id === id);
}

export function isOwned(s: State, id: string): boolean {
  const item = itemById(id);
  if (!item) return false;
  return item.cost === 0 || s.owned.includes(id);
}

/** 베리 지급. onceKey가 주어지면 이미 받은 키는 중복 지급하지 않는다. 열매 따기 능력 보너스를 함께 준다. */
export function earnBerries(s: State, amount: number, onceKey?: string): number {
  if (amount <= 0) return 0;
  if (onceKey) {
    if (s.rewarded.includes(onceKey)) return 0;
    s.rewarded.push(onceKey);
    if (s.rewarded.length > 400) s.rewarded = s.rewarded.slice(-400);
  }
  const total = amount + s.skills.berry;
  s.berries += total;
  return total;
}

/** 오늘의 출석 베리 받기 (하루 1회, 아침 숲 선물 능력 보너스 포함). */
export function claimDailyBerries(s: State, todaySeed: number): number {
  if (s.dailyDay === todaySeed) return 0;
  s.dailyDay = todaySeed;
  const total = dailyAmountOf(s);
  s.berries += total;
  return total;
}

/** 베리 간식을 주어 뽀짝이 경험치를 올리고 레벨업 여부를 돌려준다(쑥쑥 간식 능력 반영). */
export function feedBbo(s: State): {ok: true; gained: number; leveledUp: boolean; prevLv: number; nextLv: number; name: string} | {ok: false; reason: 'berries' | 'max'} {
  const before = levelOf(s.xp);
  if (before.next === null) return {ok: false, reason: 'max'};
  if (s.berries < FEED_COST) return {ok: false, reason: 'berries'};
  const gained = feedXpOf(s);
  s.berries -= FEED_COST;
  s.xp += gained;
  const after = levelOf(s.xp);
  return {ok: true, gained, leveledUp: after.lv > before.lv, prevLv: before.lv, nextLv: after.lv, name: after.name};
}

/** 아이템 구매(해금) 후 바로 착용한다. */
export function buyItem(s: State, id: string): {ok: true; item: BboItem} | {ok: false; reason: 'missing' | 'owned' | 'level' | 'berries'; need?: number} {
  const item = itemById(id);
  if (!item) return {ok: false, reason: 'missing'};
  if (isOwned(s, id)) return {ok: false, reason: 'owned'};
  const lv = levelOf(s.xp).lv;
  if (lv < item.minLv) return {ok: false, reason: 'level', need: item.minLv};
  if (s.berries < item.cost) return {ok: false, reason: 'berries', need: item.cost - s.berries};
  s.berries -= item.cost;
  s.owned.push(item.id);
  s.wear[item.slot] = item.id;
  return {ok: true, item};
}

/** 보유한 아이템 착용/해제. 이미 착용 중이면 해당 부위 기본값으로 되돌린다. */
export function equipItem(s: State, id: string): boolean {
  const item = itemById(id);
  if (!item || !isOwned(s, id)) return false;
  const fallback: Record<Slot, string> = {hat: 'hat-none', acc: 'acc-none', bg: 'bg-meadow'};
  s.wear[item.slot] = s.wear[item.slot] === id ? fallback[item.slot] : id;
  return true;
}

/** 모자·소품 도트 오버레이 SVG (viewBox 0 0 200 200, 40×40 도트 뽀짝이 기준). */
export function overlaySvg(id: string): string {
  return overlayFrontSvg(id);
}

/** 상점 카드용 도트 아이콘 SVG. */
export function previewSvg(item: BboItem): string {
  return itemPreviewSvg(item.id, item.slot);
}
