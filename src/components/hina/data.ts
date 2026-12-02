const PROXY_BASE = 'https://images.higgs.ai/?default=1&output=webp&url=';

export function buildHinaProxyUrl(resultUrl: string, width: number): string {
  return `${PROXY_BASE}${encodeURIComponent(resultUrl)}&w=${width}&q=85`;
}

export const HINA_ASSETS = {
  sprite: buildHinaProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_121624_09fa35c4-680e-46a5-b6a9-8acd429bce67.png',
    3312
  ),
  smockDetail: buildHinaProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_121448_68442996-20c3-4f65-8f3d-56d2b6df8152.png',
    2048
  ),
  fabric: buildHinaProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_132947_dc18692c-66e4-447b-a11e-167b3bcadefb.png',
    3312
  ),
  detail: buildHinaProxyUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_132948_27322be0-e8d1-436a-a229-09ef6371cb98.png',
    3312
  ),
} as const;

export interface HinaPiece {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hookX: number;
  title1: string;
  title2: string;
  desc1: string;
  desc2: string;
  material: string;
  colour: string;
  size: string;
}

export const HINA_PIECES: HinaPiece[] = [
  {
    id: 1,
    x: 120,
    y: 54,
    w: 560,
    h: 742,
    hookX: 404,
    title1: 'SMOCK',
    title2: 'DRESS',
    desc1: 'Soft brushed cotton with hand',
    desc2: 'smocking. Made for play and naps.',
    material: 'ORGANIC COTTON',
    colour: 'PERIWINKLE / BLUSH / CLOUD',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 2,
    x: 982,
    y: 56,
    w: 508,
    h: 708,
    hookX: 1244,
    title1: 'MUSLIN',
    title2: 'DRESS',
    desc1: 'Airy double gauze with little',
    desc2: 'flutter sleeves for warm days.',
    material: 'COTTON MUSLIN',
    colour: 'CLOUD WHITE',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 3,
    x: 1792,
    y: 62,
    w: 558,
    h: 588,
    hookX: 2067,
    title1: 'POINTELLE',
    title2: 'CARDIGAN',
    desc1: 'Fine pointelle knit with wooden',
    desc2: 'buttons. Light and easy to layer.',
    material: 'COTTON KNIT',
    colour: 'BLUSH',
    size: '1Y / 2Y / 4Y',
  },
  {
    id: 4,
    x: 2638,
    y: 54,
    w: 514,
    h: 726,
    hookX: 2893,
    title1: 'DENIM',
    title2: 'DUNGAREE',
    desc1: 'Washed soft denim with a full',
    desc2: 'skirt and adjustable straps.',
    material: 'COTTON DENIM',
    colour: 'PERIWINKLE WASH',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 5,
    x: 110,
    y: 865,
    w: 596,
    h: 652,
    hookX: 406,
    title1: 'RUFFLE',
    title2: 'BLOUSE',
    desc1: 'Crinkled cotton with a wide',
    desc2: 'ruffle collar and puff sleeves.',
    material: 'COTTON CRINKLE',
    colour: 'LILAC GREY',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 6,
    x: 938,
    y: 869,
    w: 610,
    h: 650,
    hookX: 1234,
    title1: 'BRODERIE',
    title2: 'SMOCK',
    desc1: 'Broderie anglaise with frilled',
    desc2: 'shoulders and a roomy cut.',
    material: 'COTTON BRODERIE',
    colour: 'CLOUD WHITE',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 7,
    x: 1844,
    y: 855,
    w: 456,
    h: 718,
    hookX: 2067,
    title1: 'LINEN',
    title2: 'PINAFORE',
    desc1: 'Washed linen with button straps',
    desc2: 'and two deep patch pockets.',
    material: 'LINEN 100%',
    colour: 'BLUSH',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 8,
    x: 2614,
    y: 861,
    w: 570,
    h: 630,
    hookX: 2895,
    title1: 'SOFT KNIT',
    title2: 'JUMPER',
    desc1: 'Open-stitch cotton knit with a',
    desc2: 'gentle, easy round neck.',
    material: 'COTTON KNIT',
    colour: 'PERIWINKLE',
    size: '1Y / 2Y / 4Y',
  },
  {
    id: 9,
    x: 112,
    y: 1661,
    w: 592,
    h: 712,
    hookX: 407,
    title1: 'FRILL',
    title2: 'DRESS',
    desc1: 'Pintucked cotton with frilled',
    desc2: 'shoulders and elastic cuffs.',
    material: 'ORGANIC COTTON',
    colour: 'CLOUD WHITE',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 10,
    x: 996,
    y: 1661,
    w: 492,
    h: 716,
    hookX: 1237,
    title1: 'POCKET',
    title2: 'PINAFORE',
    desc1: 'Soft twill with frilled straps',
    desc2: 'and pockets for small treasures.',
    material: 'COTTON TWILL',
    colour: 'LILAC GREY',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 11,
    x: 1832,
    y: 1663,
    w: 478,
    h: 714,
    hookX: 2067,
    title1: 'GINGHAM',
    title2: 'DRESS',
    desc1: 'Smocked gingham with short',
    desc2: 'puff sleeves for sunny days.',
    material: 'COTTON GINGHAM',
    colour: 'BLUSH / CREAM',
    size: '2Y / 4Y / 6Y',
  },
  {
    id: 12,
    x: 2682,
    y: 1673,
    w: 434,
    h: 630,
    hookX: 2894,
    title1: 'QUILTED',
    title2: 'VEST',
    desc1: 'Lightly quilted with wooden',
    desc2: 'buttons. Warm, never bulky.',
    material: 'COTTON QUILT',
    colour: 'PALE PERIWINKLE',
    size: '1Y / 2Y / 4Y',
  },
];

