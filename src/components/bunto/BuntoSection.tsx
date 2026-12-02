'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUNTO_COLOURS,
  BUNTO_KINDS,
  BUNTO_RING_PIECES,
  BUNTO_SHEET_URL,
  cellBackgroundPosition,
} from './data';
import './bunto.css';

const CX = 718;
const CY = 418;
const R = 411;
const DROP = 110;
const S0 = 0.97;
const TILT = 9;
const N = 6;
const STEP = (Math.PI * 2) / N;
const OMEGA = STEP / 4.2;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function BuntoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const artRefs = useRef<(HTMLDivElement | null)[]>([]);
  const art2Refs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const shadowRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const bagBadgeRef = useRef<HTMLSpanElement>(null);

  const navRef = useRef<HTMLDivElement>(null);
  const leftLblRef = useRef<HTMLDivElement>(null);
  const rightLblRef = useRef<HTMLDivElement>(null);
  const vertLblRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const dotsWrapRef = useRef<HTMLDivElement>(null);

  const [itemRows, setItemRows] = useState<number[]>(() =>
    BUNTO_RING_PIECES.map((p) => p.initialRow)
  );
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [idxNumText, setIdxNumText] = useState('01');
  const [idxNumTransform, setIdxNumTransform] = useState('translateY(0%)');
  const [idxNumNoTrans, setIdxNumNoTrans] = useState(false);
  const [idxKindLine, setIdxKindLine] = useState('ROMPER');
  const [bagCount, setBagCount] = useState(0);
  const [addedBtnText, setAddedBtnText] = useState('ADD TO BAG →');
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const simRef = useRef({
    base: 0,
    fling: 0,
    autoWeight: 1,
    dragging: false,
    wasDrag: false,
    pointerId: -1,
    lastX: 0,
    accumMove: 0,
    vel: 0,
    openIdx: -1,
    detailD: 0,
    detailTarget: 0,
    detailStartTime: 0,
    detailFrom: 0,
    isPhone: false,
    reducedMotion: false,
    entered: false,
    enterStartTime: 0,
    bounceIdx: -1,
    bounceStart: 0,
    hoverIdx: -1,
    rows: BUNTO_RING_PIECES.map((p) => p.initialRow),
  });

  const rollTimersRef = useRef<number[]>([]);
  const rollIndexDisplay = useCallback((numStr: string, kindUpper: string) => {
    setIdxKindLine(kindUpper);
    if (simRef.current.reducedMotion) {
      setIdxNumText(numStr);
      setIdxNumTransform('translateY(0%)');
      return;
    }
    rollTimersRef.current.forEach((id) => window.clearTimeout(id));
    rollTimersRef.current = [];

    setIdxNumNoTrans(false);
    setIdxNumTransform('translateY(-110%)');

    const t1 = window.setTimeout(() => {
      setIdxNumNoTrans(true);
      setIdxNumTransform('translateY(110%)');
      setIdxNumText(numStr);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIdxNumNoTrans(false);
          setIdxNumTransform('translateY(0%)');
        });
      });
    }, 300);
    rollTimersRef.current.push(t1);
  }, []);

  const openPiece = useCallback(
    (idx: number) => {
      const sim = simRef.current;
      if (sim.openIdx >= 0) return;
      sim.openIdx = idx;
      sim.detailFrom = sim.detailD;
      sim.detailTarget = 1;
      sim.detailStartTime = performance.now();
      sim.fling = 0;

      const piece = BUNTO_RING_PIECES[idx];
      const info = BUNTO_KINDS[piece.col];
      rollIndexDisplay(String(idx + 1).padStart(2, '0'), info.labelLine1);
      setOpenIdx(idx);

      window.setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 260);
    },
    [rollIndexDisplay]
  );

  const closePiece = useCallback(() => {
    const sim = simRef.current;
    if (sim.openIdx < 0) return;
    const prevIdx = sim.openIdx;
    sim.openIdx = -1;
    sim.detailFrom = sim.detailD;
    sim.detailTarget = 0;
    sim.detailStartTime = performance.now();
    setOpenIdx(null);
    rollIndexDisplay('01', 'ROMPER');

    window.setTimeout(() => {
      itemRefs.current[prevIdx]?.focus();
    }, 50);
  }, [rollIndexDisplay]);

  const handleSwatchSelect = useCallback(
    (row: number) => {
      const idx = simRef.current.openIdx;
      if (idx < 0) return;
      const piece = BUNTO_RING_PIECES[idx];
      const art = artRefs.current[idx];
      const art2 = art2Refs.current[idx];
      const itemEl = itemRefs.current[idx];

      simRef.current.rows[idx] = row;
      setItemRows((prev) => {
        const next = [...prev];
        next[idx] = row;
        return next;
      });

      const pos = cellBackgroundPosition(piece.col, row);
      if (simRef.current.reducedMotion) {
        if (art) art.style.backgroundPosition = pos;
        return;
      }

      if (art2 && art) {
        art2.style.backgroundPosition = pos;
        art2.classList.add('swap');
        window.setTimeout(() => {
          art.style.backgroundPosition = pos;
          art2.classList.remove('swap');
          simRef.current.bounceIdx = idx;
          simRef.current.bounceStart = performance.now();
        }, 360);
      }

      if (itemEl) {
        const colour = BUNTO_COLOURS[row];
        const info = BUNTO_KINDS[piece.col];
        itemEl.setAttribute('aria-label', `${colour.name} ${info.kind}`);
      }
    },
    []
  );

  const incrementBag = useCallback(() => {
    setBagCount((prev) => {
      const next = prev + 1;
      return next;
    });
    const bagBtn = bagBtnRef.current;
    const badge = bagBadgeRef.current;
    if (!simRef.current.reducedMotion) {
      bagBtn?.animate(
        [
          { transform: 'scale(1) rotate(0deg)' },
          { transform: 'scale(1.28) rotate(-8deg)', offset: 0.35 },
          { transform: 'scale(0.94) rotate(4deg)', offset: 0.7 },
          { transform: 'scale(1) rotate(0deg)' },
        ],
        { duration: 520, easing: 'ease-out' }
      );
      badge?.animate(
        [{ transform: 'scale(0)' }, { transform: 'scale(1.45)', offset: 0.55 }, { transform: 'scale(1)' }],
        { duration: 450, delay: 60, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' }
      );
    }
  }, []);

  const handleAddToBag = useCallback(() => {
    const idx = simRef.current.openIdx;
    if (idx < 0) return;

    const itemEl = itemRefs.current[idx];
    const bagBtn = bagBtnRef.current;
    if (!itemEl || !bagBtn) return;

    setAddedBtnText('ADDED TO BAG ✓');
    window.setTimeout(() => setAddedBtnText('ADD TO BAG →'), 1800);

    if (simRef.current.reducedMotion) {
      incrementBag();
      return;
    }

    const r1 = itemEl.getBoundingClientRect();
    const r2 = bagBtn.getBoundingClientRect();
    const piece = BUNTO_RING_PIECES[idx];
    const row = simRef.current.rows[idx];

    const startX = r1.left;
    const startY = r1.top;
    const endX = r2.left + r2.width / 2 - r1.width / 2;
    const endY = r2.top + r2.height / 2 - r1.height / 2;
    const ctrlX = startX + 0.62 * (endX - startX);
    const ctrlY = Math.max(0, Math.min(startY, endY) - 0.12 * r1.height);
    const endScale = Math.max(0.04, (r2.width * 0.9) / r1.width);

    const fly = document.createElement('div');
    fly.style.position = 'fixed';
    fly.style.left = `${startX}px`;
    fly.style.top = `${startY}px`;
    fly.style.width = `${r1.width}px`;
    fly.style.height = `${r1.height}px`;
    fly.style.zIndex = '9500';
    fly.style.pointerEvents = 'none';
    fly.style.backgroundImage = `url("${BUNTO_SHEET_URL}")`;
    fly.style.backgroundSize = '500% 400%';
    fly.style.backgroundRepeat = 'no-repeat';
    fly.style.backgroundPosition = cellBackgroundPosition(piece.col, row);
    fly.style.filter = 'url(#bunto-clean) drop-shadow(0 10px 14px rgba(90,70,60,.18))';
    document.body.appendChild(fly);

    const keyframes: Keyframe[] = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const omt = 1 - t;
      const bx = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
      const by = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
      const dx = bx - startX;
      const dy = by - startY;

      let sc: number;
      if (t <= 0.12) {
        sc = 1 + 0.06 * Math.sin((t / 0.12) * (Math.PI / 2));
      } else {
        const u = (t - 0.12) / 0.88;
        sc = 1.06 + (endScale - 1.06) * Math.pow(u, 0.55);
      }

      const rot = -14 * Math.sin(Math.PI * t);
      const op = t >= 0.9 ? 1 - ((t - 0.9) / 0.1) * 0.6 : 1;

      keyframes.push({
        transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        opacity: op,
      });
    }

    const anim = fly.animate(keyframes, {
      duration: 950,
      easing: 'cubic-bezier(.45,0,.25,1)',
      fill: 'forwards',
    });

    anim.onfinish = () => {
      fly.remove();
      incrementBag();
    };
  }, [incrementBag]);

  useEffect(() => {
    const sec = sectionRef.current;
    const stage = stageRef.current;
    if (!sec || !stage) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    simRef.current.reducedMotion = rm;

    const updatePhoneFlag = () => {
      simRef.current.isPhone =
        window.innerWidth <= 820 && window.innerHeight >= 521;
    };
    updatePhoneFlag();

    const startEntrance = () => {
      const sim = simRef.current;
      if (sim.entered) return;
      sim.entered = true;
      sim.enterStartTime = performance.now() + 300;

      const rvEls = [
        navRef.current,
        leftLblRef.current,
        rightLblRef.current,
        vertLblRef.current,
        ghostRef.current,
        shadowRef.current,
        dotsWrapRef.current,
        indexRef.current,
        scrollHintRef.current,
      ];

      if (rm) {
        rvEls.forEach((el) => el?.classList.remove('bunto-rv'));
        return;
      }

      rvEls.forEach((el, order) => {
        if (!el) return;
        const isGhost = el === ghostRef.current;
        const duration = isGhost ? 1400 : 1000;
        const delay = isGhost ? 150 : 80 + 60 * order;
        const baseTransform = getComputedStyle(el).transform;
        const prefix = baseTransform && baseTransform !== 'none' ? `${baseTransform} ` : '';
        const yOffset = isGhost ? 40 : 14;

        const anim = el.animate(
          [
            { opacity: 0, transform: `${prefix}translateY(${yOffset}px)` },
            { opacity: 1, transform: `${prefix}translateY(0px)` },
          ],
          { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
        );
        el.classList.remove('bunto-rv');
        anim.onfinish = () => {
          anim.cancel();
        };
      });
    };

    // Wait for sheet image load (2.5s failsafe) once section intersects
    let imgLoaded = false;
    const preImg = new Image();
    preImg.src = BUNTO_SHEET_URL;
    const triggerWhenVisible = () => {
      if (imgLoaded) startEntrance();
    };
    preImg.onload = () => {
      imgLoaded = true;
      triggerWhenVisible();
    };
    preImg.onerror = () => {
      imgLoaded = true;
      triggerWhenVisible();
    };
    const failsafe = window.setTimeout(() => {
      imgLoaded = true;
      startEntrance();
    }, 2500);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (imgLoaded || preImg.complete) {
            imgLoaded = true;
            startEntrance();
          }
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sec);

    // Main 60fps ring animation loop
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      const sim = simRef.current;

      if (!document.hidden && sim.openIdx < 0 && !sim.dragging) {
        if (Math.abs(sim.fling) > 0.0005) {
          sim.base += sim.fling;
          sim.fling *= Math.pow(0.92, dt * 60);
          if (Math.abs(sim.fling) <= 0.0005) sim.fling = 0;
        }
        sim.autoWeight = Math.min(1, sim.autoWeight + 0.8 * dt);
        if (!sim.reducedMotion) {
          sim.base += OMEGA * sim.autoWeight * dt;
        }
      }

      // Update detail blend
      if (sim.detailD !== sim.detailTarget) {
        const dur = sim.reducedMotion ? 1 : 560;
        const t = Math.min(1, (now - sim.detailStartTime) / dur);
        const e = easeInOutCubic(t);
        sim.detailD = sim.detailFrom + (sim.detailTarget - sim.detailFrom) * e;
      }

      const d = sim.detailD;
      const targetX = sim.isPhone ? 716 : 470;
      const targetY = sim.isPhone ? 300 : 425;
      const targetS = sim.isPhone ? 0.86 : 1.12;

      // Compute ring positions for all 6 garments
      let frontIdx = 0;
      let maxCos = -2;
      const poses: { x: number; y: number; s: number; r: number; c: number; k: number }[] = [];

      for (let i = 0; i < N; i++) {
        const th = sim.base + i * STEP;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const k = (1 + c) / 2;
        if (c > maxCos) {
          maxCos = c;
          frontIdx = i;
        }
        poses.push({
          x: CX + R * s,
          y: CY + (1 - k) * DROP,
          s: S0 * (0.72 + 0.28 * k),
          r: TILT * s,
          c,
          k,
        });
      }

      const openPoseX = sim.openIdx >= 0 ? poses[sim.openIdx].x : CX;
      const enterElapsed = sim.entered ? Math.max(0, now - sim.enterStartTime) : 0;

      for (let i = 0; i < N; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const p = poses[i];

        let x = p.x;
        let y = p.y;
        let sc = p.s;
        let rot = p.r;
        let op = 1;
        let z = Math.round(p.k * 100) + 1;

        if (!sim.reducedMotion && sim.entered) {
          const ep = Math.max(0, Math.min(1, (enterElapsed - (1 - p.c) * 260) / 1000));
          const ee = 1 - Math.pow(1 - ep, 3);
          y += 36 * (1 - ee);
          sc *= 0.95 + 0.05 * ee;
          op *= ee;
        } else if (!sim.entered && !sim.reducedMotion) {
          op = 0;
        }

        if (d > 0 && sim.openIdx >= 0) {
          if (i === sim.openIdx) {
            x = x + (targetX - x) * d;
            y = y + (targetY - y) * d;
            sc = sc + (targetS - sc) * d;
            rot = rot * (1 - d);
            z = 300;
          } else {
            const dir = p.x >= openPoseX ? 1 : -1;
            x = x + dir * 240 * d;
            sc = sc * (1 - 0.45 * d);
            op *= Math.max(0, 1 - 1.4 * d);
          }
        }

        if (sim.bounceIdx === i) {
          const bt = (now - sim.bounceStart) / 420;
          if (bt < 1) {
            sc *= 1 + 0.035 * Math.sin(Math.PI * bt);
          } else {
            sim.bounceIdx = -1;
          }
        }

        el.style.transform = `translate(calc(${x.toFixed(2)} * var(--bunto-u)), calc(${y.toFixed(2)} * var(--bunto-u))) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        el.style.opacity = String(op);
        el.style.zIndex = String(z);
        el.style.pointerEvents = d > 0.05 && i !== sim.openIdx ? 'none' : 'auto';
      }

      if (shadowRef.current) {
        const sx = (targetX - CX) * 0.82 * d;
        const sy = ((targetY - CY) + (sim.isPhone ? -60 : 0)) * d;
        const ssx = 1 - 0.45 * d;
        shadowRef.current.style.transform = `translate(calc(${sx.toFixed(2)} * var(--bunto-u)), calc(${sy.toFixed(2)} * var(--bunto-u))) scaleX(${ssx.toFixed(4)})`;
      }

      if (dotsWrapRef.current) {
        dotsWrapRef.current.style.opacity = String(1 - d);
        const activeDot = frontIdx % 5;
        dotRefs.current.forEach((dot, idx) => {
          dot?.classList.toggle('is-active', idx === activeDot);
        });
      }

      if (closeBtnRef.current && sim.openIdx >= 0) {
        const cx = targetX + 205 * targetS;
        const cy = targetY - 200 * targetS;
        closeBtnRef.current.style.left = `calc(${cx.toFixed(1)} * var(--bunto-u))`;
        closeBtnRef.current.style.top = `calc(${cy.toFixed(1)} * var(--bunto-u))`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // Drag & fling pointer handlers
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || simRef.current.openIdx >= 0) return;
      simRef.current.dragging = true;
      simRef.current.wasDrag = false;
      simRef.current.pointerId = e.pointerId;
      simRef.current.lastX = e.clientX;
      simRef.current.accumMove = 0;
      simRef.current.vel = 0;
      simRef.current.fling = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.dragging || e.pointerId !== sim.pointerId) return;
      const dxScreen = e.clientX - sim.lastX;
      sim.lastX = e.clientX;
      const stageW = stage.getBoundingClientRect().width || 1440;
      const dx = dxScreen / (stageW / 1440);
      sim.accumMove += Math.abs(dx);
      const dTheta = dx / R;
      sim.base += dTheta;
      sim.vel = 0.6 * sim.vel + 0.4 * dTheta;

      if (!sim.wasDrag && sim.accumMove > 6) {
        sim.wasDrag = true;
        setIsDraggingUI(true);
      }
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.dragging || e.pointerId !== sim.pointerId) return;
      sim.dragging = false;
      setIsDraggingUI(false);
      if (sim.wasDrag) {
        sim.fling = Math.max(-0.12, Math.min(0.12, sim.vel));
        sim.autoWeight = 0;
        window.setTimeout(() => {
          sim.wasDrag = false;
        }, 40);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && simRef.current.openIdx >= 0) {
        closePiece();
      }
    };

    window.addEventListener('resize', updatePhoneFlag);
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUpOrCancel);
    window.addEventListener('pointercancel', onPointerUpOrCancel);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
      cancelAnimationFrame(rafId);
      rollTimersRef.current.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', updatePhoneFlag);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUpOrCancel);
      window.removeEventListener('pointercancel', onPointerUpOrCancel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closePiece]);

  const activePiece = openIdx !== null ? BUNTO_RING_PIECES[openIdx] : BUNTO_RING_PIECES[0];
  const activeRow = openIdx !== null ? itemRows[openIdx] : activePiece.initialRow;
  const activeColour = BUNTO_COLOURS[activeRow];
  const activeKind = BUNTO_KINDS[activePiece.col];

  return (
    <section
      id="sec-bunto"
      ref={sectionRef}
      className={openIdx !== null ? 'detail' : ''}
      aria-label="BUNTO° — Soft things for small people"
    >
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="bunto-clean" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncA type="linear" slope={1.1} intercept={-0.1} />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      <div className="bunto-nav bunto-rv" ref={navRef}>
        <button
          type="button"
          className="bunto-bag-btn"
          ref={bagBtnRef}
          aria-label={`Bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M3.5 5.5h9l-.7 8h-7.6z" />
            <path d="M5.8 5.5V4.4a2.2 2.2 0 0 1 4.4 0v1.1" />
          </svg>
          <span
            ref={bagBadgeRef}
            className={`bunto-bag-badge${bagCount > 0 ? ' is-shown' : ''}`}
          >
            {bagCount}
          </span>
        </button>
      </div>

      <div className="bunto-left-label bunto-caps bunto-rv" ref={leftLblRef}>
        THE BASICS — 16 PIECES
      </div>

      <div className="bunto-right-label bunto-caps bunto-rv" ref={rightLblRef}>
        <div>ORGANIC COTTON</div>
        <div>KNIT</div>
      </div>

      <div className="bunto-vertical-label bunto-caps bunto-rv" ref={vertLblRef}>
        EVERYDAY ESSENTIALS FOR LITTLE EXPLORERS
      </div>

      <div className="bunto-index bunto-rv" ref={indexRef}>
        <div className="bunto-num-wrap">
          <span
            className="bunto-num"
            style={{
              transform: idxNumTransform,
              transition: idxNumNoTrans ? 'none' : undefined,
            }}
          >
            {idxNumText}
          </span>
        </div>
        <div className="bunto-bar" />
        <div className="bunto-idx-labels bunto-caps">
          <div className="bunto-idx-label bunto-idx-label-main">
            <div>{idxKindLine}</div>
            <div>COLLECTION</div>
          </div>
          <div className="bunto-idx-label bunto-idx-label-alt">
            <div>CHOOSE</div>
            <div>A COLOUR</div>
          </div>
        </div>
      </div>

      <div className="bunto-scroll-hint bunto-caps bunto-rv" ref={scrollHintRef}>
        <svg viewBox="0 0 11 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M5.5 1v13M1.5 10l4 4 4-4" />
        </svg>
        <span className="bunto-scroll-hint-text">SCROLL TO EXPLORE</span>
      </div>

      <div
        className={`bunto-stage${isDraggingUI ? ' is-dragging' : ''}`}
        ref={stageRef}
      >
        <div className="bunto-ghost bunto-rv" ref={ghostRef} aria-hidden="true">
          TINY
        </div>

        <div className="bunto-shadow bunto-rv" ref={shadowRef} aria-hidden="true" />

        <div className="bunto-dots bunto-rv" ref={dotsWrapRef} aria-hidden="true">
          {[0, 1, 2, 3, 4].map((dotIdx) => (
            <span
              key={dotIdx}
              ref={(el) => {
                dotRefs.current[dotIdx] = el;
              }}
              className="bunto-dot"
            />
          ))}
        </div>

        {BUNTO_RING_PIECES.map((piece, idx) => {
          const row = itemRows[idx];
          const info = BUNTO_KINDS[piece.col];
          const colour = BUNTO_COLOURS[row];
          const pos = cellBackgroundPosition(piece.col, row);

          return (
            <div
              key={piece.idx}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="bunto-item"
              role="button"
              tabIndex={0}
              aria-label={`${colour.name} ${info.kind}`}
              onMouseEnter={() => {
                if (simRef.current.openIdx < 0) {
                  simRef.current.hoverIdx = idx;
                  rollIndexDisplay(String(idx + 1).padStart(2, '0'), info.labelLine1);
                }
              }}
              onMouseLeave={() => {
                if (simRef.current.openIdx < 0) {
                  simRef.current.hoverIdx = -1;
                  rollIndexDisplay('01', 'ROMPER');
                }
              }}
              onClick={() => {
                if (simRef.current.wasDrag) return;
                openPiece(idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openPiece(idx);
                }
              }}
            >
              <div
                ref={(el) => {
                  artRefs.current[idx] = el;
                }}
                className="bunto-art"
                style={{
                  backgroundImage: `url("${BUNTO_SHEET_URL}")`,
                  backgroundPosition: pos,
                }}
              />
              <div
                ref={(el) => {
                  art2Refs.current[idx] = el;
                }}
                className="bunto-art2"
                style={{
                  backgroundImage: `url("${BUNTO_SHEET_URL}")`,
                  backgroundPosition: pos,
                }}
              />
            </div>
          );
        })}

        <button
          type="button"
          ref={closeBtnRef}
          className="bunto-close"
          aria-label="Close"
          onClick={closePiece}
        >
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
          </svg>
        </button>

        <div className="bunto-panel" aria-hidden={openIdx === null}>
          <div className="bunto-cat bunto-caps">{activeKind.category}</div>
          <h2 className="bunto-title">
            {activeColour.name} {activeKind.kind}
          </h2>
          <p className="bunto-desc">{activeKind.description}</p>
          <div className="bunto-swatches" role="radiogroup" aria-label="Colour">
            {BUNTO_COLOURS.map((colour) => (
              <button
                key={colour.name}
                type="button"
                role="radio"
                aria-checked={activeRow === colour.row}
                aria-label={colour.name}
                className="bunto-swatch"
                style={{ backgroundColor: colour.hex }}
                onClick={() => handleSwatchSelect(colour.row)}
              />
            ))}
          </div>
          <button
            type="button"
            className="bunto-add-btn bunto-caps"
            onClick={handleAddToBag}
          >
            {addedBtnText}
          </button>
        </div>
      </div>
    </section>
  );
}
