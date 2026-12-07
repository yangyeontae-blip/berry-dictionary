// 베리 보상 · 뽀짝이 레벨업 · 능력 레벨업 · 뽀짝이 꾸미기(모자·소품·배경)
import type {Skills, State, Wear} from './store';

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
  // 모자·머리장식
  {id: 'hat-none', slot: 'hat', name: '기본 베리', cost: 0, minLv: 1, desc: '뽀짝이 원래 머리 위의 산딸기예요.'},
  {id: 'hat-leaf', slot: 'hat', name: '새싹 핀', cost: 3, minLv: 1, desc: '초록 새싹 두 잎이 톡 돋아나요.'},
  {id: 'hat-flower', slot: 'hat', name: '꽃 화관', cost: 6, minLv: 1, desc: '봄꽃으로 엮은 예쁜 화관이에요.'},
  {id: 'hat-ribbon', slot: 'hat', name: '딸기 리본', cost: 8, minLv: 1, desc: '분홍빛 커다란 리본을 달아요.'},
  {id: 'hat-explorer', slot: 'hat', name: '숲 탐험 모자', cost: 10, minLv: 2, desc: '사전 숲을 누비는 탐험가 모자예요.'},
  {id: 'hat-grad', slot: 'hat', name: '박사 학사모', cost: 15, minLv: 4, desc: '낱말 척척박사의 멋진 학사모예요.'},
  {id: 'hat-crown', slot: 'hat', name: '황금 왕관', cost: 24, minLv: 6, desc: '반짝이는 보석이 박힌 황금 왕관이에요.'},
  // 소품·목장식
  {id: 'acc-none', slot: 'acc', name: '꾸밈 없음', cost: 0, minLv: 1, desc: '가볍고 편안한 원래 모습이에요.'},
  {id: 'acc-scarf', slot: 'acc', name: '베리 목도리', cost: 5, minLv: 1, desc: '포근한 분홍 리본 목도리예요.'},
  {id: 'acc-glasses', slot: 'acc', name: '똑똑이 안경', cost: 8, minLv: 1, desc: '사전을 잘 읽는 동그란 금테 안경이에요.'},
  {id: 'acc-cape', slot: 'acc', name: '초록 숲 망토', cost: 14, minLv: 3, desc: '나뭇잎 브로치가 달린 탐험 망토예요.'},
  {id: 'acc-star', slot: 'acc', name: '별빛 요술봉', cost: 18, minLv: 5, desc: '반짝이는 별이 달린 요술봉이에요.'},
  // 배경
  {id: 'bg-meadow', slot: 'bg', name: '햇살 풀밭', cost: 0, minLv: 1, desc: '따뜻한 햇살이 비추는 풀밭이에요.'},
  {id: 'bg-berry', slot: 'bg', name: '산딸기 정원', cost: 6, minLv: 1, desc: '달콤한 산딸기와 꽃잎이 가득해요.'},
  {id: 'bg-library', slot: 'bg', name: '숲속 도서관', cost: 10, minLv: 2, desc: '책 냄새가 포근한 나무 도서관이에요.'},
  {id: 'bg-star', slot: 'bg', name: '별빛 밤하늘', cost: 16, minLv: 4, desc: '초승달과 별이 반짝이는 밤하늘이에요.'},
  {id: 'bg-rainbow', slot: 'bg', name: '무지개 언덕', cost: 22, minLv: 6, desc: '일곱 빛깔 무지개가 뜬 언덕이에요.'},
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
  const map: Record<SkillKey, string> = {
    berry: `<rect width="200" height="200" rx="28" fill="#fde3ea"/><circle cx="100" cy="116" r="46" fill="#e0475b" stroke="#8a1d3d" stroke-width="5"/><circle cx="84" cy="108" r="10" fill="#ff8aa2"/><path d="M100 70 C90 42 64 42 70 64 C78 68 90 70 100 70 Z M100 70 C110 42 136 42 130 64 C122 68 110 70 100 70 Z" fill="#63a845" stroke="#2f5a1e" stroke-width="4"/>`,
    growth: `<rect width="200" height="200" rx="28" fill="#e6f4cf"/><path d="M100 156 L100 84" stroke="#3f6a28" stroke-width="10" stroke-linecap="round"/><path d="M100 106 C64 96 56 60 88 58 C100 66 102 88 100 106 Z" fill="#7bc456" stroke="#3f6a28" stroke-width="4"/><path d="M100 94 C136 84 146 48 114 46 C100 54 98 76 100 94 Z" fill="#a2db69" stroke="#3f6a28" stroke-width="4"/><polygon points="150,42 155,54 168,55 158,63 161,76 150,69 139,76 142,63 132,55 145,54" fill="#ffd54f" stroke="#8a5a12" stroke-width="3"/>`,
    hint: `<rect width="200" height="200" rx="28" fill="#dcedf8"/><circle cx="92" cy="92" r="42" fill="#fff" stroke="#2d6a96" stroke-width="8"/><path d="M124 124 L158 158" stroke="#8a5a12" stroke-width="14" stroke-linecap="round"/><circle cx="78" cy="80" r="10" fill="#cfe6f5"/>`,
    daily: `<rect width="200" height="200" rx="28" fill="#fff4d6"/><rect x="48" y="88" width="104" height="72" rx="12" fill="#f06088" stroke="#8a1d3d" stroke-width="5"/><rect x="40" y="68" width="120" height="26" rx="8" fill="#ff8aa2" stroke="#8a1d3d" stroke-width="5"/><rect x="90" y="68" width="20" height="92" fill="#ffd54f" stroke="#8a5a12" stroke-width="4"/><path d="M100 68 C78 38 56 54 78 68 Z M100 68 C122 38 144 54 122 68 Z" fill="#ffd54f" stroke="#8a5a12" stroke-width="4"/>`,
  };
  return `<svg class="shop-svg" viewBox="0 0 200 200" aria-hidden="true">${map[key]}</svg>`;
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

