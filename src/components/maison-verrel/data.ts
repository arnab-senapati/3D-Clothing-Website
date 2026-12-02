const PROXY_PREFIX = 'https://images.higgs.ai/?default=1&output=webp&url=';

export function buildVerrelProxyUrl(sourceUrl: string): string {
  return `${PROXY_PREFIX}${encodeURIComponent(sourceUrl)}&w=1360&q=85`;
}

export const VERREL_SHEETS = {
  side: buildVerrelProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115504_3ab92758-5854-4a1c-85db-ff8efd929e86.png'
  ),
  front: buildVerrelProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115743_54dc8c72-0be0-4858-bd0c-10ecb399c16c.png'
  ),
  back: buildVerrelProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115613_7d45aea6-1bea-41ff-b878-72d7c8bcb9da.png'
  ),
} as const;

export type VerrelView = keyof typeof VERREL_SHEETS;

export const VERREL_NAMES = [
  'Noir Tailored Blazer',
  'Ivory Belted Trench',
  'Oxblood Silk Slip',
  'Taupe Wool Blazer',
  'Champagne Bias Slip',
  'Pearl Silk Slip',
  'Taupe Belted Trench',
  'Oxblood Satin Gown',
] as const;

export const VERREL_UNIT_PRICE = 690;

export const VERREL_RAIL_ORDER = [
  0, 1, 2, 3, 4, 0, 5, 6, 7, 0, 4, 1, 2, 3, 5, 6, 7, 1, 4, 3,
] as const;

export const VERREL_TAG_ROTATIONS = [-5, 4, -3, 6, -4, 3, -6, 4, -3, 5] as const;

// Each entry: [y, h, hookX] in 1360x2048 sheet pixels
export const VERREL_CROPS: Record<VerrelView, ReadonlyArray<readonly [number, number, number]>> = {
  side: [
    [44, 619, 185],
    [45, 860, 514],
    [45, 876, 834],
    [45, 606, 1169],
    [1024, 937, 177],
    [1024, 936, 511],
    [1024, 907, 825],
    [1024, 962, 1166],
  ],
  front: [
    [79, 552, 175],
    [76, 900, 511],
    [76, 913, 848],
    [80, 550, 1179],
    [1024, 936, 177],
    [1024, 940, 513],
    [1024, 894, 851],
    [1024, 938, 1185],
  ],
  back: [
    [76, 515, 176],
    [60, 890, 508],
    [60, 901, 845],
    [76, 520, 1180],
    [1026, 931, 175],
    [1026, 929, 508],
    [1024, 901, 845],
    [1024, 934, 1184],
  ],
};

export interface VerrelCartItem {
  id: string;
  k: number;
  size: 'S' | 'M' | 'L' | 'XL';
  qty: number;
  isNew?: boolean;
}

export const INITIAL_VERREL_CART: VerrelCartItem[] = [
  { id: 'init-0', k: 3, size: 'M', qty: 1 },
  { id: 'init-1', k: 4, size: 'S', qty: 1 },
  { id: 'init-2', k: 1, size: 'M', qty: 1 },
];

export function getVerrelCropStyle(view: VerrelView, k: number, s: number) {
  const [y, h, hookX] = VERREL_CROPS[view][k];
  return {
    width: `${340 * s}px`,
    height: `${(h + 6) * s}px`,
    left: `${-170 * s}px`,
    top: '0px',
    backgroundImage: `url("${VERREL_SHEETS[view]}")`,
    backgroundSize: `${1360 * s}px auto`,
    backgroundPosition: `${-(hookX - 170) * s}px ${-y * s}px`,
    backgroundRepeat: 'no-repeat',
  };
}
