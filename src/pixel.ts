/** 뽀짝이 방·아이템·능력용 고해상도 도트 아트(40×40 통일 캔버스, cell=5 → viewBox 200×200). */

export type PixelSprite = {
  rows: readonly string[];
  ox: number;
  oy: number;
  cell: number;
};

/** 2D 문자열 도트 맵을 선명한 픽셀 SVG(<rect>)로 변환한다. 가로 연속 동일 색상은 병합한다. */
export function pxGrid(rows: readonly string[], pal: Record<string, string>, ox = 0, oy = 0, cell = 5): string {
  const out: string[] = [];
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; ) {
      const ch = r[x];
      let end = x + 1;
      while (end < r.length && r[end] === ch) end++;
      const fill = pal[ch];
      if (fill) {
        out.push(`<rect x="${ox + x * cell}" y="${oy + y * cell}" width="${(end - x) * cell}" height="${cell}" fill="${fill}"/>`);
      }
      x = end;
    }
  }
  return `<g shape-rendering="crispEdges">${out.join('')}</g>`;
}

/** 따뜻한 동화풍 다단계 명암 도트 팔레트 */
export const PAL: Record<string, string> = {
  // 윤곽선 · 눈 · 그림자
  o: '#452210', // 따뜻한 다크 코코아 외곽선
  e: '#241007', // 진한 눈동자·코
  z: 'rgba(69,34,16,0.20)', // 바닥 그림자

  // 뽀짝이 푸들 털 5단계 명암
  '1': '#7c3415', // 깊은 곱슬 그림자
  '2': '#b25224', // 시나몬 중간 그림자
  '3': '#db7a3d', // 메인 카라멜 털색
  '4': '#f2a263', // 따뜻한 살구 하이라이트
  '5': '#ffd29d', // 밝은 크림 솜털
  q: '#ff8ea8', // 발그레 볼·혀
  Q: '#d94e6d', // 입 안 진한 분홍
  u: '#5a2812', // 발바닥 젤리

  // 베리 · 딸기 · 빨강 5단계
  R: '#941b34', // 진한 루비 그림자
  r: '#df3b57', // 생생한 베리 빨강
  P: '#f46a8c', // 딸기 분홍
  p: '#ffa8bf', // 파스텔 분홍
  v: '#ffe0ea', // 연분홍 하이라이트

  // 숲 · 나뭇잎 초록 5단계
  E: '#234f17', // 깊은 솔잎 그림자
  G: '#3d7c27', // 진한 숲 초록
  g: '#69b844', // 밝은 나뭇잎 초록
  l: '#a5df69', // 연두 하이라이트
  L: '#d9f7a8', // 이슬 연두빛

  // 황금 · 별빛 · 햇살 5단계
  D: '#9c5e10', // 청동 그림자
  Y: '#de961b', // 진한 꿀 골드
  y: '#ffd24a', // 밝은 황금 노랑
  k: '#fff2a6', // 반짝 별빛
  w: '#ffffff', // 순백 광택

  // 하늘 · 밤하늘 · 유리 7단계
  N: '#182447', // 깊은 밤하늘
  n: '#293e75', // 남색·학사모
  I: '#415ca3', // 인디고 밤하늘
  B: '#2b6b9e', // 진한 파랑
  b: '#5aaae3', // 맑은 하늘 파랑
  s: '#a8dbf7', // 부드러운 하늘색
  S: '#e2f4ff', // 연하늘 구름빛
  a: 'rgba(205,240,255,0.46)', // 반투명 안경 렌즈
  A: 'rgba(255,255,255,0.78)', // 안경 렌즈 반사광

  // 나무 · 탐험모자 · 책장 5단계
  X: '#6b3d18', // 진한 원목
  C: '#9c5f2a', // 중간 가죽·책장
  c: '#cc8f4e', // 따뜻한 황토
  t: '#f0ca8e', // 밝은 크림 띠
  d: '#fff2d1', // 크림·등불빛

  // 라벤더 · 보라 3단계
  M: '#68409e', // 진한 보라
  m: '#9f72d4', // 라벤더
  V: '#dac2f7', // 연보라
};

// ── 40×40 도트 뽀짝이 본체 (bbo-cheer.png의 곱슬 푸들 + 만세 포즈 + 꼬리 + 머리 베리) ──
const BBO_BODY_ROWS: readonly string[] = [
  '........................................', // 0
  '........................................', // 1
  '........................................', // 2
  '........................................', // 3
  '........................................', // 4
  '........................................', // 5
  '........................................', // 6
  '........................................', // 7
  '...............oooo.oooo................', // 8  머리 정수리 곱슬
  '............ooo4433o3344ooo.............', // 9
  '..........oo454333444333454oo...........', // 10
  '........oo3433445444445443343oo.........', // 11
  '.......o34323444444444444432343o........', // 12 귀 시작
  '......o4332o344444444444443o2334o.......', // 13
  '.....o4323o34ew4444444444we43o3234o.....', // 14 눈 상단(광택)
  '.....o3323o34ee4444444444ee43o3233o.....', // 15 눈 중단
  '....o43232o34e1444ew444441e43o23234o....', // 16 눈 하단 + 코
  '....o33232o3qq4444ee444444qq3o23233o....', // 17 볼터치 + 코
  '.....o3212o3qq444e44e44444qq3o2123o.....', // 18 입꼬리
  '.....o212oo334444eQQe4444433oo212o......', // 19 활짝 웃는 입
  '......ooo45o233444qq4444332o54ooo.......', // 20 만세 앞발 상단 + 혀
  '........o545o2233333333322o545o.........', // 21 앞발 + 목
  '.......o45u45oo2223333222oo54u54o.......', // 22 발바닥 젤리 + 목선
  '.......o4u4u43o3344444433o34u4u4o.......', // 23
  '........o44333o3445555443o33344o........', // 24 팔 연결 + 가슴
  '.........oo332o3455555543o233oo.........', // 25
  '.........oo322234455554432223oo.........', // 26 꼬리 시작 + 배
  '.......oo43o2233444554443322o...........', // 27 퐁실 꼬리
  '......o4543o2233344444433322o...........', // 28
  '......o4332o2233334444333322o...........', // 29
  '.......o321o2233333333333322o...........', // 30
  '........ooo.o23332oooo23332o............', // 31 다리 갈라짐
  '............o34332o..o23343o............', // 32
  '............o34332o..o23343o............', // 33
  '...........o454332o..o233454o...........', // 34 발
  '...........o343322o..o223343o...........', // 35
  '............oooooo....oooooo............', // 36 발 윤곽
  '..........zzzzzzzzzzzzzzzzzzzz..........', // 37 부드러운 바닥 그림자
  '........................................', // 38
  '........................................', // 39
];

