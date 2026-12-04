// 서버 저장(2단계): 선생님 낱말 목록 짧은 코드, 우리 반(학급 코드), 아이 기록 이어하기, 우리 반 낱말 나무.
// 실명은 받지 않는다(학급 이름·별명만). 1년 넘게 안 쓴 아이 기록은 매일 밤 지운다.
export interface D1 {
  prepare(q: string): {bind(...v: unknown[]): {first<T = Record<string, unknown>>(): Promise<T | null>; all<T = Record<string, unknown>>(): Promise<{results: T[]}>; run(): Promise<unknown>}};
}
type Json = Record<string, unknown>;

const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // 헷갈리는 0 O 1 I L 뺌
const DAY = 864e5;
const enc = new TextEncoder();

export function randomCode(n = 6) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, x => CODE_ABC[x % CODE_ABC.length]).join('');
}
function randomToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, c => ({'+': '-', '/': '_', '=': ''}[c]!));
}
export async function sha(s: string) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
}
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const NICK_RE = /^[가-힣a-zA-Z0-9 ]{1,10}$/;

// ── 아이 기록 합치기: 두 기기에서 따로 쓴 것도 잃지 않게 (낱말은 합치고, 숫자는 큰 쪽) ──
type Saved = {w: string; n: number; k: number; at: number; my?: string; ctx?: string; sense?: string};
export type State = {pouch: Saved[]; stamps: number; found: string[]; guesses: number; games: number; notes: number; best: number};
export function sanitize(s: unknown): State {
  const o = (s && typeof s === 'object' ? s : {}) as Json;
  const num = (v: unknown, max = 1e6) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const pouch = (Array.isArray(o.pouch) ? o.pouch : []).slice(0, 500).flatMap((p: Json) => {
    const w = clean(p?.w, 40); if (!w) return [];
    const item: Saved = {w, n: num(p.n, 99), k: num(p.k, 1e7), at: num(p.at, 9e15)};
    for (const f of ['my', 'ctx', 'sense'] as const) { const v = clean(p[f], 300); if (v) item[f] = v; }
    return [item];
  });
  const found = (Array.isArray(o.found) ? o.found : []).map(w => clean(w, 40)).filter(Boolean).slice(-300);
  return {pouch, found, stamps: num(o.stamps), guesses: num(o.guesses), games: num(o.games), notes: num(o.notes), best: num(o.best, 36e5)};
}
export function merge(a: State, b: State): State {
  const map = new Map<string, Saved>();
  for (const p of [...a.pouch, ...b.pouch]) { const k = p.w + '|' + p.n, old = map.get(k); if (!old || p.at > old.at) map.set(k, {...old, ...p}); }
  const pouch = [...map.values()].sort((x, y) => y.at - x.at).slice(0, 500);
  const found = [...new Set([...a.found, ...b.found])].slice(-300);
  const best = [a.best, b.best].filter(x => x > 0);
  return {pouch, found, stamps: Math.max(a.stamps, b.stamps, found.length), guesses: Math.max(a.guesses, b.guesses), games: Math.max(a.games, b.games), notes: Math.max(a.notes, b.notes), best: best.length ? Math.min(...best) : 0};
}

async function body(req: Request): Promise<Json> { try { return await req.json() as Json; } catch { return {}; } }

