export type SlotKey = 't' | 'k' | 's' | 'g';
export type StoreId = 'norra' | 'lune' | 'meridian' | 'ode';
export type CategoryName = 'All' | 'Tops' | 'Bottoms' | 'Shoes' | 'Bags' | 'Accessories';

export interface MaisonProduct {
  key: string;
  cat: Exclude<CategoryName, 'All' | 'Accessories'>;
  slot: SlotKey;
  store: StoreId;
  name: string;
  price: number;
  c: number;
  r: number;
  tags: string[];
}

export interface LookState {
  t: string;
  k: string;
  s: string;
  g: string;
}

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const H = (file: string, w: number) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=${w}&q=88`;

export const MODEL_URLS: Record<string, string> = {
  base: H('hf_20261113_132636_5eabfff6-e1ee-4368-b3a9-6582c1f1397b.png', 1000),
  t2: H('hf_20261113_132720_0affdcfe-f56e-4943-a986-c2e87f5c57ff.png', 1000),
  t3: H('hf_20261113_132720_f30c45fe-a7d7-4392-97f3-de87f324f3b2.png', 1000),
  k2: H('hf_20261113_132721_9d39ba54-b830-4e1e-9076-1f45f5be7621.png', 1000),
  k3: H('hf_20261113_132720_0986c806-cb61-488a-acf7-daa9d1c32adc.png', 1000),
  s2: H('hf_20261113_132720_8c9da93a-bc4f-4496-957c-56cf9ac47131.png', 1000),
  s3: H('hf_20261113_132719_dd94cd18-2c72-4272-a4d9-829761077f19.png', 1000),
  g2: H('hf_20261113_132721_feb73af1-d27a-4122-848a-727dae3be59f.png', 1000),
  g3: H('hf_20261113_132729_883f3a83-2c13-418d-a959-79708075153f.png', 1000),
};

export const AR_ROOM_URL = H('hf_20261113_132845_2fe30a71-4937-4877-b8df-92bba80bbabe.png', 1800);
export const PRODUCT_SHEET_URL = H('hf_20261113_132845_faa91ba1-ab25-49d9-8de1-44b84b0d65f7.png', 1000);

export const STORES: Record<StoreId, string> = {
  norra: 'NORRA',
  lune: 'Lune&Co',
  meridian: 'MERIDIAN',
  ode: 'ODE STUDIO',
};

export const CATEGORIES: CategoryName[] = ['All', 'Tops', 'Bottoms', 'Shoes', 'Bags', 'Accessories'];

export const PRODUCTS: MaisonProduct[] = [
  { key: 't1', cat: 'Tops', slot: 't', store: 'norra', name: 'Off-shoulder top', price: 29.9, c: 0, r: 0, tags: ['minimal', 'soft'] },
  { key: 't2', cat: 'Tops', slot: 't', store: 'meridian', name: 'Ribbed turtleneck', price: 34.9, c: 1, r: 0, tags: ['minimal', 'sharp'] },
  { key: 't3', cat: 'Tops', slot: 't', store: 'lune', name: 'Cropped knit cardigan', price: 45.0, c: 2, r: 0, tags: ['romantic', 'wine'] },
  { key: 'k1', cat: 'Bottoms', slot: 'k', store: 'meridian', name: 'Pleated mini skirt', price: 49.99, c: 0, r: 1, tags: ['minimal', 'sharp'] },
  { key: 'k2', cat: 'Bottoms', slot: 'k', store: 'norra', name: 'Denim mini skirt', price: 39.9, c: 1, r: 1, tags: ['casual'] },
  { key: 'k3', cat: 'Bottoms', slot: 'k', store: 'ode', name: 'Bouclé tweed skirt', price: 59.0, c: 2, r: 1, tags: ['romantic', 'soft'] },
  { key: 's1', cat: 'Shoes', slot: 's', store: 'norra', name: 'Leather knee boots', price: 129.0, c: 0, r: 2, tags: ['minimal', 'sharp'] },
  { key: 's2', cat: 'Shoes', slot: 's', store: 'ode', name: 'Leather sneakers', price: 89.0, c: 1, r: 2, tags: ['casual'] },
  { key: 's3', cat: 'Shoes', slot: 's', store: 'lune', name: 'Wine knee boots', price: 139.0, c: 2, r: 2, tags: ['romantic', 'wine'] },
  { key: 'g1', cat: 'Bags', slot: 'g', store: 'ode', name: 'Buckle shoulder bag', price: 189.0, c: 0, r: 3, tags: ['minimal', 'sharp'] },
  { key: 'g2', cat: 'Bags', slot: 'g', store: 'lune', name: 'Quilted mini bag', price: 159.0, c: 1, r: 3, tags: ['romantic', 'soft'] },
  { key: 'g3', cat: 'Bags', slot: 'g', store: 'meridian', name: 'Wine top-handle bag', price: 175.0, c: 2, r: 3, tags: ['romantic', 'wine'] },
];

export const BY_KEY: Record<string, MaisonProduct> = Object.fromEntries(PRODUCTS.map((p) => [p.key, p]));

export const CURATED: { name: string; look: LookState }[] = [
  { name: 'Monochrome minimal', look: { t: 't2', k: 'k1', s: 's1', g: 'g1' } },
  { name: 'Wine romance', look: { t: 't3', k: 'k3', s: 's3', g: 'g3' } },
  { name: 'Weekend denim', look: { t: 't1', k: 'k2', s: 's2', g: 'g2' } },
  { name: 'Soft contrast', look: { t: 't2', k: 'k3', s: 's3', g: 'g2' } },
  { name: 'Campus cool', look: { t: 't3', k: 'k2', s: 's2', g: 'g3' } },
];

export const RANGES: Record<SlotKey, [number, number]> = {
  t: [0.07, 0.53],
  k: [0.32, 0.57],
  s: [0.53, 1],
  g: [0.45, 0.75],
};

const TX = [44, 610, 1177];
const TY = [42, 611, 1180, 1749];

export function ptCropStyle(c: number, r: number, ch: number) {
  const Y = (2336 / ch) * 100;
  const bx = (TX[c] / (1744 - 523)) * 100;
  const by = ((TY[r] + (537 - ch) / 2) / (2336 - ch)) * 100;
  return {
    backgroundSize: `333.46% ${Y.toFixed(2)}%`,
    backgroundPosition: `${bx.toFixed(2)}% ${by.toFixed(2)}%`,
  };
}
