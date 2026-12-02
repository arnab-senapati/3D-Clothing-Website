'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  VESTRA_FILES,
  VESTRA_PRODUCTS,
  buildVestraUrl,
  getVestraPackshotStyle,
} from './data';
import './vestra.css';

interface RailSlotItem {
  productIdx: number;
  slot: 0 | 1;
  enterFromRight?: boolean;
}

export function VestraSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const platesRef = useRef<HTMLDivElement>(null);
  const wearRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shopBtnRef = useRef<HTMLButtonElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const priceWrapRef = useRef<HTMLDivElement>(null);
  const dashesRef = useRef<HTMLDivElement>(null);
  const railSlotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [assetWidths, setAssetWidths] = useState({ plate: 2048, sheet: 2048 });
  const [activeIdx, setActiveIdx] = useState(0);
  const [pillIdx, setPillIdx] = useState(0);
  const [pillOpacity, setPillOpacity] = useState(1);
  const [addedPill, setAddedPill] = useState(false);
  const [railSlots, setRailSlots] = useState<RailSlotItem[]>([
    { productIdx: 1, slot: 0 },
    { productIdx: 2, slot: 1 },
  ]);
  const [flyer, setFlyer] = useState<{
    key: number;
    productIdx: number;
    fromSlot0: boolean;
  } | null>(null);
  const flyerRef = useRef<HTMLDivElement>(null);

  const [tilesVisible, setTilesVisible] = useState(true);
  const [tileCount, setTileCount] = useState(60);
  const [hiddenTiles, setHiddenTiles] = useState<boolean[]>(() =>
    new Array(60).fill(false)
  );
  const [metrics, setMetrics] = useState({
    u: 1,
    vw: 1440,
    vh: 900,
    ps: 0.703,
    ox: 0,
    oy: 0,
    isPhone: false,
    railScale: 0.335,
    cy: 437,
    slotLeft: [1047, 1320] as [number, number],
    dashLeft: 1047,
    dashTop: 640,
  });
  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;
  const railSlotsRef = useRef(railSlots);
  railSlotsRef.current = railSlots;

  const simRef = useRef({
    active: 0,
    swapping: false,
    queuedTarget: null as number | null,
    paused: false,
    hoveredPause: false,
    pointerDownPause: false,
    inView: false,
    reducedMotion: false,
    lastUserActionTs: 0,
    autoplayTimer: 0,
    wheelAcc: 0,
    wheelLastTs: 0,
    lastStepTs: 0,
    revealed: false,
  });

  const computeLayout = useCallback(() => {
    const sec = sectionRef.current;
    const shop = shopBtnRef.current;
    if (!sec) return;

    const vw = sec.clientWidth || window.innerWidth;
    const vh = sec.clientHeight || window.innerHeight;
    const isPhone = vw < 820;
    const u = isPhone ? vw / 390 : Math.min(vw / 1440, vh / 900);

    setAssetWidths({
      plate: isPhone ? 1280 : 2048,
      sheet: isPhone ? 1024 : 2048,
    });

    if (isPhone) {
      const shopBottom = shop
        ? shop.getBoundingClientRect().bottom - sec.getBoundingClientRect().top
        : 240;
      const stageTop = shopBottom + 8;
      const stageBottom = vh - 82;
      const stageH = Math.max(220, stageBottom - stageTop);
      const ps = Math.min(stageH / 1080, (0.64 * vw) / 600);
      const ox = 0.39 * vw - 1012 * ps;
      const oy = stageTop - 120 * ps;
      const railScale = 0.29 * ps;
      const cy = stageTop + 0.4 * stageH;
      const slot0 = vw - 102 * u;
      const slot1 = vw - 10 * u;

      const nextM = {
        u,
        vw,
        vh,
        ps,
        ox,
        oy,
        isPhone,
        railScale,
        cy,
        slotLeft: [slot0, slot1] as [number, number],
        dashLeft: slot0,
        dashTop: cy + 500 * railScale,
      };
      metricsRef.current = nextM;
      setMetrics(nextM);
    } else {
      const ps = Math.max(vw / 2048, vh / 1360);
      const ox = (vw - 2048 * ps) / 2;
      const rawOy = (vh - 1360 * ps) / 2;
      const oy = Math.min(0, Math.max(rawOy, 18 * u - 150 * ps));
      const railScale = 0.335 * u;
      const cy = 0.5 * vh - 13 * u;

      const nextM = {
        u,
        vw,
        vh,
        ps,
        ox,
        oy,
        isPhone,
        railScale,
        cy,
        slotLeft: [vw - 393 * u, vw - 120 * u] as [number, number],
        dashLeft: vw - 393 * u,
        dashTop: 0.5 * vh + 190 * u,
      };
      metricsRef.current = nextM;
      setMetrics(nextM);
    }

    const desiredCount = isPhone ? 45 : 60;
    setTileCount((prev) => {
      if (prev !== desiredCount) {
        setHiddenTiles(new Array(desiredCount).fill(false));
      }
      return desiredCount;
    });
  }, []);

  const triggerSwapRef = useRef<(targetIdx: number) => void>(() => {});
  const scheduleAutoplay = useCallback(() => {
    const sim = simRef.current;
    window.clearTimeout(sim.autoplayTimer);
    if (sim.reducedMotion || sim.swapping || !sim.revealed) return;
    if (sim.paused || sim.hoveredPause || sim.pointerDownPause || document.hidden || !sim.inView) {
      return;
    }

    const sinceUser = performance.now() - sim.lastUserActionTs;
    const waitMs = Math.max(2000, sim.lastUserActionTs > 0 ? 6000 - sinceUser : 2000);
    sim.autoplayTimer = window.setTimeout(() => {
      if (
        !sim.swapping &&
        !sim.paused &&
        !sim.hoveredPause &&
        !sim.pointerDownPause &&
        !document.hidden &&
        sim.inView
      ) {
        triggerSwapRef.current((sim.active + 1) % 4);
      }
    }, waitMs);
  }, []);

  const triggerSwap = useCallback(
    (targetIdx: number) => {
      const sim = simRef.current;
      const A = sim.active;
      if (targetIdx === A) return;

      if (sim.swapping) {
        sim.queuedTarget = targetIdx === A ? null : targetIdx;
        return;
      }

      if (sim.reducedMotion) {
        wearRefs.current[A]?.classList.remove('on');
        wearRefs.current[targetIdx]?.classList.add('on');
        sim.active = targetIdx;
        setActiveIdx(targetIdx);
        setPillIdx(targetIdx);
        setRailSlots([
          { productIdx: (targetIdx + 1) % 4, slot: 0 },
          { productIdx: (targetIdx + 2) % 4, slot: 1 },
        ]);
        return;
      }

      sim.swapping = true;
      window.clearTimeout(sim.autoplayTimer);

      const m = metricsRef.current;
      const plateT = wearRefs.current[targetIdx];
      const plateA = wearRefs.current[A];

      // t = 0: Wear plate ordering
      if (plateA) {
        plateA.style.zIndex = '1';
        plateA.classList.add('on');
      }
      if (plateT) {
        plateT.style.zIndex = '2';
        plateT.classList.add('on');
        const wearAnim = plateT.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 760,
          delay: 420,
          easing: 'cubic-bezier(.45,0,.25,1)',
          fill: 'backwards',
        });
        wearAnim.onfinish = () => {
          plateA?.classList.remove('on');
        };
      }

      // t = 100-350ms: Exit old title & price spans inside mask wrappers
      const spawnExitSpan = (wrapEl: HTMLDivElement | null, text: string) => {
        if (!wrapEl) return;
        const exit = document.createElement('span');
        exit.className = 'vs-line-span vs-line-exit';
        exit.textContent = text;
        wrapEl.appendChild(exit);
        const anim = exit.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }],
          {
            duration: 250,
            delay: 100,
            easing: 'cubic-bezier(.55,0,.8,.3)',
            fill: 'forwards',
          }
        );
        anim.onfinish = () => exit.remove();
      };

      spawnExitSpan(titleWrapRef.current, VESTRA_PRODUCTS[A].title);
      spawnExitSpan(priceWrapRef.current, VESTRA_PRODUCTS[A].price);

      // Update react title & price text and animate incoming spans 350-800ms
      setActiveIdx(targetIdx);
      sim.active = targetIdx;

      requestAnimationFrame(() => {
        const titleSpan = titleWrapRef.current?.querySelector<HTMLElement>('.vs-title');
        const priceSpan = priceWrapRef.current?.querySelector<HTMLElement>('.vs-price');
        [titleSpan, priceSpan].forEach((el) => {
          el?.animate(
            [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
            {
              duration: 450,
              delay: 350,
              easing: 'cubic-bezier(.22,.61,.36,1)',
              fill: 'backwards',
            }
          );
        });
      });

      // Rail packshots fade out 100-300ms (except flyer)
      const inRailSlot = railSlotsRef.current.findIndex((r) => r.productIdx === targetIdx);
      const sourceSlot: 0 | 1 = inRailSlot === 1 ? 1 : 0;
      const wasInRail = inRailSlot >= 0;

      railSlotRefs.current.forEach((el, idx) => {
        if (!el || idx === inRailSlot) return;
        el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          delay: 100,
          easing: 'linear',
          fill: 'forwards',
        });
      });

      // t = 60-1010ms: Fly target packshot from rail to torso
      const [fx, fy, fw, fh] = VESTRA_PRODUCTS[targetIdx].crop;
      const startLeft = m.slotLeft[sourceSlot];
      const startTop = m.cy - (fh * m.railScale) / 2;
      const endCenterX = m.ox + 1012 * m.ps;
      const endCenterY = m.oy + 710 * m.ps;
      const endLeft = endCenterX - (fw * m.railScale) / 2;
      const endTop = endCenterY - (fh * m.railScale) / 2;
      const kScale = (0.86 * 600 * m.ps) / (760 * m.railScale);
      const dx = endLeft - startLeft;
      const dy = endTop - startTop;
      void fx;
      void fy;

      setFlyer({ key: Date.now(), productIdx: targetIdx, fromSlot0: !wasInRail });
      requestAnimationFrame(() => {
        const flyEl = flyerRef.current;
        if (!flyEl) return;
        flyEl.style.left = `${startLeft}px`;
        flyEl.style.top = `${startTop}px`;

        flyEl.animate(
          [
            { transform: 'translate(0px, 0px) scale(1)' },
            { transform: `translate(${dx}px, ${dy}px) scale(${kScale})` },
          ],
          {
            duration: 950,
            delay: 60,
            easing: 'cubic-bezier(.22,.9,.3,1)',
            fill: 'forwards',
          }
        );

        const opKeys = wasInRail
          ? [
              { opacity: 1, offset: 0 },
              { opacity: 1, offset: 0.45 },
              { opacity: 0.6, offset: 0.72 },
              { opacity: 0, offset: 1 },
            ]
          : [
              { opacity: 0, offset: 0 },
              { opacity: 1, offset: 0.18 },
              { opacity: 1, offset: 0.45 },
              { opacity: 0.6, offset: 0.72 },
              { opacity: 0, offset: 1 },
            ];

        const opAnim = flyEl.animate(opKeys, {
          duration: 1010,
          delay: 60,
          easing: 'ease-in-out',
          fill: 'forwards',
        });
        opAnim.onfinish = () => {
          setFlyer(null);
        };
      });

      // t = 600ms: rebuild rail from T+1, T+2 + fade cart pill content
      window.setTimeout(() => {
        setRailSlots([
          { productIdx: (targetIdx + 1) % 4, slot: 0, enterFromRight: true },
          { productIdx: (targetIdx + 2) % 4, slot: 1, enterFromRight: true },
        ]);
        requestAnimationFrame(() => {
          railSlotRefs.current.forEach((el) => {
            el?.animate(
              [
                { transform: `translateX(${45 * m.u}px)`, opacity: 0 },
                { transform: 'translateX(0px)', opacity: 1 },
              ],
              { duration: 350, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' }
            );
          });
        });

        setPillOpacity(0);
        window.setTimeout(() => {
          setPillIdx(targetIdx);
          setPillOpacity(1);
        }, 150);
      }, 600);

      // t = 1200ms: complete swap
      window.setTimeout(() => {
        sim.swapping = false;
        const q = sim.queuedTarget;
        sim.queuedTarget = null;
        if (q !== null && q !== sim.active) {
          triggerSwapRef.current(q);
        } else {
          scheduleAutoplay();
        }
      }, 1200);
    },
    [scheduleAutoplay]
  );

  triggerSwapRef.current = triggerSwap;

  const stepDirection = useCallback(
    (dir: 1 | -1, userInitiated = false) => {
      const sim = simRef.current;
      if (userInitiated) {
        sim.lastUserActionTs = performance.now();
      }
      const base = sim.queuedTarget !== null ? sim.queuedTarget : sim.active;
      const next = (base + dir + 4) % 4;
      triggerSwapRef.current(next);
    },
    []
  );

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    let activeMount = true;
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    simRef.current.reducedMotion = rm;

    computeLayout();

    const plateW = window.innerWidth < 820 ? 1280 : 2048;
    const baseUrl = buildVestraUrl(VESTRA_FILES.base, plateW);
    const wear0Url = buildVestraUrl(VESTRA_FILES.wear[0], plateW);

    let tileSafetyTimer = 0;
    const runReveal = () => {
      if (!activeMount) return;
      if (simRef.current.revealed) {
        setTilesVisible(false);
        scheduleAutoplay();
        return;
      }
      simRef.current.revealed = true;

      if (rm) {
        setTilesVisible(false);
        return;
      }

      const count = window.innerWidth < 820 ? 45 : 60;
      const order = Array.from({ length: count }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }

      const startTs = performance.now();
      let revealedSoFar = 0;

      const stepTiles = (now: number) => {
        if (!activeMount) return;
        const elapsed = now - startTs;
        const target = Math.min(count, Math.floor((elapsed / 600) * count));
        if (target > revealedSoFar) {
          setHiddenTiles((prev) => {
            const next = [...prev];
            for (let k = revealedSoFar; k < target; k++) {
              next[order[k]] = true;
            }
            return next;
          });
          revealedSoFar = target;
        }
        if (revealedSoFar < count) {
          requestAnimationFrame(stepTiles);
        } else {
          setTilesVisible(false);
          scheduleAutoplay();
        }
      };

      requestAnimationFrame(stepTiles);
      tileSafetyTimer = window.setTimeout(() => {
        if (!activeMount) return;
        setTilesVisible(false);
        scheduleAutoplay();
      }, 1000);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        simRef.current.inView = entry.isIntersecting;
        if (entry.isIntersecting) {
          Promise.all(
            [baseUrl, wear0Url].map((u) => {
              const img = new Image();
              img.src = u;
              return img.decode().catch(() => undefined);
            })
          ).then(runReveal);
          scheduleAutoplay();
        } else {
          window.clearTimeout(simRef.current.autoplayTimer);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(sec);

    const failsafe = window.setTimeout(runReveal, 1800);

    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horizontal && !e.shiftKey) return;
      e.preventDefault();
      const sim = simRef.current;
      const now = performance.now();
      let delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      if (now - sim.wheelLastTs > 250 || Math.sign(delta) !== Math.sign(sim.wheelAcc)) {
        sim.wheelAcc = 0;
      }
      sim.wheelLastTs = now;
      sim.wheelAcc += delta;

      if (Math.abs(sim.wheelAcc) >= 50 && now - sim.lastStepTs >= 140) {
        const dir: 1 | -1 = sim.wheelAcc > 0 ? 1 : -1;
        sim.wheelAcc = 0;
        sim.lastStepTs = now;
        stepDirection(dir, true);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!simRef.current.inView) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        stepDirection(1, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        stepDirection(-1, true);
      }
    };

    const onVisibility = () => {
      if (document.hidden) window.clearTimeout(simRef.current.autoplayTimer);
      else scheduleAutoplay();
    };

    window.addEventListener('resize', computeLayout);
    sec.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      activeMount = false;
      observer.disconnect();
      window.clearTimeout(failsafe);
      window.clearTimeout(tileSafetyTimer);
      window.clearTimeout(simRef.current.autoplayTimer);
      window.removeEventListener('resize', computeLayout);
      sec.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [computeLayout, scheduleAutoplay, stepDirection]);

  // Pointer drag / swipe handling on section
  const pointerRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    simRef.current.pointerDownPause = true;
    window.clearTimeout(simRef.current.autoplayTimer);
    pointerRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const p = pointerRef.current;
    if (!p) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) {
      p.moved = true;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const p = pointerRef.current;
    pointerRef.current = null;
    simRef.current.pointerDownPause = false;
    scheduleAutoplay();
    if (!p) return;

    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 40) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        stepDirection(dx < 0 ? 1 : -1, true);
      } else {
        stepDirection(dy < 0 ? 1 : -1, true);
      }
    }
  };

  const setHoverPause = (hovered: boolean) => {
    simRef.current.hoveredPause = hovered;
    if (hovered) window.clearTimeout(simRef.current.autoplayTimer);
    else scheduleAutoplay();
  };

  const sheetUrl = buildVestraUrl(VESTRA_FILES.sheet, assetWidths.sheet);
  const currentProduct = VESTRA_PRODUCTS[activeIdx];
  const currentPillProduct = VESTRA_PRODUCTS[pillIdx];

  const thumbS = Math.min(
    (40 * 0.92 * metrics.u) / Math.max(1, currentPillProduct.crop[2]),
    (40 * 0.92 * metrics.u) / Math.max(1, currentPillProduct.crop[3])
  );

  return (
    <section
      id="sec-vestra"
      ref={sectionRef}
      aria-label="VESTRA — Virtual Try-On"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className="vs-plates"
        ref={platesRef}
        style={{
          transform: `translate(${metrics.ox}px, ${metrics.oy}px) scale(${metrics.ps})`,
        }}
      >
        <img
          src={buildVestraUrl(VESTRA_FILES.base, assetWidths.plate)}
          alt="Model wearing black crew-neck tee"
          className="vs-plate vs-plate-base"
          width={2048}
          height={1360}
        />
        {VESTRA_FILES.wear.map((file, i) => (
          <img
            key={file}
            ref={(el) => {
              wearRefs.current[i] = el;
            }}
            src={buildVestraUrl(file, assetWidths.plate)}
            alt={VESTRA_PRODUCTS[i].title}
            className={`vs-plate vs-plate-wear${i === 0 ? ' on' : ''}`}
            width={2048}
            height={1360}
          />
        ))}
      </div>

      <div className="vs-copy">
        <div className="vs-eyebrow">NEW SEASON</div>
        <div className="vs-title-mask" ref={titleWrapRef}>
          <h2 className="vs-line-span vs-title">{currentProduct.title}</h2>
        </div>
        <div className="vs-price-mask" ref={priceWrapRef}>
          <div className="vs-line-span vs-price">{currentProduct.price}</div>
        </div>
        <button
          type="button"
          className="vs-shop-btn"
          ref={shopBtnRef}
          onMouseEnter={() => setHoverPause(true)}
          onMouseLeave={() => setHoverPause(false)}
          onClick={() => stepDirection(1, true)}
        >
          Shop Now
          <svg viewBox="0 0 15 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M2 8h11M9 4l4 4-4 4" />
          </svg>
        </button>
      </div>

      <div className="vs-rail">
        {railSlots.map((item, idx) => {
          const [, , , fh] = VESTRA_PRODUCTS[item.productIdx].crop;
          const style = getVestraPackshotStyle(item.productIdx, metrics.railScale, sheetUrl);
          return (
            <div
              key={`${item.slot}-${item.productIdx}`}
              ref={(el) => {
                railSlotRefs.current[idx] = el;
              }}
              className="vs-packshot"
              role="button"
              tabIndex={0}
              aria-label={`Try ${VESTRA_PRODUCTS[item.productIdx].title}`}
              style={{
                ...style,
                left: `${metrics.slotLeft[item.slot]}px`,
                top: `${metrics.cy - (fh * metrics.railScale) / 2}px`,
              }}
              onMouseEnter={() => setHoverPause(true)}
              onMouseLeave={() => setHoverPause(false)}
              onClick={() => {
                if (pointerRef.current?.moved) return;
                simRef.current.lastUserActionTs = performance.now();
                triggerSwap(item.productIdx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  simRef.current.lastUserActionTs = performance.now();
                  triggerSwap(item.productIdx);
                }
              }}
            />
          );
        })}
      </div>

      {flyer && (
        <div
          key={flyer.key}
          ref={flyerRef}
          className="vs-flyer"
          style={getVestraPackshotStyle(flyer.productIdx, metrics.railScale, sheetUrl)}
          aria-hidden="true"
        />
      )}

      <div
        className="vs-dashes"
        ref={dashesRef}
        style={{ left: `${metrics.dashLeft}px`, top: `${metrics.dashTop}px` }}
      >
        {VESTRA_PRODUCTS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`vs-dash${activeIdx === p.id ? ' is-active' : ''}`}
            aria-label={`Select ${p.title}`}
            onClick={() => {
              simRef.current.lastUserActionTs = performance.now();
              triggerSwap(p.id);
            }}
          />
        ))}
      </div>

      <div className="vs-scroll-track" aria-hidden="true">
        <div className="vs-scroll-bar" />
      </div>

      <div
        className="vs-pill"
        onMouseEnter={() => setHoverPause(true)}
        onMouseLeave={() => setHoverPause(false)}
      >
        <div className="vs-pill-content" style={{ opacity: pillOpacity }}>
          <div className="vs-pill-thumb">
            <div style={getVestraPackshotStyle(pillIdx, thumbS, sheetUrl)} />
          </div>
          <div className="vs-pill-meta">
            <div className="vs-pill-name">{currentPillProduct.pillName}</div>
            <div className="vs-pill-sub">{currentPillProduct.subLabel}</div>
          </div>
          <div className="vs-pill-price">{currentPillProduct.price}</div>
        </div>
        <button
          type="button"
          className="vs-pill-add"
          onClick={() => {
            setAddedPill(true);
            window.setTimeout(() => setAddedPill(false), 1600);
          }}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M3.5 5.5h9l-.7 8h-7.6z" />
            <path d="M6 7V4.6a2 2 0 0 1 4 0V7" />
          </svg>
          {addedPill ? 'Added ✓' : 'Add to cart'}
        </button>
      </div>

      <div className="vs-drag-hint" aria-hidden="true">
        Drag to explore
        <svg viewBox="0 0 15 16" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M2 8h11M9 4l4 4-4 4" />
        </svg>
      </div>

      {tilesVisible && (
        <div className="vs-tiles" aria-hidden="true">
          {Array.from({ length: tileCount }).map((_, idx) => (
            <div
              key={idx}
              className={`vs-tile${hiddenTiles[idx] ? ' is-hidden' : ''}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
