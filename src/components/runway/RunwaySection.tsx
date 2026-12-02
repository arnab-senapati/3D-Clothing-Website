'use client';

import { useEffect, useRef, useState } from 'react';
import {
  addItemsToBag,
  exportBagShortlist,
  loadBag,
  moneyFmt,
  saveBag,
  VARIANT_MAP,
  type BagEntry,
} from './bagStore';
import { RunwayStage } from './RunwayStage';
import './runway.css';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;

type BagAdder = (items: { id: number; quantity: number }[]) => void;

const bagListeners = new Set<BagAdder>();

export function RunwaySection() {
  const [bag, setBag] = useState<BagEntry[]>([]);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastTimerRef = useRef<number>(0);

  useEffect(() => {
    setBag(loadBag());
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOn(false), 2500);
  };

  useEffect(() => {
    const handler: BagAdder = (items) => {
      setBag((prev) => {
        const next = addItemsToBag(prev, items);
        return next;
      });
      showToast(items.length > 1 ? 'Look saved to your styling bag' : 'Piece saved to your styling bag');
    };
    bagListeners.add(handler);
    return () => {
      bagListeners.delete(handler);
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    interface ModelBody {
      el: HTMLElement;
      a: number;
      look: number;
      w: number;
      lastBlur: string;
      x: number;
      g: number;
      v: number;
      trip: boolean;
      from: number;
      goal: number;
    }

    class RunwayElement extends HTMLElement {
      private n = 6;
      private N = 12;
      private K = 95;
      private C = 2 * Math.sqrt(95);
      private speed = 5000;
      private autoplayWanted = true;
      private msgChoose = 'Pick a size for: [items]';
      private msgError = 'Couldn’t add to bag. Please try again.';
      private msgSoldout = 'Sold out';

      private stage!: HTMLElement;
      private actorsEl!: HTMLElement;
      private heroesEl!: HTMLElement;
      private liveEl!: HTMLElement;
      private piecesEl!: HTMLElement;
      private ticks: HTMLElement[] = [];
      private autoBtn!: HTMLElement;
      private panelEl!: HTMLElement;
      private panels: HTMLElement[] = [];
      private heroes: HTMLElement[] = [];
      private lb!: HTMLElement;
      private lbStage!: HTMLElement;
      private lbKicker!: HTMLElement;
      private lbName!: HTMLElement;
      private lbClose!: HTMLElement;
      private cursorEl: HTMLElement | null = null;
      private models: ModelBody[] = [];

      private index = 0;
      private target = 0;
      private cur = 0;
      private vel = 0;
      private still = false;
      private dragging = false;
      private zoomed = false;
      private engaged = false;
      private playing = false;
      private panelHover = false;
      private visible = true;
      private suppressClickUntil = 0;
      private lastTime = 0;
      private rafId = 0;
      private autoTimer = 0;
      private resizeTimer = 0;
      private lastLatchedW = 0;
      private latchedVH = 0;
      private W = 800;
      private H = 600;
      private unit = 200;
      private mobile = false;
      private hasCursor = false;
      private curPos = { x: 0, y: 0, tx: 0, ty: 0, on: false, raf: 0 };

      private sheetHost: HTMLDivElement | null = null;
      private openSheetPicker: HTMLElement | null = null;
      private openSheetCard: HTMLElement | null = null;
      private openSheetBtn: HTMLElement | null = null;

      private visIO?: IntersectionObserver;
      private revIO?: IntersectionObserver;
      private ro?: ResizeObserver;
      private onResizeBound?: () => void;
      private onDocVisBound?: () => void;

      connectedCallback() {
        if (this.dataset.rwMounted === '1') return;
        this.dataset.rwMounted = '1';
        this.classList.add('rw--js');

        this.speed = Number(this.dataset.speed) || 5000;
        this.autoplayWanted = this.dataset.autoplay === 'true';
        this.msgChoose = this.dataset.msgChoose || this.msgChoose;
        this.msgError = this.dataset.msgError || this.msgError;
        this.msgSoldout = this.dataset.msgSoldout || this.msgSoldout;

        this.stage = this.querySelector('[data-rw-stage]')!;
        this.actorsEl = this.querySelector('[data-rw-actors]')!;
        this.heroesEl = this.querySelector('[data-rw-heroes]')!;
        this.liveEl = this.querySelector('[data-rw-live]')!;
        this.piecesEl = this.querySelector('[data-rw-pieces]')!;
        this.ticks = Array.from(this.querySelectorAll('[data-rw-tick]'));
        this.autoBtn = this.querySelector('[data-rw-auto]')!;
        this.panelEl = this.querySelector('.rw__panel')!;
        this.panels = Array.from(this.querySelectorAll('[data-rw-panel]'));
        this.heroes = Array.from(this.querySelectorAll('[data-rw-hero]'));
        this.lb = this.querySelector('[data-rw-lb]')!;
        this.lbStage = this.querySelector('[data-rw-lb-stage]')!;
        this.lbKicker = this.querySelector('[data-rw-lb-kicker]')!;
        this.lbName = this.querySelector('[data-rw-lb-name]')!;
        this.lbClose = this.querySelector('[data-rw-zoom-close]')!;
        this.cursorEl = this.querySelector('[data-rw-cursor]');

        this.actorsEl.querySelectorAll('[data-rw-clone]').forEach((c) => c.remove());
        const origModels = Array.from(this.actorsEl.querySelectorAll<HTMLElement>('[data-rw-model]'));
        origModels.forEach((m, idx) => {
          const cl = m.cloneNode(true) as HTMLElement;
          cl.dataset.rwClone = '';
          cl.dataset.index = String(idx + 6);
          cl.querySelectorAll('img').forEach((img) => img.setAttribute('loading', 'lazy'));
          this.actorsEl.appendChild(cl);
        });

        this.models = Array.from(this.actorsEl.querySelectorAll<HTMLElement>('[data-rw-model]')).map((el, a) => ({
          el,
          a,
          look: a % this.n,
          w: 220,
          lastBlur: '',
          x: 0,
          g: 0,
          v: 0,
          trip: false,
          from: 0,
          goal: 0,
        }));

        this.querySelectorAll<HTMLImageElement>('.rw__art img').forEach((img) => {
          const done = () => img.classList.add('is-decoded');
          if (typeof img.decode === 'function') {
            img
              .decode()
              .then(done)
              .catch(() => {
                if (img.complete && img.naturalWidth) done();
                else img.addEventListener('load', done, { once: true });
              });
          } else if (img.complete && img.naturalWidth) {
            done();
          } else {
            img.addEventListener('load', done, { once: true });
          }
        });

        this.heroes.forEach((hero, lookIdx) => {
          const probeUrl = hero.dataset.probe;
          if (!probeUrl) return;
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              const w = 48;
              const h = Math.max(1, Math.round(w * (img.naturalHeight / img.naturalWidth)));
              const cv = document.createElement('canvas');
              cv.width = w;
              cv.height = h;
              const ctx = cv.getContext('2d');
              if (!ctx) return;
              ctx.drawImage(img, 0, 0, w, h);
              const data = ctx.getImageData(0, 0, w, h).data;
              let lastRow = h - 1;
              outer: for (let y = h - 1; y >= 0; y--) {
                for (let x = 0; x < w; x++) {
                  if (data[(y * w + x) * 4 + 3] > 40) {
                    lastRow = y;
                    break outer;
                  }
                }
              }
              const val = clamp((h - 1 - lastRow) / h, 0, 0.4).toFixed(4);
              hero.style.setProperty('--rw-foot', val);
              this.models.forEach((m) => {
                if (m.look === lookIdx) m.el.style.setProperty('--rw-foot', val);
              });
            } catch {}
          };
          img.src = probeUrl;
        });

        this.cur = reduced ? 0 : -1.15;
        this.still = reduced;
        this.lastLatchedW = window.innerWidth;
        this.latchedVH = window.innerHeight;

        this.models.forEach((m) => {
          const goal = mod(m.a - this.target, this.N);
          m.goal = goal;
          m.x = reduced ? goal : goal + 1.15;
          m.g = m.x;
          m.v = 0;
        });

        this.querySelectorAll<HTMLElement>('.rw__item').forEach((card) => this.syncCardOptions(card, false));

        this.hasCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (this.hasCursor && this.cursorEl) {
          this.classList.add('rw--cursor');
        } else if (this.cursorEl) {
          this.cursorEl.remove();
          this.cursorEl = null;
        }

        this.visIO = new IntersectionObserver(
          (ents) => {
            this.visible = ents[0].isIntersecting;
            if (this.visible) this.kick();
          },
          { threshold: 0 }
        );
        this.visIO.observe(this);

        if (reduced) {
          this.classList.add('is-revealed');
        } else {
          this.revIO = new IntersectionObserver(
            (ents) => {
              if (ents[0].isIntersecting) {
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => {
                    this.classList.add('is-revealed');
                  })
                );
                this.revIO?.disconnect();
              }
            },
            { threshold: 0, rootMargin: '0px 0px -22% 0px' }
          );
          this.revIO.observe(this);
        }

        this.ro = new ResizeObserver(() => this.measure());
        this.ro.observe(this.stage);

        this.onResizeBound = () => {
          window.clearTimeout(this.resizeTimer);
          this.resizeTimer = window.setTimeout(() => this.measure(), 120);
        };
        window.addEventListener('resize', this.onResizeBound);

        this.bindEvents();
        this.measure();
        this.setStill(reduced);
        this.setIndex(0, true);
        if (this.autoplayWanted && !reduced) this.play(true);
        this.kick();
      }

      disconnectedCallback() {
        cancelAnimationFrame(this.rafId);
        if (this.curPos.raf) cancelAnimationFrame(this.curPos.raf);
        window.clearTimeout(this.autoTimer);
        window.clearTimeout(this.resizeTimer);
        this.visIO?.disconnect();
        this.revIO?.disconnect();
        this.ro?.disconnect();
        if (this.onResizeBound) window.removeEventListener('resize', this.onResizeBound);
        if (this.onDocVisBound) document.removeEventListener('visibilitychange', this.onDocVisBound);
        this.closeSheet(false);
        this.sheetHost?.remove();
      }

      private measure() {
        const vw = window.innerWidth;
        const vhNow = window.innerHeight;
        if (vw !== this.lastLatchedW || Math.abs(vhNow - this.latchedVH) >= 160) {
          this.lastLatchedW = vw;
          this.latchedVH = vhNow;
        }
        const wasMobile = this.mobile;
        this.mobile = vw <= 749;
        if (wasMobile && !this.mobile) this.closeSheet(false);

        if (this.mobile) {
          this.style.setProperty('--rw-frame-h', `${Math.round(this.latchedVH * 1.09)}px`);
        } else {
          let headerH = 0;
          const secRoot = this.closest('#sec-runway') || document;
          secRoot
            .querySelectorAll<HTMLElement>('.shopify-section-group-header-group, #shopify-section-header, #shopify-section-announcement-bar')
            .forEach((el) => {
              if (!el.contains(this) && el.offsetHeight > 0) headerH += el.offsetHeight;
            });
          this.style.setProperty('--rw-frame-h', `${Math.round(Math.max(380, vhNow - headerH))}px`);
        }

        const r = this.stage.getBoundingClientRect();
        this.W = Math.max(200, r.width);
        this.H = Math.max(200, r.height);

        const isRing = !this.mobile;
        this.stage.style.setProperty('--rw-fs', isRing ? '1.08' : '1');
        const modelH = isRing
          ? Math.max(200, Math.round((this.H - 34 - 18) / 1.08))
          : Math.max(200, Math.round(this.H - (this.mobile ? 24 : 36) - 18));
        this.stage.style.setProperty('--rw-model-h', `${modelH}px`);

        const hx = isRing ? 0.5 * this.W : 0.3 * this.W;
        const hy = isRing ? 34 : 22;
        this.stage.style.setProperty('--rw-hx', `${hx}px`);
        this.stage.style.setProperty('--rw-hy', `${hy}px`);
        this.style.setProperty('--rw-ax', `${((hx / this.W) * 100).toFixed(2)}%`);

        this.unit = isRing ? Math.max(120, 0.3 * this.W) : Math.max(90, this.W * 0.32 * 1.6);
        this.models.forEach((m) => {
          m.w = m.el.offsetWidth || Math.round(modelH * 0.5625);
        });

        if (this.zoomed) this.layoutPopup();
        this.renderAll();
      }

      private setStill(val: boolean) {
        if (this.still === val) return;
        this.still = val;
        this.classList.toggle('rw--still', val);
      }

      private kick() {
        if (this.rafId || !this.visible || document.hidden) return;
        this.lastTime = 0;
        this.rafId = requestAnimationFrame((t) => this.tickLoop(t));
      }

      private tickLoop(now: number) {
        this.rafId = 0;
        if (!this.visible || document.hidden) return;
        const dt = this.lastTime ? Math.min(0.034, (now - this.lastTime) / 1000) : 1 / 60;
        this.lastTime = now;

        let moving = false;
        if (!this.mobile) {
          if (reduced || this.dragging) {
            if (reduced) this.cur = this.target;
            moving = this.dragging;
          } else {
            const h = dt / 3;
            for (let s = 0; s < 3; s++) {
              const acc = -this.K * (this.cur - this.target) - this.C * this.vel;
              this.vel += acc * h;
              this.cur += this.vel * h;
            }
            if (Math.abs(this.cur - this.target) <= 0.0005 && Math.abs(this.vel) <= 0.0005) {
              this.cur = this.target;
              this.vel = 0;
            } else {
              moving = true;
            }
          }
        } else {
          const h = dt / 3;
          for (const m of this.models) {
            const goal = mod(m.a - this.target, this.N);
            if (Math.abs(goal - m.goal) > this.N / 2) {
              m.trip = true;
              m.from = m.x;
            }
            m.goal = goal;
            if (reduced) {
              m.x = goal;
              m.g = goal;
              m.v = 0;
              m.trip = false;
              continue;
            }
            const tau = this.dragging ? 0.016 : m.trip ? 0.1 : 0.03 + 0.04 * Math.min(goal, 4);
            m.g += (goal - m.g) * (1 - Math.exp(-dt / tau));
            for (let s = 0; s < 3; s++) {
              const acc = -this.K * (m.x - m.g) - this.C * m.v;
              m.v += acc * h;
              m.x += m.v * h;
            }
            if (m.trip && Math.abs(m.x - goal) < 0.02) m.trip = false;
            if (Math.abs(m.x - goal) > 0.0006 || Math.abs(m.v) > 0.0006) {
              moving = true;
            } else {
              m.x = goal;
              m.g = goal;
              m.v = 0;
              m.trip = false;
            }
          }
          if (this.dragging) moving = true;
        }

        if (moving) {
          this.setStill(false);
          this.renderAll();
          this.rafId = requestAnimationFrame((t) => this.tickLoop(t));
        } else {
          this.setStill(true);
          this.renderAll();
        }
      }

      private put(m: ModelBody, x: number, bottom: number, scale: number, opacity: number, blur: number, z: number) {
        if (x + (m.w * scale) / 2 < -4 || x - (m.w * scale) / 2 > this.W + 4) opacity = 0;
        const el = m.el;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-bottom).toFixed(1)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(z);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = opacity < 0.5 ? 'none' : 'auto';
        const bStr = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : '';
        if (bStr !== m.lastBlur) {
          m.lastBlur = bStr;
          el.style.filter = bStr;
        }
      }

      private renderAll() {
        const W = this.W;
        const H = this.H;
        if (!this.mobile) {
          const cx = 0.5 * W;
          const R = 0.62 * W;
          const P = 1.65 * W;
          const floor = H - 34;
          const horizon = 0.36 * H;
          const step = (2 * Math.PI) / this.N;
          const fs = 1.08;
          for (const m of this.models) {
            let phi = mod((m.a - this.cur) * step, 2 * Math.PI);
            if (phi > Math.PI) phi -= 2 * Math.PI;
            const z = R * (1 - Math.cos(phi));
            const persp = P / (P + z);
            const sl = Math.abs(phi) / step;
            const scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
            const x = cx + R * Math.sin(phi) * persp;
            const feet = horizon + (floor - horizon) * persp;
            const bottom = H - feet;
            const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
            let op = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
            if (this.still && sl < 0.02) op = 0;
            this.put(m, x, bottom, scale, op, blur, Math.round(scale * 1000));
          }
        } else {
          const ax = 0.3,
            ay = 22,
            sx = 0.32,
            sy = 22,
            sr = 0.76,
            ex = 0.55,
            d = 4;
          for (const m of this.models) {
            const xval = m.x;
            const goal = m.goal;
            let k = xval;
            let e = -1;
            if (m.trip) {
              const span = Math.abs(goal - m.from) || 1;
              const u = clamp(Math.abs(xval - m.from) / span, 0, 1);
              if (goal > m.from) {
                if (u < 0.5) e = 2 * u * 1.4;
                else k = goal + 2 * (1 - u);
              } else {
                if (u < 0.5) k = m.from + 2 * u;
                else e = 2 * (1 - u) * 1.4;
              }
            } else if (k < 0) {
              e = Math.min(-k, 1.4);
            }
            if (e >= 0) {
              this.put(
                m,
                W * (ax - ex * e),
                ay - 22 * e,
                1 + 0.14 * e,
                Math.max(0, 1 - 1.05 * e),
                4 * Math.min(e, 1),
                1100
              );
            } else {
              let op = k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
              if (this.still && Math.abs(k) < 0.02) op = 0;
              this.put(m, W * (ax + sx * k), ay + sy * k, Math.pow(sr, k), op, Math.min(0.9 * k, 3.2), 1000 - Math.round(10 * k));
            }
          }
        }
      }

      private rankOf(m: ModelBody, roundT: number) {
        if (!this.mobile) {
          let r = mod(m.a - roundT, this.N);
          if (r > this.N / 2) r -= this.N;
          return r;
        }
        return mod(m.a - roundT, this.N);
      }

      private setIndex(i: number, silent: boolean) {
        this.index = i;
        const roundT = Math.round(this.target);
        this.models.forEach((m) => {
          const k = this.rankOf(m, roundT);
          const reach = !this.mobile ? k !== 0 && Math.abs(k) <= 2 : k !== 0 && k <= 3;
          const hit = m.el.querySelector<HTMLElement>('.rw__hit');
          if (hit) hit.tabIndex = reach ? 0 : -1;
          m.el.setAttribute('aria-hidden', reach ? 'false' : 'true');
        });

        this.style.setProperty('--rw-progress', ((i + 1) / this.n).toFixed(3));
        this.ticks.forEach((tk, idx) => {
          tk.setAttribute('aria-current', idx === i ? 'true' : 'false');
          tk.classList.toggle('is-past', idx < i);
        });

        if (!silent) {
          this.closePopup();
          this.closeSheet(false);
          this.heroes.forEach((h, idx) => {
            h.classList.toggle('was', idx !== i && h.classList.contains('is-on'));
            h.classList.toggle('is-on', idx === i);
            h.setAttribute('aria-hidden', idx === i ? 'false' : 'true');
            const zm = h.querySelector<HTMLElement>('[data-rw-zoom]');
            if (zm) zm.tabIndex = idx === i ? 0 : -1;
          });
          if (!reduced) {
            this.stage.classList.remove('is-sweep');
            void this.stage.offsetWidth;
            this.stage.classList.add('is-sweep');
          }
          const activeHero = this.heroes[i];
          if (this.liveEl && activeHero) this.liveEl.textContent = activeHero.dataset.label || '';

          this.panels.forEach((p, idx) => {
            p.hidden = idx !== i;
            p.classList.remove('is-in');
          });
          const activePanel = this.panels[i];
          if (activePanel) {
            void activePanel.offsetWidth;
            activePanel.classList.add('is-in');
            const tmpl = activePanel.querySelector<HTMLTemplateElement>('[data-rw-pieces-text]');
            if (tmpl && this.piecesEl) {
              this.piecesEl.textContent = tmpl.dataset.text || tmpl.content.textContent?.trim() || '3 pieces';
              this.piecesEl.classList.remove('is-swap');
              void this.piecesEl.offsetWidth;
              this.piecesEl.classList.add('is-swap');
            }
          }
          this.hot(0, false);
        } else {
          this.heroes.forEach((h, idx) => {
            h.classList.toggle('is-on', idx === i);
            h.setAttribute('aria-hidden', idx === i ? 'false' : 'true');
            const zm = h.querySelector<HTMLElement>('[data-rw-zoom]');
            if (zm) zm.tabIndex = idx === i ? 0 : -1;
          });
        }
        this.restartBar();
        this.kick();
      }

      private moveTo(T: number) {
        this.target = T;
        this.setStill(false);
        this.setIndex(mod(T, this.n), false);
      }

      private next() {
        this.moveTo(Math.round(this.target) + 1);
      }

      private prev() {
        this.moveTo(Math.round(this.target) - 1);
      }

      private go(i: number) {
        let d = mod(i - this.index, this.n);
        if (d > 3) d -= this.n;
        this.moveTo(Math.round(this.target) + d);
      }

      private play(on: boolean) {
        this.playing = on;
        this.classList.toggle('is-playing', on);
        if (this.autoBtn) {
          this.autoBtn.classList.toggle('is-playing', on);
          this.autoBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        this.restartBar();
      }

      private restartBar() {
        window.clearTimeout(this.autoTimer);
        this.ticks.forEach((t) => t.classList.remove('is-run'));
        if (!this.playing) return;
        const curTick = this.ticks[this.index];
        if (curTick) {
          void curTick.offsetWidth;
          curTick.classList.add('is-run');
        }
        this.autoTimer = window.setTimeout(() => {
          if (this.playing && this.visible && !this.dragging && !document.hidden && !this.panelHover && !this.zoomed && !this.engaged) {
            this.next();
          } else {
            this.restartBar();
          }
        }, this.speed);
      }

      private engage() {
        if (this.engaged) return;
        this.engaged = true;
        this.play(false);
      }

      private hot(n: number, scroll: boolean) {
        this.querySelectorAll('.is-hot').forEach((el) => el.classList.remove('is-hot'));
        if (!n) return;
        const pinRoot = this.zoomed ? this.lb : this.heroes[this.index];
        const pin = pinRoot?.querySelector(`[data-rw-pin="${n}"]`);
        const panel = this.panels[this.index];
        const card = panel?.querySelector<HTMLElement>(`[data-rw-card="${n}"]`);
        pin?.classList.add('is-hot');
        if (card) {
          card.classList.add('is-hot');
          if (scroll) this.revealCard(card);
        }
      }

      private revealCard(card: HTMLElement) {
        const panel = this.panels[this.index];
        const list = panel?.querySelector<HTMLElement>('.rw__items');
        if (!list) return;
        const beh: ScrollBehavior = reduced ? 'auto' : 'smooth';
        if (list.scrollWidth > list.clientWidth + 2) {
          const cr = card.getBoundingClientRect();
          const lr = list.getBoundingClientRect();
          list.scrollTo({ left: list.scrollLeft + (cr.left - lr.left) - 20, behavior: beh });
        } else if (list.scrollHeight > list.clientHeight + 2) {
          list.scrollTo({ top: card.offsetTop - list.offsetTop - 12, behavior: beh });
        } else {
          const cr = card.getBoundingClientRect();
          if (cr.top < 0 || cr.bottom > window.innerHeight - 140) {
            window.scrollBy({ top: cr.top - 0.3 * window.innerHeight, behavior: beh });
          }
        }
      }

      private syncCardOptions(card: HTMLElement, touched: boolean) {
        const script = card.querySelector('[data-rw-variants]');
        if (!script) return;
        const variants = JSON.parse(script.textContent || '[]') as { id: number; a: boolean; o: string[] }[];
        const picker = card.querySelector<HTMLElement>('[data-rw-picker]') || (this.openSheetCard === card ? this.openSheetPicker : null);
        const scope = picker || card;
        const allRadios = Array.from(scope.querySelectorAll<HTMLInputElement>('input[data-rw-option]'));
        const checked = allRadios.find((r) => r.checked);
        const val = checked ? checked.value : '';
        const match = variants.find((v) => v.o[0] === val && v.a);

        allRadios.forEach((r) => {
          const pill = r.closest('.rw__pill');
          const avail = variants.some((v) => v.a && v.o[0] === r.value);
          pill?.classList.toggle('is-unavailable', !avail);
        });

        const confirmBtn = scope.querySelector<HTMLButtonElement>('[data-rw-confirm]');
        const confirmLbl = scope.querySelector<HTMLElement>('[data-rw-confirm-label]');
        if (confirmBtn) {
          confirmBtn.disabled = !match;
          if (confirmLbl) confirmLbl.textContent = match ? confirmLbl.dataset.add || 'Add to bag' : this.msgSoldout;
        }
        card.dataset.selected = match ? String(match.id) : '';
        if (touched) card.dataset.touched = '1';
      }

      private openPicker(card: HTMLElement) {
        if (card.classList.contains('is-added')) return;
        const picker = card.querySelector<HTMLElement>('[data-rw-picker]');
        const addBtn = card.querySelector<HTMLElement>('[data-rw-add]');
        if (!picker) return;
        if (this.mobile) {
          this.openSheet(card, picker, addBtn);
          return;
        }
        const isOpen = !picker.hidden;
        if (isOpen) {
          picker.hidden = true;
          card.classList.remove('is-picking');
          addBtn?.setAttribute('aria-expanded', 'false');
        } else {
          picker.hidden = false;
          card.classList.add('is-picking');
          addBtn?.setAttribute('aria-expanded', 'true');
          this.revealCard(card);
          picker.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
        }
      }

      private ensureSheetHost() {
        if (this.sheetHost) return this.sheetHost;
        const host = document.createElement('div');
        host.className = 'rw-sheet-host';
        host.innerHTML = '<button class="rw__pick-scrim" data-rw-pick-close tabindex="-1" aria-hidden="true"></button>';
        const tokens = [
          '--rw-panel',
          '--rw-text',
          '--rw-muted',
          '--rw-line',
          '--rw-accent',
          '--rw-on-accent',
          '--rw-btn-bg',
          '--rw-btn-fg',
          '--rw-btn-radius',
          '--rw-pill-radius',
          '--rw-bar-r',
          '--rw-thumb-radius',
          '--rw-pt-size',
          '--rw-price',
          '--rw-opt',
          '--rw-ease',
          '--rw-ease-sheet',
          '--rw-ease-spring',
        ];
        const cs = getComputedStyle(this);
        tokens.forEach((t) => host.style.setProperty(t, cs.getPropertyValue(t)));
        host.style.fontFamily = cs.fontFamily;
        host.style.color = cs.color;

        host.addEventListener('click', (e) => this.handleActionClick(e));
        host.addEventListener('change', (e) => {
          const inp = (e.target as HTMLElement).closest('input[data-rw-option]');
          if (!inp || !this.openSheetCard) return;
          this.engage();
          this.syncCardOptions(this.openSheetCard, true);
        });
        host.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            this.closeSheet(true);
          }
        });
        document.body.appendChild(host);
        this.sheetHost = host;
        return host;
      }

      private openSheet(card: HTMLElement, picker: HTMLElement, addBtn: HTMLElement | null) {
        if (this.openSheetPicker === picker) {
          this.closeSheet(true);
          return;
        }
        this.closeSheet(false);
        const host = this.ensureSheetHost();
        this.openSheetCard = card;
        this.openSheetPicker = picker;
        this.openSheetBtn = addBtn;
        host.appendChild(picker);
        picker.hidden = false;
        card.classList.add('is-picking');
        addBtn?.setAttribute('aria-expanded', 'true');
        this.classList.add('rw--picking');
        void host.offsetWidth;
        host.classList.add('is-open');
        picker.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
      }

      private closeSheet(returnFocus: boolean) {
        if (!this.openSheetPicker || !this.openSheetCard) return;
        const card = this.openSheetCard;
        const picker = this.openSheetPicker;
        const btn = this.openSheetBtn;
        picker.hidden = true;
        card.appendChild(picker);
        card.classList.remove('is-picking');
        btn?.setAttribute('aria-expanded', 'false');
        this.classList.remove('rw--picking');
        this.sheetHost?.classList.remove('is-open');
        this.openSheetPicker = null;
        this.openSheetCard = null;
        this.openSheetBtn = null;
        if (returnFocus) btn?.focus({ preventScroll: true });
      }

      private markAdded(card: HTMLElement) {
        card.classList.remove('is-loading', 'is-picking');
        card.classList.add('is-added');
        const btn = card.querySelector<HTMLElement>('[data-rw-add]');
        if (btn) {
          btn.setAttribute('aria-label', btn.dataset.addedLabel || 'Added to bag');
          btn.removeAttribute('aria-expanded');
        }
        const picker = card.querySelector<HTMLElement>('[data-rw-picker]');
        if (picker) picker.hidden = true;
        if (this.openSheetCard === card) this.closeSheet(false);
        if (this.mobile && !reduced && navigator.vibrate) {
          try {
            navigator.vibrate(12);
          } catch {}
        }
        const panel = card.closest<HTMLElement>('[data-rw-panel]');
        if (panel) {
          const cards = Array.from(panel.querySelectorAll('.rw__item'));
          if (cards.length >= 2 && cards.every((c) => c.classList.contains('is-added'))) {
            panel.classList.add('is-complete');
            const msg = panel.querySelector('[data-rw-msg]');
            if (msg) msg.textContent = '';
          }
        }
      }

      private addSingle(card: HTMLElement) {
        if (card.classList.contains('is-added') || card.classList.contains('is-loading')) return;
        this.syncCardOptions(card, true);
        const vid = Number(card.dataset.selected);
        const panel = card.closest('[data-rw-panel]');
        const msgEl = panel?.querySelector('[data-rw-msg]');
        if (msgEl) msgEl.textContent = '';
        if (!vid) {
          if (msgEl) msgEl.textContent = this.msgError;
          return;
        }
        card.classList.add('is-loading');
        try {
          bagListeners.forEach((fn) => fn([{ id: vid, quantity: 1 }]));
          this.markAdded(card);
        } catch (err) {
          card.classList.remove('is-loading');
          if (msgEl) msgEl.textContent = err instanceof Error ? err.message : this.msgError;
        }
      }

      private addFullLook(panel: HTMLElement) {
        const cta = panel.querySelector<HTMLElement>('[data-rw-all]');
        if (!cta || panel.classList.contains('is-complete') || cta.classList.contains('is-loading')) return;
        const msgEl = panel.querySelector('[data-rw-msg]');
        if (msgEl) msgEl.textContent = '';

        const cards = Array.from(panel.querySelectorAll<HTMLElement>('.rw__item')).filter(
          (c) => !c.classList.contains('is-added')
        );
        const ready: { card: HTMLElement; id: number }[] = [];
        const pending: HTMLElement[] = [];
        for (const c of cards) {
          const vid = Number(c.dataset.selected);
          if (c.dataset.touched === '1' && vid) ready.push({ card: c, id: vid });
          else pending.push(c);
        }

        if (ready.length) {
          cta.classList.add('is-loading');
          ready.forEach((r) => r.card.classList.add('is-loading'));
          try {
            bagListeners.forEach((fn) => fn(ready.map((r) => ({ id: r.id, quantity: 1 }))));
            ready.forEach((r) => this.markAdded(r.card));
          } catch (err) {
            ready.forEach((r) => r.card.classList.remove('is-loading'));
            if (msgEl) msgEl.textContent = err instanceof Error ? err.message : this.msgError;
          }
          cta.classList.remove('is-loading');
        }

        if (pending.length) {
          if (this.mobile) {
            this.openPicker(pending[0]);
          } else {
            pending.forEach((c) => {
              const p = c.querySelector<HTMLElement>('[data-rw-picker]');
              const b = c.querySelector<HTMLElement>('[data-rw-add]');
              if (p && p.hidden) {
                p.hidden = false;
                c.classList.add('is-picking');
                b?.setAttribute('aria-expanded', 'true');
              }
            });
            this.revealCard(pending[0]);
          }
          if (msgEl) {
            const names = pending.map((c) => c.dataset.title || '').filter(Boolean).join(', ');
            msgEl.textContent = this.msgChoose.replace('[items]', names);
          }
        }
      }

      private layoutPopup() {
        const modelWrap = this.lbStage.querySelector<HTMLElement>('.rw__lb-model');
        if (!modelWrap) return;
        const sr = this.lbStage.getBoundingClientRect();
        const h = Math.max(160, Math.min(sr.height, sr.width / 0.5625));
        modelWrap.style.setProperty('--rw-model-h', `${Math.round(h)}px`);
        const sz = `${Math.round(h * 0.5625)}px`;
        modelWrap.querySelectorAll('img').forEach((img) => {
          img.sizes = sz;
        });
      }

      private openPopup() {
        if (this.zoomed) return;
        this.engage();
        this.hot(0, false);
        const hero = this.heroes[this.index];
        if (!hero) return;
        const origFig = hero.querySelector('.rw__figure');
        const aRect = origFig?.getBoundingClientRect() || null;

        this.lbStage.innerHTML = '';
        const wrap = document.createElement('div');
        wrap.className = 'rw__lb-model';
        const foot = hero.style.getPropertyValue('--rw-foot');
        if (foot) wrap.style.setProperty('--rw-foot', foot);

        const morph = hero.querySelector('.rw__morph');
        if (morph) Array.from(morph.children).forEach((ch) => wrap.appendChild(ch.cloneNode(true)));
        wrap.querySelector('[data-rw-zoom]')?.remove();
        wrap.querySelectorAll<HTMLElement>('[data-rw-pin]').forEach((p) => {
          p.tabIndex = 0;
        });
        wrap.querySelectorAll('img').forEach((img) => {
          img.setAttribute('loading', 'eager');
          img.classList.add('is-decoded');
        });

        this.lbStage.appendChild(wrap);
        this.layoutPopup();

        this.lbKicker.textContent = `${this.lb.dataset.word || 'Look'} ${String(this.index + 1).padStart(2, '0')}`;
        this.lbName.textContent = hero.dataset.name || '';

        if (!reduced && aRect) {
          const popFig = wrap.querySelector('.rw__figure');
          const bRect = popFig?.getBoundingClientRect() || null;
          if (bRect && bRect.height > 0) {
            wrap.style.transition = 'none';
            wrap.style.transformOrigin = '0 100%';
            wrap.style.transform = `translate3d(${aRect.left - bRect.left}px, ${aRect.bottom - bRect.bottom}px, 0) scale(${aRect.height / bRect.height})`;
            void wrap.offsetWidth;
            wrap.style.transition = '';
            wrap.style.transform = '';
          }
        }

        this.zoomed = true;
        this.classList.add('rw--zoom');
        this.lb.setAttribute('aria-hidden', 'false');
        this.lbClose.focus({ preventScroll: true });
      }

      private closePopup() {
        if (!this.zoomed) return;
        this.zoomed = false;
        this.hot(0, false);
        const wrap = this.lbStage.querySelector<HTMLElement>('.rw__lb-model');
        const hero = this.heroes[this.index];
        const origFig = hero?.querySelector('.rw__figure');
        if (!reduced && wrap && origFig) {
          const popFig = wrap.querySelector('.rw__figure');
          const aRect = origFig.getBoundingClientRect();
          const bRect = popFig?.getBoundingClientRect();
          if (bRect && bRect.height > 0) {
            wrap.style.transformOrigin = '0 100%';
            wrap.style.transform = `translate3d(${aRect.left - bRect.left}px, ${aRect.bottom - bRect.bottom}px, 0) scale(${aRect.height / bRect.height})`;
          }
        }
        const hadFocus = this.lb.contains(document.activeElement);
        this.classList.remove('rw--zoom');
        this.lb.setAttribute('aria-hidden', 'true');
        window.setTimeout(() => {
          if (!this.zoomed) this.lbStage.innerHTML = '';
        }, 950);
        if (hadFocus) this.stage.focus({ preventScroll: true });
      }

      private handleActionClick(e: Event) {
        if (performance.now() < this.suppressClickUntil) return;
        const t = e.target as HTMLElement;
        if (t.closest('[data-rw-pick-close]')) {
          this.closeSheet(true);
          return;
        }
        if (t.closest('[data-rw-zoom-close]')) {
          this.closePopup();
          return;
        }
        if (this.zoomed && t.closest('[data-rw-lb]') && !t.closest('.rw__lb-model') && !t.closest('.rw__lb-top')) {
          this.closePopup();
          return;
        }
        if (t.closest('[data-rw-zoom]')) {
          this.openPopup();
          return;
        }
        if (t.closest('[data-rw-next]')) {
          this.next();
          return;
        }
        if (t.closest('[data-rw-prev]')) {
          this.prev();
          return;
        }
        const tickBtn = t.closest<HTMLElement>('[data-rw-tick]');
        if (tickBtn) {
          this.go(Number(tickBtn.dataset.rwTick));
          return;
        }
        if (t.closest('[data-rw-auto]')) {
          if (!this.playing) this.engaged = false;
          this.play(!this.playing);
          return;
        }
        const pinBtn = t.closest<HTMLElement>('[data-rw-pin]');
        if (pinBtn) {
          this.engage();
          this.hot(Number(pinBtn.dataset.rwPin), true);
          return;
        }
        const goHit = t.closest('[data-rw-go]');
        if (goHit) {
          const modelEl = goHit.closest<HTMLElement>('[data-rw-model]');
          const a = modelEl ? Number(modelEl.dataset.index) : 0;
          const m = this.models[a];
          if (m) {
            const k = this.rankOf(m, Math.round(this.target));
            if (k === 0) this.openPopup();
            else if (Math.abs(k) < 6) this.moveTo(Math.round(this.target) + k);
          }
          return;
        }
        const confirmBtn = t.closest('[data-rw-confirm]');
        if (confirmBtn) {
          const card = confirmBtn.closest<HTMLElement>('.rw__item') || this.openSheetCard;
          if (card) this.addSingle(card);
          return;
        }
        const addBtn = t.closest('[data-rw-add]');
        if (addBtn) {
          const card = addBtn.closest<HTMLElement>('.rw__item');
          if (card) this.openPicker(card);
          return;
        }
        const allBtn = t.closest('[data-rw-all]');
        if (allBtn) {
          const panel = allBtn.closest<HTMLElement>('[data-rw-panel]');
          if (panel) this.addFullLook(panel);
        }
      }

      private bindEvents() {
        this.addEventListener('click', (e) => this.handleActionClick(e));

        this.panelEl.addEventListener('click', (e) => {
          if ((e.target as HTMLElement).closest('button, a, input, select, label')) this.engage();
        });
        this.panelEl.addEventListener('change', (e) => {
          const inp = (e.target as HTMLElement).closest('input[data-rw-option]');
          if (inp) {
            this.engage();
            const card = inp.closest<HTMLElement>('.rw__item');
            if (card) this.syncCardOptions(card, true);
          }
        });
        this.panelEl.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'mouse') this.panelHover = true;
        });
        this.panelEl.addEventListener('pointerleave', (e) => {
          if (e.pointerType === 'mouse') {
            this.panelHover = false;
            this.restartBar();
          }
        });
        this.panelEl.addEventListener('pointerover', (e) => {
          if (e.pointerType !== 'mouse') return;
          const card = (e.target as HTMLElement).closest<HTMLElement>('.rw__item');
          if (card) this.hot(Number(card.dataset.rwCard), false);
        });
        this.panelEl.addEventListener('pointerout', (e) => {
          if (e.pointerType !== 'mouse') return;
          const card = (e.target as HTMLElement).closest<HTMLElement>('.rw__item');
          if (card && (!e.relatedTarget || !card.contains(e.relatedTarget as Node))) this.hot(0, false);
        });

        this.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            if (this.openSheetPicker) {
              e.preventDefault();
              this.closeSheet(true);
            } else if (this.zoomed) {
              e.preventDefault();
              this.closePopup();
            }
          }
        });

        this.stage.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            this.next();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            this.prev();
          }
        });

        let ptrId: number | null = null;
        let sx = 0;
        let sy = 0;
        let startT = 0;
        let samples: { x: number; time: number }[] = [];
        let abandoned = false;

        this.stage.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          ptrId = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          startT = this.target;
          abandoned = false;
          samples = [{ x: e.clientX, time: performance.now() }];
        });

        const finishDrag = (e: PointerEvent) => {
          if (ptrId !== e.pointerId) return;
          ptrId = null;
          if (!this.dragging) return;
          this.dragging = false;
          this.classList.remove('is-dragging');
          this.suppressClickUntil = performance.now() + 60;
          try {
            this.stage.releasePointerCapture(e.pointerId);
          } catch {}
          const dx = e.clientX - sx;
          const first = samples[0];
          const last = samples[samples.length - 1];
          const dt = Math.max(1, last.time - first.time);
          const vx = (last.x - first.x) / dt;
          const from = Math.round(startT);
          if (this.mobile) {
            if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) this.moveTo(from + (dx > 0 ? -1 : 1));
            else this.moveTo(from);
          } else {
            let i = Math.round(this.target - (vx * 160) / this.unit);
            if (i === from && Math.abs(vx) > 0.3) i = from + (vx > 0 ? -1 : 1);
            this.moveTo(clamp(i, from - 2, from + 2));
          }
        };

        this.stage.addEventListener('pointermove', (e) => {
          if (this.hasCursor && this.cursorEl && e.pointerType === 'mouse') {
            const r = this.stage.getBoundingClientRect();
            this.curPos.tx = e.clientX - r.left;
            this.curPos.ty = e.clientY - r.top;
            if (!this.curPos.on) {
              this.curPos.x = this.curPos.tx;
              this.curPos.y = this.curPos.ty;
              this.curPos.on = true;
              this.cursorEl.classList.add('is-on');
            }
            if (!this.dragging) {
              const el = document.elementFromPoint(e.clientX, e.clientY);
              const isLink = Boolean(el?.closest('.rw__pin') || el?.closest('.rw__hit'));
              const isView = Boolean(el?.closest('.rw__zoom') && !isLink);
              this.cursorEl.classList.toggle('is-link', isLink);
              this.cursorEl.classList.toggle('is-view', isView);
            }
            if (!this.curPos.raf) {
              const stepCursor = () => {
                this.curPos.raf = 0;
                if (!this.curPos.on || !this.cursorEl) return;
                const f = reduced ? 1 : 0.18;
                this.curPos.x += (this.curPos.tx - this.curPos.x) * f;
                this.curPos.y += (this.curPos.ty - this.curPos.y) * f;
                this.cursorEl.style.transform = `translate3d(${this.curPos.x.toFixed(1)}px, ${this.curPos.y.toFixed(1)}px, 0)`;
                if (Math.hypot(this.curPos.tx - this.curPos.x, this.curPos.ty - this.curPos.y) >= 0.2) {
                  this.curPos.raf = requestAnimationFrame(stepCursor);
                }
              };
              this.curPos.raf = requestAnimationFrame(stepCursor);
            }
          }

          if (ptrId !== e.pointerId || abandoned) return;
          if (e.pointerType === 'mouse' && e.buttons === 0) {
            finishDrag(e);
            return;
          }
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (!this.dragging) {
            if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
              abandoned = true;
              ptrId = null;
              return;
            }
            if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
              this.dragging = true;
              this.classList.add('is-dragging');
              this.setStill(false);
              try {
                this.stage.setPointerCapture(e.pointerId);
              } catch {}
            } else {
              return;
            }
          }
          samples.push({ x: e.clientX, time: performance.now() });
          if (samples.length > 6) samples.shift();
          this.target = startT - dx / this.unit;
          this.kick();
        });

        this.stage.addEventListener('pointerup', finishDrag);
        this.stage.addEventListener('pointercancel', finishDrag);
        this.stage.addEventListener('pointerleave', () => {
          if (this.hasCursor && this.cursorEl) {
            this.curPos.on = false;
            this.cursorEl.classList.remove('is-on', 'is-link', 'is-view');
          }
        });

        this.addEventListener(
          'click',
          (e) => {
            if (performance.now() < this.suppressClickUntil) {
              e.stopPropagation();
              e.preventDefault();
            }
          },
          true
        );

        let wAcc = 0;
        let wLock = 0;
        this.stage.addEventListener(
          'wheel',
          (e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
              e.preventDefault();
              const now = performance.now();
              if (now < wLock) return;
              wAcc += e.deltaX;
              if (Math.abs(wAcc) > 45) {
                if (wAcc > 0) this.next();
                else this.prev();
                wAcc = 0;
                wLock = now + 520;
              }
            }
          },
          { passive: false }
        );

        this.onDocVisBound = () => {
          if (!document.hidden) {
            this.restartBar();
            this.kick();
          }
        };
        document.addEventListener('visibilitychange', this.onDocVisBound);
      }
    }

    if (!customElements.get('runway-section')) {
      customElements.define('runway-section', RunwayElement);
    }
  }, []);

  const totalQty = bag.reduce((s, e) => s + e.quantity, 0);
  const bagSubtotal = bag.reduce((sum, entry) => {
    const hit = VARIANT_MAP.get(entry.id);
    return hit ? sum + hit.item.price * entry.quantity : sum;
  }, 0);

  return (
    <section id="sec-runway" aria-label="Try the Look — Runway">
      <header className="site-header shopify-section-group-header-group">
        <a href="./" className="brand" aria-label="Runway home">
          <img
            src="https://reel-ref-try-the-look.vercel.app/assets/nike-logo.svg"
            width={68}
            height={24}
            alt="Nike"
          />
        </a>
        <nav aria-label="Main navigation">
          <a href="./">Home</a>
          <a href="https://nike-makknzjs.myshopify.com/pages/nike-orbit" target="_blank" rel="noopener noreferrer">
            Nike Orbit
          </a>
          <a href="https://nike-makknzjs.myshopify.com/pages/scene-rail" target="_blank" rel="noopener noreferrer">
            Hand Rail Pro
          </a>
          <a href="./" aria-current="page">
            Runway
          </a>
        </nav>
        <button type="button" id="open-bag" aria-label="Open styling bag" onClick={() => dialogRef.current?.showModal()}>
          <svg width="22" height="24" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
          </svg>
          <span data-cart-count>{totalQty}</span>
        </button>
      </header>

      <RunwayStage />

      <dialog
        id="bag-dialog"
        ref={dialogRef}
        onClick={(e) => {
          const dlg = dialogRef.current;
          if (!dlg) return;
          const r = dlg.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            dlg.close();
          }
        }}
      >
        <div className="bag-heading">
          <h2>Your styling bag</h2>
          <button type="button" id="close-bag" aria-label="Close styling bag" onClick={() => dialogRef.current?.close()}>
            ×
          </button>
        </div>
        <p className="bag-note">
          A local outfit shortlist. No payment or order is collected here. Open a piece on the original demo to
          continue.
        </p>
        <div id="bag-items">
          {bag.length === 0 ? (
            <p className="bag-note">Your styling bag is empty. Choose a size beside a piece to save it.</p>
          ) : (
            bag.map((entry, idx) => {
              const hit = VARIANT_MAP.get(entry.id);
              if (!hit) return null;
              const { item, variant } = hit;
              const u = new URL(item.url);
              if (u.hostname !== 'nike-makknzjs.myshopify.com') {
                throw new Error('Unexpected product URL');
              }
              return (
                <div key={entry.id} className="bag-row">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <h3>{item.name}</h3>
                    <p>
                      Size {variant.o[0]} · Quantity {entry.quantity} · {moneyFmt.format(item.price)}
                    </p>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      View original piece ↗
                    </a>
                  </div>
                  <button
                    type="button"
                    className="bag-remove"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => {
                      const next = bag.filter((_, i) => i !== idx);
                      saveBag(next);
                      setBag(next);
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
        <p id="bag-total">{bag.length > 0 ? `Reference subtotal ${moneyFmt.format(bagSubtotal)}` : ''}</p>
        <button type="button" id="export-bag" disabled={bag.length === 0} onClick={() => exportBagShortlist(bag)}>
          Download outfit shortlist
        </button>
      </dialog>

      <div id="bag-status" role="status" aria-live="polite" className={toastOn ? 'is-on' : undefined}>
        {toastMsg}
      </div>
    </section>
  );
}
