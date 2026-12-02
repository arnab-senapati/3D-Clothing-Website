export interface RunwayVariant {
  id: number;
  a: boolean;
  o: string[];
}

export interface RunwayProduct {
  id: string;
  name: string;
  vendor: string;
  type: string;
  price: number;
  priceStr: string;
  image: string;
  h: number;
  sh: number;
  legend: string;
  sizes: string[];
  variants: RunwayVariant[];
  url: string;
}

export interface RunwayLookPin {
  productId: string;
  left: number;
  top: number;
  tag?: string;
}

export interface RunwayLook {
  key: string;
  name: string;
  description: string;
  modelNum: number;
  pins: RunwayLookPin[];
}

export const RW_SEC_ID = 'template--28035983671601__the_runway_wdM8BG';

export const RW_PRODUCTS: Record<string, RunwayProduct> = {
  'tatum-5-orbit-copy': {
    id: 'tatum-5-orbit-copy',
    name: 'Air Jordan 12 Retro',
    vendor: 'Nikey | Password: 1',
    type: 'From the original lookbook',
    price: 149,
    priceStr: '$149.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tatum-5-orbit-copy.webp',
    h: 400,
    sh: 160,
    legend: 'Shoe size',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    variants: [
      { id: 57015167025457, a: true, o: ['40'] },
      { id: 57015167058225, a: true, o: ['41'] },
      { id: 57015167090993, a: true, o: ['42'] },
      { id: 57015167123761, a: true, o: ['43'] },
      { id: 57015167156529, a: true, o: ['44'] },
      { id: 57015167189297, a: true, o: ['45'] },
      { id: 57015167222065, a: true, o: ['46'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/tatum-5-orbit-copy',
  },
  tshirt: {
    id: 'tshirt',
    name: 'Tshirt',
    vendor: 'Nike',
    type: 'From the original lookbook',
    price: 199,
    priceStr: '$199.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tshirt.webp',
    h: 563,
    sh: 225,
    legend: 'Size',
    sizes: ['S', 'L', 'M', 'XL'],
    variants: [
      { id: 56835911582001, a: true, o: ['S'] },
      { id: 56835911614769, a: true, o: ['L'] },
      { id: 56835911647537, a: true, o: ['M'] },
      { id: 56835911680305, a: true, o: ['XL'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/tshirt',
  },
  sweatshirt: {
    id: 'sweatshirt',
    name: 'Sweatshirt',
    vendor: 'Nike',
    type: 'From the original lookbook',
    price: 199,
    priceStr: '$199.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-sweatshirt.webp',
    h: 581,
    sh: 232,
    legend: 'Size',
    sizes: ['S', 'L', 'M', 'XL'],
    variants: [
      { id: 56835806396721, a: true, o: ['S'] },
      { id: 56835806429489, a: true, o: ['L'] },
      { id: 56835806462257, a: true, o: ['M'] },
      { id: 56835806495025, a: true, o: ['XL'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/sweatshirt',
  },
  'tatum-5-orbit': {
    id: 'tatum-5-orbit',
    name: 'Tatum 5 Orbit',
    vendor: 'Nikey | Password: 1',
    type: 'From the original lookbook',
    price: 149,
    priceStr: '$149.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tatum-5-orbit.webp',
    h: 400,
    sh: 160,
    legend: 'Shoe size',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    variants: [
      { id: 57015166730545, a: true, o: ['40'] },
      { id: 57015166763313, a: true, o: ['41'] },
      { id: 57015166796081, a: true, o: ['42'] },
      { id: 57015166828849, a: true, o: ['43'] },
      { id: 57015166861617, a: true, o: ['44'] },
      { id: 57015166894385, a: true, o: ['45'] },
      { id: 57015166927153, a: true, o: ['46'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/tatum-5-orbit',
  },
  'hoodie-black': {
    id: 'hoodie-black',
    name: 'Hoodie Black',
    vendor: 'Nike',
    type: 'From the original lookbook',
    price: 199,
    priceStr: '$199.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-hoodie-black.webp',
    h: 536,
    sh: 214,
    legend: 'Size',
    sizes: ['S', 'L', 'M', 'XL'],
    variants: [
      { id: 56836251681073, a: true, o: ['S'] },
      { id: 56836251713841, a: true, o: ['L'] },
      { id: 56836251746609, a: true, o: ['M'] },
      { id: 56836251779377, a: true, o: ['XL'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/hoodie-black',
  },
  'sweatshirt-plus': {
    id: 'sweatshirt-plus',
    name: 'Sweatshirt Plus',
    vendor: 'Nike',
    type: 'From the original lookbook',
    price: 199,
    priceStr: '$199.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-sweatshirt-plus.webp',
    h: 610,
    sh: 244,
    legend: 'Size',
    sizes: ['S', 'L', 'M', 'XL'],
    variants: [
      { id: 56836143743281, a: true, o: ['S'] },
      { id: 56836143776049, a: true, o: ['L'] },
      { id: 56836143808817, a: true, o: ['M'] },
      { id: 56836143841585, a: true, o: ['XL'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/sweatshirt-plus',
  },
  hoodie: {
    id: 'hoodie',
    name: 'Hoodie',
    vendor: 'Nike',
    type: 'From the original lookbook',
    price: 199,
    priceStr: '$199.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-hoodie.webp',
    h: 555,
    sh: 222,
    legend: 'Size',
    sizes: ['S', 'L', 'M', 'XL'],
    variants: [
      { id: 56836002185521, a: true, o: ['S'] },
      { id: 56836002218289, a: true, o: ['L'] },
      { id: 56836002251057, a: true, o: ['M'] },
      { id: 56836002283825, a: true, o: ['XL'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/hoodie',
  },
  'air-jordan-12-retro-copy': {
    id: 'air-jordan-12-retro-copy',
    name: 'Luka 5',
    vendor: 'Nikey | Password: 1',
    type: 'From the original lookbook',
    price: 149,
    priceStr: '$149.00',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-air-jordan-12-retro-copy.webp',
    h: 400,
    sh: 160,
    legend: 'Shoe size',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    variants: [
      { id: 57015176364337, a: true, o: ['40'] },
      { id: 57015176397105, a: true, o: ['41'] },
      { id: 57015176429873, a: true, o: ['42'] },
      { id: 57015176462641, a: true, o: ['43'] },
      { id: 57015176495409, a: true, o: ['44'] },
      { id: 57015176528177, a: true, o: ['45'] },
      { id: 57015176560945, a: true, o: ['46'] },
    ],
    url: 'https://nike-makknzjs.myshopify.com/products/air-jordan-12-retro-copy',
  },
};

export const RW_LOOKS: RunwayLook[] = [
  {
    key: 'bndthK',
    name: 'The City Edit',
    description: 'A charcoal knit and easy denim.',
    modelNum: 1,
    pins: [
      { productId: 'tatum-5-orbit-copy', left: 47, top: 27 },
      { productId: 'tshirt', left: 48, top: 58 },
      { productId: 'sweatshirt', left: 45, top: 96 },
    ],
  },
  {
    key: 'XckgG6',
    name: 'Gallery Opening',
    description: 'A clean white tee and relaxed denim.',
    modelNum: 5,
    pins: [
      { productId: 'tatum-5-orbit', left: 50, top: 28 },
      { productId: 'hoodie-black', left: 48, top: 58, tag: 'New' },
      { productId: 'tshirt', left: 45, top: 88 },
    ],
  },
  {
    key: 'rLfAhC',
    name: 'Gallery Opening',
    description: 'Olive knitwear. A grounded palette.',
    modelNum: 4,
    pins: [
      { productId: 'sweatshirt-plus', left: 50, top: 28 },
      { productId: 'tatum-5-orbit', left: 48, top: 58, tag: 'New' },
      { productId: 'tshirt', left: 45, top: 88 },
    ],
  },
  {
    key: 'FKg67q',
    name: 'Studio Day',
    description: 'Black, white and laid-back denim.',
    modelNum: 6,
    pins: [
      { productId: 'hoodie-black', left: 50, top: 28 },
      { productId: 'tatum-5-orbit-copy', left: 48, top: 58 },
      { productId: 'tshirt', left: 45, top: 88 },
    ],
  },
  {
    key: '8KREEE',
    name: 'Studio Day',
    description: 'Burgundy layers. A tailored perspective.',
    modelNum: 3,
    pins: [
      { productId: 'sweatshirt', left: 50, top: 28 },
      { productId: 'tatum-5-orbit', left: 48, top: 58 },
      { productId: 'tshirt', left: 45, top: 88 },
    ],
  },
  {
    key: 'N3bfm9',
    name: 'Studio Day',
    description: 'A grey crew and your favourite denim.',
    modelNum: 2,
    pins: [
      { productId: 'hoodie', left: 50, top: 28 },
      { productId: 'air-jordan-12-retro-copy', left: 48, top: 58 },
      { productId: 'tshirt', left: 45, top: 88 },
    ],
  },
];

export const RW_CATALOG = {
  source: 'https://nike-makknzjs.myshopify.com/pages/runway',
  looks: RW_LOOKS.map((l) => ({
    name: l.name,
    description: l.description,
    image: `https://reel-ref-try-the-look.vercel.app/assets/model-${l.modelNum}-640.webp`,
    products: l.pins.map((p) => p.productId),
  })),
  items: Object.values(RW_PRODUCTS),
};

export interface VariantEntry {
  item: RunwayProduct;
  variant: RunwayVariant;
}

export function buildVariantMap(): Map<number, VariantEntry> {
  const map = new Map<number, VariantEntry>();
  for (const item of RW_CATALOG.items) {
    if (
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      !Number.isFinite(item.price) ||
      item.price < 0 ||
      !Array.isArray(item.variants)
    ) {
      throw new Error('The product list is unavailable.');
    }
    for (const variant of item.variants) {
      if (!Number.isSafeInteger(variant.id) || typeof variant.a !== 'boolean' || !Array.isArray(variant.o)) {
        throw new Error('The product list is unavailable.');
      }
      map.set(variant.id, { item, variant });
    }
  }
  return map;
}
