'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DETAIL_COLS,
  DETAIL_ROWS,
  FABRIC_COLS,
  FABRIC_ROWS,
  HINA_ASSETS,
  HINA_PIECES,
  HINA_TABS,
  hookXToScale,
  railY,
  slotToHookX,
  type HinaPiece,
} from './data';
import './hina.css';

interface PhotoBoxSize {
  w: number;
  h: number;
}

const DESKTOP_BOX: PhotoBoxSize = { w: 270, h: 470 };

function computeSheetLayerStyle(
  sheetUrl: string,
  sheetW: number,
  sheetH: number,
  rx0: number,
  ry0: number,
  rw: number,
  rh: number,
  boxW: number,
  boxH: number
) {
  const s = Math.max(boxW / rw, boxH / rh);
  const ox = (boxW - rw * s) / 2 - rx0 * s;
  const oy = (boxH - rh * s) / 2 - ry0 * s;
  return {
    width: `${boxW}px`,
    height: `${boxH}px`,
    left: '0px',
    top: '0px',
    backgroundImage: `url("${sheetUrl}")`,
    backgroundSize: `${sheetW * s}px ${sheetH * s}px`,
    backgroundPosition: `${ox}px ${oy}px`,
  };
}

export function HinaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<SVGSVGElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const mobileFlowRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const photoBoxRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);

  const garmRefs = useRef<(HTMLDivElement | null)[]>([]);
  const indexRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const viewBtnRef = useRef<HTMLButtonElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [displayIdx, setDisplayIdx] = useState(0);
  const [curIndex, setCurIndex] = useState(0);
  const [isSwapping, setIsSwapping] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailSlow, setDetailSlow] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [hoverPointer, setHoverPointer] = useState<'default' | 'pointer'>('default');
  const [photoBoxSize, setPhotoBoxSize] = useState<PhotoBoxSize>(DESKTOP_BOX);

  // Mutable animation state inside refs to drive smooth 60fps imperative DOM transforms
  const stateRef = useRef({
    cur: 0,
    hoveredSlot: -1,
    detail: false,
    frameScale: 1,
    frameLeft: 0,
    frameTop: 0,
    isPhone: false,
    lastStepTs: 0,
    wheelAcc: 0,
    queuedSteps: [] as number[],
    introStarted: false,
    reducedMotion: false,
    slots: HINA_PIECES.map((_, i) => i),
  });

  const timeoutsRef = useRef<number[]>([]);
  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearPendingTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const layoutGarments = useCallback((overrideSlots?: number[]) => {
    const st = stateRef.current;
    const slots = overrideSlots ?? st.slots;
    const cur = st.cur;

    for (let i = 0; i < HINA_PIECES.length; i++) {
      const el = garmRefs.current[i];
      if (!el) continue;

      const p = HINA_PIECES[i];
      const slot = slots[i];
      const hookLocalX = p.hookX - p.x;
      const isFront = i === cur && Math.abs(slot) < 0.05;

      let X = slotToHookX(slot);
      let S = isFront ? 0.93 : hookXToScale(X);

      let dx = 0;
      let dy = 0;
      let rot = 0;
      let opacity = 1;
      let filter = 'none';

      if (st.detail && !isFront && slot >= 0) {
        X = 352 + (X - 352) * 0.36;
        S = hookXToScale(X);
        opacity = 0.62;
        filter = 'blur(7px) saturate(.55) brightness(1.04)';
      } else if (!st.detail && st.hoveredSlot > 0) {
        if (Math.abs(slot - st.hoveredSlot) < 0.1) {
          dx = 38 * S;
          dy = 6;
          rot = -6;
          S = S * 1.035;
        } else if (slot > st.hoveredSlot) {
          dx = 18 * S;
        }
      }

      if (slot < -0.2) {
        opacity = 0;
      }

      const tx = X - hookLocalX + dx;
      const ty = railY(X) - 9 * S + dy;

      el.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rot}deg) scale(${S.toFixed(4)})`;
      el.style.opacity = String(opacity);
      el.style.filter = filter;
      el.style.zIndex = String(slot < -0.2 ? 120 : Math.round(100 - slot));
    }

    if (floorShadowRef.current) {
      const frontH = HINA_PIECES[cur].h;
      floorShadowRef.current.style.top = `${railY(352) + frontH * 0.93 - 26}px`;
    }
  }, []);

  const recomputeScaleAndLayout = useCallback(() => {
    const sec = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const mobileFlow = mobileFlowRef.current;
    const ui = uiRef.current;
    if (!sec || !stage || !frame || !ui || !mobileFlow) return;

    const vw = window.innerWidth;
    const vh = stage.clientHeight || window.innerHeight;
    const isPhone = vw <= 820;
    const prevPhone = stateRef.current.isPhone;
    stateRef.current.isPhone = isPhone;

    const ns = Math.max(0.62, Math.min(1, vw / 1440));
    sec.style.setProperty('--hina-ns', ns.toFixed(4));

    if (isPhone) {
      const scale = vh / 780;
      const x = Math.min(0, Math.max(vw - 1100 * scale, (vw - 760 * scale) / 2 - 40 * scale));
      const y = -vh / 2 - 20 * scale;
      frame.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      stateRef.current.frameScale = scale;

      if (!prevPhone) {
        if (infoRef.current) mobileFlow.appendChild(infoRef.current);
        if (pagerRef.current) mobileFlow.appendChild(pagerRef.current);
        if (detailPanelRef.current) mobileFlow.appendChild(detailPanelRef.current);
      }
    } else {
      const scale = Math.min(Math.max(vw / 1440, vh / 900), vh / 870, vw / 1380);
      const tx = -720 * scale;
      const ty = -450 * scale;
      frame.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
      stateRef.current.frameScale = scale;

      if (prevPhone) {
        if (infoRef.current && pagerRef.current && detailPanelRef.current) {
          ui.insertBefore(infoRef.current, ui.firstChild);
          ui.appendChild(pagerRef.current);
          ui.appendChild(detailPanelRef.current);
        }
      }
    }

    const rect = frame.getBoundingClientRect();
    stateRef.current.frameLeft = rect.left;
    stateRef.current.frameTop = rect.top;

    if (photoBoxRef.current) {
      if (isPhone) {
        const bRect = photoBoxRef.current.getBoundingClientRect();
        if (bRect.width > 0 && bRect.height > 0) {
          setPhotoBoxSize({ w: bRect.width, h: bRect.height });
        }
      } else {
        setPhotoBoxSize(DESKTOP_BOX);
      }
    }
  }, []);

  const triggerTextSwap = useCallback((nextIdx: number) => {
    setCurIndex(nextIdx);
    if (stateRef.current.reducedMotion) {
      setDisplayIdx(nextIdx);
      return;
    }
    setIsSwapping(true);
    addTimer(() => {
      setDisplayIdx(nextIdx);
      setIsSwapping(false);
    }, 140);
  }, [addTimer]);

  const stepNext = useCallback(() => {
    const now = performance.now();
    if (now - stateRef.current.lastStepTs < 95) return;
    stateRef.current.lastStepTs = now;

    const st = stateRef.current;
    const prevFront = st.cur;
    const nextFront = (prevFront + 1) % HINA_PIECES.length;
    st.cur = nextFront;
    st.hoveredSlot = -1;

    const newSlots = HINA_PIECES.map((_, i) => {
      if (i === prevFront) return -1.3;
      return (i - nextFront + HINA_PIECES.length) % HINA_PIECES.length;
    });
    st.slots = newSlots;
    layoutGarments(newSlots);
    triggerTextSwap(nextFront);

    addTimer(() => {
      const el = garmRefs.current[prevFront];
      if (!el) return;
      el.style.transition = 'none';
      stateRef.current.slots[prevFront] = 11;
      layoutGarments();
      void el.offsetWidth;
      el.style.transition = '';
    }, 360);
  }, [addTimer, layoutGarments, triggerTextSwap]);

  const stepPrev = useCallback(() => {
    const now = performance.now();
    if (now - stateRef.current.lastStepTs < 95) return;
    stateRef.current.lastStepTs = now;

    const st = stateRef.current;
    const incoming = (st.cur - 1 + HINA_PIECES.length) % HINA_PIECES.length;
    const incomingEl = garmRefs.current[incoming];

    st.hoveredSlot = -1;
    if (incomingEl) {
      incomingEl.style.transition = 'none';
      const prepSlots = [...st.slots];
      prepSlots[incoming] = -1.3;
      layoutGarments(prepSlots);
      incomingEl.style.zIndex = '120';
      void incomingEl.offsetWidth;
      incomingEl.style.transition = '';
    }

    st.cur = incoming;
    const targetSlots = HINA_PIECES.map(
      (_, i) => (i - incoming + HINA_PIECES.length) % HINA_PIECES.length
    );
    st.slots = targetSlots;

    requestAnimationFrame(() => {
      layoutGarments(targetSlots);
      triggerTextSwap(incoming);
    });
  }, [layoutGarments, triggerTextSwap]);

  const toggleDetail = useCallback(
    (force?: boolean) => {
      const next = force ?? !stateRef.current.detail;
      stateRef.current.detail = next;
      stateRef.current.hoveredSlot = -1;
      setIsDetailOpen(next);
      setDetailSlow(true);
      if (next) setActiveTab(0);

      layoutGarments();

      addTimer(() => {
        setDetailSlow(false);
        if (stateRef.current.isPhone && next && detailPanelRef.current) {
          detailPanelRef.current.scrollIntoView({
            behavior: stateRef.current.reducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }, 760);

      addTimer(() => {
        if (photoBoxRef.current && stateRef.current.isPhone) {
          const bRect = photoBoxRef.current.getBoundingClientRect();
          if (bRect.width > 0 && bRect.height > 0) {
            setPhotoBoxSize({ w: bRect.width, h: bRect.height });
          }
        }
      }, 50);
    },
    [addTimer, layoutGarments]
  );

  // Pointer hit-testing in 1440x900 frame coordinates
  const hitTestFramePoint = useCallback((clientX: number, clientY: number) => {
    const frame = frameRef.current;
    if (!frame) return { zone: 'none' as const, slot: -1 };

    const rect = frame.getBoundingClientRect();
    const scale = stateRef.current.frameScale || 1;
    const fx = (clientX - rect.left) / scale;
    const fy = (clientY - rect.top) / scale;

    const cur = stateRef.current.cur;
    const fp = HINA_PIECES[cur];
    const fS = 0.93;
    const fHook = 352;
    const fLeft = fHook - (fp.hookX - fp.x) * fS;
    const fRight = fHook + (fp.x + fp.w - fp.hookX) * fS;
    const fTop = railY(fHook) - 9 * fS;
    const fBottom = fTop + fp.h * fS;

    if (fx >= fLeft + 30 && fx <= fRight - 20 && fy >= fTop + 60 && fy <= fBottom) {
      return { zone: 'front' as const, slot: 0 };
    }

    if (fx > fRight - 20) {
      for (let slot = 1; slot <= 11; slot++) {
        const idx = (cur + slot) % HINA_PIECES.length;
        const p = HINA_PIECES[idx];
        const X = slotToHookX(slot);
        const S = hookXToScale(X);
        const right = X + (p.x + p.w - p.hookX) * S;
        const top = railY(X) - 9 * S;
        const bottom = top + p.h * S;

        if (fx <= right - 6) {
          if (fy >= top + 40 && fy <= bottom - 10) {
            return { zone: 'rail' as const, slot };
          }
          break;
        }
      }
    }

    return { zone: 'none' as const, slot: -1 };
  }, []);

  const handleStageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (stateRef.current.detail) {
        setHoverPointer('default');
        return;
      }
      if (!window.matchMedia('(hover: hover)').matches) return;

      const hit = hitTestFramePoint(e.clientX, e.clientY);
      if (hit.zone === 'front') {
        if (stateRef.current.hoveredSlot !== -1) {
          stateRef.current.hoveredSlot = -1;
          layoutGarments();
        }
        setHoverPointer('pointer');
      } else if (hit.zone === 'rail') {
        if (stateRef.current.hoveredSlot !== hit.slot) {
          stateRef.current.hoveredSlot = hit.slot;
          layoutGarments();
        }
        setHoverPointer('pointer');
      } else {
        if (stateRef.current.hoveredSlot !== -1) {
          stateRef.current.hoveredSlot = -1;
          layoutGarments();
        }
        setHoverPointer('default');
      }
    },
    [hitTestFramePoint, layoutGarments]
  );

  const handleStageMouseLeave = useCallback(() => {
    if (stateRef.current.hoveredSlot !== -1) {
      stateRef.current.hoveredSlot = -1;
      layoutGarments();
    }
    setHoverPointer('default');
  }, [layoutGarments]);

  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button, a, .hina-detail-panel')) return;

      const hit = hitTestFramePoint(e.clientX, e.clientY);
      if (hit.zone === 'front') {
        toggleDetail();
        return;
      }
      if (hit.zone === 'rail' && !stateRef.current.detail && hit.slot > 0) {
        stateRef.current.hoveredSlot = hit.slot;
        layoutGarments();
        const count = hit.slot;
        addTimer(() => {
          for (let s = 0; s < count; s++) {
            addTimer(() => {
              stateRef.current.lastStepTs = 0;
              stepNext();
            }, s * 120);
          }
        }, 260);
      }
    },
    [addTimer, hitTestFramePoint, layoutGarments, stepNext, toggleDetail]
  );

  // Touch swipe & wheel handling
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || e.changedTouches.length === 0) return;

      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) stepNext();
        else stepPrev();
      }
    },
    [stepNext, stepPrev]
  );

  // Mount: initial layout, opening Web Animations timeline, resize, wheel, keyboard
  useEffect(() => {
    const sec = sectionRef.current;
    const stage = stageRef.current;
    if (!sec || !stage) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stateRef.current.reducedMotion = rm;

    recomputeScaleAndLayout();
    layoutGarments();

    const runIntro = () => {
      if (stateRef.current.introStarted) return;
      stateRef.current.introStarted = true;
      sec.classList.remove('hina-pre');

      if (rm) return;
      const ease = 'cubic-bezier(.2,.75,.2,1)';

      railRef.current?.animate(
        [
          { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
          { opacity: 1, clipPath: 'inset(0 0 0 0)' },
        ],
        { duration: 1000, delay: 100, easing: ease, fill: 'backwards' }
      );

      garmRefs.current.forEach((el, i) => {
        if (!el) return;
        const slot = (i - stateRef.current.cur + HINA_PIECES.length) % HINA_PIECES.length;
        el.animate(
          [
            { opacity: 0, translate: '0 -14px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 900, delay: 250 + slot * 35, easing: ease, fill: 'backwards' }
        );
      });

      const revealLines = sec.querySelectorAll<HTMLElement>('.hina-reveal > *');
      revealLines.forEach((line, idx) => {
        line.animate(
          [
            { opacity: 0, transform: 'translateY(105%)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 1000, delay: 650 + idx * 70, easing: ease, fill: 'backwards' }
        );
      });

      [
        indexRef.current,
        ruleRef.current,
        viewBtnRef.current,
        pagerRef.current,
        footerRef.current,
        hintRef.current,
      ].forEach((el, idx) => {
        el?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 900,
          delay: 900 + idx * 70,
          easing: ease,
          fill: 'backwards',
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runIntro();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(sec);

    // 4-second failsafe removes .pre regardless
    const failsafeId = window.setTimeout(() => {
      sec.classList.remove('hina-pre');
    }, 4000);

    const onResize = () => {
      recomputeScaleAndLayout();
      layoutGarments();
    };

    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.isPhone) return;
      // Allow horizontal wheel or Shift+wheel (and detail view) to scrub the rail without trapping vertical page scroll
      const useHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!useHorizontal && !e.shiftKey && !stateRef.current.detail) return;
      e.preventDefault();
      stateRef.current.wheelAcc += e.deltaY + e.deltaX;
      if (stateRef.current.wheelAcc >= 40) {
        stateRef.current.wheelAcc = 0;
        stepNext();
      } else if (stateRef.current.wheelAcc <= -40) {
        stateRef.current.wheelAcc = 0;
        stepPrev();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const rect = sec.getBoundingClientRect();
      const inView =
        stateRef.current.detail ||
        (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5);
      if (!inView) return;

      if (e.key === 'Escape' && stateRef.current.detail) {
        toggleDetail(false);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepPrev();
      }
    };

    window.addEventListener('resize', onResize);
    stage.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafeId);
      window.removeEventListener('resize', onResize);
      stage.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      clearPendingTimers();
    };
  }, [clearPendingTimers, layoutGarments, recomputeScaleAndLayout, stepNext, stepPrev, toggleDetail]);

  const activePiece: HinaPiece = HINA_PIECES[displayIdx];
  const countLabel = `${String(curIndex + 1).padStart(2, '0')} / 12`;
  const displayCountLabel = `${String(displayIdx + 1).padStart(2, '0')} / 12`;
  const indexNumLabel = String(curIndex + 1).padStart(2, '0');
  const activeTabInfo = HINA_TABS[activeTab];

  // Detail tab layer styles for active piece and box size
  const tabLayerStyles = useMemo(() => {
    const bw = photoBoxSize.w;
    const bh = photoBoxSize.h;
    const p = HINA_PIECES[displayIdx];

    if (displayIdx === 0) {
      // Piece 1: Smock-dress detail sheet 2048x2048
      const sBack = bw / 990;
      const cellH = 990 * sBack;
      const backStyle = {
        width: `${bw}px`,
        height: `${cellH}px`,
        left: '0px',
        top: `${(bh - cellH) / 2}px`,
        backgroundImage: `url("${HINA_ASSETS.smockDetail}")`,
        backgroundSize: `${2048 * sBack}px ${2048 * sBack}px`,
        backgroundPosition: `${-6 * sBack}px ${-6 * sBack}px`,
      };
      const fabricStyle = computeSheetLayerStyle(
        HINA_ASSETS.smockDetail,
        2048,
        2048,
        6,
        1047,
        995,
        995,
        bw,
        bh
      );
      const detailStyle = computeSheetLayerStyle(
        HINA_ASSETS.smockDetail,
        2048,
        2048,
        1047,
        6,
        995,
        995,
        bw,
        bh
      );
      return [backStyle, fabricStyle, detailStyle] as const;
    }

    // Pieces 2-12: Hanger sprite + fabric sheet + detail sheet
    const sContain = Math.min((bw * 0.9) / p.w, (bh * 0.88) / p.h);
    const spriteW = p.w * sContain;
    const spriteH = p.h * sContain;
    const hangerStyle = {
      width: `${spriteW}px`,
      height: `${spriteH}px`,
      left: `${(bw - spriteW) / 2}px`,
      top: `${(bh - spriteH) / 2}px`,
      backgroundImage: `url("${HINA_ASSETS.sprite}")`,
      backgroundSize: `${3312 * sContain}px ${2480 * sContain}px`,
      backgroundPosition: `${-p.x * sContain}px ${-p.y * sContain}px`,
    };

    const col = displayIdx % 4;
    const row = Math.floor(displayIdx / 4);

    const [fx0, fx1] = FABRIC_COLS[col];
    const [fy0, fy1] = FABRIC_ROWS[row];
    const fabricStyle = computeSheetLayerStyle(
      HINA_ASSETS.fabric,
      3312,
      2480,
      fx0 + 6,
      fy0 + 6,
      fx1 - fx0 - 12,
      fy1 - fy0 - 12,
      bw,
      bh
    );

    const [dx0, dx1] = DETAIL_COLS[col];
    const [dy0, dy1] = DETAIL_ROWS[row];
    const detailStyle = computeSheetLayerStyle(
      HINA_ASSETS.detail,
      3312,
      2480,
      dx0 + 6,
      dy0 + 6,
      dx1 - dx0 - 12,
      dy1 - dy0 - 12,
      bw,
      bh
    );

    return [hangerStyle, fabricStyle, detailStyle] as const;
  }, [displayIdx, photoBoxSize.h, photoBoxSize.w]);

  const scrollThumbTop = activeTab === 0 ? 0 : activeTab === 1 ? 200 : 400;

  return (
    <section
      id="sec-hina"
      ref={sectionRef}
      className={`hina-pre${isDetailOpen ? ' detail' : ''}${detailSlow ? ' detail-slow' : ''}`}
      aria-label="HINA — Little Wardrobe"
    >
      <div className="hina-wall" aria-hidden="true" />

      <div
        className="hina-stage"
        ref={stageRef}
        style={{ cursor: hoverPointer }}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="hina-frame" ref={frameRef}>
          <svg
            ref={railRef}
            className="hina-rail"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hina-rail-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#F3F1F5" />
                <stop offset="100%" stopColor="#C9C5D0" />
              </linearGradient>
            </defs>
            <polygon
              points="250,-55.28 1062,471.61 1065,477.01 250,-37.28"
              fill="url(#hina-rail-grad)"
            />
          </svg>

          <div className="hina-floor-shadow" ref={floorShadowRef} aria-hidden="true" />

          {HINA_PIECES.map((piece, i) => (
            <div
              key={piece.id}
              ref={(el) => {
                garmRefs.current[i] = el;
              }}
              className="hina-garm"
              style={{
                width: `${piece.w}px`,
                height: `${piece.h}px`,
                backgroundImage: `url("${HINA_ASSETS.sprite}")`,
                backgroundPosition: `${-piece.x}px ${-piece.y}px`,
                transformOrigin: `${piece.hookX - piece.x}px 0px`,
              }}
              aria-hidden="true"
            />
          ))}

          <div className={`hina-ui${isSwapping ? ' is-swapping' : ''}`} ref={uiRef}>
            <div className="hina-info" ref={infoRef}>
              <div className="hina-reveal">
                <div className="hina-counter hina-swap">{displayCountLabel}</div>
              </div>
              <h2 className="hina-title">
                <span className="hina-reveal" style={{ display: 'block' }}>
                  <span className="hina-title-line hina-swap">{activePiece.title1}</span>
                </span>
                <span className="hina-reveal" style={{ display: 'block' }}>
                  <span className="hina-title-line hina-swap">{activePiece.title2}</span>
                </span>
              </h2>
              <div className="hina-rule" ref={ruleRef} />
              <p className="hina-desc">
                <span className="hina-reveal" style={{ display: 'block' }}>
                  <span className="hina-desc-line hina-swap">{activePiece.desc1}</span>
                </span>
                <span className="hina-reveal" style={{ display: 'block' }}>
                  <span className="hina-desc-line hina-swap">{activePiece.desc2}</span>
                </span>
              </p>
              <div className="hina-specs">
                <div className="hina-reveal">
                  <div className="hina-spec-row">
                    <span className="hina-spec-label">MATERIAL</span>
                    <span className="hina-spec-val hina-swap">{activePiece.material}</span>
                  </div>
                </div>
                <div className="hina-reveal">
                  <div className="hina-spec-row">
                    <span className="hina-spec-label">COLOUR</span>
                    <span className="hina-spec-val hina-swap">{activePiece.colour}</span>
                  </div>
                </div>
                <div className="hina-reveal">
                  <div className="hina-spec-row">
                    <span className="hina-spec-label">SIZE</span>
                    <span className="hina-spec-val hina-swap">{activePiece.size}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="hina-view-btn"
                ref={viewBtnRef}
                onClick={() => toggleDetail(true)}
              >
                VIEW DETAILS
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                  <path
                    d="M1 9L9 1M9 1H3M9 1V7"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </button>
            </div>

            <div className="hina-pager" ref={pagerRef}>
              <button
                type="button"
                className="hina-pager-btn"
                onClick={stepPrev}
                aria-label="Previous piece"
              >
                <svg width="36" height="12" viewBox="0 0 36 12" fill="none" aria-hidden="true">
                  <path d="M35 6H2M2 6L7 1M2 6L7 11" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>
              <span className="hina-pager-count hina-swap">{displayCountLabel}</span>
              <button
                type="button"
                className="hina-pager-btn"
                onClick={stepNext}
                aria-label="Next piece"
              >
                <svg width="36" height="12" viewBox="0 0 36 12" fill="none" aria-hidden="true">
                  <path d="M1 6H34M34 6L29 1M34 6L29 11" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>
            </div>

            <div className="hina-index" ref={indexRef} aria-hidden="true">
              <span>{indexNumLabel}</span>
              <div className="hina-index-track">
                <div
                  className="hina-index-fill"
                  style={{ transform: `scaleY(${(curIndex + 1) / HINA_PIECES.length})` }}
                />
              </div>
              <span className="hina-index-total">12</span>
            </div>

            <div className="hina-footer" ref={footerRef}>
              HINA · LITTLE WARDROBE | 07
            </div>

            <div className="hina-hint" ref={hintRef} aria-hidden="true">
              CLICK TO PEEK
              <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
                <path
                  d="M1 5H19M1 5L4.5 1.5M1 5L4.5 8.5M19 5L15.5 1.5M19 5L15.5 8.5"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
              </svg>
              CLICK AGAIN TO FOLLOW
            </div>

            <div
              className="hina-detail-panel"
              ref={detailPanelRef}
              aria-hidden={!isDetailOpen}
              aria-label={`Details for ${activePiece.title1} ${activePiece.title2}`}
            >
              <button
                type="button"
                className="hina-back-btn"
                onClick={() => toggleDetail(false)}
              >
                BACK TO COLLECTION
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true">
                  <path d="M1 1L8 8M8 1L1 8" stroke="currentColor" strokeWidth="1" />
                </svg>
              </button>

              <div className="hina-detail-meta">
                <span>{activeTabInfo.heading}</span>
                <span>{activeTabInfo.count}</span>
              </div>

              <div className="hina-tabs" role="tablist" aria-label="Garment photo views">
                {HINA_TABS.map((tab, idx) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === idx}
                    className={`hina-tab${activeTab === idx ? ' is-active' : ''}`}
                    onClick={() => setActiveTab(idx)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="hina-photo-box" ref={photoBoxRef}>
                {tabLayerStyles.map((layerStyle, idx) => (
                  <div
                    key={HINA_TABS[idx].key}
                    className={`hina-photo-layer${activeTab === idx ? ' is-active' : ''}`}
                  >
                    <div className="hina-photo-sprite" style={layerStyle} />
                  </div>
                ))}
              </div>

              <p className="hina-caption">{activeTabInfo.caption}</p>

              <div className="hina-scroll-track" aria-hidden="true">
                <div className="hina-scroll-thumb" style={{ top: `${scrollThumbTop}px` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hina-mobile-flow" ref={mobileFlowRef} />
    </section>
  );
}
