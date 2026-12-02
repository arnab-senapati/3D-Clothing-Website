import { buildVariantMap } from './catalog';

export interface BagEntry {
  id: number;
  quantity: number;
}

export const STORE_KEY = 'runway-styling-bag-v3';
export const moneyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const VARIANT_MAP = buildVariantMap();

export function loadBag(): BagEntry[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is BagEntry =>
          Boolean(e) &&
          Number.isSafeInteger(e.id) &&
          Number.isSafeInteger(e.quantity) &&
          e.quantity >= 1 &&
          e.quantity <= 20
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function saveBag(entries: BagEntry[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(entries));
  } catch {}
}

export function addItemsToBag(current: BagEntry[], requests: { id: number; quantity: number }[]): BagEntry[] {
  for (const req of requests) {
    const hit = VARIANT_MAP.get(req.id);
    if (!hit || !hit.variant.a) throw new Error('Please choose an available size.');
  }
  const next = current.map((e) => ({ ...e }));
  for (const req of requests) {
    const existing = next.find((e) => e.id === req.id);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + (req.quantity || 1));
    } else if (next.length < 50) {
      next.push({ id: req.id, quantity: Math.min(20, Math.max(1, req.quantity || 1)) });
    }
  }
  saveBag(next);
  return next;
}

export function exportBagShortlist(entries: BagEntry[]) {
  if (!entries.length) return;
  const parts = [
    'RUNWAY — STYLING SHORTLIST',
    'Reference prices; no order or payment has been placed.',
    '',
  ];
  for (const entry of entries) {
    const hit = VARIANT_MAP.get(entry.id);
    if (!hit) continue;
    parts.push(`${hit.item.name} · Size ${hit.variant.o[0]} · Quantity ${entry.quantity}\n${hit.item.url}`);
  }
  const blob = new Blob([parts.join('\n\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'runway-outfit-shortlist.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