/** 모자를 쓰지 않았을 때 머리 위에 얹히는 뽀짝이 시그니처 산딸기 + 잎사귀 */
const BBO_BERRY_CROWN: PixelSprite = {
  ox: 15 * 5,
  oy: 3 * 5,
  cell: 5,
  rows: [
    '..oo..oo..', // y=3
    '.oLgooggO.', // y=4 (O → G로 치환)
    '..oGooGo..', // y=5
    '..orrrro..', // y=6
    '.orwrrrRo.', // y=7
    '.orPrrRRo.', // y=8
    '..oRRRRo..', // y=9
  ],
};

/** 뽀짝이 주위 작은 별빛 반짝이 */
const BBO_SPARKLES: PixelSprite = {
  ox: 3 * 5,
  oy: 6 * 5,
  cell: 5,
  rows: [
    '..D.............................', // y=6
    '.Dyk............................', // y=7
    'Dykwo...........................', // y=8
    '.Dyk............................', // y=9
    '..D.............................', // y=10
    '................................', // 11
    '................................', // 12
    '................................', // 13
    '................................', // 14
    '................................', // 15
    '................................', // 16
    '................................', // 17
    '................................', // 18
    '................................', // 19
    '................................', // 20
    '................................', // 21
    '................................', // 22
    '.............................D..', // 23
    '............................Dyk.', // 24
    '...........................Dykwo', // 25
    '............................Dyk.', // 26
    '.............................D..', // 27
  ],
};

