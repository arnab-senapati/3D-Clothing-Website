export interface VirtualFitItem {
  n: string;
  p: number;
  g: [number, number];
  m: number;
  c: [string, string][];
}

export const VIRTUALFIT_TABS = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'] as const;

export const VIRTUALFIT_SIZES = ['S', 'M', 'L', 'XL'] as const;

export const VIRTUALFIT_ITEMS: VirtualFitItem[] = [
  {
    n: 'Basic T-shirt',
    p: 45,
    g: [1.14, 3.06],
    m: 0.37,
    c: [
      ['White', '#f4f2ee'],
      ['Ash', '#c9c7c2'],
      ['Charcoal', '#3b3c3f'],
      ['Navy', '#27324d'],
    ],
  },
  {
    n: 'Basic Sweater',
    p: 105,
    g: [49.7, 1.39],
    m: 25.0,
    c: [
      ['White', '#f6f4ef'],
      ['Oat', '#ddd3c2'],
      ['Sage', '#b9c2ae'],
      ['Black', '#1f1f21'],
    ],
  },
  {
    n: 'Linen Shirt',
    p: 95,
    g: [98.2, 3.33],
    m: 49.86,
    c: [
      ['White', '#f7f6f1'],
      ['Sand', '#d9ccb4'],
      ['Sky', '#bcd0e2'],
      ['Olive', '#717556'],
    ],
  },
  {
    n: 'Grey Hoodie',
    p: 110,
    g: [1.14, 93.3],
    m: 74.77,
    c: [
      ['Heather', '#a9a9a8'],
      ['Bone', '#e6e1d6'],
      ['Forest', '#33463a'],
      ['Black', '#1f1f21'],
    ],
  },
  {
    n: 'Ringer Tee',
    p: 55,
    g: [49.7, 95.3],
    m: 99.35,
    c: [
      ['White / Black', '#f4f2ee'],
      ['Cream / Navy', '#efe6d3'],
      ['Grey / Red', '#c9c7c2'],
      ['White / Green', '#e9efe8'],
    ],
  },
];
