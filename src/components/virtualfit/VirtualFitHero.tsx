'use client';

import { useEffect, useRef, useState } from 'react';
import { VIRTUALFIT_ITEMS, VIRTUALFIT_SIZES, VIRTUALFIT_TABS, type VirtualFitItem } from './data';
import './virtualfit.css';

const RAIL_TOOLS = [
  {
    id: 'try',
    label: 'Try on',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 3l5 3-2.2 4.5L16 9v12H8V9L5.2 10.5 3 6l5-3a4 4 0 0 0 8 0z" />
      </svg>
    ),
  },
  {
    id: 'bag',
    label: 'Bag',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="17" cy="20" r="1.4" />
        <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6.2" />
      </svg>
    ),
  },
  {
    id: 'schedule',
    label: 'Schedule',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </svg>
    ),
  },
] as const;

export function VirtualFitHero() {
  const rootRef = useRef<HTMLElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mCurRef = useRef<HTMLDivElement>(null);
  const mNextRef = useRef<HTMLDivElement>(null);
  const mGridRef = useRef<HTMLDivElement>(null);
  const mScanRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const buyThumbRef = useRef<HTMLDivElement>(null);
  const buyNameLnRef = useRef<HTMLDivElement>(null);
  const buyPriceLnRef = useRef<HTMLDivElement>(null);
  const buyColorLnRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);