// ── 모자 · 소품 고해상도 도트 스프라이트 (모두 40×40 캔버스 기준 cell=5!) ──
export const ITEM_SPRITES: Record<string, PixelSprite> = {
  // 새싹 핀 (머리에 쏙 꽂힌 통통한 쌍떡잎 새싹 + 이슬 반짝이)
  'hat-leaf': {
    ox: 12 * 5,
    oy: 1 * 5,
    cell: 5,
    rows: [
      '....ooo..ooo....',
      '..ooLLGooGLLoo..',
      '.oLwllgGGgllwLo.',
      '.olllggGGgglllo.',
      '.oggggGooGggggo.',
      '..oGGgGooGgGGo..',
      '...oooGooGooo...',
      '......oGGo......',
      '......oEEo......',
      '.......oo.......',
    ],
  },

  // 꽃 화관 (분홍·하양·하늘 들꽃과 잎사귀가 어우러진 화관)
  'hat-flower': {
    ox: 10 * 5,
    oy: 5 * 5,
    cell: 5,
    rows: [
      '......oo....oo......',
      '.....oPpo..oSwo.....',
      '..oo.opyo..owyoo.oo.',
      '.oSwGoPpoGGoSwoGobbo',
      '.owyGGooGGGGooGGbybo',
      'oGSwwGglGGGGlgGGbbGo',
      '.ooGGGggGGGGggGGGoo.',
      '...oooGGGGGGGGooo...',
    ],
  },

  // 딸기 리본 (풍성한 입체 주름과 반짝이 하이라이트 리본)
  'hat-ribbon': {
    ox: 11 * 5,
    oy: 2 * 5,
    cell: 5,
    rows: [
      '..oooo......oooo..',
      '.oPppPo.oo.oPppPo.',
      'oPvwpPPoPPoPPpwvPo',
      'oPpPPPPoPRoPPPPpPo',
      'oPPPPRPoRRoPRPPPPo',
      '.oPRRRPoPPoPRRRPo.',
      '..oooo.oRRo.oooo..',
      '......oPo.oPo.....',
      '.....oPRo.oRPo....',
      '......oo...oo.....',
    ],
  },

  // 숲 탐험 모자 (입체 크라운 + 초록 띠 + 황금 버클 + 둥근 챙)
  'hat-explorer': {
    ox: 9 * 5,
    oy: 1 * 5,
    cell: 5,
    rows: [
      '.......oooooooo.......',
      '.....ooccttttccoo.....',
      '....occtccccccctco....',
      '...occcccccccccCCco...',
      '...occcCCCCCCCCCCco...',
      '..ooGGGGGGyyGGGGGGoo..',
      '.occGGGGGGykGGGGGGcco.',
      'occtCCCCCCCCCCCCCCtcco',
      'oXXXXXXXXXXXXXXXXXXXXo',
      '.oooooooooooooooooooo.',
    ],
  },

  // 사전 박사모 (반듯한 마름모 학사모 + 황금 술)
  'hat-grad': {
    ox: 9 * 5,
    oy: 0 * 5,
    cell: 5,
    rows: [
      '.........oooo.........',
      '.......oonnnnoo.......',
      '.....oonnIInnnnoo.....',
      '...oonnIIIIIInnnnoo...',
      '.oonnIIIIInnnnnnnnnoo.',
      'oonnnnnnnnnnnnnnnnnyoo',
      '.ooNNNNNNNNNNNNNNoyyo.',
      '...ooNNnnnnnnNNo..oyo.',
      '....oNNnnnnnnNNo..oYo.',
      '....oooooooooooo..oyyo',
      '..................oYYo',
      '...................oo.',
    ],
  },

  // 베리숲 왕관 (세 봉우리 진주 + 루비·에메랄드·사파이어 보석 왕관)
  'hat-crown': {
    ox: 11 * 5,
    oy: 1 * 5,
    cell: 5,
    rows: [
      '........oo........',
      '.oo....okwo....oo.',
      'okwo...oyyo...okwo',
      'oyyo..oyyyyo..oyyo',
      'oyyyo.oykyyo.oyyyo',
      'oyyyyoyyyyyyoyyyyo',
      'oyybyyyyrryyyygyyo',
      'oyyBYYYYRRYYYYGyyo',
      'oDDDDDDDDDDDDDDDDo',
      '.oooooooooooooooo.',
    ],
  },

  // 딸기 목도리 (도톰한 니트 줄무늬 + 늘어뜨린 끝자락)
  'acc-scarf': {
    ox: 12 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      'oo............oo',
      'oPo..........oPo',
      'oPPoo......ooPPo',
      '.oPprrppprrrpPo.',
      '..oRrPprrRrPpRo.',
      '...oRRRRRRRRRo..',
      '....ooooPPRoo...',
      '.......oPpPo....',
      '.......oPRRo....',
      '.......oPpPo....',
      '.......oR.Ro....',
    ],
  },

  // 똑똑 안경 (반투명 하늘 렌즈라 뽀짝이의 반짝이는 눈이 그대로 비쳐 보임!)
  'acc-glasses': {
    ox: 12 * 5,
    oy: 13 * 5,
    cell: 5,
    rows: [
      '.ooooo....ooooo.',
      'oYyyyYo..oYyyyYo',
      'oYAaaYooooYAaaYo',
      'oYaaaYyyyyYaaaYo',
      'oYaaAYo..oYaaAYo',
      '.ooooo....ooooo.',
    ],
  },

  // 숲 탐험 망토 (앞면: 목깃 + 황금 나뭇잎 브로치)
  'acc-cape': {
    ox: 13 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      'oo..........oo',
      'oGoo......ooGo',
      '.oGgGooooGgGo.',
      '..oGGoYYoGGo..',
      '...ooYkwYoo...',
      '.....oDDo.....',
    ],
  },

  // 별빛 요술봉 (뽀짝이 오른발에 꼭 쥔 반짝이는 별 지팡이)
  'acc-star': {
    ox: 26 * 5,
    oy: 7 * 5,
    cell: 5,
    rows: [
      '.....oo.....',
      '....okwo....',
      '....oyyo....',
      'oooyyyyyyooo',
      'okyywyyyyyko',
      '.oYyyyyyyYo.',
      '..oYyyyyYo..',
      '.oyyYooYyyo.',
      '.oyYoCooyYo.',
      '..oo.oCo.oo.',
      '.....oCo....',
      '....oCo.....',
      '....oCo.....',
      '...oCo......',
      '...oo.......',
    ],
  },

  // ── 신규 모자 7종 ──
  // 화가 베레모 (따뜻한 딸기빛 베레모 + 꼭지)
  'hat-beret': {
    ox: 11 * 5,
    oy: 2 * 5,
    cell: 5,
    rows: [
      '........oo........',
      '.......oRRo.......',
      '....ooooRRoooo....',
      '..ooPPppPPPPPpoo..',
      '.oPvwpPPPPPPPPPpo.',
      'oPppPPPPPPPPPRRRPo',
      'oPPPPPPRRRRRRRRRRo',
      '.ooRRRRRRRRRRRRoo.',
      '...oooooooooooo...',
    ],
  },

  // 하늘 야구모자 (발랄한 볼캡 + 노랑 별 배지 + 챙)
  'hat-cap': {
    ox: 11 * 5,
    oy: 2 * 5,
    cell: 5,
    rows: [
      '......oooooo......',
      '....oobssbbboo....',
      '...obsSwbbbbBbo...',
      '..obbbbykbbbbBbo..',
      '..obbbbyybbbbBbo..',
      '.oobbbbbbbBBBBo...',
      'ooBBBBBBBBBBBBBooo',
      'oBBBBBBBBBBBBBBBBo',
      '.oooooooooooooooo.',
    ],
  },

  // 토끼 귀 머리띠 (쫑긋 하얀 토끼 귀 + 분홍 속귀)
  'hat-bunny': {
    ox: 12 * 5,
    oy: 0 * 5,
    cell: 5,
    rows: [
      '..ooo......ooo..',
      '.owwwo....owwwo.',
      '.owpwo....owpwo.',
      '.owpwo....owpwo.',
      '.owPwo....owPwo.',
      '.owPwo....owPwo.',
      '.owwwo....owwwo.',
      '..owwoooooowwo..',
      '..oPPPPPPPPPPo..',
      '...oooooooooo...',
    ],
  },

  // 꼬마 요리사 모자 (폭신폭신 구름 주름 쉐프 모자)
  'hat-chef': {
    ox: 11 * 5,
    oy: 0 * 5,
    cell: 5,
    rows: [
      '....ooo..ooo....',
      '..oowwwoowwwoo..',
      '.owwwwwwwwwwwwo.',
      'owwwwSwwwwSwwwwo',
      'owwwwSwwwwSwwwwo',
      '.oSSwwSwwSwwSSo.',
      '..ooSSSSSSSSoo..',
      '...owwwwwwwwo...',
      '...oSSSSSSSSo...',
      '...oooooooooo...',
    ],
  },

  // 별빛 마법사 모자 (뾰족 남색 고깔 + 황금 띠 + 별 무늬)
  'hat-wizard': {
    ox: 9 * 5,
    oy: 0 * 5,
    cell: 5,
    rows: [
      '...........ooo........',
      '..........onnno.......',
      '.........onnInno......',
      '........onIIykno......',
      '.......onnnnyynno.....',
      '......onnnIInnnnno....',
      '.....onnnnyknnnnnno...',
      '....ooYYYYyyyyYYYYoo..',
      '..oonnNNNNNNNNNNNNnnoo',
      'oonNNNNNNNNNNNNNNNNNno',
      '.oooooooooooooooooooo.',
    ],
  },

  // 고양이 귀 비니 (포근한 라벤더 니트 고양이 귀 모자)
  'hat-cat': {
    ox: 11 * 5,
    oy: 2 * 5,
    cell: 5,
    rows: [
      '.oo............oo.',
      'ommo..........ommo',
      'ompMo..oooo..oMpmo',
      'omVMoomVmmVmooMVmo',
      '.ommmmmmmmmmmmmmo.',
      '.omVmVmmmmmmVmVmo.',
      '.oMMmMMMMMMMMmMMo.',
      '.oMVmVMmMMmMVmVMo.',
      '..oooooooooooooo..',
    ],
  },

  // 숲 요정 빛고리 (머리 위에 반짝 떠 있는 황금 천사 링)
  'hat-halo': {
    ox: 11 * 5,
    oy: 1 * 5,
    cell: 5,
    rows: [
      '....oooooooooo....',
      '..ooDyykkwkyyDoo..',
      '.oDykwoooooowkyDo.',
      '.oYyyo......oyyYo.',
      '..oYYyoooooooyYo..',
      '...ooDYYYYYYDoo...',
      '.....oooooooo.....',
    ],
  },

  // ── 신규 소품 7종 ──
  // 나비넥타이 (단정하고 귀여운 딸기빛 리본 타이)
  'acc-bowtie': {
    ox: 15 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      '.oo....oo.',
      'oPpoooopPo',
      'oPwPoPoPPo',
      'oPPRoRoRPo',
      '.oo.oo.oo.',
    ],
  },

  // 황금 도장 메달 (리본 끈에 달린 반짝이 금메달)
  'acc-medal': {
    ox: 15 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      'oPo....oPo',
      '.oPo..oPo.',
      '..oPooPo..',
      '..ooYYoo..',
      '.oYykkyYo.',
      '.oYykwyYo.',
      '.oYyyyyYo.',
      '..oYYYYo..',
      '...oooo...',
    ],
  },

  // 멋쟁이 선글라스 (시크하고 귀여운 둥근 선글라스)
  'acc-shades': {
    ox: 12 * 5,
    oy: 13 * 5,
    cell: 5,
    rows: [
      '.ooooo....ooooo.',
      'oNNNNNo..oNNNNNo',
      'oNwInNooooNwInNo',
      'oNnnNNooooNnnNNo',
      'oNNNNNo..oNNNNNo',
      '.ooooo....ooooo.',
    ],
  },

  // 도토리 크로스백 (어깨끈 + 깜찍한 도토리 모양 가방)
  'acc-bag': {
    ox: 13 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      'oo............',
      '.oXo..........',
      '..oXo.........',
      '...oXo........',
      '....oXo..oooo.',
      '.....oXooXXXXo',
      '......oXCXcCXo',
      '......ooocccco',
      '.......oct4cco',
      '.......occcCCo',
      '........oCCCo.',
      '.........ooo..',
    ],
  },

  // 꼬마 국어사전 (오른발에 꼭 든 빨간 미니 사전)
  'acc-book': {
    ox: 26 * 5,
    oy: 16 * 5,
    cell: 5,
    rows: [
      '.oooooooo.',
      'oRrrrrrrro',
      'oRrPwwrrro',
      'oRrPyyrrro',
      'oRrrrrrrro',
      'oRrrrrrrro',
      'oRrrrrrrro',
      'oRrrrrrrro',
      'oRddwwddro',
      '.oooooooo.',
    ],
  },

  // 요정 반짝 날개 (앞면: 날개 빛 가루 반짝이)
  'acc-wings': {
    ox: 7 * 5,
    oy: 16 * 5,
    cell: 5,
    rows: [
      '.w........................',
      'kSw.......................',
      '.w........................',
      '..........................',
      '..........................',
      '........................w.',
      '.......................wSk',
      '........................w.',
    ],
  },

  // 천사 깃털 날개 (앞면: 포근한 황금·하얀 빛 반짝이)
  'acc-angel': {
    ox: 6 * 5,
    oy: 15 * 5,
    cell: 5,
    rows: [
      '..k.........................',
      '.kwk........................',
      '..k.........................',
      '............................',
      '............................',
      '.........................k..',
      '........................kwk.',
      '.........................k..',
    ],
  },
};

