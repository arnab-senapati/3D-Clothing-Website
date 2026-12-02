'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_VERREL_CART,
  VERREL_CROPS,
  VERREL_NAMES,
  VERREL_RAIL_ORDER,
  VERREL_SHEETS,
  VERREL_TAG_ROTATIONS,
  VERREL_UNIT_PRICE,
  type VerrelCartItem,
  type VerrelView,
  getVerrelCropStyle,
} from './data';
import './maison-verrel.css';

const SIZES = ['S', 'M', 'L', 'XL'] as const;
const NEIGHBOR_OFFSETS = [0, 50, 24, 9, 0] as const;

export function MaisonVerrelSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const railZoneRef = useRef<HTMLDivElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const bagBadgeRef = useRef<HTMLSpanElement>(null);
  const progressThumbRef = useRef<HTMLDivElement>(null);

  const shadowPathRef = useRef<SVGPathElement>(null);
  const mainPathRef = useRef<SVGPathElement>(null);
  const hiPathRef = useRef<SVGPathElement>(null);

  const gRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dropRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sideFaceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frontFaceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const qvImgRef = useRef<HTMLDivElement>(null);

  const [uPx, setUPx] = useState(1);
  const [hovIdx, setHovIdx] = useState<number | null>(null);
  const [qvIdx, setQvIdx] = useState<number | null>(null);
  const [qvView, setQvView] = useState<'front' | 'back'>('front');
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L' | 'XL'>('S');
  const [isAdding, setIsAdding] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isTouchHint, setIsTouchHint] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [cart, setCart] = useState<VerrelCartItem[]>(INITIAL_VERREL_CART);
  const [sheetsLoaded, setSheetsLoaded] = useState<Record<VerrelView, boolean>>({
    side: false,
    front: false,
    back: false,
  });

  const simRef = useRef({
    u: 1,
    pageW: 1440,
    railTop: 270,
    railSag: 74,
    gap: 121,
    gs: 0.455,
    start: 113,
    isPhone: false,
    target: 0,
    cur: 0,
    vel: 0,
    maxScroll: 0,
    hovIdx: -1,
    qvIdx: -1,
    qvToken: 0,
    isAdding: false,
    reducedMotion: false,
    introDone: false,
    offsets: new Array(VERREL_RAIL_ORDER.length).fill(0) as number[],
    swayAngle: new Array(VERREL_RAIL_ORDER.length).fill(0) as number[],
    swayVel: new Array(VERREL_RAIL_ORDER.length).fill(0) as number[],
    dragging: false,
    wasDrag: false,
    pointerId: -1,
    dragStartX: 0,
    dragStartTarget: 0,
    lastSampleX: 0,
    lastSampleT: 0,
    releaseVel: 0,
  });

  const recomputeRailSvgAndMetrics = useCallback(() => {
    const sec = sectionRef.current;
    const page = pageRef.current;
    const zone = railZoneRef.current;
    if (!sec || !page || !zone) return;

    const pw = page.clientWidth;
    const ph = page.clientHeight;
    if (pw === 0 || ph === 0) return;

    const isPhone = window.innerWidth <= 820;
    const u = isPhone
      ? Math.min(pw / 390, ph / 780)
      : Math.min(pw / 1440, ph / 900);

    sec.style.setProperty('--mv-u', `${u}px`);
    setUPx(u);

    const st = getComputedStyle(sec);
    const railTop = parseFloat(st.getPropertyValue('--mv-rail-top')) || (isPhone ? 292 : 270);
    const railSag = parseFloat(st.getPropertyValue('--mv-rail-sag')) || (isPhone ? 30 : 74);
    const gap = parseFloat(st.getPropertyValue('--mv-gap')) || (isPhone ? 80 : 121);
    const gs = parseFloat(st.getPropertyValue('--mv-gs')) || (isPhone ? 0.3 : 0.455);
    const start = parseFloat(st.getPropertyValue('--mv-start')) || (isPhone ? 46 : 113);

    const sim = simRef.current;
    sim.u = u;
    sim.pageW = pw;
    sim.railTop = railTop;
    sim.railSag = railSag;
    sim.gap = gap;
    sim.gs = gs;
    sim.start = start;
    sim.isPhone = isPhone;
    sim.maxScroll = Math.max(0, (2 * start + 19 * gap) * u - pw);
    sim.target = Math.min(sim.maxScroll, Math.max(0, sim.target));

    const zoneTop = zone.offsetTop;
    const railYLocal = (x: number) => {
      const t = (x - pw / 2) / (pw / 2 || 1);
      return (railTop + railSag * (1 - t * t)) * u - zoneTop;
    };

    const y0 = railYLocal(0);
    const ym = railYLocal(pw / 2);
    const yc = 2 * ym - y0;

    const pathAt = (dy: number) =>
      `M0 ${(y0 + dy).toFixed(2)} Q ${(pw / 2).toFixed(2)} ${(yc + dy).toFixed(2)} ${pw.toFixed(2)} ${(y0 + dy).toFixed(2)}`;

    shadowPathRef.current?.setAttribute('d', pathAt(4 * u));
    shadowPathRef.current?.setAttribute('stroke-width', `${3 * u}`);
    mainPathRef.current?.setAttribute('d', pathAt(0));
    mainPathRef.current?.setAttribute('stroke-width', `${5.2 * u}`);
    hiPathRef.current?.setAttribute('d', pathAt(-1.3 * u));
    hiPathRef.current?.setAttribute('stroke-width', `${1.1 * u}`);
  }, []);

  const openQuickView = useCallback((idx: number) => {
    const sim = simRef.current;
    if (sim.isAdding) return;

    const token = ++sim.qvToken;
    const wasHovered = sim.hovIdx === idx;
    const sourceEl = wasHovered
      ? frontFaceRefs.current[idx]
      : sideFaceRefs.current[idx];
    const startRect = sourceEl?.getBoundingClientRect();

    sim.qvIdx = idx;
    setQvIdx(idx);
    setQvView('front');
    setSelectedSize('S');

    const k = VERREL_RAIL_ORDER[idx];
    const railG = gRefs.current[idx];
    if (railG) railG.style.visibility = 'hidden';

    if (sim.reducedMotion || !startRect || !qvImgRef.current) return;

    requestAnimationFrame(() => {
      if (sim.qvToken !== token || !qvImgRef.current) return;
      const qvImg = qvImgRef.current;
      const frontChild = qvImg.querySelector<HTMLElement>('[data-qv-front]');
      const endRect = frontChild?.getBoundingClientRect();
      if (!endRect || endRect.height === 0) return;

      const scale = startRect.height / endRect.height;
      const dx = startRect.left - endRect.left;
      const dy = startRect.top - endRect.top;

      qvImg.getAnimations().forEach((a) => a.cancel());
      qvImg.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.6 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
      );
    });
  }, []);

  const closeQuickView = useCallback((animateBack = true) => {
    const sim = simRef.current;
    if (sim.qvIdx < 0) return;

    const idx = sim.qvIdx;
    const token = ++sim.qvToken;
    const railG = gRefs.current[idx];
    const qvImg = qvImgRef.current;

    if (!animateBack || sim.reducedMotion || !qvImg) {
      sim.qvIdx = -1;
      setQvIdx(null);
      if (railG) {
        railG.style.visibility = '';
        if (!sim.reducedMotion && dropRefs.current[idx]) {
          dropRefs.current[idx]!.animate(
            [
              { transform: `translateY(${-24 * sim.u}px)`, opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 520, delay: 260, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
          );
          sim.swayVel[idx] += 1.4;
        }
      }
      return;
    }

    const wasHovered = sim.hovIdx === idx;
    const targetFace = wasHovered
      ? frontFaceRefs.current[idx]
      : sideFaceRefs.current[idx];
    if (railG) railG.style.visibility = 'hidden';

    const targetRect = targetFace?.getBoundingClientRect();
    const frontChild = qvImg.querySelector<HTMLElement>('[data-qv-front]');
    const startRect = frontChild?.getBoundingClientRect();

    sim.qvIdx = -1;
    setQvIdx(null);

    if (targetRect && startRect && startRect.height > 0) {
      const scale = targetRect.height / startRect.height;
      const dx = targetRect.left - startRect.left;
      const dy = targetRect.top - startRect.top;

      qvImg.getAnimations().forEach((a) => a.cancel());
      const anim = qvImg.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
        ],
        { duration: 520, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        if (simRef.current.qvToken === token && railG) {
          railG.style.visibility = '';
        }
      };
    } else if (railG) {
      railG.style.visibility = '';
    }
  }, []);

  const handleAddToCart = useCallback(() => {
    const sim = simRef.current;
    if (sim.qvIdx < 0 || sim.isAdding) return;

    const idx = sim.qvIdx;
    const k = VERREL_RAIL_ORDER[idx];
    const size = selectedSize;

    sim.isAdding = true;
    setIsAdding(true);

    const activeSelector = qvView === 'back' ? '[data-qv-back]' : '[data-qv-front]';
    const faceEl = qvImgRef.current?.querySelector<HTMLElement>(activeSelector);
    const bagBtn = bagBtnRef.current;

    const addItemToCart = () => {
      setCart((prev) => [{ id: `item-${Date.now()}`, k, size, qty: 1, isNew: true }, ...prev]);
      if (!sim.reducedMotion) {
        bagBadgeRef.current?.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.45)', offset: 0.45 }, { transform: 'scale(1)' }],
          { duration: 500, easing: 'cubic-bezier(.3,1.6,.5,1)' }
        );
        bagBtnRef.current?.animate(
          [
            { transform: 'scale(1) rotate(0deg)' },
            { transform: 'scale(1.22) rotate(-6deg)', offset: 0.35 },
            { transform: 'scale(0.94) rotate(0deg)', offset: 0.7 },
            { transform: 'scale(1) rotate(0deg)' },
          ],
          { duration: 520, easing: 'ease-out' }
        );
      }
    };

    window.setTimeout(() => {
      sim.isAdding = false;
      setIsAdding(false);
    }, 1000);

    if (sim.reducedMotion || !faceEl || !bagBtn) {
      closeQuickView(false);
      addItemToCart();
      return;
    }

    const r1 = faceEl.getBoundingClientRect();
    const r2 = bagBtn.getBoundingClientRect();

    const clone = document.createElement('div');
    clone.style.position = 'fixed';
    clone.style.left = `${r1.left}px`;
    clone.style.top = `${r1.top}px`;
    clone.style.width = `${r1.width}px`;
    clone.style.height = `${r1.height}px`;
    clone.style.zIndex = '9500';
    clone.style.pointerEvents = 'none';
    clone.style.transformOrigin = '50% 42%';
    clone.style.backgroundImage = faceEl.style.backgroundImage;
    clone.style.backgroundSize = faceEl.style.backgroundSize;
    clone.style.backgroundPosition = faceEl.style.backgroundPosition;
    clone.style.backgroundRepeat = 'no-repeat';
    document.body.appendChild(clone);

    closeQuickView(false);

    const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2);
    const dy = r2.top + r2.height / 2 - (r1.top + r1.height * 0.42);
    const endScale = Math.max(0.04, (r2.height * 1.6) / r1.height);
    const midScale = (1 + endScale) * 0.42;

    const anim = clone.animate(
      [
        { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
        {
          transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90 * sim.u}px) scale(${midScale})`,
          opacity: 0.85,
          offset: 0.45,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(${endScale})`, opacity: 0.35 },
      ],
      { duration: 820, easing: 'cubic-bezier(.55,.05,.35,1)', fill: 'forwards' }
    );

    anim.onfinish = () => {
      clone.remove();
      addItemToCart();
    };
  }, [closeQuickView, qvView, selectedSize]);

  useEffect(() => {
    const sec = sectionRef.current;
    const zone = railZoneRef.current;
    if (!sec || !zone) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    simRef.current.reducedMotion = rm;
    setIsTouchHint(!window.matchMedia('(hover: hover)').matches);

    recomputeRailSvgAndMetrics();

    // Preload all 3 product sheets
    const views: VerrelView[] = ['side', 'front', 'back'];
    const loadPromises = views.map((v) => {
      const img = new Image();
      img.src = VERREL_SHEETS[v];
      return img
        .decode()
        .catch(() => undefined)
        .then(() => {
          setSheetsLoaded((prev) => ({ ...prev, [v]: true }));
        });
    });

    const startIntro = () => {
      const sim = simRef.current;
      if (sim.introDone) return;
      sim.introDone = true;
      sec.classList.remove('is-loading');

      if (rm) return;

      dropRefs.current.forEach((el, i) => {
        if (!el) return;
        el.animate(
          [
            {
              transform: `translateY(${-42 * sim.u}px)`,
              opacity: 0,
              filter: 'blur(6px)',
            },
            { transform: 'none', opacity: 1, filter: 'blur(0px)' },
          ],
          {
            duration: 620,
            delay: i * 70,
            easing: 'cubic-bezier(.2,.9,.3,1)',
            fill: 'backwards',
          }
        );
        window.setTimeout(() => {
          sim.swayVel[i] += i % 2 === 0 ? 1.6 : -1.6;
        }, i * 70 + 420);
      });

      const words = sec.querySelectorAll<HTMLElement>('.mv-head-word');
      words.forEach((w, j) => {
        w.animate(
          [
            { filter: 'blur(12px)', opacity: 0, transform: `translateY(${6 * sim.u}px)` },
            { filter: 'blur(0px)', opacity: 1, transform: 'none' },
          ],
          {
            duration: 820,
            delay: 60 + j * 110,
            easing: 'cubic-bezier(.25,.8,.3,1)',
            fill: 'backwards',
          }
        );
      });

      [
        { sel: '.mv-foot-left', delay: 600 },
        { sel: '.mv-progress', delay: 680 },
        { sel: '.mv-foot-right', delay: 760 },
      ].forEach(({ sel, delay }) => {
        const el = sec.querySelector<HTMLElement>(sel);
        el?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 420,
          delay,
          easing: 'ease-out',
          fill: 'backwards',
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          Promise.all([loadPromises[0], loadPromises[1], document.fonts.ready]).then(
            startIntro
          );
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sec);

    const failsafe = window.setTimeout(() => {
      startIntro();
    }, 2500);

    // 60fps rail, drawer resize, sway & neighbor spacing loop
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(3, Math.max(0.01, (now - lastTs) / 16.667));
      lastTs = now;
      const sim = simRef.current;

      // Redraw rail while drawer transition runs
      recomputeRailSvgAndMetrics();

      const prevCur = sim.cur;
      sim.cur += (sim.target - sim.cur) * (1 - Math.pow(1 - 0.085, dt));
      sim.vel = (sim.cur - prevCur) / dt;

      const u = sim.u;
      const pw = sim.pageW;
      const zoneTop = zone.offsetTop;

      const railYLocal = (x: number) => {
        const t = (x - pw / 2) / (pw / 2 || 1);
        return (sim.railTop + sim.railSag * (1 - t * t)) * u - zoneTop;
      };

      const targetSway = Math.max(-7, Math.min(7, -sim.vel * 0.22));
      const mul = sim.gs / 0.48;

      for (let i = 0; i < VERREL_RAIL_ORDER.length; i++) {
        const wantedOffset =
          sim.hovIdx >= 0 && i !== sim.hovIdx
            ? Math.sign(i - sim.hovIdx) *
              NEIGHBOR_OFFSETS[Math.min(Math.abs(i - sim.hovIdx), 4)] *
              mul *
              u
            : 0;
        sim.offsets[i] += (wantedOffset - sim.offsets[i]) * (1 - Math.pow(1 - 0.16, dt));

        const x = (sim.start + i * sim.gap) * u - sim.cur + sim.offsets[i];
        const y = railYLocal(x) - 3 * u;

        const gEl = gRefs.current[i];
        if (gEl) {
          gEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        }

        if (!sim.reducedMotion) {
          sim.swayVel[i] += (targetSway - sim.swayAngle[i]) * 0.05 * dt;
          sim.swayVel[i] *= Math.pow(0.88, dt);
          sim.swayAngle[i] += sim.swayVel[i] * dt;
          const swayEl = swayRefs.current[i];
          if (swayEl) {
            swayEl.style.transform = `rotate(${sim.swayAngle[i].toFixed(2)}deg)`;
          }
        }
      }

      if (progressThumbRef.current) {
        const prog = sim.maxScroll > 0 ? sim.cur / sim.maxScroll : 0;
        progressThumbRef.current.style.left = `${(prog * 42).toFixed(2)}%`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // Wheel: horizontal deltaX or Shift+wheel scrolls sideways cleanly without trapping vertical page scroll
    const onWheel = (e: WheelEvent) => {
      if (simRef.current.qvIdx >= 0) return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horizontal && !e.shiftKey) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      simRef.current.target = Math.max(
        0,
        Math.min(simRef.current.maxScroll, simRef.current.target + delta * 0.9)
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || simRef.current.qvIdx >= 0) return;
      const sim = simRef.current;
      sim.dragging = true;
      sim.wasDrag = false;
      sim.pointerId = e.pointerId;
      sim.dragStartX = e.clientX;
      sim.dragStartTarget = sim.target;
      sim.lastSampleX = e.clientX;
      sim.lastSampleT = performance.now();
      sim.releaseVel = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.dragging || e.pointerId !== sim.pointerId) return;
      const dx = e.clientX - sim.dragStartX;
      const now = performance.now();
      const dtMs = Math.max(1, now - sim.lastSampleT);
      sim.releaseVel = (e.clientX - sim.lastSampleX) / dtMs;
      sim.lastSampleX = e.clientX;
      sim.lastSampleT = now;

      if (!sim.wasDrag && Math.abs(dx) > 6) {
        sim.wasDrag = true;
        setIsDraggingUI(true);
        sim.hovIdx = -1;
        setHovIdx(null);
      }
      if (sim.wasDrag) {
        sim.target = Math.max(
          0,
          Math.min(sim.maxScroll, sim.dragStartTarget - dx * 1.15)
        );
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.dragging || e.pointerId !== sim.pointerId) return;
      sim.dragging = false;
      setIsDraggingUI(false);
      if (sim.wasDrag) {
        sim.target = Math.max(
          0,
          Math.min(sim.maxScroll, sim.target - sim.releaseVel * 260)
        );
        window.setTimeout(() => {
          sim.wasDrag = false;
        }, 40);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const rect = sec.getBoundingClientRect();
      const inView =
        simRef.current.qvIdx >= 0 ||
        drawerOpen ||
        (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5);
      if (!inView) return;

      if (e.key === 'Escape') {
        if (simRef.current.qvIdx >= 0) closeQuickView(true);
        else setDrawerOpen(false);
      } else if (simRef.current.qvIdx < 0) {
        if (e.key === 'ArrowRight') {
          simRef.current.target = Math.min(
            simRef.current.maxScroll,
            simRef.current.target + simRef.current.gap * simRef.current.u
          );
        } else if (e.key === 'ArrowLeft') {
          simRef.current.target = Math.max(
            0,
            simRef.current.target - simRef.current.gap * simRef.current.u
          );
        }
      }
    };

    window.addEventListener('resize', recomputeRailSvgAndMetrics);
    zone.addEventListener('wheel', onWheel, { passive: false });
    zone.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', recomputeRailSvgAndMetrics);
      zone.removeEventListener('wheel', onWheel);
      zone.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeQuickView, drawerOpen, recomputeRailSvgAndMetrics]);

  const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
  const estimatedTotal = totalQty * VERREL_UNIT_PRICE;

  const qvK = qvIdx !== null ? VERREL_RAIL_ORDER[qvIdx] : 0;
  const qvScale =
    simRef.current.isPhone
      ? Math.min(
          0.46 * uPx,
          (340 * uPx) /
            (Math.max(VERREL_CROPS.front[qvK][1], VERREL_CROPS.back[qvK][1]) + 6)
        )
      : 0.9 * uPx;

  const gsScale = simRef.current.gs * uPx;

  return (
    <section
      id="sec-verrel"
      ref={sectionRef}
      className={`is-loading${qvIdx !== null ? ' qv-open' : ''}${drawerOpen ? ' drawer-open' : ''}`}
      aria-label="Maison Verrel — The Rail"
    >
      <div className="mv-page" ref={pageRef}>
        <div className="mv-stage">
          <div className="mv-floating-bag">
            <button
              type="button"
              className="mv-bag-btn"
              ref={bagBtnRef}
              aria-label={`Shopping bag, ${totalQty} items`}
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#1A1716" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 8h14l-1 13H6Z" />
                <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
              </svg>
              <span className="mv-bag-badge" ref={bagBadgeRef}>
                {totalQty}
              </span>
            </button>
          </div>

          <div className="mv-eyebrow">
            <span className="mv-eyebrow-left">NEW COLLECTION</span>
            <span className="mv-eyebrow-div" aria-hidden="true" />
            <span className="mv-eyebrow-right">EVENING &amp; TAILORING</span>
          </div>

          <h2 className="mv-headline">
            <span className="mv-head-word" style={{ color: '#141210' }}>
              Silhouettes
            </span>
            <span className="mv-head-word" style={{ color: '#54493F' }}>
              that
            </span>
            <span className="mv-head-word" style={{ color: '#75675A' }}>
              hang
            </span>
            <span className="mv-head-word">right.</span>
          </h2>

          <div
            className={`mv-rail-zone${isDraggingUI ? ' is-dragging' : ''}`}
            ref={railZoneRef}
          >
            <svg className="mv-rail-svg" aria-hidden="true">
              <defs>
                <linearGradient id="mv-gold-tube" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#E9DCBC" />
                  <stop offset="45%" stopColor="#C2A877" />
                  <stop offset="100%" stopColor="#7F6743" />
                </linearGradient>
              </defs>
              <path ref={shadowPathRef} fill="none" stroke="rgba(80,60,35,.12)" />
              <path ref={mainPathRef} fill="none" stroke="url(#mv-gold-tube)" />
              <path ref={hiPathRef} fill="none" stroke="rgba(255,247,226,.85)" />
            </svg>

            <div className="mv-garments">
              {VERREL_RAIL_ORDER.map((k, i) => {
                const sideH = (VERREL_CROPS.side[k][1] + 6) * gsScale;
                const shadowW = 110 * (simRef.current.gs / 0.48) * uPx;
                const tagRot = VERREL_TAG_ROTATIONS[i % VERREL_TAG_ROTATIONS.length];

                return (
                  <div
                    key={i}
                    ref={(el) => {
                      gRefs.current[i] = el;
                    }}
                    className={`mv-g${hovIdx === i ? ' hov' : ''}`}
                  >
                    <div
                      className="mv-floor-shadow"
                      style={{
                        top: `${sideH + 4 * uPx}px`,
                        width: `${shadowW}px`,
                      }}
                    />
                    <div
                      ref={(el) => {
                        dropRefs.current[i] = el;
                      }}
                      className="mv-drop"
                    >
                      <div
                        ref={(el) => {
                          swayRefs.current[i] = el;
                        }}
                        className="mv-sway"
                      >
                        <div className="mv-lift">
                          <div
                            ref={(el) => {
                              sideFaceRefs.current[i] = el;
                            }}
                            className="mv-face mv-face-side"
                            style={getVerrelCropStyle('side', k, gsScale)}
                          />
                          <div
                            ref={(el) => {
                              frontFaceRefs.current[i] = el;
                            }}
                            className="mv-face mv-face-front"
                            style={getVerrelCropStyle('front', k, gsScale)}
                          />
                          <div
                            className="mv-tag"
                            style={{ transform: `rotate(${tagRot}deg)` }}
                          >
                            <span className="mv-tag-hole" />
                            <span>${VERREL_UNIT_PRICE}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="mv-hit"
                      style={{
                        width: `${simRef.current.gap * uPx}px`,
                        height: `${sideH}px`,
                      }}
                      aria-label={`${VERREL_NAMES[k]}, $${VERREL_UNIT_PRICE}`}
                      onMouseEnter={() => {
                        if (simRef.current.dragging || simRef.current.isAdding) return;
                        simRef.current.hovIdx = i;
                        setHovIdx(i);
                      }}
                      onMouseLeave={() => {
                        if (simRef.current.hovIdx === i) {
                          simRef.current.hovIdx = -1;
                          setHovIdx(null);
                        }
                      }}
                      onClick={() => {
                        if (simRef.current.wasDrag) return;
                        if (isTouchHint && simRef.current.hovIdx !== i) {
                          simRef.current.hovIdx = i;
                          setHovIdx(i);
                          return;
                        }
                        openQuickView(i);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`mv-foot-left${hovIdx !== null ? ' has-hov' : ''}`}>
            <div className="mv-hint-row">
              <span className="mv-hint-rule" />
              <span>
                {isTouchHint
                  ? 'Tap a piece · tap again to look closer'
                  : 'Hover a piece · click to look closer'}
              </span>
            </div>
            <div className="mv-hov-label">
              <strong>
                {hovIdx !== null ? VERREL_NAMES[VERREL_RAIL_ORDER[hovIdx]] : ''}
              </strong>
              <span>${VERREL_UNIT_PRICE}.00</span>
            </div>
          </div>

          <div className="mv-progress" aria-hidden="true">
            <div className="mv-progress-thumb" ref={progressThumbRef} />
          </div>

          <div className="mv-foot-right">
            <div>Cut from Italian silk and wool.</div>
            <div>Tailored to order. Made to last.</div>
            <button
              type="button"
              className="mv-shop-link"
              onClick={() => openQuickView(0)}
            >
              Shop the Collection
              <svg viewBox="0 0 15 10" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                <path d="M1 5h12M9 1l4 4-4 4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Quick View Layer */}
        <div className="mv-qv" aria-hidden={qvIdx === null}>
          <div className="mv-qv-rod" aria-hidden="true" />
          <div className="mv-qv-img" ref={qvImgRef}>
            <div
              data-qv-front=""
              className="mv-qv-face"
              style={{
                ...getVerrelCropStyle('front', qvK, qvScale),
                opacity: qvView === 'front' ? 1 : 0,
              }}
            />
            <div
              data-qv-back=""
              className="mv-qv-face"
              style={{
                ...getVerrelCropStyle('back', qvK, qvScale),
                opacity: qvView === 'back' ? 1 : 0,
              }}
            />
          </div>

          <div className="mv-qv-info">
            <div className="mv-qv-item mv-qv-counter">
              {qvIdx !== null ? `${qvIdx + 1} / ${VERREL_RAIL_ORDER.length}` : '1 / 20'}
            </div>
            <h3 className="mv-qv-item mv-qv-title">{VERREL_NAMES[qvK]}</h3>
            <div className="mv-qv-item mv-qv-price">${VERREL_UNIT_PRICE}.00</div>
            <div className="mv-qv-item mv-qv-tabs">
              <button
                type="button"
                className={`mv-qv-tab${qvView === 'front' ? ' is-active' : ''}`}
                onClick={() => {
                  if (sheetsLoaded.front) setQvView('front');
                }}
              >
                Front
              </button>
              <button
                type="button"
                className={`mv-qv-tab${qvView === 'back' ? ' is-active' : ''}`}
                onClick={() => {
                  if (sheetsLoaded.back) setQvView('back');
                }}
              >
                Back
              </button>
            </div>
            <div className="mv-qv-item mv-qv-size-lbl">SIZE</div>
            <div className="mv-qv-item mv-qv-sizes">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`mv-size-btn${selectedSize === sz ? ' is-active' : ''}`}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
            <div className="mv-qv-item">
              <button
                type="button"
                className={`mv-add-btn${isAdding ? ' is-adding' : ''}`}
                onClick={handleAddToCart}
              >
                {isAdding ? (
                  <>
                    <span className="mv-spinner" aria-hidden="true" />
                    Adding…
                  </>
                ) : (
                  'Add to cart'
                )}
              </button>
            </div>
            <div className="mv-qv-item mv-qv-meta">
              <span>{VERREL_NAMES[qvK]}</span>
              <span>View product page</span>
            </div>
          </div>

          <button
            type="button"
            className="mv-qv-close"
            onClick={() => closeQuickView(true)}
          >
            Close ×
          </button>
        </div>
      </div>

      {/* Cart Drawer */}
      <aside className="mv-drawer" aria-label="Shopping cart" aria-hidden={!drawerOpen}>
        <div className="mv-drawer-head">
          <h3 className="mv-drawer-title">Cart</h3>
          <span className="mv-drawer-count">{totalQty}</span>
          <button
            type="button"
            className="mv-drawer-close"
            aria-label="Close cart"
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="mv-drawer-list">
          {cart.map((item) => {
            const thumbS = Math.min((70 * uPx) / 340, (90 * uPx) / (VERREL_CROPS.front[item.k][1] + 6));
            const cropStyle = getVerrelCropStyle('front', item.k, thumbS);
            return (
              <div
                key={item.id}
                className={`mv-cart-row${item.isNew ? ' is-new' : ''}`}
              >
                <div className="mv-cart-thumb">
                  <div
                    style={{
                      ...cropStyle,
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                </div>
                <div>
                  <div className="mv-cart-name">{VERREL_NAMES[item.k]}</div>
                  <div className="mv-cart-sub">
                    <div>Size {item.size}</div>
                    <div>${VERREL_UNIT_PRICE}.00</div>
                  </div>
                  <div className="mv-cart-controls">
                    <div className="mv-stepper">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          setCart((prev) =>
                            prev
                              .map((r) =>
                                r.id === item.id ? { ...r, qty: r.qty - 1 } : r
                              )
                              .filter((r) => r.qty > 0)
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          setCart((prev) =>
                            prev.map((r) =>
                              r.id === item.id ? { ...r, qty: r.qty + 1 } : r
                            )
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="mv-trash-btn"
                      aria-label={`Remove ${VERREL_NAMES[item.k]}`}
                      onClick={() =>
                        setCart((prev) => prev.filter((r) => r.id !== item.id))
                      }
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="mv-cart-line-total">
                  ${(item.qty * VERREL_UNIT_PRICE).toLocaleString('en-US')}.00
                </div>
              </div>
            );
          })}
        </div>

        <div className="mv-drawer-foot">
          <div className="mv-total-row">
            <span>Estimated total</span>
            <span>${estimatedTotal.toLocaleString('en-US')}.00</span>
          </div>
          <p className="mv-drawer-note">Taxes and shipping calculated at checkout.</p>
          <button type="button" className="mv-checkout-btn">
            Checkout
          </button>
        </div>
      </aside>
    </section>
  );
}
