'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  VELL_FIRST_LOOK,
  VELL_ITEMS,
  VELL_KB,
  VELL_KF,
  VELL_KH,
  VELL_KO,
  VELL_KX,
  VELL_LOOKS,
  VELL_MODELS_URL,
  VELL_PIECES_URL,
  VELL_Y0,
  VELL_Y1,
} from './data';
import './maison-vell.css';

const N = VELL_LOOKS.length;

function wrap(x: number, n: number): number {
  return ((x % n) + n) % n;
}

function clamp(x: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, x));
}

export function MaisonVellSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const rollRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const waitRef = useRef<HTMLDivElement>(null);
  const modelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const [addedCard, setAddedCard] = useState<number | null>(null);
  const [savedSet, setSavedSet] = useState<Record<number, boolean>>({});
  const [waitGone, setWaitGone] = useState(false);

  const simRef = useRef({
    W: 0,
    H: 0,
    base: 0,
    cardS: 0,
    side: false,
    dirty: true,
    p: 0,
    target: 0,
    last: 0,
    calm: false,
    mx: 0,
    my: 0,
    cx: 0,
    cy: 0,
    down: false,
    sx: 0,
    st: 0,
    moved: 0,
    wheelT: 0,
    pointerId: -1,
    filterCache: new Array(N).fill(''),
    opacityCache: new Array(N).fill(''),
    ratios: VELL_LOOKS.map(([a, b]) => (b - a) / (VELL_Y1 - VELL_Y0)),
  });

  const paint = useCallback(() => {
    const sim = simRef.current;
    const { W, H, base, cardS, side, p } = sim;
    if (W === 0 || H === 0 || base === 0) return;

    for (let i = 0; i < N; i++) {
      const mEl = modelRefs.current[i];
      if (!mEl) continue;

      let d = wrap(i - p, N);
      if (d > N - 1) d -= N;
      const k = clamp(d + 1, 0, 6);
      const a = Math.floor(k);
      const b = Math.min(6, a + 1);
      const t = k - a;
      const mix = (arr: readonly number[]) => arr[a] + (arr[b] - arr[a]) * t;

      const h = mix(VELL_KH) * H;
      const s = h / base;
      const w = h * sim.ratios[i];
      const x = mix(VELL_KX) * W - w / 2;
      const y = mix(VELL_KF) * H - h;

      mEl.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;

      const f = mix(VELL_KB) / s;
      const fs = f < 0.2 ? 'none' : `blur(${f.toFixed(1)}px)`;
      const o = mix(VELL_KO).toFixed(3);
      if (fs !== sim.filterCache[i]) {
        sim.filterCache[i] = fs;
        mEl.style.filter = fs;
      }
      if (o !== sim.opacityCache[i]) {
        sim.opacityCache[i] = o;
        mEl.style.opacity = o;
      }
      mEl.style.zIndex = String(100 - Math.round(d * 10));
    }

    const all = cardS * VELL_ITEMS.length;
    for (let i = 0; i < VELL_ITEMS.length; i++) {
      const cEl = cardRefs.current[i];
      if (!cEl) continue;
      let y = wrap(i * cardS - p * 2 * cardS, all);
      if (y > all - cardS) y -= all;
      cEl.style.transform = side
        ? `translate3d(${y.toFixed(1)}px,0,0)`
        : `translate3d(0,${y.toFixed(1)}px,0)`;
    }

    const roll = rollRef.current;
    const firstB = roll?.firstElementChild as HTMLElement | null;
    if (roll && firstB) {
      roll.style.transform = `translate3d(0,${(-wrap(p, N) * firstB.offsetHeight).toFixed(1)}px,0)`;
    }
  }, []);

  const size = useCallback(() => {
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!stage || !rail) return;

    const sim = simRef.current;
    sim.W = stage.clientWidth;
    sim.H = stage.clientHeight;
    sim.base = sim.H * 1.2;
    sim.side = window.innerWidth <= 820;

    for (let i = 0; i < N; i++) {
      const mEl = modelRefs.current[i];
      if (!mEl) continue;
      mEl.style.width = `${sim.base * sim.ratios[i]}px`;
      mEl.style.height = `${sim.base}px`;
    }

    sim.cardS = sim.side ? 160 : rail.clientHeight / 3;
    for (let i = 0; i < VELL_ITEMS.length; i++) {
      const cEl = cardRefs.current[i];
      if (!cEl) continue;
      cEl.style.height = sim.side ? '100%' : `${sim.cardS}px`;
    }

    sim.dirty = true;
    paint();
  }, [paint]);

  useEffect(() => {
    const sec = sectionRef.current;
    const stage = stageRef.current;
    if (!sec || !stage) return;

    simRef.current.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    size();

    let decoded = false;
    const decodeAll = Promise.all(
      [VELL_MODELS_URL, VELL_PIECES_URL].map((u) => {
        const img = new Image();
        img.src = u;
        return img.decode().catch(() => undefined);
      })
    );

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !decoded) {
          decoded = true;
          decodeAll
            .then(() => document.fonts.ready)
            .then(() => {
              size();
              paint();
              setWaitGone(true);
            });
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(sec);

    const failsafe = window.setTimeout(() => {
      size();
      paint();
      setWaitGone(true);
    }, 2500);

    let rafId = 0;
    const loop = (now: number) => {
      const sim = simRef.current;
      const dt = Math.min(50, now - sim.last) || 16;
      sim.last = now;

      const was = sim.p;
      if (sim.calm) sim.p = sim.target;
      else sim.p += (sim.target - sim.p) * (1 - Math.exp(-dt * 0.0072));
      if (Math.abs(sim.target - sim.p) < 0.0004) sim.p = sim.target;

      if (sim.p !== was || sim.dirty) {
        sim.dirty = false;
        paint();
      }

      sim.cx += (sim.mx - sim.cx) * 0.32;
      sim.cy += (sim.my - sim.cy) * 0.32;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${sim.cx.toFixed(1)}px,${sim.cy.toFixed(1)}px,0)`;
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    const pull = () => Math.max(150, simRef.current.W * 0.2);

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') ringRef.current?.classList.add('show');
    };

    const onPointerLeave = () => {
      ringRef.current?.classList.remove('show');
    };

    const onPointerMove = (e: PointerEvent) => {
      const sim = simRef.current;
      if (e.pointerType === 'mouse') {
        ringRef.current?.classList.add('show');
      }
      const r = stage.getBoundingClientRect();
      sim.mx = e.clientX - r.left;
      sim.my = e.clientY - r.top;
      if (!sim.down) return;
      const dx = e.clientX - sim.sx;
      sim.moved = Math.max(sim.moved, Math.abs(dx));
      sim.target = sim.st + dx / pull();
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      const sim = simRef.current;
      sim.down = true;
      sim.sx = e.clientX;
      sim.st = sim.target;
      sim.moved = 0;
      sim.pointerId = e.pointerId;
      stage.setPointerCapture(e.pointerId);
      ringRef.current?.classList.add('drag');
    };

    const onRelease = (e: PointerEvent) => {
      const sim = simRef.current;
      if (!sim.down || e.pointerId !== sim.pointerId) return;
      sim.down = false;
      ringRef.current?.classList.remove('drag');
      if (sim.moved < 6) {
        const hit = document
          .elementsFromPoint(e.clientX, e.clientY)
          .find((el) => el.classList && el.classList.contains('vell-m')) as HTMLElement | undefined;
        if (hit && hit.dataset.i !== undefined) {
          let d = wrap(Number(hit.dataset.i) - sim.target, N);
          d = Math.round(d);
          if (d > 0 && d < N) sim.target = Math.round(sim.target) + d;
        }
      } else {
        sim.target = Math.round(sim.target);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      simRef.current.target += clamp(e.deltaY + e.deltaX, -120, 120) / 420;
      window.clearTimeout(simRef.current.wheelT);
      simRef.current.wheelT = window.setTimeout(() => {
        simRef.current.target = Math.round(simRef.current.target);
      }, 150);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5;
      if (!inView && document.activeElement !== stage) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        simRef.current.target = Math.round(simRef.current.target) + 1;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        simRef.current.target = Math.round(simRef.current.target) - 1;
      }
    };

    const ro = new ResizeObserver(() => {
      size();
    });
    ro.observe(stage);
    if (railRef.current) ro.observe(railRef.current);

    window.addEventListener('resize', size);
    stage.addEventListener('pointerenter', onPointerEnter);
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointerup', onRelease);
    stage.addEventListener('pointercancel', onRelease);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      observer.disconnect();
      ro.disconnect();
      window.clearTimeout(failsafe);
      window.clearTimeout(simRef.current.wheelT);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', size);
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointerup', onRelease);
      stage.removeEventListener('pointercancel', onRelease);
      stage.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [paint, size]);

  return (
    <section id="sec-vell" ref={sectionRef} aria-label="Maison Vell">
      <div className="vell-page">
        <main className="vell-main">
          <section
            className="vell-stage"
            ref={stageRef}
            aria-label="Runway looks. Drag, scroll or use the arrow keys to change look."
            tabIndex={0}
          >
            <div className="vell-line">
              {VELL_LOOKS.map(([x0, x1], i) => {
                const w = x1 - x0;
                const h = VELL_Y1 - VELL_Y0;
                const vb = `${x0} ${VELL_Y0} ${w} ${h}`;
                return (
                  <div
                    key={i}
                    ref={(el) => {
                      modelRefs.current[i] = el;
                    }}
                    className="vell-m"
                    data-i={i}
                  >
                    <svg viewBox={vb} aria-hidden="true">
                      <svg x={x0} y={VELL_Y0} width={w} height={h} viewBox={vb}>
                        <image href={VELL_MODELS_URL} width={960} height={540} />
                      </svg>
                    </svg>
                  </div>
                );
              })}
            </div>

            <div className="vell-intro">
              <h2 className="vell-wide">Spring Summer 2027</h2>
              <p>
                A study in softness and strength. The new season collection from Maison Vell
                blends delicate textures and modern silhouettes, crafted for a more beautiful
                tomorrow.
              </p>
            </div>

            <div className="vell-tag">
              <div className="vell-look vell-wide" aria-live="polite">
                <span>Look</span>
                <span className="vell-win">
                  <span className="vell-roll" ref={rollRef}>
                    {Array.from({ length: N + 1 }).map((_, idx) => (
                      <b key={idx}>{VELL_FIRST_LOOK + (idx % N)}</b>
                    ))}
                  </span>
                </span>
              </div>
              <a className="vell-shop vell-wide" href="#sec-vell" onClick={(e) => e.preventDefault()}>
                Shop the look
              </a>
            </div>

            <div className="vell-ring" ref={ringRef} />
          </section>

          <aside className="vell-rail" ref={railRef} aria-label="Pieces in this look">
            {VELL_ITEMS.map((item, i) => {
              const w = item.x1 - item.x0;
              const h = item.y1 - item.y0;
              const vb = `${item.x0} ${item.y0} ${w} ${h}`;
              const isSaved = Boolean(savedSet[i]);

              return (
                <article
                  key={item.name}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className={`vell-card${i % 2 ? ' alt' : ''}`}
                >
                  <button
                    type="button"
                    className="vell-fav"
                    aria-pressed={isSaved}
                    aria-label={`Save ${item.name}`}
                    onClick={() =>
                      setSavedSet((prev) => ({ ...prev, [i]: !prev[i] }))
                    }
                  >
                    <svg viewBox="0 0 24 24">
                      <path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" />
                    </svg>
                  </button>
                  <span className="vell-shot">
                    <svg viewBox={vb} aria-hidden="true">
                      <svg x={item.x0} y={item.y0} width={w} height={h} viewBox={vb}>
                        <image href={VELL_PIECES_URL} width={960} height={720} />
                      </svg>
                    </svg>
                  </span>
                  <div className="vell-meta">
                    <h3 className="vell-wide">{item.name}</h3>
                    <span>{item.price}</span>
                    <button
                      type="button"
                      className="vell-add"
                      style={addedCard === i ? { transform: 'rotate(45deg)' } : undefined}
                      aria-label={`Add ${item.name} to cart`}
                      onClick={() => {
                        setAddedCard(i);
                        window.setTimeout(() => setAddedCard((cur) => (cur === i ? null : cur)), 800);
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </aside>
        </main>
      </div>

      <div className={`vell-wait${waitGone ? ' gone' : ''}`} ref={waitRef} aria-hidden="true" />
    </section>
  );
}