/** 뽀짝이 본체 뒤쪽에 그려지는 소품(망토 자락 · 요정 날개 · 천사 날개) */
export const ITEM_BACK_SPRITES: Record<string, PixelSprite> = {
  'acc-cape': {
    ox: 9 * 5,
    oy: 21 * 5,
    cell: 5,
    rows: [
      '....oo..............oo....',
      '...oGGo............oGGo...',
      '..oGggGo..........oGggGo..',
      '.oGgggGGo........oGgggGGo.',
      '.oGgggGGo........oGgggGGo.',
      'oGggggGGo........oGggggGGo',
      'oGgggGGGo........oGgggGGGo',
      'oGgggGGGo........oGgggGGGo',
      'oGggGGGGo........oGggGGGGo',
      'oGGGEEEGo........oGGGEEEGo',
      '.oEEykyGo........oGykyEEo.',
      '..oEyyyGo........oGyyyEo..',
      '...ooooo..........ooooo...',
    ],
  },

  // 요정 반짝 날개 (투명 하늘·라벤더빛 나비 요정 날개!)
  'acc-wings': {
    ox: 4 * 5,
    oy: 15 * 5,
    cell: 5,
    rows: [
      '...oooo..................oooo...',
      '.ooSSwSoo..............ooSwSSoo.',
      'oSSwwsSSbo............obSSswwSSo',
      'oSwwsssSSbo..........obSSssswwSo',
      'oSsVVssSSbo..........obSSssVVsSo',
      '.oSsVVsSbo............obSsVVsSo.',
      '..ooSsSSbo............obSSsSoo..',
      '...ooSSbo..............obSSoo...',
      '..oSSssbo..............obssSSo..',
      '.oSwssVbo..............obVsswSo.',
      '.oSsVVbo................obVVsSo.',
      '..ooBbo..................obBoo..',
      '....oo....................oo....',
    ],
  },

  // 천사 깃털 날개 (풍성한 순백 깃털 날개!)
  'acc-angel': {
    ox: 3 * 5,
    oy: 15 * 5,
    cell: 5,
    rows: [
      '....oooo..................oooo....',
      '..oowwwwoo..............oowwwwoo..',
      '.owwwwwwwwo............owwwwwwwwo.',
      'owwwwwSSwwwo..........owwwSSwwwwwo',
      'owwwwSSSSwwo..........owwSSSSwwwwo',
      '.owwwSSwwwwo..........owwwwSSwwwo.',
      '..owwwSSwwwo..........owwwSSwwwo..',
      '...owwwSSwwo..........owwSSwwwo...',
      '..oowwwSSwwo..........owwSSwwwoo..',
      '.owwwwSSwwwo..........owwwSSwwwwo.',
      '..oowwSSwwo............owwSSwwoo..',
      '....ooSSoo..............ooSSoo....',
      '......oo..................oo......',
    ],
  },
};

