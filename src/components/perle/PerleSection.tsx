'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FRONT_BOXES,
  getPerleUrls,
  PERLE_DRESSES,
  PERLE_FLOOR,
  PERLE_HOOK_Y,
  PERLE_RAIL_L,
  PERLE_RAIL_W,
  PERLE_S,
  PERLE_SIZES,
  SIDE_BOXES,
} from './data';
import { cleanSheet } from './sheetCleaner';
import './perle.css';

interface BagItem {
  idx: number;
  size: string;
}

export function PerleSection() {
  const rootRef = useRef<HTMLElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const rackRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const stickerRef = useRef<HTMLButtonElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const hlRef = useRef<HTMLHeadingElement>(null);
  const hitsRef = useRef<HTMLDivElement>(null);
  const dressRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hitRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const photoBoxRef = useRef<HTMLDivElement>(null);
  const pdpCloseRef = useRef<HTMLButtonElement>(null);
  const bagCloseRef = useRef<HTMLButtonElement>(null);

  const [urls] = useState(() => getPerleUrls(false));
  const [introHidden, setIntroHidden] = useState(true);
  const [hovered, setHovered] = useState(-1);
  const [inBagSet, setInBagSet] = useState<Set<number>>(() => new Set());
  const [bag, setBag] = useState<BagItem[]>([]);
  const [modalMode, setModalMode] = useState<'none' | 'pdp' | 'bag'>('none');
  const [openIdx, setOpenIdx] = useState(-1);
  const [viewMode, setViewMode] = useState<'model' | 'hanger'>('model');
  const [selSize, setSelSize] = useState('M');
  const [sizeErr, setSizeErr] = useState(false);
  const [addDone, setAddDone] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  const [capL1, setCapL1] = useState('Find your after-dark slip.');
  const [capL2, setCapL2] = useState('Hover to browse. Click to see it on.');
  const [capSwap, setCapSwap] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const [pdpBoxSize, setPdpBoxSize] = useState<{ w: number; h: number }>({ w: 420, h: 540 });

  const cxRef = useRef<number[]>(new Array(12).fill(0));
  const hoveredRef = useRef(-1);
  const inBagRef = useRef<Set<number>>(new Set());
  const busyRef = useRef(false);
  const reducedRef = useRef(false);
  const noHoverRef = useRef(false);
  const swapTimerRef = useRef(0);
  const toastTimerRef = useRef(0);
  const phoneScrolledRef = useRef(false);
  const idleL2Ref = useRef('Hover to browse. Click to see it on.');

  const kValues = useMemo(
    () => FRONT_BOXES.map(([, , , fh]) => Math.min(1.42, (PERLE_FLOOR - PERLE_HOOK_Y) / (fh * PERLE_S))),
    []
  );

  const setCaption = useCallback((l1: string, l2: string) => {
    setCapSwap(true);
    window.clearTimeout(swapTimerRef.current);
    swapTimerRef.current = window.setTimeout(() => {
      setCapL1(l1);
      setCapL2(l2);
      setCapSwap(false);
    }, 110);
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 2600);
  }, []);

  const place = useCallback(
    (hov: number, bagSet: Set<number>) => {
      const onRail: number[] = [];
      for (let i = 0; i < PERLE_DRESSES.length; i++) {
        if (!bagSet.has(i)) onRail.push(i);
      }
      const n = onRail.length;
      if (!n) {
        hitRefs.current.forEach((h) => {
          if (h) h.style.display = 'none';
        });
        return;
      }
      const hasHov = hov >= 0 && !bagSet.has(hov);
      const fw = hasHov ? FRONT_BOXES[hov][2] : 0;
      const k = hasHov ? kValues[hov] : 1;
      const G = hasHov ? Math.min(fw * PERLE_S * k * 0.8 + 28, PERLE_RAIL_W * 0.42) : 0;
      const otherW = hasHov && n > 1 ? (PERLE_RAIL_W - G) / (n - 1) : PERLE_RAIL_W / n;

      let x = PERLE_RAIL_L;
      onRail.forEach((idx) => {
        const w = hasHov && idx === hov ? G : otherW;
        const cx = x + w * 0.5;
        cxRef.current[idx] = cx;
        const wrap = dressRefs.current[idx];
        const hit = hitRefs.current[idx];
        if (wrap) wrap.style.left = `${cx.toFixed(1)}px`;
        if (hit) {
          hit.style.display = 'block';
          hit.style.left = `${x.toFixed(1)}px`;
          hit.style.width = `${w.toFixed(1)}px`;
        }
        x += w;
      });
      for (let i = 0; i < PERLE_DRESSES.length; i++) {
        const hit = hitRefs.current[i];
        if (bagSet.has(i) && hit) hit.style.display = 'none';
      }
    },
    [kValues]
  );

  const applyHover = useCallback(
    (i: number) => {
      if (i === hoveredRef.current) return;
      hoveredRef.current = i;
      setHovered(i);
      place(i, inBagRef.current);
      const sticker = stickerRef.current;
      if (i >= 0 && !inBagRef.current.has(i)) {
        const fh = FRONT_BOXES[i][3];
        const k = kValues[i];
        if (sticker) {
          sticker.style.left = `${cxRef.current[i].toFixed(1)}px`;
          sticker.style.top = `${(PERLE_HOOK_Y + fh * PERLE_S * k - 18).toFixed(1)}px`;
        }
        const d = PERLE_DRESSES[i];
        setCaption(`${d.name} · $${d.price}`, `${d.color} / XS – XL`);
      } else {
        setCaption('Find your after-dark slip.', idleL2Ref.current);
      }
    },
    [kValues, place, setCaption]
  );

  useEffect(() => {
    const root = rootRef.current;
    const scrim = scrimRef.current;
    const rack = rackRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const cap = capRef.current;
    if (!root || !scrim || !rack || !track || !stage || !cap) return;

    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    noHoverRef.current = window.matchMedia('(hover: none)').matches;
    if (noHoverRef.current) {
      idleL2Ref.current = 'Tap to browse. Tap again to see it on.';
      setCapL2(idleL2Ref.current);
    }

    const smallScreen = window.innerWidth < 820;
    const activeUrls = getPerleUrls(smallScreen);
    root.style.setProperty('--sheet', `url("${activeUrls.frontCut}")`);
    root.style.setProperty('--side', `url("${activeUrls.sideCut}")`);
    scrim.style.setProperty('--sheet', `url("${activeUrls.frontCut}")`);

    const layout = () => {
      const W = root.clientWidth || window.innerWidth;
      const H = root.clientHeight || window.innerHeight;
      if (W >= 820) {
        const cover = Math.max(W / 1440, H / 900);
        const u = 900 * cover - H > 24 * cover ? H / 888 : cover;
        const ox = (W - 1440 * u) / 2;
        const oy = (H - 900 * u) * 0.4;
        rack.style.height = '';
        track.style.width = '';
        track.style.height = '';
        stage.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(${u.toFixed(5)})`;

        const n = Math.max(0.72, Math.min(1.35, Math.min(W / 1440, H / 900)));
        const nx = Math.max(ox, 0);
        root.style.setProperty('--n', n.toFixed(4));
        root.style.setProperty('--nx', `${nx.toFixed(1)}px`);

        cap.style.left = `${(ox + 839 * u).toFixed(1)}px`;
        cap.style.top = `${Math.min(oy + 845 * u, H - 54 * u).toFixed(1)}px`;
        cap.style.transform = `translate(-50%, 0) scale(${u.toFixed(5)})`;
      } else {
        const h0 = Math.min(0.64 * H, 560);
        const u = Math.max(h0 / 684, W / 1148);
        rack.style.height = `${(684 * u).toFixed(1)}px`;
        track.style.width = `${(1440 * u).toFixed(1)}px`;
        track.style.height = `${(684 * u).toFixed(1)}px`;
        stage.style.transform = `translate(0, ${(-200 * u).toFixed(1)}px) scale(${u.toFixed(5)})`;
        if (!phoneScrolledRef.current) {
          phoneScrolledRef.current = true;
          rack.scrollLeft = 292 * u;
        }
      }
    };

    layout();
    place(hoveredRef.current, inBagRef.current);
    window.addEventListener('resize', layout);

    const blobUrls: string[] = [];
    const sheetsReady = Promise.race([
      Promise.all([
        cleanSheet(activeUrls.frontWhite, activeUrls.frontCut, FRONT_BOXES, true)
          .then((u) => {
            if (u.startsWith('blob:')) blobUrls.push(u);
            root.style.setProperty('--sheet', `url("${u}")`);
            scrim.style.setProperty('--sheet', `url("${u}")`);
          })
          .catch(() => {}),
        cleanSheet(activeUrls.sideWhite, activeUrls.sideCut, SIDE_BOXES, false)
          .then((u) => {
            if (u.startsWith('blob:')) blobUrls.push(u);
            root.style.setProperty('--side', `url("${u}")`);
          })
          .catch(() => {}),
      ]),
      new Promise<void>((res) => window.setTimeout(res, 10000)),
    ]).then(() => {
      [activeUrls.models, activeUrls.modelsReshot].forEach((u) => {
        const im = new Image();
        im.src = u;
      });
    });

    let introDone = false;
    const runIntro = () => {
      if (introDone) return;
      introDone = true;
      setIntroHidden(false);
      if (reducedRef.current) return;
      const ease = 'cubic-bezier(.2,.8,.2,1)';
      if (hlRef.current) {
        Array.from(hlRef.current.querySelectorAll('span')).forEach((sp, i) => {
          sp.animate(
            [
              { opacity: 0, transform: 'translateY(38%)', clipPath: 'inset(0 0 100% 0)' },
              { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0% 0)' },
            ],
            { duration: 950, delay: 140 + 120 * i, easing: ease, fill: 'backwards' }
          );
        });
      }
      subRef.current?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
        duration: 900,
        delay: 380,
        easing: ease,
        fill: 'backwards',
      });
      bagBtnRef.current?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
        duration: 800,
        delay: 520,
        easing: ease,
        fill: 'backwards',
      });
      cap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 800, easing: ease, fill: 'backwards' });
      sheetsReady.then(() => {
        dressRefs.current.forEach((wrap, i) => {
          wrap?.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], {
            duration: 760,
            delay: 45 * i,
            easing: ease,
            fill: 'backwards',
          });
        });
      });
    };

    const io = new IntersectionObserver(
      (ents) => {
        if (ents[0].isIntersecting) {
          io.disconnect();
          requestAnimationFrame(runIntro);
        }
      },
      { threshold: 0.08 }
    );
    io.observe(root);
    const failTimer = window.setTimeout(() => {
      if (!introDone) setIntroHidden(false);
    }, 2600);

    return () => {
      io.disconnect();
      window.clearTimeout(failTimer);
      window.clearTimeout(swapTimerRef.current);
      window.clearTimeout(toastTimerRef.current);
      window.removeEventListener('resize', layout);
      blobUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [place]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalMode !== 'none') setModalMode('none');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalMode]);

  const openPdp = (i: number) => {
    setOpenIdx(i);
    setSelSize('M');
    setSizeErr(false);
    setAddDone(false);
    setFabOpen(false);
    setViewMode('model');
    setModalMode('pdp');
    requestAnimationFrame(() => {
      if (photoBoxRef.current) {
        setPdpBoxSize({
          w: photoBoxRef.current.clientWidth || 420,
          h: photoBoxRef.current.clientHeight || 540,
        });
      }
      pdpCloseRef.current?.focus({ preventScroll: true });
    });
  };

  const openBagModal = () => {
    setModalMode('bag');
    requestAnimationFrame(() => bagCloseRef.current?.focus({ preventScroll: true }));
  };

  const handlePutInBag = () => {
    if (busyRef.current || openIdx < 0) return;
    if (!selSize) {
      setSizeErr(true);
      return;
    }
    const idx = openIdx;
    const d = PERLE_DRESSES[idx];
    const chosenSize = selSize;
    setAddDone(true);
    busyRef.current = true;

    window.setTimeout(() => {
      setModalMode('none');
      if (reducedRef.current) {
        const nextSet = new Set(inBagRef.current);
        nextSet.add(idx);
        inBagRef.current = nextSet;
        setInBagSet(nextSet);
        setBag((prev) => [...prev, { idx, size: chosenSize }]);
        applyHover(-1);
        place(-1, nextSet);
        toast(`${d.name} is in your bag.`);
        busyRef.current = false;
        return;
      }

      if (hitsRef.current) hitsRef.current.style.pointerEvents = 'none';
      applyHover(idx);
      if (window.innerWidth < 820 && rackRef.current) {
        rackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      }

      const wrap = dressRefs.current[idx];
      if (!wrap) {
        busyRef.current = false;
        return;
      }
      const cx = cxRef.current[idx];
      const fh = FRONT_BOXES[idx][3];
      const k = kValues[idx];
      const dx = 186 - cx;
      const dy = 712 - 291 - fh * PERLE_S * k * 0.16 * 0.55;

      const anim = wrap.animate(
        [
          { transform: 'translate(0,0) scale(1)', offset: 0 },
          { transform: `translate(${(0.06 * dx).toFixed(1)}px, -34px) scale(.92)`, offset: 0.2 },
          { transform: `translate(${(0.45 * dx).toFixed(1)}px, ${(0.2 * dy).toFixed(1)}px) scale(.6)`, offset: 0.48 },
          { transform: `translate(${(0.85 * dx).toFixed(1)}px, ${(0.72 * dy).toFixed(1)}px) scale(.3)`, offset: 0.76 },
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.16)`, offset: 0.9 },
          { transform: `translate(${dx.toFixed(1)}px, ${(dy + 46).toFixed(1)}px) scale(.144)`, offset: 1 },
        ],
        {
          delay: 420,
          duration: 820,
          easing: 'cubic-bezier(.45,.05,.55,.95)',
          fill: 'forwards',
        }
      );

      window.setTimeout(() => {
        if (busyRef.current) wrap.classList.add('flying');
      }, 420 + 820 * 0.55);

      anim.finished
        .then(() => {
          bagBtnRef.current?.animate(
            [
              { transform: 'translateY(0) scale(1,1)', offset: 0 },
              { transform: 'translateY(4px) scale(1.05,.95)', offset: 0.35 },
              { transform: 'translateY(-2px) scale(.98,1.02)', offset: 0.7 },
              { transform: 'none', offset: 1 },
            ],
            { duration: 420, easing: 'ease-out' }
          );
          rootRef.current?.querySelectorAll('.cnt').forEach((el) =>
            el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], {
              duration: 380,
              easing: 'cubic-bezier(.2,.8,.2,1)',
            })
          );

          wrap.classList.add('no-tr', 'gone');
          wrap.classList.remove('on', 'flying');
          anim.cancel();
          requestAnimationFrame(() => wrap.classList.remove('no-tr'));

          const nextSet = new Set(inBagRef.current);
          nextSet.add(idx);
          inBagRef.current = nextSet;
          setInBagSet(nextSet);
          setBag((prev) => [...prev, { idx, size: chosenSize }]);
          hoveredRef.current = -1;
          setHovered(-1);
          if (hitsRef.current) hitsRef.current.style.pointerEvents = '';
          place(-1, nextSet);
          setCaption('Find your after-dark slip.', idleL2Ref.current);
          toast(`${d.name} is in your bag.`);
          busyRef.current = false;
        })
        .catch(() => {
          busyRef.current = false;
          if (hitsRef.current) hitsRef.current.style.pointerEvents = '';
        });
    }, 380);
  };

  const activeDress = openIdx >= 0 ? PERLE_DRESSES[openIdx] : null;
  const isReshot = openIdx === 1 || openIdx === 6;

  const modelSpriteStyles = useMemo(() => {
    if (openIdx < 0) return { clipW: 0, spriteStyle: {} as React.CSSProperties, hangerStyle: {} as React.CSSProperties };
    const { w: boxW, h: boxH } = pdpBoxSize;
    let clipW = 0;
    let spriteStyle: React.CSSProperties = {};
    if (isReshot) {
      const col = openIdx === 1 ? 0 : 1;
      const sc = boxH / 2048;
      clipW = 1024 * sc;
      spriteStyle = {
        width: `${clipW}px`,
        height: `${boxH}px`,
        backgroundImage: `url("${urls.modelsReshot}")`,
        backgroundSize: `${2048 * sc}px ${2048 * sc}px`,
        backgroundPosition: `${-col * clipW}px 0px`,
      };
    } else {
      const col = openIdx % 6;
      const row = Math.floor(openIdx / 6);
      const sc = boxH / 1168;
      clipW = 584 * sc;
      spriteStyle = {
        width: `${clipW}px`,
        height: `${boxH}px`,
        backgroundImage: `url("${urls.models}")`,
        backgroundSize: `${3504 * sc}px ${2336 * sc}px`,
        backgroundPosition: `${-col * clipW}px ${-row * boxH}px`,
      };
    }
    const [fx, fy, fw, fh] = FRONT_BOXES[openIdx];
    const hs = Math.min((boxW * 0.8) / fw, (boxH * 0.8) / fh);
    const hangerStyle: React.CSSProperties = {
      width: `${fw * hs}px`,
      height: `${fh * hs}px`,
      backgroundImage: 'var(--sheet)',
      backgroundSize: `${3504 * hs}px ${2336 * hs}px`,
      backgroundPosition: `${-fx * hs}px ${-fy * hs}px`,
    };
    return { clipW, spriteStyle, hangerStyle };
  }, [openIdx, isReshot, pdpBoxSize, urls.models, urls.modelsReshot]);

  const bagSubtotal = bag.reduce((s, item) => s + PERLE_DRESSES[item.idx].price, 0);

  return (
    <>
      <section
        id="sec-perle"
        ref={rootRef}
        className={`${introHidden ? 'js-intro ' : ''}${modalMode !== 'none' ? 'dim' : ''}`}
        aria-label="Perlé — Boutique Rail"
      >
        <div className="hero">
          <div className="mcopy">
            <h1>
              <span>Dress up.</span>
              <span>Glow up.</span>
            </h1>
            <p>Soft satin, pearl buttons and a little shine for tonight.</p>
          </div>

          <div className="rack" ref={rackRef}>
            <div className="track" ref={trackRef}>
              <div className="stage" ref={stageRef}>
                <img className="plate mir-l" src={urls.room} alt="" aria-hidden="true" />
                <img className="plate" src={urls.room} alt="Blush boutique room" />
                <img className="plate mir-r" src={urls.room} alt="" aria-hidden="true" />
                <img className="rail-img" src={urls.rail} alt="" aria-hidden="true" />

                <h1 className="hl" ref={hlRef}>
                  <span>Dress up.</span>
                  <span>Glow up.</span>
                </h1>
                <p className="sub" ref={subRef}>
                  Soft satin, pearl buttons and a little shine for tonight.
                </p>

                <div className="dresses">
                  {PERLE_DRESSES.map((d, i) => {
                    const [fx, fy, fw, fh, fhx] = FRONT_BOXES[i];
                    const [sx, sy, sw, sh, shx] = SIDE_BOXES[i];
                    const fRowTop = i < 6 ? 42 : 1202;
                    const sRowTop = i < 6 ? 54 : 1192;
                    const k = kValues[i];
                    const isGone = inBagSet.has(i);
                    const isOn = hovered === i && !isGone;
                    return (
                      <div
                        key={d.name}
                        ref={(el) => {
                          dressRefs.current[i] = el;
                        }}
                        className={`dress${isOn ? ' on' : ''}${isGone ? ' gone' : ''}`}
                        style={{ zIndex: i + 1, '--k': k.toFixed(4) } as React.CSSProperties}
                      >
                        <div
                          className="art side"
                          style={{
                            left: `${-(shx - sx) * PERLE_S}px`,
                            top: `${(sy - sRowTop) * PERLE_S}px`,
                            width: `${sw * PERLE_S}px`,
                            height: `${sh * PERLE_S}px`,
                            backgroundSize: `${3504 * PERLE_S}px ${2336 * PERLE_S}px`,
                            backgroundPosition: `${-sx * PERLE_S}px ${-sy * PERLE_S}px`,
                            transformOrigin: `${(shx - sx) * PERLE_S}px ${-(sy - sRowTop) * PERLE_S}px`,
                          }}
                        />
                        <div
                          className="art front"
                          style={{
                            left: `${-(fhx - fx) * PERLE_S}px`,
                            top: `${(fy - fRowTop) * PERLE_S}px`,
                            width: `${fw * PERLE_S}px`,
                            height: `${fh * PERLE_S}px`,
                            backgroundSize: `${3504 * PERLE_S}px ${2336 * PERLE_S}px`,
                            backgroundPosition: `${-fx * PERLE_S}px ${-fy * PERLE_S}px`,
                            transformOrigin: `${(fhx - fx) * PERLE_S}px ${-(fy - fRowTop) * PERLE_S}px`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div
                  className="hits"
                  ref={hitsRef}
                  onPointerLeave={() => {
                    if (!busyRef.current) applyHover(-1);
                  }}
                >
                  {PERLE_DRESSES.map((d, i) => (
                    <button
                      key={d.name}
                      ref={(el) => {
                        hitRefs.current[i] = el;
                      }}
                      type="button"
                      className="hit"
                      aria-label={`${d.name} — $${d.price}`}
                      onPointerEnter={(e) => {
                        if (!busyRef.current && e.pointerType === 'mouse') applyHover(i);
                      }}
                      onFocus={() => {
                        if (!busyRef.current) applyHover(i);
                      }}
                      onClick={() => {
                        if (busyRef.current) return;
                        if (noHoverRef.current && hoveredRef.current !== i) {
                          applyHover(i);
                          return;
                        }
                        openPdp(i);
                      }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  ref={stickerRef}
                  className={`sticker${hovered >= 0 && !inBagSet.has(hovered) && !busyRef.current ? ' on' : ''}`}
                  onClick={() => {
                    if (!busyRef.current && hovered >= 0) openPdp(hovered);
                  }}
                >
                  Peek at this piece
                </button>

                <button type="button" className="bag" ref={bagBtnRef} aria-label="Open bag" onClick={openBagModal}>
                  <img src={urls.bag} alt="Shopping bag" />
                  <span className="cnt">{bag.length}</span>
                </button>

                <p className="credit">Created by Perlé Atelier.</p>
              </div>
            </div>
          </div>

          <div className={`cap${capSwap ? ' swap' : ''}`} ref={capRef}>
            <p className="cap-l1">{capL1}</p>
            <p className="cap-l2">{capL2}</p>
            <div className={`toast${toastOn ? ' on' : ''}`} role="status" aria-live="polite">
              {toastMsg}
            </div>
          </div>
        </div>
      </section>

      <div
        id="pr-scrim"
        ref={scrimRef}
        className={`pr-scrim${modalMode !== 'none' ? ' on' : ''}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === scrimRef.current) setModalMode('none');
        }}
      >
        <div className={`pr-pdp${modalMode === 'pdp' ? ' on' : ''}`} hidden={modalMode !== 'pdp'}>
          <button type="button" ref={pdpCloseRef} className="pr-close" aria-label="Close" onClick={() => setModalMode('none')}>
            ×
          </button>
          <div className={`pr-photo${isReshot ? ' reshot' : ''}`} ref={photoBoxRef}>
            <div className={`pr-view pr-view-model${viewMode !== 'model' ? ' off' : ''}`}>
              <div className="pr-model-clip" style={{ width: `${modelSpriteStyles.clipW}px` }}>
                <div className="pr-model-sprite" style={modelSpriteStyles.spriteStyle} />
              </div>
            </div>
            <div className={`pr-view pr-view-hanger${viewMode !== 'hanger' ? ' off' : ''}`}>
              <div className="pr-hanger-sprite" style={modelSpriteStyles.hangerStyle} />
            </div>
            <div className="pr-vtog">
              <button type="button" className={viewMode === 'model' ? 'on' : undefined} onClick={() => setViewMode('model')}>
                Modelled
              </button>
              <button type="button" className={viewMode === 'hanger' ? 'on' : undefined} onClick={() => setViewMode('hanger')}>
                On its hanger
              </button>
            </div>
          </div>
          <div className="pr-det">
            <div className="pr-brand">PERLÉ</div>
            <h2 className="pr-title">{activeDress?.name}</h2>
            <div className="pr-price">{activeDress ? `$${activeDress.price.toFixed(2)}` : ''}</div>
            <p className="pr-desc">{activeDress?.desc}</p>
            <div className="pr-szlbl">Find your size</div>
            <div className="pr-sizes">
              {PERLE_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={selSize === sz ? 'on' : undefined}
                  onClick={() => {
                    setSelSize(sz);
                    setSizeErr(false);
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
            <p className={`pr-hint${sizeErr ? ' err' : ''}`}>Choose a size to make it yours.</p>
            <button type="button" className={`pr-add${addDone ? ' done' : ''}`} onClick={handlePutInBag}>
              {addDone ? 'In your bag ✓' : 'Put in bag'}
            </button>
            <details className="pr-fab" open={fabOpen} onToggle={(e) => setFabOpen(e.currentTarget.open)}>
              <summary>Fabric &amp; fit</summary>
              <p>{activeDress?.fab}</p>
            </details>
            <p className="pr-footline">Late nights deserve a soft shine.</p>
          </div>
        </div>

        <div className={`pr-bag${modalMode === 'bag' ? ' on' : ''}`} hidden={modalMode !== 'bag'}>
          <button type="button" ref={bagCloseRef} className="pr-close" aria-label="Close" onClick={() => setModalMode('none')}>
            ×
          </button>
          <h2>Your pearl-pink picks.</h2>
          <div className="pr-bag-list">
            {bag.length === 0 ? (
              <p className="pr-bag-empty">Nothing on hold yet. Pick a dress from the rail.</p>
            ) : (
              bag.map((item, idx) => {
                const d = PERLE_DRESSES[item.idx];
                const [fx, fy, fw, fh] = FRONT_BOXES[item.idx];
                const sc = Math.min(54 / fw, 70 / fh);
                return (
                  <div key={`${item.idx}-${idx}`} className="pr-brow">
                    <div className="pr-bthumb">
                      <div
                        style={{
                          width: `${fw * sc}px`,
                          height: `${fh * sc}px`,
                          backgroundImage: 'var(--sheet)',
                          backgroundSize: `${3504 * sc}px ${2336 * sc}px`,
                          backgroundPosition: `${-fx * sc}px ${-fy * sc}px`,
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                    </div>
                    <div className="pr-binfo">
                      <h4>{d.name}</h4>
                      <p>
                        {d.color} · Size {item.size}
                      </p>
                      <button
                        type="button"
                        className="pr-rm"
                        onClick={() => {
                          const nextBag = bag.filter((_, i) => i !== idx);
                          setBag(nextBag);
                          const nextSet = new Set(inBagRef.current);
                          nextSet.delete(item.idx);
                          inBagRef.current = nextSet;
                          setInBagSet(nextSet);
                          place(hoveredRef.current, nextSet);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="pr-bprice">${d.price.toFixed(2)}</div>
                  </div>
                );
              })
            )}
          </div>
          <div className="pr-bfoot">
            <span>Subtotal</span>
            <strong>${bagSubtotal.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </>
  );
}