/** 모자·소품 오버레이 SVG (viewBox 0 0 200 200, bbo-cheer.png 비율 기준). */
export function overlaySvg(id: string): string {
  switch (id) {
    case 'hat-leaf':
      return `<g stroke="#3f6a28" stroke-width="3.5" stroke-linejoin="round">
        <path d="M98 34 C94 18 76 12 68 22 C64 30 82 38 98 34Z" fill="#82c451"/>
        <path d="M102 34 C106 16 124 10 132 20 C136 28 118 38 102 34Z" fill="#a2db69"/>
        <path d="M100 38 L100 22" fill="none" stroke-linecap="round"/>
      </g>`;
    case 'hat-flower':
      return `<g stroke="#5a3010" stroke-width="2.5">
        <path d="M56 44 Q100 22 144 44" fill="none" stroke="#5f8a3c" stroke-width="6" stroke-linecap="round"/>
        ${[[66, 39, '#fff6d6', '#f2a93b'], [88, 31, '#ffd5e0', '#e05074'], [112, 31, '#fff6d6', '#f2a93b'], [134, 39, '#dcedf8', '#4f94c7']].map(([x, y, p, c]) =>
          `<g transform="translate(${x} ${y})">
            <circle cx="-6" cy="-4" r="6" fill="${p}"/><circle cx="6" cy="-4" r="6" fill="${p}"/>
            <circle cx="-5" cy="5" r="6" fill="${p}"/><circle cx="5" cy="5" r="6" fill="${p}"/>
            <circle cx="0" cy="0" r="5" fill="${c}"/>
          </g>`).join('')}
      </g>`;
    case 'hat-ribbon':
      return `<g stroke="#8a1d3d" stroke-width="3" stroke-linejoin="round">
        <path d="M100 32 L70 16 C60 22 60 40 72 44 Z" fill="#f06088"/>
        <path d="M100 32 L130 16 C140 22 140 40 128 44 Z" fill="#f06088"/>
        <circle cx="78" cy="28" r="2.6" fill="#fff" stroke="none"/><circle cx="122" cy="28" r="2.6" fill="#fff" stroke="none"/>
        <circle cx="100" cy="32" r="9" fill="#d94468"/>
      </g>`;
    case 'hat-explorer':
      return `<g stroke="#4a2c12" stroke-width="3.2" stroke-linejoin="round">
        <ellipse cx="100" cy="38" rx="50" ry="12" fill="#a86f34"/>
        <path d="M68 36 C70 12 130 12 132 36 Z" fill="#c88d48"/>
        <path d="M70 32 Q100 38 130 32" fill="none" stroke="#5f8a3c" stroke-width="6"/>
        <circle cx="118" cy="30" r="5" fill="#ffd966"/>
      </g>`;
    case 'hat-grad':
      return `<g stroke="#1e2a4a" stroke-width="3" stroke-linejoin="round">
        <polygon points="100,10 152,27 100,42 48,27" fill="#2c3e70"/>
        <path d="M74 34 L74 46 Q100 54 126 46 L126 34" fill="#3a4f8a"/>
        <path d="M142 30 L146 56" fill="none" stroke="#f2b830" stroke-width="4" stroke-linecap="round"/>
        <circle cx="146" cy="59" r="5.5" fill="#ffd966" stroke="#b9823a"/>
      </g>`;
    case 'hat-crown':
      return `<g stroke="#8a5a12" stroke-width="3.2" stroke-linejoin="round">
        <path d="M66 40 L62 14 L84 26 L100 8 L116 26 L138 14 L134 40 Z" fill="#ffd54f"/>
        <circle cx="100" cy="28" r="5.5" fill="#e0475b" stroke="#8a1d3d" stroke-width="2"/>
        <circle cx="79" cy="31" r="4" fill="#4f94c7" stroke="#23547a" stroke-width="2"/>
        <circle cx="121" cy="31" r="4" fill="#63a845" stroke="#2f661d" stroke-width="2"/>
      </g>`;
    case 'acc-scarf':
      return `<g stroke="#8a1d3d" stroke-width="3" stroke-linejoin="round">
        <path d="M68 106 Q100 124 132 106 Q128 122 100 128 Q72 122 68 106 Z" fill="#e8587c"/>
        <path d="M110 120 L124 148 L108 144 L100 124 Z" fill="#d94468"/>
        <circle cx="102" cy="121" r="7" fill="#f7a8b8"/>
      </g>`;
    case 'acc-glasses':
      return `<g fill="#ffffff44" stroke="#b9823a" stroke-width="4">
        <circle cx="84" cy="70" r="14"/>
        <circle cx="118" cy="64" r="14"/>
        <path d="M98 67 L104 66" fill="none"/>
        <path d="M62 72 L70 70 M132 62 L140 60" fill="none" stroke-linecap="round"/>
      </g>`;
    case 'acc-cape':
      return `<g stroke="#2f5a1e" stroke-width="3" stroke-linejoin="round">
        <path d="M64 108 C42 132 38 164 52 174 L68 160 L68 118 Z" fill="#5f9c42"/>
        <path d="M136 108 C158 132 162 164 148 174 L132 160 L132 118 Z" fill="#5f9c42"/>
        <path d="M72 110 Q100 124 128 110" fill="none" stroke="#3f6a28" stroke-width="6" stroke-linecap="round"/>
        <circle cx="100" cy="117" r="7.5" fill="#ffd54f" stroke="#8a5a12"/>
      </g>`;
    case 'acc-star':
      return `<g stroke="#8a5a12" stroke-width="3" stroke-linejoin="round">
        <path d="M148 92 L176 154" fill="none" stroke="#c98b45" stroke-width="6" stroke-linecap="round"/>
        <polygon points="148,64 155,80 172,82 159,93 163,110 148,101 133,110 137,93 124,82 141,80" fill="#ffe066"/>
        <circle cx="148" cy="88" r="4" fill="#fff" stroke="none"/>
      </g>`;
    default:
      return '';
  }
}