// ── 20×20 고해상도 능력 아이콘 4종 ──
export const SKILL_SPRITES: Record<'berry' | 'growth' | 'hint' | 'daily', readonly string[]> = {
  // 열매 따기: 윤기 좌르르 통통한 산딸기
  berry: [
    '....................',
    '.......oo..oo.......',
    '.....ooLgooGloo.....',
    '....oLllgGGgllLo....',
    '....ogggGooGgggo....',
    '.....oooGooGooo.....',
    '....ooorrrrrrooo....',
    '...orrPprrrrrrrro...',
    '..orrvwPprrrrrrrRo..',
    '..orrpPPrrrrrrrRRo..',
    '..orrrrrrrPrrrrRRo..',
    '..orrrrrrPprrrrRRo..',
    '...orrrrrrrrrRRRo...',
    '...orrrrPrrrRRRRo...',
    '....orrrrrrRRRRo....',
    '.....orrrrRRRRo.....',
    '......orRRRRRo......',
    '.......oooooo.......',
    '....................',
    '....................',
  ],
  // 쑥쑥 간식: 반짝이 별빛이 피어오르는 화분 새싹
  growth: [
    '....................',
    '..............o.....',
    '.............oko....',
    '............okwko...',
    '....oooo.....oko....',
    '...oLllgo.....o.....',
    '..oLllggoo..oooo....',
    '..oggggGooollggLo...',
    '...ooGGGooggggggo...',
    '.....oooGooGggoo....',
    '........oGGo........',
    '....oooooGgooooo....',
    '...oCttttttttttCo...',
    '...occcccccccccCo...',
    '....oCccccccccCo....',
    '....oCccccCCCcCo....',
    '.....oCCCCCCCCo.....',
    '......oooooooo......',
    '....................',
    '....................',
  ],
  // 탐정 코: 유리 광택이 도는 황금빛 돋보기
  hint: [
    '....................',
    '.....oooooooo.......',
    '...ooYyyyyyyYoo.....',
    '..oYyBSSSSSSBYyo....',
    '..oYBSSwwssssBYo....',
    '.oYBSwSsssssssBYo...',
    '.oYBSsssssssssBYo...',
    '.oYBssssssssssBYo...',
    '..oYBssssssssBYo....',
    '..oYyBssssssBYyo....',
    '...ooYyyyyyyYoo.....',
    '.....oooooooYYo.....',
    '...........oYCCo....',
    '............oCcco...',
    '.............oCcco..',
    '..............oCCo..',
    '...............oo...',
    '....................',
    '....................',
    '....................',
  ],
  // 아침 숲 선물: 리본이 풍성한 딸기 선물 상자
  daily: [
    '....................',
    '.....ooo....ooo.....',
    '....oykyo..okyyo....',
    '...oywyyyooyyywyo...',
    '...oYYYYyooYyyyyo...',
    '..oooYYYYYYYYYYooo..',
    '.oPPpPPPykkyPPPpPPo.',
    '.oPPPPPPyyyyPPPPPPo.',
    '.ooRRRRRyyyyRRRRRoo.',
    '..oRRRRRyyyyRRRRRo..',
    '..oRPPPpyyyyPPPPPo..',
    '..oRPPPpyyyyPPPPPo..',
    '..oRPPPPyyyyPPPPRo..',
    '..oRPPPPyyyyPPPPRo..',
    '..oRRRRRyyyyRRRRRo..',
    '..oRRRRRyyyyRRRRRo..',
    '...oooooooooooooo...',
    '....................',
    '....................',
    '....................',
  ],
};

