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

/** 2D 문자열 도트 맵을 선명한 픽셀 SVG(<rect>)로 변환한다. 같은 색 가로 연속 픽셀은 합쳐 가볍게 만든다. */
function pxGrid(rows: readonly string[], pal: Record<string, string>, ox = 0, oy = 0, cell = 10): string {
  const out: string[] = [];
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; ) {
      const ch = r[x];
      let end = x + 1;
      while (end < r.length && r[end] === ch) end++;
      const fill = pal[ch];
      if (fill) out.push(`<rect x="${ox + x * cell}" y="${oy + y * cell}" width="${(end - x) * cell}" height="${cell}" fill="${fill}"/>`);
      x = end;
    }
  }
  return `<g shape-rendering="crispEdges">${out.join('')}</g>`;
}

/** 공통 도트 팔레트 */
const PAL: Record<string, string> = {
  o: '#4a2c12', // 진한 갈색 테두리
  w: '#ffffff', // 하얀 빛 반사
  r: '#e0475b', // 베리 빨강
  R: '#a8223a', // 진한 베리 그림자
  p: '#ff8aa8', // 밝은 분홍
  P: '#f06088', // 딸기 분홍
  g: '#6cb848', // 밝은 잎 초록
  G: '#3f7c26', // 진한 잎 초록
  l: '#a9e36f', // 연두 하이라이트
  y: '#ffd54f', // 황금 노랑
  Y: '#e09d1f', // 진한 금 그림자
  k: '#fff3a8', // 밝은 별빛
  b: '#52a3de', // 하늘 파랑
  B: '#2d6a96', // 진한 파랑
  n: '#2d3f73', // 남색 학사모
  N: '#1a264d', // 진한 남색
  c: '#c88d48', // 탐험 모자 갈색
  C: '#945d24', // 진한 갈색
  t: '#f2c88f', // 밝은 모자 띠
  s: '#dcedf8', // 유리 하늘색
  m: '#9c6bc9', // 보라
  d: '#ffe7b3', // 크림 노랑
};

type SpriteSpec = {rows: readonly string[]; ox: number; oy: number; cell: number; previewBox?: string};

const ITEM_SPRITES: Record<string, SpriteSpec> = {
  'hat-leaf': {
    ox: 52, oy: 4, cell: 6,
    rows: [
      '....ooo..ooo....',
      '..oollGooGlloo..',
      '.olllggoogglllo.',
      '.ogggggoogggggo.',
      '..oGGggoogggGo..',
      '...oooGooGooo...',
      '......oGGoo.....',
      '.......oo.......',
    ],
  },
  'hat-flower': {
    ox: 44, oy: 12, cell: 5,
    rows: [
      '......oo....oo......',
      '.....opPo..owwo.....',
      '..oo.oPyo..owyo.oo..',
      '.owwGoPPoGGowwoGbbGo',
      '.owyGGooGGGGooGGbybo',
      '.oGwwGGGGGGGGGGbbGo.',
      '..ooGGGGooooGGGGoo..',
      '....oooo....oooo....',
    ],
  },
  'hat-ribbon': {
    ox: 52, oy: 8, cell: 6,
    rows: [
      '..ooo......ooo..',
      '.oPPpo.oo.opPPo.',
      'oPwpPPoPPoPPpwPo',
      'oPPPPPoPRoPPPPPo',
      'oPPRPPoRRoPPRPPo',
      '.oRRPooPPooPRRo.',
      '..ooo.oRRo.ooo..',
      '.....oPo.oPo....',
    ],
  },
  'hat-explorer': {
    ox: 46, oy: 2, cell: 6,
    rows: [
      '.....oooooo.....',
      '....occttcco....',
      '...occcccccco...',
      '...occCCCCcco...',
      '..ooGGGGGGyGoo..',
      '.ocGGGGGGyyGGco.',
      'occCCCCCCCCCCcco',
      '.oooooooooooooo.',
    ],
  },
  'hat-grad': {
    ox: 46, oy: 0, cell: 6,
    rows: [
      '......oooo......',
      '....oonnnnoo....',
      '..oonnnnnnnnoo..',
      'oonnnnnnnnnnnnoo',
      'ooNNNNNNNNNNNnyo',
      '..ooNNNNNNNNoyyo',
      '...oNNnnnnNNo.yo',
      '...oooooooooo.Yo',
      '.............oYo',
      '..............oo',
    ],
  },
  'hat-crown': {
    ox: 58, oy: 2, cell: 6,
    rows: [
      '......oo......',
      'oo...okyo...oo',
      'oyo..oyyo..oyo',
      'oyyo.oyyo.oyyo',
      'oyyyoyyyyoyyyo',
      'oybyyyryyyygyo',
      'oYYYYYYYYYYYYo',
      '.oooooooooooo.',
    ],
  },
  'acc-scarf': {
    ox: 58, oy: 102, cell: 6,
    rows: [
      'oo..........oo',
      'oPo........oPo',
      'oPPoo....ooPPo',
      '.oPprroorrpPo.',
      '..oRRRRRRRRo..',
      '...oooPPRoo...',
      '......oPPo....',
      '......oPRo....',
      '......oRRo....',
      '......o..o....',
    ],
  },
  'acc-glasses': {
    ox: 52, oy: 48, cell: 6,
    rows: [
      '...oooo..oooo...',
      '..oYyyYooYyyYo..',
      '.oYswssYYsswsYo.',
      'oYYssssYYssssYYo',
      '.oYssssYYssssYo.',
      '..oYyyYooYyyYo..',
      '...oooo..oooo...',
    ],
  },
  'acc-cape': {
    ox: 34, oy: 100, cell: 6,
    rows: [
      '....oo............oo....',
      '...oGGo..oooooo..oGGo...',
      '..oGgGGoGGykyGGoGGgGGo..',
      '.oGggGGooGYyYGoGGggGGo..',
      '.oGggGo..ooooo..oGggGo..',
      'oGgggGo.........oGgggGo.',
      'oGggGGo.........oGggGGo.',
      'oGGgGGo.........oGGgGGo.',
      '.oGGGo...........oGGGo..',
      '..ooo.............ooo...',
    ],
  },
  'acc-star': {
    ox: 120, oy: 56, cell: 6,
    rows: [
      '....oo....',
      '...okyo...',
      'oooyyykooo',
      'oyyywyyyyo',
      '.oYyyyyYo.',
      '..oyYYyo..',
      '.oyooCoyo.',
      '.oo..oCo..',
      '......oCo.',
      '.......oCo',
      '........oo',
    ],
  },
};