const SITE_SECTIONS = [
  { id: 'sec-virtualfit', label: 'VirtualFit' },
  { id: 'sec-runway', label: 'Runway' },
  { id: 'sec-maison', label: 'Maison Edit' },
  { id: 'sec-perle', label: 'Perlé' },
  { id: 'sec-hina', label: 'Hina' },
  { id: 'sec-bunto', label: 'Bunto°' },
  { id: 'sec-offcut', label: 'Offcut' },
  { id: 'sec-verrel', label: 'Verrel' },
  { id: 'sec-vell', label: 'Vell' },
  { id: 'sec-vestra', label: 'Vestra' },
] as const;

  const [activeTab, setActiveTab] = useState(0);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [activeRail, setActiveRail] = useState(0);
  const [activeSize, setActiveSize] = useState('M');
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [activeColorIdx, setActiveColorIdx] = useState(0);

  const ctrlRef = useRef({
    target: 0,
    pos: 0,
    reduced: false,
    rollColor: (_txt: string) => {},
  });

  useEffect(() => {
    const btn = tabRefs.current[activeTab];
    const pill = pillRef.current;
    if (btn && pill) {
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translateX(${btn.offsetLeft}px)`;
    }
  }, [activeTab]);

  useEffect(() => {
    const root = rootRef.current;
    const roomEl = roomRef.current;
    const ghostEl = ghostRef.current;
    const stage = stageRef.current;
    const mCur = mCurRef.current;
    const mNext = mNextRef.current;
    const mGrid = mGridRef.current;
    const mScan = mScanRef.current;
    const curEl = curRef.current;
    if (!root || !roomEl || !ghostEl || !stage || !mCur || !mNext || !mGrid || !mScan || !curEl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    ctrlRef.current.reduced = reduced;

    const ghostLetters = Array.from(ghostEl.querySelectorAll('span'));
    mCur.style.opacity = '0';
    if (buyNameLnRef.current && !buyNameLnRef.current.firstChild) {
      buyNameLnRef.current.innerHTML = '<span>Basic T-shirt</span>';
    }
    if (buyPriceLnRef.current && !buyPriceLnRef.current.firstChild) {
      buyPriceLnRef.current.innerHTML = '<span>$45</span>';
    }
    if (buyColorLnRef.current && !buyColorLnRef.current.firstChild) {
      buyColorLnRef.current.innerHTML = '<span>Color · White</span>';
    }

    let W = root.clientWidth;
    let H = root.clientHeight;
    let XS: number[] = [];

    function measure() {
      if (!root) return;
      W = root.clientWidth || window.innerWidth;
      H = root.clientHeight || window.innerHeight;
      const phone = window.innerWidth <= 767;
      const cw = phone ? Math.min(W * 0.3, 170) : Math.min(W * 0.148, H * 0.33);
      root.style.setProperty('--CW', `${cw}px`);
      const tbl = phone ? [0, 0.36, 0.5, 0.56, 0.6, 0.62] : [0, 0.215, 0.345, 0.432, 0.49, 0.52];
      XS = tbl.map((v) => v * W);
    }
    measure();

    const onResize = () => {
      measure();
      const btn = tabRefs.current[activeTab];
      if (btn && pillRef.current) {
        pillRef.current.style.width = `${btn.offsetWidth}px`;
        pillRef.current.style.transform = `translateX(${btn.offsetLeft}px)`;
      }
    };
    window.addEventListener('resize', onResize);

    function xAt(a: number) {
      const c = Math.max(0, Math.min(5, a));
      const lo = Math.floor(c);
      const hi = Math.min(5, lo + 1);
      return XS[lo] + (XS[hi] - XS[lo]) * (c - lo);
    }

    let dragging = false;
    let p0 = 0;
    let downX = 0;
    let downY = 0;
    let vel = 0;
    let lastX = 0;
    let lastT = 0;
    let intro = reduced ? 1 : 0;
    let curOutfit = -1;
    let scanAnims: Animation[] = [];
    let scanGen = 0;
    let ptrX = 0;
    let ptrY = 0;
    let sx = 0;
    let sy = 0;
    let curX = 0;
    let curY = 0;
    let curTx = 0;
    let curTy = 0;
    let curShown = false;
    let wheelAcc = 0;
    let wheelLock = 0;

    function rollLine(ln: HTMLDivElement | null, txt: string) {
      if (!ln) return;
      if (reduced) {
        ln.innerHTML = `<span>${txt}</span>`;
        return;
      }
      const prev = ln.querySelector<HTMLSpanElement>('span:not(.old)');
      if (prev && prev.textContent === txt) return;
      ln.querySelectorAll('span.old').forEach((s) => s.remove());
      const next = document.createElement('span');
      next.textContent = txt;
      if (prev) {
        prev.classList.add('old');
        ln.appendChild(next);
        const a1 = prev.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }], {
          duration: 620,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'forwards',
        });
        next.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], {
          duration: 620,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'forwards',
        });
        a1.finished
          .then(() => prev.remove())
          .catch(() => {});
      } else {
        ln.appendChild(next);
      }
    }

    ctrlRef.current.rollColor = (txt: string) => rollLine(buyColorLnRef.current, txt);

    function updateBuy(item: VirtualFitItem) {
      if (buyThumbRef.current) {
        buyThumbRef.current.style.backgroundPosition = `${item.g[0]}% ${item.g[1]}%`;
        if (!reduced) {
          buyThumbRef.current.animate(
            [{ transform: 'translateY(70%) scale(.8)' }, { transform: 'translateY(0) scale(1)' }],
            { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }
          );
        }
      }
      rollLine(buyNameLnRef.current, item.n);
      rollLine(buyPriceLnRef.current, `$${item.p}`);
      rollLine(buyColorLnRef.current, `Color · ${item.c[0][0]}`);
    }

    function cancelScan() {
      scanAnims.forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      scanAnims = [];
    }

    function runTryOn(idx: number) {
      curOutfit = idx;
      const item = VIRTUALFIT_ITEMS[idx];
      setActiveItemIdx(idx);
      setActiveColorIdx(0);
      updateBuy(item);
      cancelScan();

      if (reduced) {
        mCur!.style.backgroundPositionX = `${item.m}%`;
        mCur!.style.opacity = '1';
        return;
      }

      const gen = ++scanGen;
      mNext!.style.backgroundPositionX = `${item.m}%`;
      const ease = 'cubic-bezier(.65,0,.35,1)';

      const aClip = mNext!.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], {
        duration: 950,
        easing: ease,
        fill: 'forwards',
      });
      const aGrid = mGrid!.animate(
        [
          { clipPath: 'inset(0 0 100% 0)', offset: 0 },
          { clipPath: 'inset(0 0 0% 0)', offset: 0.5 },
          { clipPath: 'inset(100% 0 0 0)', offset: 1 },
        ],
        { duration: 1092, easing: ease, fill: 'forwards' }
      );
      const aScan = mScan!.animate(
        [
          { top: '0%', transform: 'scaleX(.2)', opacity: 0, offset: 0 },
          { top: '6%', transform: 'scaleX(1)', opacity: 1, offset: 0.08 },
          { top: '94%', transform: 'scaleX(1)', opacity: 1, offset: 0.92 },
          { top: '100%', transform: 'scaleX(.2)', opacity: 0, offset: 1 },
        ],
        { duration: 1092, easing: ease, fill: 'forwards' }
      );
      const aSettle = mNext!.animate([{ transform: 'scale(1.012)' }, { transform: 'scale(1)' }], {
        duration: 1250,
        easing: 'ease-out',
        fill: 'forwards',
      });

      scanAnims = [aClip, aGrid, aScan, aSettle];
      aClip.finished
        .then(() => {
          if (gen !== scanGen) return;
          mCur!.style.backgroundPositionX = `${item.m}%`;
          mCur!.style.opacity = '1';
          cancelScan();
        })
        .catch(() => {});
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      p0 = ctrlRef.current.pos;
      downX = lastX = e.clientX;
      downY = e.clientY;
      lastT = performance.now();
      vel = 0;
      stage.setPointerCapture(e.pointerId);
      if (fine) {
        curEl.classList.add('is-down', 'is-drag');
        curEl.classList.remove('is-try');
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - downX;
      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        vel = (e.clientX - lastX) / dt;
        lastX = e.clientX;
        lastT = now;
      }
      ctrlRef.current.pos = p0 - dx / (XS[1] || 200);
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch {}
      if (fine) curEl.classList.remove('is-down');
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 6) {
        const cardEl = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('#sec-virtualfit .card');
        if (cardEl && cardEl.dataset.idx !== undefined) {
          const idx = Number(cardEl.dataset.idx);
          const u = (((idx - ctrlRef.current.pos + 5) % 10) + 10) % 10 - 5;
          ctrlRef.current.target = Math.round(ctrlRef.current.pos + u);
          if (reduced) ctrlRef.current.pos = ctrlRef.current.target;
          return;
        }
      }
      ctrlRef.current.target = Math.round(ctrlRef.current.pos - vel * 3.2);
      if (reduced) ctrlRef.current.pos = ctrlRef.current.target;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        e.preventDefault();
        const now = performance.now();
        if (now < wheelLock) return;
        wheelAcc += e.deltaX;
        if (Math.abs(wheelAcc) >= 60) {
          ctrlRef.current.target += wheelAcc > 0 ? 1 : -1;
          if (reduced) ctrlRef.current.pos = ctrlRef.current.target;
          wheelAcc = 0;
          wheelLock = now + 260;
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (document.activeElement?.closest('#sec-runway')) return;
      const r = root.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.35) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        ctrlRef.current.target++;
        if (reduced) ctrlRef.current.pos = ctrlRef.current.target;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        ctrlRef.current.target--;
        if (reduced) ctrlRef.current.pos = ctrlRef.current.target;
      }
    };

    const onRootMove = (e: PointerEvent) => {
      if (!fine) return;
      const r = root.getBoundingClientRect();
      ptrX = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      ptrY = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      curTx = e.clientX - r.left;
      curTy = e.clientY - r.top;
      if (!curShown) {
        curX = curTx;
        curY = curTy;
        curShown = true;
        curEl.classList.add('is-on');
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const isBtn = Boolean(el?.closest('#sec-virtualfit button'));
      const isCard = Boolean(el?.closest('#sec-virtualfit .card'));
      curEl.classList.toggle('is-btn', isBtn && !dragging);
      curEl.classList.toggle('is-try', !isBtn && isCard && !dragging);
      curEl.classList.toggle('is-drag', (!isBtn && !isCard) || dragging);
    };

    const onRootLeave = () => {
      curShown = false;
      curEl.classList.remove('is-on');
    };

    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    if (fine) {
      root.addEventListener('pointermove', onRootMove);
      root.addEventListener('pointerleave', onRootLeave);
    }

    let active = true;
    const io = new IntersectionObserver(
      (ents) => {
        active = ents[0].isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(root);

    let rafId = 0;
    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!active && intro >= 1) return;

      const t = now * 0.001;
      if (intro < 1) intro = Math.min(1, intro + 0.012);
      const ie = reduced ? 1 : 1 - Math.pow(1 - intro, 3);

      if (!dragging) {
        ctrlRef.current.pos += reduced
          ? ctrlRef.current.target - ctrlRef.current.pos
          : (ctrlRef.current.target - ctrlRef.current.pos) * 0.11;
      }

      sx += (ptrX - sx) * 0.06;
      sy += (ptrY - sy) * 0.06;

      if (fine && curShown) {
        curX += (curTx - curX) * 0.22;
        curY += (curTy - curY) * 0.22;
        curEl.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }

      roomEl.style.transform = `translate3d(${-sx * 22}px, ${-sy * 14}px, 0) scale(${1.08 - 0.03 * ie})`;
      ghostEl.style.transform = `translate(calc(-50% - ${sx * 40}px), ${-sy * 16}px)`;
      ghostLetters.forEach((sp, i) => {
        sp.style.transform = `translateY(${(1 - ie) * (60 + 30 * i)}px)`;
      });

      const pos = ctrlRef.current.pos;
      for (let i = 0; i < 10; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const seed = i * 1.37 + 0.5;
        const u = (((i - pos + 5) % 10) + 10) % 10 - 5;
        const a = Math.abs(u);
        const sg = u < 0 ? -1 : u > 0 ? 1 : 0;
        const x = sg * xAt(a) * ie;

        let s: number;
        let z: number;
        let op = 1;
        let ry: number;
        let blur = 0;
        if (a < 1) {
          s = 0.55 + 0.45 * a;
          z = -260 * (1 - a);
          op = a;
          ry = -sg * 16 * a;
        } else {
          s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15));
          z = -110 * (a - 1);
          ry = -sg * (16 + 9 * Math.min(2, a - 1));
          blur = Math.max(0, a - 1.6) * 2.4;
        }
        if (a > 3.4) op = Math.max(0, 1 - (a - 3.4) / 0.8);
        ry += sx * 10;
        const bob = reduced ? 0 : Math.sin(t * 1.1 + seed) * H * 0.006 * Math.min(1, a);
        const y = bob - (1 - s) * H * 0.04;
        const finalOp = op * ie;

        el.style.transform = `translate(${x}px, ${y}px) perspective(1300px) translateZ(${z}px) rotateY(${ry}deg) rotateX(${-sy * 6}deg) scale(${s * (0.6 + 0.4 * ie)})`;
        el.style.opacity = finalOp.toFixed(3);
        el.style.visibility = finalOp < 0.01 ? 'hidden' : 'visible';
        el.style.zIndex = String(a < 1 ? 1 : Math.round(100 - 10 * a));
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
      }

      if (!dragging && Math.abs(ctrlRef.current.target - pos) < 0.02) {
        const idx = ((Math.round(ctrlRef.current.target) % 5) + 5) % 5;
        if (idx !== curOutfit) runTryOn(idx);
      }
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      cancelScan();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('wheel', onWheel);
      if (fine) {
        root.removeEventListener('pointermove', onRootMove);
        root.removeEventListener('pointerleave', onRootLeave);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepBy = (delta: number) => {
    ctrlRef.current.target += delta;
    if (ctrlRef.current.reduced) ctrlRef.current.pos = ctrlRef.current.target;
  };

  const activeItem = VIRTUALFIT_ITEMS[activeItemIdx];

  return (
    <section id="sec-virtualfit" ref={rootRef} aria-label="VirtualFit Spatial Try-On">
      <div className="room" ref={roomRef} />
      <div className="ghost" ref={ghostRef} aria-hidden="true">
        <span>F</span>
        <span>I</span>
        <span>T</span>
      </div>

      <nav className="vf-site-nav glass" aria-label="All collections">
        <a href="#sec-virtualfit" className="vf-brand">
          VIRTUALFIT
        </a>
        <div className="vf-nav-links">
          {SITE_SECTIONS.map((sec, idx) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className={`vf-nav-link${idx === 0 ? ' is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {sec.label}
            </a>
          ))}
        </div>
        <button
          type="button"
          className="vf-menu-toggle"
          aria-expanded={navMenuOpen}
          onClick={() => setNavMenuOpen((o) => !o)}
        >
          {navMenuOpen ? 'Close' : 'Sections'}
        </button>
      </nav>

      {navMenuOpen && (
        <div className="vf-mobile-drawer glass is-open" aria-label="Mobile sections menu">
          {SITE_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="vf-nav-link"
              onClick={(e) => {
                e.preventDefault();
                setNavMenuOpen(false);
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {sec.label}
            </a>
          ))}
        </div>
      )}

      <div className="tabs glass" role="tablist" aria-label="Categories">
        <div className="pill" ref={pillRef} />
        {VIRTUALFIT_TABS.map((tab, idx) => (
          <button
            key={tab}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            className={activeTab === idx ? 'is-on' : undefined}
            onClick={() => {
              setActiveTab(idx);
              stepBy(5);
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="rail glass" aria-label="Tools">
        {RAIL_TOOLS.map((tool, idx) => (
          <button
            key={tool.id}
            type="button"
            className={activeRail === idx ? 'is-on' : undefined}
            aria-label={tool.label}
            onClick={() => setActiveRail(idx)}
          >
            {tool.icon}
          </button>
        ))}
      </div>

      <div className="stage" ref={stageRef}>
        <div className="arc">
          {Array.from({ length: 10 }, (_, i) => {
            const item = VIRTUALFIT_ITEMS[i % 5];
            return (
              <div
                key={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="card glass"
                data-idx={i}
                onPointerEnter={(e) => {
                  if (ctrlRef.current.reduced) return;
                  const el = e.currentTarget;
                  el.classList.remove('is-sheen');
                  void el.offsetWidth;
                  el.classList.add('is-sheen');
                }}
              >
                <div className="g" style={{ backgroundPosition: `${item.g[0]}% ${item.g[1]}%` }} />
                <div className="nm">{item.n}</div>
                <div className="pr">${item.p}</div>
                <div className="sheen" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="model">
        <div id="mCur" className="fig" ref={mCurRef} />
        <div id="mNext" className="fig" ref={mNextRef} />
        <div className="grid" ref={mGridRef} />
        <div className="scan" ref={mScanRef} />
      </div>

      <button type="button" className="arr prev glass" aria-label="Previous garment" onClick={() => stepBy(-1)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button type="button" className="arr next glass" aria-label="Next garment" onClick={() => stepBy(1)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div className="buy glass">
        <div className="buy-thumb">
          <div className="g" ref={buyThumbRef} style={{ backgroundPosition: `${activeItem.g[0]}% ${activeItem.g[1]}%` }} />
        </div>
        <div className="buy-info">
          <div className="buy-name">
            <div className="ln" ref={buyNameLnRef} />
          </div>
          <div className="buy-price">
            <div className="ln" ref={buyPriceLnRef} />
          </div>
        </div>
        <div className="buy-sizes">
          <span className="buy-lbl">Size</span>
          {VIRTUALFIT_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              className={activeSize === sz ? 'is-on' : undefined}
              onClick={() => setActiveSize(sz)}
            >
              {sz}
            </button>
          ))}
        </div>
        <div className="buy-colors">
          <div className="buy-clbl">
            <div className="ln" ref={buyColorLnRef} />
          </div>
          <div className="dots">
            {activeItem.c.map(([name, hex], cIdx) => (
              <button
                key={name}
                type="button"
                style={{ background: hex }}
                aria-label={name}
                className={activeColorIdx === cIdx ? 'is-on' : undefined}
                onClick={() => {
                  setActiveColorIdx(cIdx);
                  ctrlRef.current.rollColor(`Color · ${name}`);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="cur" ref={curRef} aria-hidden="true">
        <div className="cur-ring" />
        <div className="cur-dot" />
        <span className="cur-txt cur-try">TRY ON</span>
        <span className="cur-txt cur-drag">DRAG</span>
      </div>
    </section>
  );
}