// ── 40×40 고해상도 배경 5종 (배경과 뽀짝이가 완벽히 같은 픽셀 밀도!) ──
function makeMeadow(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('s'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  // 하늘 그라데이션
  fill(0, 0, 39, 9, 's');
  fill(0, 10, 39, 25, 'S');
  // 따뜻한 해님 (우측 상단)
  fill(30, 3, 35, 8, 'y');
  fill(31, 2, 34, 9, 'y');
  fill(29, 4, 36, 7, 'y');
  fill(31, 4, 34, 7, 'k');
  fill(32, 4, 33, 5, 'w');
  // 몽실 구름 2개
  fill(4, 5, 12, 8, 'w'); fill(6, 4, 10, 4, 'w'); fill(3, 6, 13, 7, 'w');
  fill(20, 9, 26, 11, 'w'); fill(21, 8, 25, 8, 'w');
  // 먼 언덕 & 풀밭
  for (let x = 0; x < 40; x++) {
    const hill = Math.round(25 + Math.sin(x * 0.17) * 2.2);
    for (let y = hill; y < 40; y++) g[y][x] = y < hill + 2 ? 'l' : y < 33 ? 'g' : 'G';
  }
  // 풀잎 포인트 & 들꽃
  const flowers: [number, number, string][] = [[4, 31, 'p'], [7, 34, 'y'], [11, 29, 'w'], [31, 30, 'p'], [35, 34, 'w'], [28, 35, 'y']];
  for (const [fx, fy, fc] of flowers) {
    g[fy][fx] = fc;
    if (g[fy - 1]) g[fy - 1][fx] = 'w';
    if (g[fy + 1]) g[fy + 1][fx] = 'G';
  }
  return g.map(r => r.join(''));
}

function makeBerryBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('v'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  fill(0, 0, 39, 14, 'v');
  fill(0, 15, 39, 27, 'p');
  // 둥근 딸기 덤불
  for (let x = 0; x < 40; x++) {
    const bush = Math.round(26 + Math.cos(x * 0.35) * 2);
    for (let y = bush; y < 40; y++) g[y][x] = y < bush + 2 ? 'g' : y < 34 ? 'G' : 'E';
  }
  // 반짝이는 분홍 꽃잎
  for (const [x, y] of [[5, 5], [14, 8], [26, 5], [34, 9], [9, 16], [31, 17]]) {
    g[y][x] = 'w';
    g[y][x + 1] = 'P';
  }
  // 통통한 산딸기 열매들
  for (const [bx, by] of [[5, 29], [10, 33], [32, 29], [35, 34], [3, 35]]) {
    fill(bx, by, bx + 2, by + 2, 'r');
    g[by][bx] = 'w';
    g[by + 2][bx + 2] = 'R';
    if (g[by - 1]) { g[by - 1][bx] = 'l'; g[by - 1][bx + 1] = 'g'; }
  }
  return g.map(r => r.join(''));
}

function makeLibraryBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('d'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  // 아늑한 원목 책장 배경
  fill(0, 0, 39, 39, 'X');
  // 선반 3단 (각 칸에 알록달록 책)
  const bookColors = ['r', 'g', 'b', 'y', 'm', 'P', 'c', 'B', 'G', 'r', 'm', 'y'];
  for (const sy of [2, 14, 26]) {
    fill(2, sy, 37, sy + 9, 'C');
    let bx = 3;
    let idx = sy;
    while (bx < 35) {
      const bw = 2 + (idx % 2);
      const bh = 7 + (idx % 3);
      const col = bookColors[idx % bookColors.length];
      fill(bx, sy + 10 - bh, Math.min(36, bx + bw - 1), sy + 9, col);
      // 책등 밝은 띠
      if (g[sy + 10 - bh + 1]?.[bx]) g[sy + 10 - bh + 1][bx] = 'd';
      bx += bw + 1;
      idx++;
    }
    fill(1, sy + 10, 38, sy + 11, 'c');
    fill(1, sy + 11, 38, sy + 11, 'X');
  }
  // 가운데 따뜻한 아치 창문
  fill(12, 3, 27, 13, 't');
  fill(14, 5, 25, 12, 'd');
  fill(19, 5, 20, 12, 'c');
  fill(14, 8, 25, 9, 'c');
  return g.map(r => r.join(''));
}

function makeStarBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('N'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  fill(0, 0, 39, 13, 'N');
  fill(0, 14, 39, 25, 'n');
  fill(0, 26, 39, 39, 'I');
  // 초승달 (우측 상단)
  fill(29, 3, 34, 9, 'y');
  fill(30, 2, 33, 10, 'y');
  fill(28, 4, 35, 8, 'y');
  fill(31, 4, 35, 8, 'N');
  fill(32, 3, 35, 9, 'N');
  g[4][29] = 'k'; g[5][29] = 'w';
  // 반짝 별들
  for (const [sx, sy] of [[5, 4], [12, 8], [21, 5], [7, 15], [33, 16], [4, 23], [35, 24]]) {
    g[sy][sx] = 'w';
    if (g[sy - 1]) g[sy - 1][sx] = 'k';
    if (g[sy + 1]) g[sy + 1][sx] = 'k';
    if (g[sy][sx - 1]) g[sy][sx - 1] = 'k';
    if (g[sy][sx + 1]) g[sy][sx + 1] = 'k';
  }
  for (const [sx, sy] of [[16, 3], [26, 12], [11, 20], [29, 21], [19, 13]]) g[sy][sx] = 'k';
  // 밤 언덕 실루엣
  for (let x = 0; x < 40; x++) {
    const hill = Math.round(32 + Math.sin(x * 0.2) * 2);
    for (let y = hill; y < 40; y++) g[y][x] = y < hill + 1 ? 'B' : 'N';
  }
  return g.map(r => r.join(''));
}

function makeRainbowBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('S'));
  const bands: [number, number, string][] = [
    [20, 23, 'P'],
    [17, 20, 'y'],
    [14, 17, 'l'],
    [11, 14, 's'],
    [8, 11, 'V'],
  ];
  for (let y = 0; y < 30; y++) {
    for (let x = 0; x < 40; x++) {
      const dist = Math.hypot(x - 19.5, (y - 29) * 1.05);
      for (const [r0, r1, ch] of bands) {
        if (dist >= r0 && dist < r1) { g[y][x] = ch; break; }
      }
    }
  }
  // 몽실 구름 양옆
  const cloud = (cx: number, cy: number) => {
    for (let y = cy - 2; y <= cy + 2; y++)
      for (let x = cx - 5; x <= cx + 5; x++)
        if (g[y]?.[x] && Math.hypot((x - cx) * 0.55, y - cy) < 2.6) g[y][x] = 'w';
  };
  cloud(6, 26); cloud(33, 26); cloud(19, 28);
  // 연두 풀밭 바닥
  for (let y = 30; y < 40; y++) {
    for (let x = 0; x < 40; x++) g[y][x] = y < 32 ? 'l' : y < 36 ? 'g' : 'G';
  }
  for (const [fx, fy, fc] of [[5, 34, 'p'], [12, 33, 'y'], [29, 34, 'w'], [35, 35, 'p']] as const) g[fy][fx] = fc;
  return g.map(r => r.join(''));
}

function makeCherryBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('S'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  fill(0, 0, 39, 13, 'S');
  fill(0, 14, 39, 27, 'v');
  // 양쪽 벚꽃나무 기둥
  fill(1, 14, 4, 33, 'X'); fill(2, 15, 3, 32, 'C');
  fill(35, 14, 38, 33, 'X'); fill(36, 15, 37, 32, 'C');
  // 몽실 벚꽃 잎사귀 구름
  const puff = (cx: number, cy: number, rx: number, ry: number, ch: string) => {
    for (let y = cy - ry; y <= cy + ry; y++)
      for (let x = cx - rx; x <= cx + rx; x++)
        if (g[y]?.[x] && Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) g[y][x] = ch;
  };
  puff(4, 10, 8, 7, 'P'); puff(6, 8, 7, 5, 'p'); puff(5, 6, 4, 3, 'v');
  puff(35, 10, 8, 7, 'P'); puff(33, 8, 7, 5, 'p'); puff(34, 6, 4, 3, 'v');
  // 꽃잎 잔디길
  fill(0, 29, 39, 39, 'g');
  fill(0, 29, 39, 30, 'l');
  fill(12, 30, 27, 39, 'v');
  fill(14, 31, 25, 39, 'd');
  // 흩날리는 벚꽃잎
  for (const [px, py, c] of [[12, 6, 'p'], [18, 9, 'w'], [24, 5, 'p'], [15, 16, 'P'], [26, 14, 'w'], [21, 20, 'p'], [10, 22, 'w'], [29, 23, 'P']] as const) g[py][px] = c;
  return g.map(r => r.join(''));
}

function makeBeachBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('s'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  fill(0, 0, 39, 10, 'b');
  fill(0, 11, 39, 21, 's');
  // 해님 + 구름
  fill(5, 3, 10, 8, 'y'); fill(6, 4, 9, 7, 'k'); fill(7, 4, 8, 5, 'w');
  fill(22, 5, 31, 8, 'w'); fill(24, 4, 29, 4, 'w');
  // 반짝이는 푸른 바다 + 하얀 파도
  fill(0, 22, 39, 29, 'B');
  fill(0, 25, 39, 29, 'b');
  for (const [wx, wy] of [[4, 24], [12, 26], [22, 24], [31, 27], [17, 28], [35, 25]]) {
    g[wy][wx] = 'w'; if (g[wy][wx + 1]) g[wy][wx + 1] = 'S';
  }
  fill(0, 30, 39, 30, 'w');
  // 따뜻한 모래사장
  fill(0, 31, 39, 39, 't');
  fill(0, 31, 39, 32, 'd');
  // 야자수 (오른쪽)
  for (let i = 0; i < 16; i++) { const x = 35 - Math.floor(i * 0.15); fill(x, 15 + i, x + 1, 15 + i, i % 2 ? 'C' : 'c'); }
  fill(28, 12, 34, 14, 'g'); fill(34, 11, 39, 14, 'g'); fill(30, 11, 36, 12, 'l');
  return g.map(r => r.join(''));
}

function makeAutumnBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('d'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  // 노을빛 가을 하늘
  fill(0, 0, 39, 9, '4');
  fill(0, 10, 39, 19, '5');
  fill(0, 20, 39, 27, 'd');
  // 노을 해
  fill(17, 13, 22, 18, 'y'); fill(18, 14, 21, 17, 'k');
  // 좌우 단풍나무
  fill(2, 16, 4, 33, 'X'); fill(35, 16, 37, 33, 'X');
  const puff = (cx: number, cy: number, rx: number, ry: number, ch: string) => {
    for (let y = cy - ry; y <= cy + ry; y++)
      for (let x = cx - rx; x <= cx + rx; x++)
        if (g[y]?.[x] && Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) g[y][x] = ch;
  };
  puff(4, 12, 8, 7, 'r'); puff(7, 10, 6, 5, '3'); puff(4, 8, 4, 3, 'y');
  puff(35, 12, 8, 7, '3'); puff(32, 10, 6, 5, 'r'); puff(35, 8, 4, 3, 'y');
  // 가을 낙엽 바닥
  fill(0, 28, 39, 39, 'c');
  fill(0, 28, 39, 30, 't');
  fill(0, 34, 39, 39, 'C');
  for (const [lx, ly, c] of [[6, 31, 'r'], [11, 35, 'y'], [14, 19, 'r'], [26, 21, '3'], [31, 32, 'r'], [29, 36, 'y'], [22, 11, 'y']] as const) g[ly][lx] = c;
  return g.map(r => r.join(''));
}

function makeSnowBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('b'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  fill(0, 0, 39, 14, 'B');
  fill(0, 15, 39, 27, 'b');
  // 눈 덮인 소나무 좌우
  const pine = (cx: number) => {
    fill(cx - 1, 25, cx + 1, 31, 'X');
    for (let i = 0; i < 6; i++) fill(cx - i, 13 + i, cx + i, 13 + i, i < 2 ? 'w' : 'E');
    for (let i = 0; i < 7; i++) fill(cx - i, 19 + i, cx + i, 19 + i, i < 2 ? 'S' : 'G');
  };
  pine(6); pine(33);
  // 포근한 하얀 눈 언덕
  for (let x = 0; x < 40; x++) {
    const hill = Math.round(29 + Math.cos(x * 0.16) * 1.8);
    for (let y = hill; y < 40; y++) g[y][x] = y < hill + 3 ? 'w' : 'S';
  }
  // 내리는 눈송이
  for (const [sx, sy] of [[4, 4], [11, 8], [18, 3], [26, 7], [34, 5], [14, 16], [23, 14], [9, 21], [29, 20], [19, 24]]) g[sy][sx] = 'w';
  return g.map(r => r.join(''));
}

function makeCastleBg(): string[] {
  const g: string[][] = Array.from({length: 40}, () => Array(40).fill('N'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x]) g[y][x] = ch;
  };
  // 보라·황혼 동화 하늘
  fill(0, 0, 39, 10, 'N');
  fill(0, 11, 39, 20, 'M');
  fill(0, 21, 39, 29, 'm');
  // 멀리 보이는 동화 속 궁전 실루엣
  fill(8, 20, 31, 32, 'V');
  fill(10, 14, 14, 32, 'V'); fill(25, 14, 29, 32, 'V');
  fill(17, 9, 22, 32, 'w');
  // 뾰족한 분홍·파랑 지붕
  for (let i = 0; i < 4; i++) {
    fill(10 + i, 13 - i, 14 - i, 13 - i, 'P');
    fill(25 + i, 13 - i, 29 - i, 13 - i, 'P');
    fill(17 + i, 8 - i, 22 - i, 8 - i, 'b');
  }
  // 궁전 창문 빛
  fill(19, 13, 20, 15, 'y'); fill(11, 18, 12, 20, 'y'); fill(27, 18, 28, 20, 'y');
  // 황금 불꽃놀이 반짝이
  for (const [fx, fy, c] of [[6, 5, 'y'], [33, 6, 'k'], [13, 4, 'w'], [27, 4, 'y']] as const) {
    g[fy][fx] = 'w';
    if (g[fy - 1]) g[fy - 1][fx] = c;
    if (g[fy + 1]) g[fy + 1][fx] = c;
    if (g[fy][fx - 1]) g[fy][fx - 1] = c;
    if (g[fy][fx + 1]) g[fy][fx + 1] = c;
  }
  // 보랏빛 꽃밭 바닥
  fill(0, 31, 39, 39, 'I');
  fill(0, 31, 39, 32, 'V');
  return g.map(r => r.join(''));
}