const SKILL_SPRITES: Record<SkillKey, readonly string[]> = {
  berry: [
    '................',
    '.....oo..oo.....',
    '....oGgooggO....',
    '...oGlggglgGo...',
    '....ooGooGoo....',
    '...ooorrrrooo...',
    '..orrpprrrrrro..',
    '..orrwprrrrrro..',
    '..orrrrrrrrrRo..',
    '..orrrprrrrRRo..',
    '...orrrrrrRRo...',
    '....orrrrRRo....',
    '.....orRRRo.....',
    '......oooo......',
    '................',
    '................',
  ],
  growth: [
    '................',
    '...........oo...',
    '..........okyo..',
    '....ooo..oo.oo..',
    '...ollgooo......',
    '..olgggoo.ooo...',
    '..ogggGoogllgo..',
    '...oooGooggggo..',
    '......oGooGoo...',
    '......oGGo......',
    '....oooGGooo....',
    '...occcccccco...',
    '....oCCCCCCo....',
    '....occcccco....',
    '.....oooooo.....',
    '................',
  ],
  hint: [
    '................',
    '....oooooo......',
    '...oBBBBBBoo....',
    '..oBsswwsssBo...',
    '..oBswsssssBo...',
    '..oBsssssssBo...',
    '..oBsssssssBo...',
    '...oBsssssBo....',
    '....ooBBBBoo....',
    '......oooBCo....',
    '.........oCCo...',
    '..........oCCo..',
    '...........oCCo.',
    '............oCo.',
    '.............oo.',
    '................',
  ],
  daily: [
    '................',
    '....oo....oo....',
    '...oyyo..oyyo...',
    '...oyYyooyYyo...',
    '..ooYYYYYYYYoo..',
    '.oPPPPPyyPPPPPo.',
    '.oPppPPyyPPppPo.',
    '..ooPPPyyPPPoo..',
    '..oRRRRyyRRRRo..',
    '..oRPPPyyPPPRo..',
    '..oRPPPyyPPPRo..',
    '..oRRRRyyRRRRo..',
    '..oRRRRyyRRRRo..',
    '...oooooooooo...',
    '................',
    '................',
  ],
};

