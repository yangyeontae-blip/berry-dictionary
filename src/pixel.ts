/** 64×64 정교 도트 아트(public/art/pixel/*.png) 로더·합성기.
 * 배경·등 뒤 소품·뽀짝이 본체·앞 소품·모자가 모두 동일한 64×64 픽셀 격자(image-rendering: pixelated)로 어우러진다. */

const BASE = ((import.meta as {env?: {BASE_URL?: string}}).env?.BASE_URL ?? './') + 'art/pixel/';

export const BACK_LAYER_IDS = new Set(['acc-cape', 'acc-wings', 'acc-angel']);
export const BG_IDS = new Set([
  'bg-meadow', 'bg-berry', 'bg-cherry', 'bg-library', 'bg-beach',
  'bg-autumn', 'bg-star', 'bg-snow', 'bg-rainbow', 'bg-castle',
]);

const VER = '?v=3';
const pxImg = (file: string) =>
  `<image href="${BASE}${file}.png${VER}" x="0" y="0" width="64" height="64" style="image-rendering:pixelated"/>`;

/** 64×64 도트 배경 SVG 조각 */
export function bgSpriteSvg(id: string): string {
  return pxImg(BG_IDS.has(id) ? id : 'bg-meadow');
}

/** 64×64 도트 푸들 뽀짝이 본체 SVG 조각 (모자를 쓰지 않으면 머리 산딸기 포함) */
export function bboSpriteSvg(hasHat = false): string {
  return pxImg(hasHat ? 'bbo-base' : 'bbo-berry');
}

/** 뽀짝이 뒤쪽에 그려지는 도트 소품(망토 자락 · 요정/천사 날개) */
export function overlayBackSvg(id: string): string {
  return BACK_LAYER_IDS.has(id) ? pxImg(`${id}-back`) : '';
}

/** 뽀짝이 앞쪽에 그려지는 도트 모자·소품 */
export function overlayFrontSvg(id: string): string {
  if (!id || id === 'hat-none' || id === 'acc-none') return '';
  return pxImg(id);
}

/** 상점 카드용 64×64 도트 미리보기 SVG */
export function itemPreviewSvg(id: string, slot: 'hat' | 'acc' | 'bg'): string {
  if (slot === 'bg') {
    const bgId = BG_IDS.has(id) ? id : 'bg-meadow';
    return `<svg class="shop-svg pixel-art" viewBox="0 0 64 64" aria-hidden="true"><clipPath id="cp-${bgId}"><rect width="64" height="64" rx="9"/></clipPath><g clip-path="url(#cp-${bgId})">${pxImg(bgId)}</g></svg>`;
  }
  if (id === 'hat-none' || id === 'acc-none') {
    return `<svg class="shop-svg pixel-art" viewBox="0 0 64 64" aria-hidden="true">${pxImg('skill-berry')}</svg>`;
  }
  return `<svg class="shop-svg pixel-art" viewBox="0 0 64 64" aria-hidden="true">${pxImg(`prev-${id}`)}</svg>`;
}

/** 능력 탭용 64×64 도트 아이콘 SVG */
export function skillIconSvg(key: 'berry' | 'growth' | 'hint' | 'daily'): string {
  return `<svg class="shop-svg pixel-art" viewBox="0 0 64 64" aria-hidden="true">${pxImg(`skill-${key}`)}</svg>`;
}

/** 뽀짝이 풀 씬 SVG (64×64 통일 픽셀 격자: 배경 + 뒤 소품 + 뽀짝이 + 앞 소품 + 모자) */
export function bboFullSvg(wear: {hat: string; acc: string; bg: string}): string {
  const hasHat = Boolean(wear.hat && wear.hat !== 'hat-none');
  return `<svg class="bbo-layer pixel-art" viewBox="0 0 64 64" aria-hidden="true">${bgSpriteSvg(wear.bg)}${overlayBackSvg(wear.acc)}${bboSpriteSvg(hasHat)}${overlayFrontSvg(wear.acc)}${overlayFrontSvg(wear.hat)}</svg>`;
}
