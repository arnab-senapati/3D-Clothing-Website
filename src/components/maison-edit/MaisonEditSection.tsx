'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BY_KEY,
  CATEGORIES,
  CURATED,
  MODEL_URLS,
  PRODUCTS,
  ptCropStyle,
  RANGES,
  STORES,
  type CategoryName,
  type LookState,
  type SlotKey,
  type StoreId,
} from './data';
import { ME_MASKS } from './masks';
import './maison-edit.css';

const STORE_TILES: { id: StoreId; cls: string; content: React.ReactNode }[] = [
  { id: 'norra', cls: 'st-norra', content: 'NORRA' },
  { id: 'lune', cls: 'st-lune', content: 'Lune&Co' },
  { id: 'meridian', cls: 'st-meridian', content: 'MERIDIAN' },
  {
    id: 'ode',
    cls: 'st-ode',
    content: (
      <>
        ODE
        <br />
        STUDIO
      </>
    ),
  },
];

function flyThumb(fromEl: HTMLElement | null, toEl: HTMLElement | null) {
  if (!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const clone = document.createElement('div');
  clone.className = 'pt';
  clone.style.backgroundImage = getComputedStyle(fromEl).backgroundImage;
  clone.style.backgroundSize = fromEl.style.backgroundSize;
  clone.style.backgroundPosition = fromEl.style.backgroundPosition;
  clone.style.position = 'fixed';
  clone.style.left = `${a.left}px`;
  clone.style.top = `${a.top}px`;
  clone.style.width = `${a.width}px`;
  clone.style.height = `${a.height}px`;
  clone.style.borderRadius = '8px';
  clone.style.zIndex = '9999';
  clone.style.pointerEvents = 'none';
  document.body.appendChild(clone);
  const anim = clone.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`, opacity: 0.2 },
    ],
    { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
  anim.finished.then(() => clone.remove()).catch(() => clone.remove());
}

export function MaisonEditSection() {
  const [look, setLook] = useState<LookState>({ t: 't1', k: 'k1', s: 's1', g: 'g1' });
  const [historyLen, setHistoryLen] = useState(0);
  const [saved, setSaved] = useState<Set<string>>(() => new Set(['k2']));
  const [catFilter, setCatFilter] = useState<CategoryName>('All');
  const [storeFilter, setStoreFilter] = useState<StoreId | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<'Home' | 'Explore' | 'Outfits' | 'Saved' | 'Profile'>('Explore');
  const [searchQ, setSearchQ] = useState('');
  const [isAr, setIsAr] = useState(false);
  const [sizeActive, setSizeActive] = useState(false);
  const [changedSlot, setChangedSlot] = useState<SlotKey | null>(null);
  const [hlSlot, setHlSlot] = useState<SlotKey | null>(null);
  const [animGen, setAnimGen] = useState(0);
  const [bagCount, setBagCount] = useState(0);
  const [shopAddedState, setShopAddedState] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);

  const [displayTotal, setDisplayTotal] = useState(0);
  const [displayFit, setDisplayFit] = useState<[number, number, number]>([100, 83, 96]);
  const [fitGood, setFitGood] = useState<[boolean, boolean, boolean]>([true, true, true]);

  const cOldRef = useRef<HTMLCanvasElement>(null);
  const cNewRef = useRef<HTMLCanvasElement>(null);
  const glintRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const ttRingRef = useRef<SVGEllipseElement>(null);
  const catLineRef = useRef<HTMLDivElement>(null);
  const catBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stripBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lookRowThumbRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const shopBtnRef = useRef<HTMLButtonElement>(null);

  const historyRef = useRef<LookState[]>([]);
  const lookRef = useRef<LookState>(look);
  const prevLookRef = useRef<LookState>(look);
  const stylistIdxRef = useRef(0);
  const toastTimerRef = useRef(0);
  const shopSweepTimerRef = useRef(0);
  const lastTotalRef = useRef(0);
  const fitPrevRef = useRef<[number, number, number]>([0, 0, 0]);
  const sweepRafRef = useRef(0);
  const assetsRef = useRef<{
    ready: boolean;
    imgs: Record<string, HTMLImageElement | null>;
    masks: Record<string, HTMLImageElement | null>;
    off: HTMLCanvasElement | null;
  }>({ ready: false, imgs: {}, masks: {}, off: null });

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 1800);
  }, []);

  const drawLook = useCallback((ctx: CanvasRenderingContext2D, lk: LookState) => {
    const { ready, imgs, masks, off } = assetsRef.current;
    if (!ready || !imgs.base || !off) return;
    const ctxOff = off.getContext('2d');
    if (!ctxOff) return;
    ctx.clearRect(0, 0, 1000, 1506);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(imgs.base, 0, 0, 1000, 1506);

    for (const slot of ['s', 'k', 't', 'g'] as SlotKey[]) {
      const key = lk[slot];
      if (!key || key.endsWith('1')) continue;
      const vImg = imgs[key];
      const mImg = masks[key];
      if (!vImg || !mImg) continue;

      ctxOff.clearRect(0, 0, 1000, 1506);
      ctxOff.globalCompositeOperation = 'source-over';
      ctxOff.drawImage(mImg, 0, 0, 1000, 1506);
      ctxOff.globalCompositeOperation = 'source-in';
      ctxOff.drawImage(vImg, 0, 0, 1000, 1506);

      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(mImg, 0, 0, 1000, 1506);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(off, 0, 0, 1000, 1506);
      ctx.globalCompositeOperation = 'source-over';
    }
  }, []);

  const renderSwap = useCallback(
    (slot: SlotKey, nextLook: LookState, prevLook: LookState) => {
      const cOld = cOldRef.current;
      const cNew = cNewRef.current;
      const glint = glintRef.current;
      if (!assetsRef.current.ready || !cOld || !cNew || !glint) return;
      const ctxOld = cOld.getContext('2d');
      const ctxNew = cNew.getContext('2d');
      if (!ctxOld || !ctxNew) return;

      if (sweepRafRef.current) {
        cancelAnimationFrame(sweepRafRef.current);
        sweepRafRef.current = 0;
        drawLook(ctxOld, prevLook);
      }
      drawLook(ctxNew, nextLook);

      const [y0, y1] = RANGES[slot];
      const start = performance.now();
      const dur = 720;

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const y = (y0 + (y1 - y0) * e) * 100;
        cNew.style.clipPath = `inset(0 0 ${(100 - y).toFixed(2)}% 0)`;
        cOld.style.clipPath = `inset(${y.toFixed(2)}% 0 0 0)`;
        glint.style.top = `${y.toFixed(2)}%`;
        glint.style.opacity = String(t < 0.1 ? t * 10 : t > 0.9 ? (1 - t) * 10 : 1);

        if (t < 1) {
          sweepRafRef.current = requestAnimationFrame(step);
        } else {
          sweepRafRef.current = 0;
          drawLook(ctxOld, nextLook);
          cNew.style.clipPath = '';
          cOld.style.clipPath = '';
          glint.style.opacity = '0';
        }
      };
      sweepRafRef.current = requestAnimationFrame(step);
    },
    [drawLook]
  );

  // Preload model photos & masks
  useEffect(() => {
    const off = document.createElement('canvas');
    off.width = 1000;
    off.height = 1506;
    assetsRef.current.off = off;

    const loadImg = (url: string, cors: boolean) =>
      new Promise<HTMLImageElement | null>((res) => {
        const im = new Image();
        if (cors) im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = url;
      });

    let alive = true;
    Promise.all([
      ...Object.entries(MODEL_URLS).map(([k, u]) =>
        loadImg(u, true).then((im) => {
          assetsRef.current.imgs[k] = im;
        })
      ),
      ...Object.entries(ME_MASKS).map(([k, u]) =>
        loadImg(u, false).then((im) => {
          assetsRef.current.masks[k] = im;
        })
      ),
    ]).then(() => {
      if (!alive) return;
      assetsRef.current.ready = true;
      const ctxOld = cOldRef.current?.getContext('2d');
      const ctxNew = cNewRef.current?.getContext('2d');
      if (ctxOld) drawLook(ctxOld, lookRef.current);
      if (ctxNew) drawLook(ctxNew, lookRef.current);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(sweepRafRef.current);
      window.clearTimeout(toastTimerRef.current);
      window.clearTimeout(shopSweepTimerRef.current);
    };
  }, [drawLook]);

  // Move category underline bar
  useEffect(() => {
    const btn = catBtnRefs.current[catFilter];
    const line = catLineRef.current;
    if (btn && line) {
      line.style.left = `${btn.offsetLeft}px`;
      line.style.width = `${btn.offsetWidth}px`;
    }
  }, [catFilter]);

  // Animate total & fit percentages on look change
  useEffect(() => {
    const slots: SlotKey[] = ['t', 'k', 's', 'g'];
    const total = slots.reduce((s, k) => s + BY_KEY[look[k]].price, 0);
    const fromTotal = lastTotalRef.current;
    lastTotalRef.current = total;

    const tagCounts: Record<string, number> = {};
    slots.forEach((sl) =>
      BY_KEY[look[sl]].tags.forEach((tg) => {
        tagCounts[tg] = (tagCounts[tg] || 0) + 1;
      })
    );
    const maxTag = Math.max(0, ...Object.values(tagCounts));
    const s1 = 100;
    const s2 = Math.min(99, 56 + 9 * maxTag);
    const s3 = 78 + (look.k === 'k1' ? 14 : look.k === 'k3' ? 10 : 6) + (look.s !== 's2' ? 4 : 0);
    const targetFit: [number, number, number] = [s1, s2, s3];
    const fromFit = fitPrevRef.current;
    fitPrevRef.current = targetFit;

    setFitGood([false, false, false]);
    const timers = targetFit.map((score, idx) =>
      window.setTimeout(() => {
        setFitGood((prev) => {
          const copy: [boolean, boolean, boolean] = [...prev];
          copy[idx] = score >= 80;
          return copy;
        });
      }, idx * 140)
    );

    const start = performance.now();
    const dur = 600;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setDisplayTotal(fromTotal + (total - fromTotal) * e);
      setDisplayFit([
        Math.round(fromFit[0] + (targetFit[0] - fromFit[0]) * e),
        Math.round(fromFit[1] + (targetFit[1] - fromFit[1]) * e),
        Math.round(fromFit[2] + (targetFit[2] - fromFit[2]) * e),
      ]);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [look]);

  // Drag to rotate & turntable dashed ring
  useEffect(() => {
    const bodyEl = bodyRef.current;
    const spinEl = spinRef.current;
    const shadowEl = shadowRef.current;
    const ringEl = ttRingRef.current;
    if (!bodyEl || !spinEl || !shadowEl) return;

    let ry = 0;
    let dragStart = 0;
    let ryStart = 0;
    let bodyDrag = false;
    let dashOffset = 0;
    let ringSpeed = 0.2;
    let raf = 0;

    const onDown = (e: PointerEvent) => {
      bodyDrag = true;
      dragStart = e.clientX;
      ryStart = ry;
      bodyEl.classList.add('is-drag');
      bodyEl.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!bodyDrag) return;
      const dx = e.clientX - dragStart;
      ry = Math.max(-34, Math.min(34, ryStart + dx * 0.22));
      ringSpeed = Math.min(3, Math.abs(dx) * 0.04 + 0.2);
    };
    const onUp = (e: PointerEvent) => {
      if (!bodyDrag) return;
      bodyDrag = false;
      bodyEl.classList.remove('is-drag');
      try {
        bodyEl.releasePointerCapture(e.pointerId);
      } catch {}
    };

    bodyEl.addEventListener('pointerdown', onDown);
    bodyEl.addEventListener('pointermove', onMove);
    bodyEl.addEventListener('pointerup', onUp);
    bodyEl.addEventListener('pointercancel', onUp);

    const animSpin = () => {
      raf = requestAnimationFrame(animSpin);
      if (!bodyDrag) {
        ry *= 0.92;
        if (Math.abs(ry) < 0.05) ry = 0;
        ringSpeed += (0.2 - ringSpeed) * 0.05;
      }
      spinEl.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      shadowEl.style.transform = `translate(calc(-50% + ${(ry * 0.4).toFixed(1)}px), -50%)`;
      dashOffset = (dashOffset - ringSpeed) % 300;
      if (ringEl) ringEl.setAttribute('stroke-dashoffset', dashOffset.toFixed(2));
    };
    raf = requestAnimationFrame(animSpin);

    return () => {
      cancelAnimationFrame(raf);
      bodyEl.removeEventListener('pointerdown', onDown);
      bodyEl.removeEventListener('pointermove', onMove);
      bodyEl.removeEventListener('pointerup', onUp);
      bodyEl.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const wear = useCallback(
    (key: string, srcEl?: HTMLElement | null) => {
      const p = BY_KEY[key];
      if (!p) return;
      const cur = lookRef.current;
      if (cur[p.slot] === key) {
        toast(`Already wearing · ${p.name}`);
        return;
      }
      historyRef.current.push({ ...cur });
      setHistoryLen(historyRef.current.length);
      prevLookRef.current = { ...cur };
      const next: LookState = { ...cur, [p.slot]: key };
      lookRef.current = next;
      setLook(next);
      setChangedSlot(p.slot);
      renderSwap(p.slot, next, prevLookRef.current);
      if (srcEl) flyThumb(srcEl, stripBtnRefs.current[p.slot] || null);
      toast(`Trying on · ${p.name}`);
    },
    [renderSwap, toast]
  );

  const cycle = useCallback(
    (slot: SlotKey) => {
      const cur = lookRef.current[slot];
      const n = Number(cur[1]);
      wear(slot + (n === 3 ? 1 : n + 1));
    },
    [wear]
  );

  const runStylist = useCallback(() => {
    const preset = CURATED[stylistIdxRef.current % CURATED.length];
    stylistIdxRef.current++;
    toast(`AI stylist · ${preset.name}`);
    (['t', 'k', 's', 'g'] as SlotKey[]).forEach((slot, idx) => {
      window.setTimeout(() => {
        if (lookRef.current[slot] !== preset.look[slot]) wear(preset.look[slot]);
      }, idx * 520);
    });
  }, [toast, wear]);

  const handleUndo = () => {
    const targetLook = historyRef.current.pop();
    if (!targetLook) return;
    setHistoryLen(historyRef.current.length);
    let changed: SlotKey = 't';
    for (const sl of ['t', 'k', 's', 'g'] as SlotKey[]) {
      if (targetLook[sl] !== lookRef.current[sl]) {
        changed = sl;
        break;
      }
    }
    prevLookRef.current = { ...lookRef.current };
    lookRef.current = targetLook;
    setLook(targetLook);
    setChangedSlot(changed);
    renderSwap(changed, targetLook, prevLookRef.current);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (savedOnly && !saved.has(p.key)) return false;
      if (storeFilter && p.store !== storeFilter) return false;
      if (catFilter !== 'All' && p.cat !== catFilter) return false;
      if (q) {
        const hay = `${p.name} ${STORES[p.store]} ${p.cat}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedOnly, saved, storeFilter, catFilter, searchQ]);

  const recommendations = useMemo(() => {
    const wornSet = new Set(Object.values(look));
    const mood = BY_KEY[look.t].tags[0];
    return PRODUCTS.filter((p) => !wornSet.has(p.key))
      .sort((a, b) => (b.tags.includes(mood) ? 1 : 0) - (a.tags.includes(mood) ? 1 : 0))
      .slice(0, 3);
  }, [look]);

  const wornSet = useMemo(() => new Set(Object.values(look)), [look]);
  const gridHeading = savedOnly
    ? 'Saved pieces'
    : storeFilter
      ? `${STORES[storeFilter]} picks`
      : 'Popular in your style';

  const triggerFilterAnim = () => setAnimGen((g) => g + 1);

  return (
    <section id="sec-maison" className={isAr ? 'is-ar' : undefined} aria-label="Maison Edit — Build Your Look">
      <div id="app">
        <div className="me-left">
          <div className="me-brandbar">
            <div className="me-logo">MAISON EDIT</div>
          </div>

          <div className="me-panel me-shop">
            <div className="me-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                id="me-search"
                type="search"
                value={searchQ}
                placeholder="Search for products, brands or styles..."
                onChange={(e) => {
                  setSearchQ(e.target.value);
                  triggerFilterAnim();
                }}
              />
            </div>

            <div className="me-cats-wrap">
              <div className="me-cats">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    ref={(el) => {
                      catBtnRefs.current[cat] = el;
                    }}
                    type="button"
                    className={`me-cat${catFilter === cat ? ' is-on' : ''}`}
                    onClick={() => {
                      setCatFilter(cat);
                      triggerFilterAnim();
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="me-cat-line" ref={catLineRef} />
            </div>

            <div className="me-scroll">
              <div className="me-sh">
                <h3>Shop by Store</h3>
                <button
                  type="button"
                  id="me-seeall"
                  onClick={() => {
                    setStoreFilter(null);
                    triggerFilterAnim();
                  }}
                >
                  See all
                </button>
              </div>
              <div className="me-stores">
                {STORE_TILES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`me-store ${st.cls}${storeFilter === st.id ? ' is-on' : ''}`}
                    onClick={() => {
                      setStoreFilter((prev) => (prev === st.id ? null : st.id));
                      triggerFilterAnim();
                    }}
                  >
                    {st.content}
                  </button>
                ))}
              </div>

              <div className="me-sh">
                <h3 id="me-grid-title">{gridHeading}</h3>
                <span id="me-grid-count">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="me-grid" key={animGen}>
                {filteredProducts.map((p, idx) => {
                  const isWorn = wornSet.has(p.key);
                  const isSaved = saved.has(p.key);
                  return (
                    <div
                      key={p.key}
                      className={`me-card${isWorn ? ' is-worn' : ''}${animGen > 0 ? ' is-anim' : ''}`}
                      style={animGen > 0 ? { animationDelay: `${idx * 35}ms` } : undefined}
                      onClick={(e) => wear(p.key, e.currentTarget.querySelector<HTMLElement>('.me-thumb-box'))}
                    >
                      <div className="me-thumb-box pt" style={ptCropStyle(p.c, p.r, 400)}>
                        <button
                          type="button"
                          className={`me-heart${isSaved ? ' is-saved' : ''}`}
                          aria-label={`Save ${p.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const btn = e.currentTarget;
                            setSaved((prev) => {
                              const next = new Set(prev);
                              if (next.has(p.key)) next.delete(p.key);
                              else next.add(p.key);
                              return next;
                            });
                            btn.classList.remove('is-pop');
                            void btn.offsetWidth;
                            btn.classList.add('is-pop');
                            if (savedOnly) triggerFilterAnim();
                          }}
                        >
                          <svg viewBox="0 0 24 24">
                            <path d="M12 20.5s-7-4.7-9.2-8.7C1.1 8.6 3.1 5 6.8 5c2 0 3.7 1 5.2 2.9C13.5 6 15.2 5 17.2 5c3.7 0 5.7 3.6 4 6.8-2.2 4-9.2 8.7-9.2 8.7z" />
                          </svg>
                        </button>
                        <span className="me-wearing">WEARING</span>
                        <span className="me-try">Try on</span>
                      </div>
                      <span className="me-cstore">{STORES[p.store]}</span>
                      <span className="me-cname">{p.name}</span>
                      <span className="me-cprice">${p.price.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="me-tabbar">
              {(
                [
                  {
                    id: 'Home',
                    icon: <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
                  },
                  {
                    id: 'Explore',
                    icon: (
                      <>
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20l-3.5-3.5" />
                      </>
                    ),
                  },
                  {
                    id: 'Outfits',
                    icon: <path d="M12 3l2 4 4 .6-3 2.8.7 4.2L12 12.6 8.3 14.6 9 10.4 6 7.6 10 7z" />,
                  },
                  {
                    id: 'Saved',
                    icon: <path d="M12 20.5s-7-4.7-9.2-8.7C1.1 8.6 3.1 5 6.8 5c2 0 3.7 1 5.2 2.9C13.5 6 15.2 5 17.2 5c3.7 0 5.7 3.6 4 6.8-2.2 4-9.2 8.7-9.2 8.7z" />,
                  },
                  {
                    id: 'Profile',
                    icon: (
                      <>
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
                      </>
                    ),
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={activeTab === tab.id ? 'is-on' : undefined}
                  onClick={() => {
                    if (tab.id === 'Outfits') {
                      runStylist();
                      return;
                    }
                    setActiveTab(tab.id);
                    if (tab.id === 'Home') {
                      setCatFilter('All');
                      setStoreFilter(null);
                      setSavedOnly(false);
                      setSearchQ('');
                    } else if (tab.id === 'Saved') {
                      setSavedOnly(true);
                    } else {
                      setSavedOnly(false);
                    }
                    triggerFilterAnim();
                  }}
                >
                  <svg viewBox="0 0 24 24">{tab.icon}</svg>
                  <span>{tab.id}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="me-stage">
          <div className="me-ar-bg" aria-hidden="true">
            <div className="me-ar-img" />
            <div className="me-ar-brackets">
              <span />
            </div>
            <div className="me-ar-scan" />
            <div className="me-ar-pill">
              <span className="me-ar-dot" />
              <span>AR preview · your room</span>
            </div>
          </div>

          <div className="me-rail">
            <button type="button" data-tip="Undo" disabled={historyLen === 0} onClick={handleUndo}>
              <svg viewBox="0 0 24 24">
                <path d="M9 14L4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
            </button>
            <button
              type="button"
              className={sizeActive ? 'is-on' : undefined}
              data-tip="Size M · 165 cm"
              onClick={() => {
                setSizeActive((s) => !s);
                toast('Size M · 165 cm · fit profile saved');
              }}
            >
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="6" r="2.5" />
                <path d="M7 10.5h10l-1 4.5-1.5 6h-5L8 15z" />
              </svg>
            </button>
            <button
              type="button"
              data-tip={`Tops · ${BY_KEY[look.t].name}`}
              onClick={() => {
                cycle('t');
                setCatFilter('Tops');
                triggerFilterAnim();
              }}
            >
              <svg viewBox="0 0 24 24">
                <path d="M16 3l5 3-2 4-3-1.2V21H8V8.8L5 10 3 6l5-3a4 4 0 0 0 8 0z" />
              </svg>
            </button>
            <button
              type="button"
              data-tip={`Bottoms · ${BY_KEY[look.k].name}`}
              onClick={() => {
                cycle('k');
                setCatFilter('Bottoms');
                triggerFilterAnim();
              }}
            >
              <svg viewBox="0 0 24 24">
                <path d="M8 4h8l3 15H5L8 4z" />
              </svg>
            </button>
            <button
              type="button"
              data-tip={`Shoes · ${BY_KEY[look.s].name}`}
              onClick={() => {
                cycle('s');
                setCatFilter('Shoes');
                triggerFilterAnim();
              }}
            >
              <svg viewBox="0 0 24 24">
                <path d="M4 17h16v2H4zM6 17V7h4l3 6 5 1.5V17" />
              </svg>
            </button>
            <button
              type="button"
              data-tip={`Bags · ${BY_KEY[look.g].name}`}
              onClick={() => {
                cycle('g');
                setCatFilter('Bags');
                triggerFilterAnim();
              }}
            >
              <svg viewBox="0 0 24 24">
                <rect x="5" y="9" width="14" height="11" rx="2" />
                <path d="M9 9V7a3 3 0 0 1 6 0v2" />
              </svg>
            </button>
            <button type="button" data-tip="AI stylist · surprise me" onClick={runStylist}>
              <svg viewBox="0 0 24 24">
                <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z" />
              </svg>
            </button>
          </div>

          <div className="me-mode">
            <div className="me-mode-pill" />
            <button type="button" className={!isAr ? 'is-on' : undefined} onClick={() => setIsAr(false)}>
              3D
            </button>
            <button type="button" className={isAr ? 'is-on' : undefined} onClick={() => setIsAr(true)}>
              AR
            </button>
          </div>

          <div className="me-strip">
            {(['t', 'k', 's', 'g'] as SlotKey[]).map((slot) => {
              const p = BY_KEY[look[slot]];
              return (
                <button
                  key={`${slot}-${p.key}`}
                  ref={(el) => {
                    stripBtnRefs.current[slot] = el;
                  }}
                  type="button"
                  className={`pt${changedSlot === slot ? ' is-pop' : ''}${hlSlot === slot ? ' is-hl' : ''}`}
                  style={ptCropStyle(p.c, p.r, 537)}
                  aria-label={p.name}
                  onPointerEnter={() => setHlSlot(slot)}
                  onPointerLeave={() => setHlSlot(null)}
                  onClick={() => cycle(slot)}
                />
              );
            })}
          </div>

          <div id="figure">
            <div className="me-shadow" ref={shadowRef} />
            <div id="body" ref={bodyRef}>
              <div id="spin" ref={spinRef}>
                <canvas id="cOld" ref={cOldRef} width={1000} height={1506} />
                <canvas id="cNew" ref={cNewRef} width={1000} height={1506} />
                <div className="me-glint" ref={glintRef} />
              </div>
            </div>
            <div id="tt">
              <div className="tt-side" />
              <div className="tt-top" />
              <svg className="tt-ring" viewBox="0 0 200 60" preserveAspectRatio="none">
                <ellipse
                  ref={ttRingRef}
                  cx="100"
                  cy="30"
                  rx="92"
                  ry="24"
                  fill="none"
                  stroke="rgba(0,0,0,.13)"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                  pathLength={300}
                />
              </svg>
              <div className="tt-label">
                <span>⟲</span> 360° <span>⟳</span>
              </div>
            </div>
          </div>
        </div>

        <div className="me-right">
          <div className="me-panel me-look">
            <div className="me-look-head">
              <span>YOUR LOOK</span>
              <strong id="me-total">${displayTotal.toFixed(2)}</strong>
            </div>

            <div className="me-look-rows">
              {(['t', 'k', 's', 'g'] as SlotKey[]).map((slot) => {
                const p = BY_KEY[look[slot]];
                return (
                  <button
                    key={`${slot}-${p.key}`}
                    type="button"
                    className={`me-lrow${changedSlot === slot ? ' is-swap' : ''}${hlSlot === slot ? ' is-hl' : ''}`}
                    onPointerEnter={() => setHlSlot(slot)}
                    onPointerLeave={() => setHlSlot(null)}
                    onClick={() => {
                      cycle(slot);
                      setCatFilter(p.cat);
                      triggerFilterAnim();
                    }}
                  >
                    <div
                      ref={(el) => {
                        lookRowThumbRefs.current[slot] = el;
                      }}
                      className="pt"
                      style={ptCropStyle(p.c, p.r, 450)}
                    />
                    <div className="me-lrow-meta">
                      <div className="me-lrow-store">{STORES[p.store]}</div>
                      <div className="me-lrow-name">{p.name}</div>
                      <div className="me-lrow-price">${p.price.toFixed(2)}</div>
                    </div>
                    <span className="me-lrow-chev">›</span>
                  </button>
                );
              })}
            </div>

            <div className="me-fit-lbl">STYLE &amp; FIT</div>
            <div className="me-fits">
              {[
                { label: 'Fits your size ⓘ', note: 'Size M fits your saved measurements' },
                { label: 'Matches your style ⓘ', note: 'Based on 4 pieces and your saved styles' },
                { label: 'Complements your body shape ⓘ', note: 'Mini length + knee height balance your frame' },
              ].map((row, idx) => (
                <div key={row.label} className={`me-fit-row${fitGood[idx] ? ' is-good' : ''}`}>
                  <span className="me-chk">
                    <svg viewBox="0 0 12 12">
                      <path d="M2.5 6.5l2.5 2.5 4.5-5" />
                    </svg>
                  </span>
                  <span>{row.label}</span>
                  <span className="me-fit-pct">{displayFit[idx]}%</span>
                  <span className="me-fit-bubble">{row.note}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              ref={shopBtnRef}
              className="me-shopbtn"
              onClick={() => {
                const btn = shopBtnRef.current;
                if (btn) {
                  btn.classList.remove('is-sweep');
                  void btn.offsetWidth;
                  btn.classList.add('is-sweep');
                }
                (['t', 'k', 's', 'g'] as SlotKey[]).forEach((slot, idx) => {
                  window.setTimeout(() => flyThumb(lookRowThumbRefs.current[slot], btn), idx * 50);
                });
                const total = (['t', 'k', 's', 'g'] as SlotKey[]).reduce((s, k) => s + BY_KEY[look[k]].price, 0);
                setBagCount((c) => c + 4);
                setShopAddedState(true);
                toast(`4 pieces added · $${total.toFixed(2)}`);
                window.clearTimeout(shopSweepTimerRef.current);
                shopSweepTimerRef.current = window.setTimeout(() => setShopAddedState(false), 1800);
              }}
            >
              {shopAddedState ? (
                <>
                  <span className="me-bag-badge">{bagCount}</span>
                  <span>Added · view bag</span>
                </>
              ) : (
                <>
                  <span>Shop the Look</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </>
              )}
            </button>
          </div>

          <div className="me-panel me-rec">
            <div className="me-rec-head">
              <span>✦</span>
              <span>Recommended for you</span>
            </div>
            <div className="me-rec-grid">
              {recommendations.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className="me-rec-card"
                  onClick={(e) => wear(p.key, e.currentTarget.querySelector<HTMLElement>('.pt'))}
                >
                  <div className="pt" style={ptCropStyle(p.c, p.r, 450)} />
                  <span className="me-rec-st">{STORES[p.store]}</span>
                  <span className="me-rec-nm">{p.name}</span>
                  <span className="me-rec-pr">${p.price.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`me-toast${toastOn ? ' is-on' : ''}`} role="status" aria-live="polite">
          {toastMsg}
        </div>
      </div>
    </section>
  );
}
