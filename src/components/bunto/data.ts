export const BUNTO_SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261113_115509_577e7e29-0e80-43e6-93ac-e6cf71972818.png&w=3200&q=85';

export interface BuntoColour {
  row: number;
  name: string;
  hex: string;
}

export const BUNTO_COLOURS: BuntoColour[] = [
  { row: 0, name: 'Peach', hex: '#FEDBDA' },
  { row: 1, name: 'Pink', hex: '#FCB7CC' },
  { row: 2, name: 'Sage', hex: '#C8C997' },
  { row: 3, name: 'Butter', hex: '#F5B55A' },
];

export interface BuntoKindInfo {
  kind: string;
  labelLine1: string;
  category: string;
  description: string;
}

export const BUNTO_KINDS: Record<number, BuntoKindInfo> = {
  0: {
    kind: 'Dungarees',
    labelLine1: 'DUNGAREES',
    category: 'Dungarees · Ages 1–5',
    description:
      'Washed cotton twill with a bib pocket, adjustable straps and rolled-up cuffs.',
  },
  1: {
    kind: 'Romper',
    labelLine1: 'ROMPER',
    category: 'Romper · Ages 1–3',
    description:
      'Soft knit in organic cotton, with wooden shoulder buttons and snaps for easy changes.',
  },
  2: {
    kind: 'Tee',
    labelLine1: 'TEE',
    category: 'Long-sleeve tee · Ages 1–6',
    description:
      'Heavyweight organic jersey with a little chest pocket and ribbed cuffs.',
  },
  3: {
    kind: 'Cardigan',
    labelLine1: 'CARDIGAN',
    category: 'Cardigan · Ages 1–6',
    description:
      'Chunky hand-feel knit with wooden buttons, made for layering on cool mornings.',
  },
  4: {
    kind: 'Bucket hat',
    labelLine1: 'BUCKET HAT',
    category: 'Bucket hat · Ages 1–6',
    description:
      'Garment-dyed cotton canvas with a soft brim that folds into any pocket.',
  },
};

export interface BuntoRingPiece {
  idx: number;
  col: number;
  initialRow: number;
}

// Ring order: 0 = Romper Peach (1,0), 1 = Tee Pink (2,1), 2 = Dungarees Sage (0,2),
// 3 = Cardigan Butter (3,3), 4 = Bucket hat Pink (4,1), 5 = Cardigan Sage (3,2)
export const BUNTO_RING_PIECES: BuntoRingPiece[] = [
  { idx: 0, col: 1, initialRow: 0 },
  { idx: 1, col: 2, initialRow: 1 },
  { idx: 2, col: 0, initialRow: 2 },
  { idx: 3, col: 3, initialRow: 3 },
  { idx: 4, col: 4, initialRow: 1 },
  { idx: 5, col: 3, initialRow: 2 },
];

export function cellBackgroundPosition(col: number, row: number): string {
  return `${col * 25}% ${(row * 33.333).toFixed(3)}%`;
}