export const SLOT_HOOK_X = [
  352, 440, 505, 565, 620, 670, 716, 758, 796, 831, 863, 893,
] as const;

export const SCALE_TABLE: ReadonlyArray<readonly [number, number]> = [
  [352, 0.94],
  [435, 0.905],
  [545, 0.83],
  [670, 0.7],
  [778, 0.57],
  [878, 0.445],
  [958, 0.33],
  [1045, 0.19],
];

export const FABRIC_COLS: ReadonlyArray<readonly [number, number]> = [
  [0, 805],
  [836, 1638],
  [1668, 2476],
  [2506, 3311],
];

export const FABRIC_ROWS: ReadonlyArray<readonly [number, number]> = [
  [0, 803],
  [834, 1633],
  [1664, 2479],
];

export const DETAIL_COLS: ReadonlyArray<readonly [number, number]> = [
  [0, 811],
  [842, 1640],
  [1671, 2470],
  [2501, 3311],
];

export const DETAIL_ROWS: ReadonlyArray<readonly [number, number]> = [
  [0, 804],
  [835, 1635],
  [1668, 2479],
];

export const HINA_TABS = [
  {
    key: 'hanger',
    label: '01 / ON HANGER',
    heading: 'ON HANGER',
    count: '01 / 03',
    caption: 'Hung on a little wooden hanger.',
  },
  {
    key: 'fabric',
    label: '02 / FABRIC',
    heading: 'FABRIC',
    count: '02 / 03',
    caption: 'Soft to the touch, washed for comfort.',
  },
  {
    key: 'detail',
    label: '03 / DETAIL',
    heading: 'DETAIL',
    count: '03 / 03',
    caption: 'Small touches, sewn to last.',
  },
] as const;

export function railY(x: number): number {
  return 5 + 0.641 * (x - 330);
}

export function slotToHookX(slot: number): number {
  if (slot < 0) return 352 + slot * 120;
  if (slot >= SLOT_HOOK_X.length - 1) return SLOT_HOOK_X[SLOT_HOOK_X.length - 1];
  const i = Math.floor(slot);
  const t = slot - i;
  return SLOT_HOOK_X[i] + (SLOT_HOOK_X[i + 1] - SLOT_HOOK_X[i]) * t;
}

export function hookXToScale(x: number): number {
  if (x <= SCALE_TABLE[0][0]) return SCALE_TABLE[0][1];
  const last = SCALE_TABLE[SCALE_TABLE.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < SCALE_TABLE.length - 1; i++) {
    const [x0, s0] = SCALE_TABLE[i];
    const [x1, s1] = SCALE_TABLE[i + 1];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return s0 + (s1 - s0) * t;
    }
  }
  return last[1];
}
