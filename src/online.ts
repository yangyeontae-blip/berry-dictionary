/** 키는 Worker에만 둔다. Vercel은 같은 경로를 Worker로 전달한다. */
export type OnlineItem = {w: string; n: number; p: string; d: string; i?: string};
export const API = '';
const SPECIALIST_DEFINITION = /(?:조선|고려)\s*시대|불교|법률|전문\s*(?:어|용어)|『|에서\s*이르는/;

/** 기본 자료의 품사에 맞는 일상적인 뜻만 조금씩 보여 준다. */
export function filterOnlineItems<T extends {p: string; d: string}>(items: readonly T[], localEntries: readonly {p: string}[] = []): T[] {
  const parts = new Set(localEntries.map(it => it.p));
  return items.filter(it => it.d.trim() && !SPECIALIST_DEFINITION.test(it.d)
    && (!localEntries.length || parts.has(it.p))).slice(0, localEntries.length ? 2 : 3);
}

export async function onlineSearch(q: string, localEntries: readonly {p: string}[] = []): Promise<OnlineItem[]> {
  const response = await fetch(`${API}/api/stdict?q=${encodeURIComponent(q.slice(0, 20))}`, {signal: AbortSignal.timeout(8000)});
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('dictionary unavailable');
  const body = await response.json();
  if (body.off || body.error || !Array.isArray(body.items)) throw new Error('dictionary unavailable');
  return filterOnlineItems(body.items.filter((it: OnlineItem) => typeof it.w === 'string' && typeof it.d === 'string' && it.d.trim()), localEntries);
}
