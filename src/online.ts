/** 키는 Worker에만 둔다. Vercel은 같은 경로를 Worker로 전달한다. */
export type OnlineItem = {w: string; n: number; p: string; d: string; i?: string};
export const API = '';
export async function onlineSearch(q: string): Promise<OnlineItem[]> {
  const response = await fetch(`${API}/api/stdict?q=${encodeURIComponent(q.slice(0, 20))}`, {signal: AbortSignal.timeout(8000)});
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('dictionary unavailable');
  const body = await response.json();
  if (body.off || body.error || !Array.isArray(body.items)) throw new Error('dictionary unavailable');
  return body.items.filter((it: OnlineItem) => typeof it.w === 'string' && typeof it.d === 'string' && it.d.trim());
}
