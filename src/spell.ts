// "혹시 이 낱말?" 철자 도우미: 3학년이 소리 나는 대로 쓰거나 받침·모음을 헷갈려 못 찾을 때 사전에 있는 낱말을 골라 준다.
// 1) 소리 나는 대로 바꾼 모양(굳이 → 구지, 며칠 → 며칠, 설거지)과 2) 헷갈리는 자모를 하나로 묶은 '느슨한 열쇠'로 견준다.
import {split, bare} from './hangul';

type Syl = {cho: number; jung: number; jong: number};
const O = 11; // 초성 ㅇ
// 받침 → [남는 받침, 다음 글자로 넘어가는 초성(-1이면 안 넘어감)]
const LINK: Record<number, [number, number]> = {
  1: [0, 0], 2: [0, 1], 3: [1, 9], 4: [0, 2], 5: [4, 12], 6: [4, -1], 7: [0, 3], 8: [0, 5], 9: [8, 0], 10: [8, 6], 11: [8, 7],
  12: [8, 9], 13: [8, 16], 14: [8, 17], 15: [8, -1], 16: [0, 6], 17: [0, 7], 18: [17, 9], 19: [0, 9], 20: [0, 10], 22: [0, 12],
  23: [0, 14], 24: [0, 15], 25: [0, 16], 26: [0, 17], 27: [0, -1],
};
const ASP: Record<number, number> = {0: 15, 3: 16, 12: 14}; // ㅎ 앞뒤 거센소리: ㄱ→ㅋ, ㄷ→ㅌ, ㅈ→ㅊ
const JONG_ASP: Record<number, number> = {1: 15, 7: 16, 17: 17, 22: 14}; // 받침 ㄱ·ㄷ·ㅂ·ㅈ + ㅎ
const toSyl = (w: string) => [...w].map(split).filter((s): s is Syl => !!s);

/** 소리 나는 대로(연음·구개음화·거센소리)로 바꾼 음절들. */
export function pronounce(w: string): Syl[] {
  const s = toSyl(w).map(x => ({...x}));
  for (let i = 0; i + 1 < s.length; i++) {
    const a = s[i], b = s[i + 1];
    if (!a.jong) continue;
    if (b.cho === O && LINK[a.jong] && LINK[a.jong][1] >= 0) {
      const [keep, move] = LINK[a.jong]; a.jong = keep; b.cho = move;
      if (b.jung === 20 && move === 3) b.cho = 12; // ㄷ+이 → 지
      if (b.jung === 20 && move === 16) b.cho = 14; // ㅌ+이 → 치
    } else if (b.cho === O && (a.jong === 27 || a.jong === 6 || a.jong === 15)) {
      a.jong = a.jong === 27 ? 0 : a.jong === 6 ? 4 : 8; // ㅎ은 소리 나지 않음
    } else if ((a.jong === 27 || a.jong === 6 || a.jong === 15) && ASP[b.cho] !== undefined) {
      b.cho = ASP[b.cho]; a.jong = a.jong === 27 ? 0 : a.jong === 6 ? 4 : 8;
    } else if (b.cho === 18 && JONG_ASP[a.jong] !== undefined) {
      b.cho = JONG_ASP[a.jong]; a.jong = 0;
    }
  }
  return s;
}
// 헷갈리는 소리 묶기: 된소리 → 예사소리, ㅐ/ㅔ, ㅒ/ㅖ, ㅙ/ㅚ/ㅞ, 받침은 대표음 7개
const CHO_L = [0, 0, 2, 3, 3, 5, 6, 7, 7, 9, 9, 11, 12, 12, 14, 15, 16, 17, 18];
const JUNG_L = [0, 5, 2, 7, 4, 5, 6, 7, 8, 9, 15, 15, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const JONG_L = [0, 1, 1, 1, 4, 4, 4, 7, 8, 1, 16, 8, 8, 8, 17, 8, 16, 17, 17, 7, 7, 21, 7, 7, 1, 7, 17, 7];
/** 느슨한 열쇠: 자모 번호 줄(초성 a~, 중성 A~, 받침 0~). */
export function looseKey(w: string) {
  return pronounce(w.replace(/\s+/g, '')).map(s => String.fromCharCode(97 + CHO_L[s.cho], 65 + JUNG_L[s.jung], 48 + JONG_L[s.jong])).join('');
}
const exactKey = (w: string) => toSyl(w.replace(/\s+/g, '')).map(s => String.fromCharCode(97 + s.cho, 65 + s.jung, 48 + s.jong)).join('');

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

type SpellRow = {w: string; p: string; lv: number; g: number};
const SKIP = new Set(['접사', '어미', '조사']);
let cache: {rows: SpellRow[]; keys: string[]; exact: string[]; words: string[]} | null = null;

/** 사전에 있는 낱말 중 철자가 가까운 것 최대 n개(이미 사전에 있는 말이면 빈 목록). */
export function suggest(q: string, rows: SpellRow[], n = 3): string[] {
  const query = q.trim().replace(/\s+/g, '');
  if (!query || toSyl(query).length !== [...query].length) return [];
  if (!cache || cache.rows !== rows) {
    const words: string[] = [], seen = new Set<string>();
    for (const r of rows) { const w = bare(r.w); if (r.w.includes('-') || SKIP.has(r.p) || seen.has(w)) continue; seen.add(w); words.push(w); }
    cache = {rows, words, keys: words.map(looseKey), exact: words.map(exactKey)};
  }
  const {words, keys, exact} = cache;
  if (words.includes(query)) return [];
  const qk = looseKey(query), qe = exactKey(query), len = [...query].length;
  const max = qk.length >= 9 ? 2 : 1;
  const ease = new Map<string, number>();
  for (const r of rows) { const w = bare(r.w); const e = (r.g ? r.g : 5) + r.lv; if (!ease.has(w) || e < ease.get(w)!) ease.set(w, e); }
  const hits: {w: string; score: number}[] = [];
  for (let i = 0; i < words.length; i++) {
    const wl = [...words[i]].length;
    if (Math.abs(wl - len) > 1) continue;
    const d = keys[i] === qk ? 0 : lev(keys[i], qk, max);
    if (d > max) continue;
    hits.push({w: words[i], score: d * 10 + lev(exact[i], qe, 6) + (ease.get(words[i]) ?? 9) * 0.1});
  }
  return hits.sort((a, b) => a.score - b.score).slice(0, n).map(h => h.w);
}

const PARTICLE = /(이에요|께서|께|에서|에게|한테|으로|에요|이랑|까지|부터|처럼|보다|에|이|가|을|를|은|는|도|요|로|와|과|랑|의)$/;
const HA = /(하세요|하새요|합니다|했어요|했다|해요|해서|하면|하게|하고|했어|해)$/;
/** 붙은 토씨·끝말까지 떼어 보며 제안('오랫만에' → 오랜만, '왠만하면' → 웬만하다). */
export function suggestAll(q: string, rows: SpellRow[], has: (w: string) => boolean, n = 3): string[] {
  const query = q.trim().replace(/\s+/g, '');
  const tries = [query];
  if (PARTICLE.test(query)) tries.push(query.replace(PARTICLE, ''));
  if (HA.test(query)) tries.push(query.replace(HA, '하다'), query.replace(HA, ''));
  const out: string[] = [];
  for (const t of tries) {
    if (t.length < 1 || out.length >= n) continue;
    if (t !== query && has(t)) { if (!out.includes(t)) out.push(t); continue; }
    for (const w of suggest(t, rows, n)) if (!out.includes(w) && out.length < n) out.push(w);
  }
  return out;
}