export async function handleSave(req: Request, db: D1, path: string, json: (b: unknown, s?: number) => Response): Promise<Response | null> {
  const m = req.method, now = Date.now();
  let mm: RegExpMatchArray | null;

  // ① 낱말 목록 짧은 코드
  if (path === '/api/lists' && m === 'POST') {
    const b = await body(req);
    const title = clean(b.title, 30) || '선생님 낱말';
    const words = (Array.isArray(b.words) ? b.words : []).map(w => clean(w, 20)).filter(Boolean).slice(0, 30);
    if (!words.length) return json({error: '낱말을 적어 주세요'}, 400);
    for (let i = 0; i < 5; i++) {
      const code = randomCode(6);
      try { await db.prepare('INSERT INTO lists(code,title,words,created_at) VALUES(?,?,?,?)').bind(code, title, JSON.stringify(words), now).run(); return json({code}); } catch { /* 겹치면 다시 */ }
    }
    return json({error: '잠시 뒤 다시 해 주세요'}, 503);
  }
  if ((mm = path.match(/^\/api\/lists\/([A-Z0-9]{6})$/)) && m === 'GET') {
    const r = await db.prepare('SELECT title,words FROM lists WHERE code=?').bind(mm[1]).first<{title: string; words: string}>();
    return r ? json({title: r.title, words: JSON.parse(r.words)}) : json({error: '없는 목록 코드예요'}, 404);
  }

  // ② 우리 반 만들기 (선생님)
  if (path === '/api/class' && m === 'POST') {
    const b = await body(req);
    const name = clean(b.name, 20);
    if (!name) return json({error: '반 이름을 적어 주세요'}, 400);
    const key = randomToken();
    for (let i = 0; i < 5; i++) {
      const code = randomCode(6);
      try { await db.prepare('INSERT INTO classes(code,name,key_hash,created_at) VALUES(?,?,?,?)').bind(code, name, await sha('t|' + key), now).run(); return json({code, key, name}); } catch { /* 다시 */ }
    }
    return json({error: '잠시 뒤 다시 해 주세요'}, 503);
  }
  if ((mm = path.match(/^\/api\/class\/([A-Z0-9]{6})$/)) && m === 'GET') {
    const c = await db.prepare('SELECT name FROM classes WHERE code=?').bind(mm[1]).first<{name: string}>();
    return c ? json({name: c.name}) : json({error: '학급 코드를 다시 확인해 주세요'}, 404);
  }
  // 우리 반 낱말 나무: 반 전체가 찾은 낱말 수 (이름 없이)
  if ((mm = path.match(/^\/api\/class\/([A-Z0-9]{6})\/tree$/)) && m === 'GET') {
    const rows = await db.prepare('SELECT state FROM kids WHERE class=?').bind(mm[1]).all<{state: string | null}>();
    const words = new Set<string>(); let stamps = 0;
    for (const r of rows.results) { if (!r.state) continue; const s = JSON.parse(r.state) as State; s.found.forEach(w => words.add(w)); s.pouch.forEach(p => words.add(p.w)); stamps += s.stamps; }
    return json({kids: rows.results.length, words: words.size, stamps});
  }
  // 선생님: 우리 반 아이 목록·비밀번호 다시 정하기·빼기
  if ((mm = path.match(/^\/api\/class\/([A-Z0-9]{6})\/admin$/)) && m === 'POST') {
    const b = await body(req);
    const c = await db.prepare('SELECT name,key_hash FROM classes WHERE code=?').bind(mm[1]).first<{name: string; key_hash: string}>();
    if (!c || c.key_hash !== await sha('t|' + String(b.key || ''))) return json({error: '선생님 열쇠가 맞지 않아요'}, 403);
    if (b.action === 'list') {
      const rows = await db.prepare('SELECT nick,state,updated_at,locked_until FROM kids WHERE class=? ORDER BY nick').bind(mm[1]).all<{nick: string; state: string | null; updated_at: number; locked_until: number}>();
      return json({name: c.name, kids: rows.results.map(r => { const s = r.state ? JSON.parse(r.state) as State : null; return {nick: r.nick, stamps: s?.stamps ?? 0, words: s?.pouch.length ?? 0, sentences: s?.pouch.filter(p => p.my).length ?? 0, updated: r.updated_at, locked: r.locked_until > now}; })});
    }
    const nick = clean(b.nick, 10);
    if (b.action === 'resetPin') {
      if (!/^\d{4}$/.test(String(b.pin || ''))) return json({error: '새 비밀번호는 숫자 4자리예요'}, 400);
      await db.prepare('UPDATE kids SET pin_hash=?, token_hash=NULL, fails=0, locked_until=0 WHERE class=? AND nick=?').bind(await sha(`p|${mm[1]}|${nick}|${b.pin}`), mm[1], nick).run();
      return json({ok: true});
    }
    if (b.action === 'remove') {
      await db.prepare('DELETE FROM kids WHERE class=? AND nick=?').bind(mm[1], nick).run();
      return json({ok: true});
    }
    return json({error: '알 수 없는 요청'}, 400);
  }

  // ③ 아이: 학급 코드 + 별명 + 비밀번호 4자리로 들어오기 (처음이면 만들기)
  if (path === '/api/kid/join' && m === 'POST') {
    const b = await body(req);
    const code = String(b.class || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const nick = clean(b.nick, 10), pin = String(b.pin || '');
    const c = await db.prepare('SELECT name FROM classes WHERE code=?').bind(code).first<{name: string}>();
    if (!c) return json({error: '학급 코드를 다시 확인해 주세요'}, 404);
    if (!NICK_RE.test(nick)) return json({error: '별명은 한글·영어·숫자로 10자까지예요'}, 400);
    if (!/^\d{4}$/.test(pin)) return json({error: '비밀번호는 숫자 4자리예요'}, 400);
    const pinHash = await sha(`p|${code}|${nick}|${pin}`);
    const kid = await db.prepare('SELECT pin_hash,state,fails,locked_until FROM kids WHERE class=? AND nick=?').bind(code, nick).first<{pin_hash: string; state: string | null; fails: number; locked_until: number}>();
    const token = randomToken(), tokenHash = await sha('k|' + token);
    if (!kid) {
      if (b.create !== true) return json({error: '처음 보는 별명이에요. 처음이면 ‘처음 왔어요’를 눌러 주세요', fresh: true}, 404);
      await db.prepare('INSERT INTO kids(class,nick,pin_hash,token_hash,state,updated_at,created_at) VALUES(?,?,?,?,?,?,?)').bind(code, nick, pinHash, tokenHash, null, now, now).run();
      return json({token, className: c.name, nick, state: null, fresh: true});
    }
    if (kid.locked_until > now) return json({error: `비밀번호를 여러 번 틀렸어요. ${Math.ceil((kid.locked_until - now) / 60000)}분 뒤에 다시 하거나 선생님께 말해 주세요`}, 429);
    if (kid.pin_hash !== pinHash) {
      const fails = kid.fails + 1;
      await db.prepare('UPDATE kids SET fails=?, locked_until=? WHERE class=? AND nick=?').bind(fails >= 5 ? 0 : fails, fails >= 5 ? now + 10 * 60000 : 0, code, nick).run();
      return json({error: b.create === true ? '이미 있는 별명이에요. 다른 별명을 고르거나, 내 별명이면 비밀번호를 확인해 주세요' : '비밀번호가 맞지 않아요'}, 401);
    }
    await db.prepare('UPDATE kids SET token_hash=?, fails=0, locked_until=0, updated_at=? WHERE class=? AND nick=?').bind(tokenHash, now, code, nick).run();
    return json({token, className: c.name, nick, state: kid.state ? JSON.parse(kid.state) : null});
  }
  // 아이 기록 주고받기 (머리글 x-kid-token)
  if (path === '/api/kid/state' && (m === 'GET' || m === 'PUT')) {
    const token = req.headers.get('x-kid-token') || '';
    if (!token) return json({error: 'login'}, 401);
    const kid = await db.prepare('SELECT class,nick,state FROM kids WHERE token_hash=?').bind(await sha('k|' + token)).first<{class: string; nick: string; state: string | null}>();
    if (!kid) return json({error: 'login'}, 401);
    const server = kid.state ? sanitize(JSON.parse(kid.state)) : null;
    if (m === 'GET') return json({state: server});
    const raw = await req.text();
    if (raw.length > 400_000) return json({error: '기록이 너무 커요'}, 413);
    let incoming: unknown; try { incoming = JSON.parse(raw)?.state; } catch { return json({error: '기록이 올바르지 않아요'}, 400); }
    const merged = server ? merge(server, sanitize(incoming)) : sanitize(incoming);
    await db.prepare('UPDATE kids SET state=?, updated_at=? WHERE class=? AND nick=?').bind(JSON.stringify(merged), now, kid.class, kid.nick).run();
    return json({state: merged});
  }
  return null;
}

export async function cleanup(db: D1) {
  await db.prepare('DELETE FROM kids WHERE updated_at < ?').bind(Date.now() - 400 * DAY).run();
}