const BG_SPRITES: Record<string, readonly string[]> = {
  'bg-meadow': [
    'sssssssssssykyss',
    'sswwwssssssyyyss',
    'swwwwwsssssyyyss',
    'ssssssssssssssss',
    'ssssssswwwssssss',
    'sssssswwwwwsssss',
    'ssssssssssssssss',
    'ggggggssssgggggg',
    'llllggggggggllll',
    'gglgggglgggggglg',
    'ggpgggggggggyggg',
    'ggggggwggggggggg',
    'GGGGggggggggGGGG',
    'GGGGGGggggGGGGGG',
    'GGGGGGGGGGGGGGGG',
    'GGGGGGGGGGGGGGGG',
  ],
  'bg-berry': [
    'pppppppppppppppp',
    'ppwpppppPpppppwp',
    'pppppppppppppppp',
    'ppppPpppppppPppp',
    'pppppppppppppppp',
    'pPppppppppppppPp',
    'ppppppppwppppppp',
    'PPPPppppppppPPPP',
    'PPPggPPPPPPggPPP',
    'PPgrrgPPPPgrrgPP',
    'PPgrrgPPPPgrrgPP',
    'PPPggPPPPPPggPPP',
    'PPPPPPPPPPPPPPPP',
    'PPPrPPPPPPPrPPPP',
    'PPPPPPPPPPPPPPPP',
    'PPPPPPPPPPPPPPPP',
  ],
  'bg-library': [
    'dddddddddddddddd',
    'dCCCCCCCCCCCCCCd',
    'dCrrCggCbbCmmCCd',
    'dCrrCggCbbCmmCCd',
    'dCrrCggCbbCmmCCd',
    'dCCCCCCCCCCCCCCd',
    'dccccccccccccccd',
    'dCyyCrrCggCbbCCd',
    'dCyyCrrCggCbbCCd',
    'dCyyCrrCggCbbCCd',
    'dCCCCCCCCCCCCCCd',
    'dccccccccccccccd',
    'dCbbCmmCyyCrrCCd',
    'dCbbCmmCyyCrrCCd',
    'dCCCCCCCCCCCCCCd',
    'dddddddddddddddd',
  ],
  'bg-star': [
    'NNNNNNNNNNNNNNNN',
    'NNkNNNNNNNNkyyNN',
    'NNNNNNNNNNkyyyNN',
    'NNNNNNwNNNyyyNNN',
    'NNNNNNNNNNyyyyNN',
    'NNNwNNNNNNNyykNN',
    'NNNNNNNNNNNNNNNN',
    'nnnnnnnnnnnnnnnn',
    'nnnknnnnnnnwnnnn',
    'nnnnnnnnnnnnnnnn',
    'nnnnnnknnnnnnnnn',
    'nnnnnnnnnnnnknnn',
    'nnnnnnnnnnnnnnnn',
    'nnBnnnnnnnnnnBnn',
    'BBBBnnnnnnnnBBBB',
    'BBBBBBBBBBBBBBBB',
  ],
  'bg-rainbow': [
    'ssssssssssssssss',
    'ssssrrrrrrrrssss',
    'ssrrPPPPPPPPrrss',
    'srPPyyyyyyyyPPrs',
    'rPyyggggggggyyPr',
    'PyggbbbbbbbbggyP',
    'ygbbssssssssbbyg',
    'gbbswwwsswwwsbbg',
    'bbswwwwwswwwwwsb',
    'bswwwwwwwwwwwwsb',
    'gggggggggggggggg',
    'llggggggggggggll',
    'gggggggygggggggg',
    'gggPgggggggPgggg',
    'GGGGggggggggGGGG',
    'GGGGGGGGGGGGGGGG',
  ],
};

export function skillSvg(key: SkillKey): string {
  const pal = {...PAL, O: '#3f7c26'};
  const bg: Record<SkillKey, string> = {berry: '#fde8ee', growth: '#ebf7da', hint: '#e3f1fb', daily: '#fff6db'};
  return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" rx="22" fill="${bg[key]}"/>${pxGrid(SKILL_SPRITES[key], pal, 0, 0, 10)}</svg>`;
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

/** 모자·소품 도트 오버레이 SVG (viewBox 0 0 200 200, bbo-cheer.png 비율 기준). */
export function overlaySvg(id: string): string {
  const sp = ITEM_SPRITES[id];
  if (!sp) return '';
  return pxGrid(sp.rows, PAL, sp.ox, sp.oy, sp.cell);
}

/** 상점 카드용 도트 아이콘 SVG. */
export function previewSvg(item: BboItem): string {
  if (item.slot === 'bg') {
    const grid = BG_SPRITES[item.id] ?? BG_SPRITES['bg-meadow'];
    return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><clipPath id="cp-${item.id}"><rect width="160" height="160" rx="22"/></clipPath><g clip-path="url(#cp-${item.id})">${pxGrid(grid, PAL, 0, 0, 10)}</g></svg>`;
  }
  if (item.id === 'hat-none' || item.id === 'acc-none') {
    const basic: readonly string[] = [
      '................',
      '.....oo..oo.....',
      '....oGgoogGo....',
      '...oGlggglgGo...',
      '....ooGooGoo....',
      '...ooorrrrooo...',
      '..orrpprrrrrro..',
      '..orrwprrrrrro..',
      '..orrrrrrrrrRo..',
      '...orrrrrrRRo...',
      '....orrrrRRo....',
      '.....orRRRo.....',
      '......oooo......',
      '................',
      '................',
      '................',
    ];
    return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" rx="22" fill="#fff6e0"/>${pxGrid(basic, PAL, 0, 10, 10)}</svg>`;
  }
  const sp = ITEM_SPRITES[item.id];
  if (!sp) return '<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"></svg>';
  const cols = sp.rows[0].length, rows = sp.rows.length;
  const cell = Math.floor(136 / Math.max(cols, rows));
  const ox = Math.floor((160 - cols * cell) / 2);
  const oy = Math.floor((160 - rows * cell) / 2);
  return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true">${pxGrid(sp.rows, PAL, ox, oy, cell)}</svg>`;
}