/** 상점 카드용 아이콘 SVG. */
export function previewSvg(item: BboItem): string {
  if (item.slot === 'bg') {
    const bgMap: Record<string, string> = {
      'bg-meadow': `<rect width="200" height="200" rx="28" fill="#e6f4cf"/><circle cx="155" cy="48" r="24" fill="#ffd966"/><path d="M0 145 Q100 115 200 145 L200 200 L0 200 Z" fill="#9bd06c"/>`,
      'bg-berry': `<rect width="200" height="200" rx="28" fill="#fde3ea"/><circle cx="52" cy="56" r="16" fill="#f06088"/><circle cx="150" cy="64" r="14" fill="#f7a8b8"/><path d="M0 150 Q100 120 200 150 L200 200 L0 200 Z" fill="#f5b3c4"/>`,
      'bg-library': `<rect width="200" height="200" rx="28" fill="#f6e6c8"/><rect x="24" y="42" width="152" height="14" rx="4" fill="#b9823a"/><rect x="34" y="18" width="22" height="24" rx="3" fill="#d94468"/><rect x="60" y="14" width="22" height="28" rx="3" fill="#5f8a3c"/><rect x="86" y="20" width="22" height="22" rx="3" fill="#4f94c7"/><rect x="116" y="16" width="22" height="26" rx="3" fill="#8d63c4"/><rect x="24" y="114" width="152" height="14" rx="4" fill="#b9823a"/>`,
      'bg-star': `<rect width="200" height="200" rx="28" fill="#273663"/><path d="M148 36 A26 26 0 1 0 166 78 A20 20 0 1 1 148 36 Z" fill="#ffe066"/><circle cx="54" cy="54" r="6" fill="#fff3b0"/><circle cx="96" cy="42" r="4.5" fill="#fff"/><circle cx="68" cy="118" r="5" fill="#fff3b0"/><circle cx="148" cy="134" r="6" fill="#fff"/>`,
      'bg-rainbow': `<rect width="200" height="200" rx="28" fill="#dcedf8"/><path d="M22 150 A78 78 0 0 1 178 150" fill="none" stroke="#f06088" stroke-width="14"/><path d="M36 150 A64 64 0 0 1 164 150" fill="none" stroke="#ffd54f" stroke-width="14"/><path d="M50 150 A50 50 0 0 1 150 150" fill="none" stroke="#7bc456" stroke-width="14"/><path d="M64 150 A36 36 0 0 1 136 150" fill="none" stroke="#5aa5db" stroke-width="14"/>`,
    };
    return `<svg class="shop-svg" viewBox="0 0 200 200" aria-hidden="true">${bgMap[item.id] ?? bgMap['bg-meadow']}</svg>`;
  }
  if (item.id === 'hat-none' || item.id === 'acc-none') {
    return `<svg class="shop-svg" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="66" fill="#fff6e0" stroke="#e2c287" stroke-width="6"/><circle cx="100" cy="100" r="16" fill="#d94468"/><path d="M100 84 C94 68 78 68 82 82 C88 84 96 84 100 84 Z M100 84 C106 68 122 68 118 82 C112 84 104 84 100 84 Z" fill="#63a845"/></svg>`;
  }
  const view = item.slot === 'hat' ? '34 0 132 76' : item.id === 'acc-glasses' ? '52 44 96 46' : item.id === 'acc-star' ? '114 54 74 110' : '32 96 136 86';
  return `<svg class="shop-svg" viewBox="${view}" aria-hidden="true">${overlaySvg(item.id)}</svg>`;
}
