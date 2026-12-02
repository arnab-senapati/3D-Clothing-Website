'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OFFCUT_MARQUEE_TERMS,
  OFFCUT_PRODUCTS,
  getOffcutPaintStyle,
} from './data';
import './offcut.css';

const N = 10;
const SLOT = 108;
const OPEN_GAP = 86;
const CX = 750;
const EASE = 'cubic-bezier(.2,.8,.2,1)';

declare global {
  interface Window {
    __closet?: {
      openG: (k: number) => void;
      step: (d: number) => void;
      closeG: () => void;
      setHov: (k: number) => void;
    };
  }
}

function paintElement(el: HTMLElement | null, k: number) {
  if (!el) return;
  const ew = el.offsetWidth;
  const eh = el.offsetHeight;
  const s = getOffcutPaintStyle(k, ew, eh);
  el.style.backgroundImage = s.backgroundImage;
  el.style.backgroundSize = s.backgroundSize;
  el.style.backgroundPosition = s.backgroundPosition;
  el.style.clipPath = s.clipPath;
}

export function OffcutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const gRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gImgRefs = useRef<(HTMLElement | null)[]>([]);
  const capRef = useRef<HTMLDivElement>(null);
  const capNameRef = useRef<HTMLElement>(null);
  const capPriceRef = useRef<HTMLSpanElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const big2Ref = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [detailK, setDetailK] = useState(0);

  const stateRef = useRef({
    hov: -1,
    open: -1,
  });

  const closeTimerRef = useRef<number | null>(null);

  const fitArtboard = useCallback(() => {
    const sec = sectionRef.current;
    const art = artRef.current;
    if (!sec || !art) return;
    const w = sec.clientWidth || window.innerWidth;
    const h = sec.clientHeight || window.innerHeight;
    const k = Math.min(w / 1500, h / 1000);
    const left = (w - 1500 * k) / 2;
    const top = (h - 1000 * k) / 2;
    art.style.transform = `scale(${k})`;
    art.style.left = `${left}px`;
    art.style.top = `${top}px`;
  }, []);

  const layout = useCallback(() => {
    const hov = stateRef.current.hov;
    let facedLeft = '';

    for (let k = 0; k < N; k++) {
      const g = gRefs.current[k];
      if (!g) continue;
      let x = CX + (k - (N - 1) / 2) * SLOT;
      if (hov >= 0 && k !== hov) {
        x += Math.sign(k - hov) * OPEN_GAP;
      }
      const leftPx = `${x}px`;
      g.style.left = leftPx;
      g.classList.toggle('face', k === hov);
      if (k === hov) facedLeft = leftPx;
    }

    const cap = capRef.current;
    if (cap) {
      if (hov >= 0) {
        cap.style.left = facedLeft;
        if (capNameRef.current) capNameRef.current.textContent = OFFCUT_PRODUCTS[hov].name;
        if (capPriceRef.current) capPriceRef.current.textContent = OFFCUT_PRODUCTS[hov].price;
        cap.classList.add('on');
      } else {
        cap.classList.remove('on');
      }
    }
  }, []);

  const openG = useCallback(
    (k: number) => {
      if (stateRef.current.open >= 0) return;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      stateRef.current.open = k;
      stateRef.current.hov = k;
      layout();

      const gEl = gRefs.current[k];
      const gx = gEl ? parseFloat(gEl.style.left) : CX + (k - (N - 1) / 2) * SLOT;

      const big = bigRef.current;
      if (big) {
        big.getAnimations().forEach((a) => a.cancel());
        paintElement(big, k);
        big.style.opacity = '1';
        big.animate(
          [
            { transform: `translate(${gx - CX}px, -8px) scale(.61)`, opacity: 1 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 750, easing: EASE, fill: 'forwards' }
        );
      }

      if (gEl) gEl.style.visibility = 'hidden';
      setDetailK(k);
      setIsOpen(true);
    },
    [layout]
  );

  const step = useCallback(
    (d: number) => {
      const from = stateRef.current.open;
      if (from < 0) return;

      const next = (from + d + N) % N;
      stateRef.current.open = next;
      stateRef.current.hov = next;
      setDetailK(next);

      const fromEl = gRefs.current[from];
      const nextEl = gRefs.current[next];
      if (fromEl) fromEl.style.visibility = '';
      if (nextEl) nextEl.style.visibility = 'hidden';
      layout();

      const big2 = big2Ref.current;
      if (big2) {
        big2.getAnimations().forEach((a) => a.cancel());
        paintElement(big2, from);
        big2.animate(
          [
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
            { transform: `translateX(${-d * 120}px) scale(.94)`, opacity: 0, filter: 'blur(6px)' },
          ],
          { duration: 600, easing: EASE }
        );
      }

      const big = bigRef.current;
      if (big) {
        big.getAnimations().forEach((a) => a.cancel());
        paintElement(big, next);
        big.animate(
          [
            { transform: `translateX(${d * 120}px) scale(.94)`, opacity: 0, filter: 'blur(6px)' },
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
          ],
          { duration: 600, easing: EASE, fill: 'forwards' }
        );
      }
    },
    [layout]
  );

  const closeG = useCallback(() => {
    const k = stateRef.current.open;
    if (k < 0) return;

    const gEl = gRefs.current[k];
    const gx = gEl ? parseFloat(gEl.style.left) : CX + (k - (N - 1) / 2) * SLOT;
    const big = bigRef.current;

    if (big) {
      big.getAnimations().forEach((a) => a.cancel());
      big.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${gx - CX}px, -8px) scale(.61)`, opacity: 1 },
        ],
        { duration: 650, easing: EASE, fill: 'forwards' }
      );
    }

    setIsOpen(false);
    closeTimerRef.current = window.setTimeout(() => {
      if (gEl) gEl.style.visibility = '';
      if (big) {
        big.getAnimations().forEach((a) => a.cancel());
        big.style.opacity = '0';
      }
      stateRef.current.open = -1;
      stateRef.current.hov = -1;
      layout();
    }, 650);
  }, [layout]);

  const setHov = useCallback(
    (k: number) => {
      stateRef.current.hov = k;
      layout();
    },
    [layout]
  );

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    fitArtboard();
    for (let k = 0; k < N; k++) {
      paintElement(gImgRefs.current[k], k);
    }
    layout();

    window.__closet = { openG, step, closeG, setHov };

    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.open >= 0) {
        if (e.key === 'ArrowRight') step(1);
        else if (e.key === 'ArrowLeft') step(-1);
        else if (e.key === 'Escape') closeG();
        return;
      }

      const rect = sec.getBoundingClientRect();
      const inView = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        stateRef.current.hov = Math.min(N - 1, stateRef.current.hov + 1);
        layout();
      } else if (e.key === 'ArrowLeft') {
        if (stateRef.current.hov < 0) stateRef.current.hov = N - 1;
        else stateRef.current.hov = Math.max(0, stateRef.current.hov - 1);
        layout();
      } else if (e.key === 'Enter' && stateRef.current.hov >= 0) {
        openG(stateRef.current.hov);
      }
    };

    window.addEventListener('resize', fitArtboard);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (window.__closet) delete window.__closet;
      window.removeEventListener('resize', fitArtboard);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeG, fitArtboard, layout, openG, setHov, step]);

  const detailItem = OFFCUT_PRODUCTS[detailK];
  const detailNum = `${String(detailK + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;

  return (
    <section
      id="sec-offcut"
      ref={sectionRef}
      className={isOpen ? 'open' : ''}
      aria-label="Offcut"
    >
      <div className="offcut-art" ref={artRef}>
        <div id="offcut-rail" className="offcut-dim" aria-hidden="true" />

        <div
          id="offcut-rack"
          className="offcut-dim"
          onPointerLeave={() => {
            if (stateRef.current.open >= 0) return;
            stateRef.current.hov = -1;
            layout();
          }}
        >
          {OFFCUT_PRODUCTS.map((item, k) => (
            <div
              key={item.k}
              ref={(el) => {
                gRefs.current[k] = el;
              }}
              className="offcut-g"
              onPointerEnter={() => {
                if (stateRef.current.open >= 0) return;
                stateRef.current.hov = k;
                layout();
              }}
              onClick={() => openG(k)}
            >
              <i
                ref={(el) => {
                  gImgRefs.current[k] = el;
                }}
              />
            </div>
          ))}
        </div>

        <div id="offcut-cap" className="offcut-dimmer" ref={capRef}>
          <b ref={capNameRef}>{OFFCUT_PRODUCTS[0].name}</b>
          <span ref={capPriceRef}>{OFFCUT_PRODUCTS[0].price}</span>
        </div>

        <button
          type="button"
          id="offcut-avail"
          className="offcut-pill offcut-ui offcut-dim offcut-dimmer"
        >
          See availability
        </button>

        <div id="offcut-band" className="offcut-dimmer" aria-hidden="true">
          <div className="offcut-band-track">
            {Array.from({ length: 16 }).map((_, rep) =>
              OFFCUT_MARQUEE_TERMS.map((term, ti) => (
                <span key={`${rep}-${ti}`}>{term}</span>
              ))
            )}
          </div>
        </div>

        <div id="offcut-det" aria-hidden={!isOpen}>
          <div className="offcut-hit" onClick={closeG} />
          <div id="offcut-big2" ref={big2Ref} />
          <div id="offcut-big" ref={bigRef} />

          <button
            type="button"
            id="offcut-prev"
            className="offcut-arr"
            aria-label="Previous"
            onClick={() => step(-1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

          <button
            type="button"
            id="offcut-next"
            className="offcut-arr"
            aria-label="Next"
            onClick={() => step(1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div id="offcut-info">
            <div id="offcut-num">{detailNum}</div>
            <div id="offcut-name">{detailItem.name}</div>
            <div id="offcut-price">{detailItem.price}</div>
            <button type="button" className="offcut-pill offcut-ui">
              See availability
            </button>
          </div>

          <button
            type="button"
            id="offcut-close"
            className="offcut-ui"
            onClick={closeG}
          >
            Close
          </button>
        </div>
      </div>
    </section>
  );
}