export const BG_SPRITES: Record<string, readonly string[]> = {
  'bg-meadow': makeMeadow(),
  'bg-berry': makeBerryBg(),
  'bg-cherry': makeCherryBg(),
  'bg-beach': makeBeachBg(),
  'bg-library': makeLibraryBg(),
  'bg-autumn': makeAutumnBg(),
  'bg-star': makeStarBg(),
  'bg-snow': makeSnowBg(),
  'bg-rainbow': makeRainbowBg(),
  'bg-castle': makeCastleBg(),
};

const BERRY_PAL: Record<string, string> = {...PAL, O: PAL.G};

/** 40×40 도트 배경 SVG 조각 (viewBox 0 0 200 200) */
export function bgSpriteSvg(id: string): string {
  const rows = BG_SPRITES[id] ?? BG_SPRITES['bg-meadow'];
  return pxGrid(rows, PAL, 0, 0, 5);
}

/** 40×40 도트 뽀짝이 본체 SVG 조각 (viewBox 0 0 200 200). 모자를 쓰지 않으면 머리 산딸기를 함께 그린다. */
export function bboSpriteSvg(hasHat = false): string {
  const body = pxGrid(BBO_BODY_ROWS, PAL, 0, 0, 5);
  const crown = hasHat ? '' : pxGrid(BBO_BERRY_CROWN.rows, BERRY_PAL, BBO_BERRY_CROWN.ox, BBO_BERRY_CROWN.oy, BBO_BERRY_CROWN.cell);
  const sparks = pxGrid(BBO_SPARKLES.rows, PAL, BBO_SPARKLES.ox, BBO_SPARKLES.oy, BBO_SPARKLES.cell);
  return body + crown + sparks;
}

/** 뽀짝이 뒤쪽에 그려지는 도트 소품 조각 (망토 자락 등) */
export function overlayBackSvg(id: string): string {
  const sp = ITEM_BACK_SPRITES[id];
  return sp ? pxGrid(sp.rows, PAL, sp.ox, sp.oy, sp.cell) : '';
}

/** 뽀짝이 앞쪽에 그려지는 도트 모자·소품 조각 */
export function overlayFrontSvg(id: string): string {
  const sp = ITEM_SPRITES[id];
  return sp ? pxGrid(sp.rows, PAL, sp.ox, sp.oy, sp.cell) : '';
}

/** 상점 카드용 160×160 도트 미리보기 SVG */
export function itemPreviewSvg(id: string, slot: 'hat' | 'acc' | 'bg'): string {
  if (slot === 'bg') {
    const grid = BG_SPRITES[id] ?? BG_SPRITES['bg-meadow'];
    return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><clipPath id="cp-${id}"><rect width="160" height="160" rx="22"/></clipPath><g clip-path="url(#cp-${id})">${pxGrid(grid, PAL, 0, 0, 4)}</g></svg>`;
  }
  if (id === 'hat-none' || id === 'acc-none') {
    // 기본 모습: 귀여운 산딸기 도트
    return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" rx="22" fill="#fff6e0"/>${pxGrid(SKILL_SPRITES.berry, PAL, 0, 0, 8)}</svg>`;
  }
  if (id === 'acc-cape' || id === 'acc-wings' || id === 'acc-angel') {
    const back = ITEM_BACK_SPRITES[id];
    const front = id === 'acc-cape' ? ITEM_SPRITES[id] : null;
    const cols = back.rows[0].length, rows = back.rows.length;
    const cell = Math.floor(144 / Math.max(cols, rows));
    const ox = Math.floor((160 - cols * cell) / 2);
    const oy = Math.floor((160 - rows * cell) / 2);
    const frontSvg = front ? pxGrid(front.rows, PAL, ox + Math.floor((cols - front.rows[0].length) / 2) * cell, oy, cell) : '';
    return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true">${pxGrid(back.rows, PAL, ox, oy, cell)}${frontSvg}</svg>`;
  }
  const sp = ITEM_SPRITES[id];
  if (!sp) return '<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"></svg>';
  const cols = sp.rows[0].length, rows = sp.rows.length;
  const cell = Math.floor(136 / Math.max(cols, rows));
  const ox = Math.floor((160 - cols * cell) / 2);
  const oy = Math.floor((160 - rows * cell) / 2);
  return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true">${pxGrid(sp.rows, PAL, ox, oy, cell)}</svg>`;
}

/** 능력 탭용 160×160 도트 아이콘 SVG */
export function skillIconSvg(key: 'berry' | 'growth' | 'hint' | 'daily'): string {
  const bg = {berry: '#fde8ee', growth: '#ebf7da', hint: '#e3f1fb', daily: '#fff6db'}[key];
  return `<svg class="shop-svg pixel-art" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" rx="22" fill="${bg}"/>${pxGrid(SKILL_SPRITES[key], PAL, 0, 0, 8)}</svg>`;
}

/** 뽀짝이 풀 씬 SVG (배경 + 뒤 소품 + 뽀짝이 + 앞 소품 + 모자 — 모두 같은 40×40 픽셀 격자) */
export function bboFullSvg(wear: {hat: string; acc: string; bg: string}): string {
  const hasHat = Boolean(wear.hat && wear.hat !== 'hat-none');
  return `<svg class="bbo-layer pixel-art" viewBox="0 0 200 200" aria-hidden="true">${bgSpriteSvg(wear.bg)}${overlayBackSvg(wear.acc)}${bboSpriteSvg(hasHat)}${overlayFrontSvg(wear.acc)}${overlayFrontSvg(wear.hat)}</svg>`;
}
