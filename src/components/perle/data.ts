export interface PerleDress {
  name: string;
  price: number;
  color: string;
  desc: string;
  fab: string;
}

export type SpriteBox = [number, number, number, number, number];

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
export const hPerle = (file: string, w: number, q = 85) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=${w}&q=${q}`;

export function getPerleUrls(smallScreen: boolean) {
  const sheetW = smallScreen ? 2400 : 3504;
  return {
    room: hPerle('hf_20261114_132815_809092cb-b72d-4f4f-b41c-c1d24681acef.png', 2048, 85),
    rail: hPerle('hf_20261114_132917_2cb0e896-2d1e-4f5b-a87a-dfee64cda3d0.png', 2048, 85),
    bag: hPerle('hf_20261114_134055_faa0ec42-af98-4a01-80bc-75e40bdfc913.png', 2048, 85),
    frontWhite: hPerle('hf_20261114_132814_4a2e9efb-446a-436a-b8ae-acb9fa4959b8.png', sheetW, 92),
    frontCut: hPerle('hf_20261114_134057_ddd9f637-f6ca-4795-a12f-431d48a5db96.png', sheetW, 92),
    sideWhite: hPerle('hf_20261114_142625_d5ac8927-7f44-44ea-8f4f-5f2f0ca3229b.png', sheetW, 92),
    sideCut: hPerle('hf_20261114_142706_368ff44a-f116-4ce4-9dd5-39f17c18c484.png', sheetW, 92),
    models: hPerle('hf_20261114_132918_bcc5f03d-708a-463b-9f37-f300600b9c7a.png', 3504, 85),
    modelsReshot: hPerle('hf_20261114_135549_9e069d90-0840-4913-b437-ab66267d0c68.png', 2048, 85),
  };
}

export const FRONT_BOXES: SpriteBox[] = [
  [145, 43, 381, 1091, 326],
  [746, 42, 327, 835, 904],
  [1328, 42, 291, 1026, 1470],
  [1877, 43, 297, 1073, 2019],
  [2454, 43, 281, 1093, 2582],
  [3006, 42, 335, 1066, 3167],
  [181, 1202, 310, 849, 334],
  [638, 1203, 540, 1043, 906],
  [1328, 1202, 295, 1046, 1470],
  [1890, 1202, 279, 1062, 2023],
  [2436, 1191, 317, 1056, 2531],
  [2993, 1172, 349, 1093, 3164],
];

export const SIDE_BOXES: SpriteBox[] = [
  [231, 56, 264, 1056, 368],
  [808, 54, 221, 844, 915],
  [1368, 54, 215, 1025, 1462],
  [1925, 54, 242, 1047, 2049],
  [2489, 55, 227, 1048, 2595],
  [3038, 54, 261, 1111, 3157],
  [238, 1194, 243, 913, 363],
  [707, 1190, 425, 1042, 917],
  [1346, 1192, 243, 1034, 1464],
  [1926, 1191, 232, 1038, 2038],
  [2467, 1193, 268, 1040, 2597],
  [3007, 1174, 312, 1074, 3170],
];

export const PERLE_DRESSES: PerleDress[] = [
  { name: 'Golden Hour', price: 128, color: 'Peach satin', desc: 'A liquid peach slip that pools at the hem. Cowl neck, bias cut, made for long dinners.', fab: 'Heavy satin with a soft fishtail. True to size; the bias cut skims the body.' },
  { name: 'Pearl Drop', price: 96, color: 'Shell pink', desc: 'A shell-pink mini with pearl-strung straps and a pearl hem that catches every light.', fab: 'Satin with strung glass pearls. Fitted through the body; size up for room.' },
  { name: 'Champagne Toast', price: 112, color: 'Champagne', desc: 'Champagne satin gathered at one side, so the dress sits like a pour of bubbles.', fab: 'Satin with side ruching. True to size; the ruching gives a little stretch.' },
  { name: 'First Light', price: 124, color: 'Pearl white', desc: 'A pearl-white slip with a beaded neckline. Quiet in daylight, luminous at night.', fab: 'Silky satin, pearl-beaded straps. True to size; lightly lined.' },
  { name: 'Rose Bloom', price: 134, color: 'Dusty rose', desc: 'Dusty-rose satin ruched up the hip and finished with a hand-tied rosette.', fab: 'Satin with an asymmetric draped hem. Fitted; size up between sizes.' },
  { name: 'Velvet Hour', price: 108, color: 'Mauve taupe', desc: 'A mauve-taupe cowl slip with a long, easy line from strap to hem.', fab: 'Washed satin, bias cut. True to size with a relaxed fall.' },
  { name: 'Lace Whisper', price: 92, color: 'Ivory lace', desc: 'An ivory lace mini with a scalloped hem for garden parties and late cake.', fab: 'Corded lace over a soft lining. True to size.' },
  { name: 'Tutu Dream', price: 148, color: 'Blush tulle', desc: 'A corset bodice over clouds of blush tulle. The most dramatic piece on the rail.', fab: 'Boned satin bodice, five layers of tulle. Size to your bust.' },
  { name: 'Moonbeam', price: 116, color: 'Ivory gold', desc: 'A warm ivory slip with pearl straps and a glossy, moon-bright finish.', fab: 'Satin with a pearl neckline. True to size; lightly lined.' },
  { name: 'Petal Pull', price: 126, color: 'Rose pink', desc: 'Rose-pink satin ruched along one side with a soft rosette at the hip.', fab: 'Satin with side ruching. Fitted; size up for room.' },
  { name: 'Lilac Haze', price: 104, color: 'Pale lilac', desc: 'A pale lilac slip that looks pink in candlelight and silver at dawn.', fab: 'Fluid satin, bias cut. True to size.' },
  { name: 'Garden Party', price: 98, color: 'Cream floral', desc: 'A cream slip printed with tiny blush blooms and finished with tie straps.', fab: 'Printed satin with adjustable ties. True to size.' },
];

export const PERLE_S = 0.44;
export const PERLE_HOOK_Y = 291;
export const PERLE_RAIL_L = 347;
export const PERLE_RAIL_W = 970;
export const PERLE_FLOOR = 838;
export const PERLE_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
