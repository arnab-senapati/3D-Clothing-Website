const CF_PREFIX = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const HIGGS_PROXY = 'https://images.higgs.ai/?default=1&output=webp&url=';

export function buildVestraUrl(file: string, width: number): string {
  return `${HIGGS_PROXY}${encodeURIComponent(CF_PREFIX + file)}&w=${width}&q=85`;
}

export const VESTRA_FILES = {
  base: 'hf_20261115_071307_1d0f42d5-b05f-4e21-bf76-f52fb4b12bb5.png',
  wear: [
    'hf_20261115_071402_80cf9c12-dd74-45cf-a639-1f8580543ff3.png',
    'hf_20261115_071402_63307d14-96fd-4b18-bae5-034018df0692.png',
    'hf_20261115_071402_01ef6ea1-a2e6-4d0d-83ce-cbae31202ccc.png',
    'hf_20261115_071400_47a4d43c-8f7c-4f0a-b860-1dc753202b92.png',
  ],
  sheet: 'hf_20261115_071304_55f839b8-7976-43af-8b07-b439c6be0936.png',
} as const;

export interface VestraProduct {
  id: number;
  title: string;
  price: string;
  pillName: string;
  subLabel: string;
  crop: readonly [number, number, number, number]; // x, y, w, h in 2048x2048
}

export const VESTRA_PRODUCTS: VestraProduct[] = [
  {
    id: 0,
    title: 'Alpine Puffer',
    price: '$238.00',
    pillName: 'Alpine Puffer Jacket',
    subLabel: 'Ice Grey',
    crop: [134, 79, 760, 863],
  },
  {
    id: 1,
    title: 'Ridge Fleece',
    price: '$148.00',
    pillName: 'Ridge Fleece Jacket',
    subLabel: 'Sage',
    crop: [1138, 79, 790, 863],
  },
  {
    id: 2,
    title: 'Drift Shell',
    price: '$196.00',
    pillName: 'Drift Shell Jacket',
    subLabel: 'Light Grey',
    crop: [137, 1024, 748, 901],
  },
  {
    id: 3,
    title: 'Harbor Parka',
    price: '$284.00',
    pillName: 'Harbor Parka',
    subLabel: 'Navy',
    crop: [1146, 1011, 776, 966],
  },
];

export function getVestraPackshotStyle(
  productIdx: number,
  k: number,
  sheetUrl: string
) {
  const [x, y, w, h] = VESTRA_PRODUCTS[productIdx].crop;
  return {
    width: `${w * k}px`,
    height: `${h * k}px`,
    backgroundImage: `url("${sheetUrl}")`,
    backgroundSize: `${2048 * k}px ${2048 * k}px`,
    backgroundPosition: `${-x * k}px ${-y * k}px`,
    backgroundRepeat: 'no-repeat',
  };
}
