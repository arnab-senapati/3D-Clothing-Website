'use client';

import {
  VERREL_CROPS,
  VERREL_NAMES,
  VERREL_SHEETS,
} from '@/components/maison-verrel/data';
import './footer.css';

const RUNWAY_LINKS = [
  { label: 'VirtualFit Hero', href: '#sec-virtualfit' },
  { label: 'Try the Look', href: '#sec-runway' },
  { label: 'Maison Edit', href: '#sec-maison' },
  { label: 'Maison Vell', href: '#sec-vell' },
  { label: 'Vestra Outer', href: '#sec-vestra' },
];

const RAIL_LINKS = [
  { label: 'Perlé Silk Rail', href: '#sec-perle' },
  { label: 'Hina Wardrobe', href: '#sec-hina' },
  { label: 'Bunto° Knit Ring', href: '#sec-bunto' },
  { label: 'Offcut Archive', href: '#sec-offcut' },
  { label: 'Maison Verrel', href: '#sec-verrel' },
];

const STUDIO_LINKS = [
  { label: 'VirtualFit Studio', href: '#sec-virtualfit' },
  { label: 'Runway Lookbook', href: '#sec-runway' },
  { label: 'Maison Edit Lab', href: '#sec-maison' },
  { label: 'Perlé Atelier', href: '#sec-perle' },
  { label: 'Hina & Bunto°', href: '#sec-hina' },
  { label: 'Offcut.store', href: '#sec-offcut' },
  { label: 'Verrel & Vestra', href: '#sec-verrel' },
];

interface GarmentParadeItem {
  k: number;
  scale: number;
  yOffset: number;
  swayDur: number;
  swayDelay: number;
}

const BACK_PARADE: GarmentParadeItem[] = [
  { k: 1, scale: 0.34, yOffset: 10, swayDur: 5.4, swayDelay: -0.6 },
  { k: 4, scale: 0.33, yOffset: 2, swayDur: 6.1, swayDelay: -2.1 },
  { k: 0, scale: 0.36, yOffset: 24, swayDur: 5.8, swayDelay: -1.3 },
  { k: 7, scale: 0.35, yOffset: 0, swayDur: 6.4, swayDelay: -3.4 },
  { k: 2, scale: 0.34, yOffset: 12, swayDur: 5.2, swayDelay: -4.2 },
  { k: 6, scale: 0.34, yOffset: 6, swayDur: 5.9, swayDelay: -2.8 },
];

const FRONT_PARADE: GarmentParadeItem[] = [
  { k: 2, scale: 0.45, yOffset: 8, swayDur: 4.8, swayDelay: -0.4 },
  { k: 5, scale: 0.44, yOffset: 0, swayDur: 5.3, swayDelay: -1.9 },
  { k: 3, scale: 0.48, yOffset: 28, swayDur: 4.6, swayDelay: -3.1 },
  { k: 7, scale: 0.46, yOffset: -6, swayDur: 5.6, swayDelay: -1.1 },
  { k: 1, scale: 0.45, yOffset: 10, swayDur: 5.0, swayDelay: -2.6 },
  { k: 4, scale: 0.44, yOffset: 4, swayDur: 5.4, swayDelay: -3.9 },
];

const MOTES = [
  { left: '6%', bottom: '18%', size: 4, dur: 6.2, delay: -1.2 },
  { left: '14%', bottom: '28%', size: 3, dur: 7.4, delay: -3.8 },
  { left: '23%', bottom: '14%', size: 5, dur: 5.9, delay: -2.1 },
  { left: '34%', bottom: '32%', size: 3.5, dur: 6.8, delay: -0.9 },
  { left: '43%', bottom: '20%', size: 4.5, dur: 7.1, delay: -4.4 },
  { left: '54%', bottom: '26%', size: 3, dur: 6.0, delay: -2.7 },
  { left: '65%', bottom: '16%', size: 4, dur: 6.5, delay: -1.5 },
  { left: '74%', bottom: '30%', size: 3.5, dur: 7.2, delay: -3.2 },
  { left: '84%', bottom: '22%', size: 4.5, dur: 5.8, delay: -0.5 },
  { left: '92%', bottom: '18%', size: 3, dur: 6.9, delay: -2.9 },
];

function getResponsiveVerrelStyle(item: GarmentParadeItem) {
  const [y, h, hookX] = VERREL_CROPS.front[item.k];
  const s = item.scale;
  return {
    width: `calc(${(340 * s).toFixed(2)} * var(--vf-fu))`,
    height: `calc(${((h + 6) * s).toFixed(2)} * var(--vf-fu))`,
    backgroundImage: `url("${VERREL_SHEETS.front}")`,
    backgroundSize: `calc(${(1360 * s).toFixed(2)} * var(--vf-fu)) auto`,
    backgroundPosition: `calc(${(-(hookX - 170) * s).toFixed(2)} * var(--vf-fu)) calc(${(-y * s).toFixed(2)} * var(--vf-fu))`,
    backgroundRepeat: 'no-repeat',
    marginTop: `calc(${item.yOffset} * var(--vf-fu))`,
    animationDuration: `${item.swayDur}s`,
    animationDelay: `${item.swayDelay}s`,
  } as const;
}

export function SiteFooter() {
  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="sec-footer" aria-label="VirtualFit Studio Footer">
      <div className="vf-footer__stage" aria-hidden="true">
        <div className="vf-stage-sky" />

        {/* Back depth garment parade */}
        <div className="vf-parade-track vf-parade-track--back">
          {[...BACK_PARADE, ...BACK_PARADE].map((item, idx) => (
            <div key={`b-${idx}`} className="vf-parade-slot">
              <div
                className="vf-parade-garm"
                style={getResponsiveVerrelStyle(item)}
                title={VERREL_NAMES[item.k]}
              />
            </div>
          ))}
        </div>

        {/* Front midground billowing dress & tailoring parade */}
        <div className="vf-parade-track vf-parade-track--front">
          {[...FRONT_PARADE, ...FRONT_PARADE].map((item, idx) => (
            <div key={`f-${idx}`} className="vf-parade-slot">
              <div
                className="vf-parade-garm"
                style={getResponsiveVerrelStyle(item)}
                title={VERREL_NAMES[item.k]}
              />
            </div>
          ))}
        </div>

        {/* Warm shimmer motes drifting through the dusk haze */}
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="vf-mote"
            style={{
              left: m.left,
              bottom: m.bottom,
              width: `calc(${m.size} * var(--vf-fu))`,
              height: `calc(${m.size} * var(--vf-fu))`,
              animationDuration: `${m.dur}s`,
              animationDelay: `${m.delay}s`,
            }}
          />
        ))}
      </div>

      <p className="vf-footer__wordmark" aria-hidden="true">
        VirtualFit
      </p>

      <div className="vf-footer__fog" aria-hidden="true" />

      <div className="vf-footer__content">
        <div className="vf-fbrand">
          <a
            href="#sec-virtualfit"
            className="vf-fbrand__logo"
            aria-label="VirtualFit home"
            onClick={(e) => scrollTo(e, '#sec-virtualfit')}
          >
            <span className="vf-fbrand__mark" aria-hidden="true" />
            <span>VirtualFit</span>
          </a>

          <h2 className="vf-fbrand__title">The calm atelier for spatial fit</h2>

          <p className="vf-fbrand__text">
            VirtualFit brings 3D try-on, curated runway looks, velvet and silk rails,
            live lookbooks, tailoring previews, and wardrobe picks into one serene space.
          </p>

          <a
            href="#sec-virtualfit"
            className="vf-fbrand__cta"
            onClick={(e) => scrollTo(e, '#sec-virtualfit')}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6 7h12l1 14H5L6 7Zm3.5 0V5.5a2.5 2.5 0 0 1 5 0V7h-5Z" />
            </svg>
            Enter VirtualFit Studio
          </a>

          <p className="vf-fbrand__copy">© 2026 VirtualFit Atelier - Styled for SS27.</p>

          <p className="vf-fbrand__by">
            Curated with{' '}
            <span className="vf-fbrand__heart" aria-label="care">
              💙
            </span>{' '}
            across{' '}
            <span className="vf-fbrand__author">
              <span className="vf-fbrand__avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <rect width="24" height="24" fill="#e6e6e3" />
                  <circle cx="12" cy="9.2" r="4.4" fill="#1b1b1b" />
                  <path d="M3 25c0-6 4-9.4 9-9.4S21 19 21 25Z" fill="#1b1b1b" />
                </svg>
              </span>
              10 Boutique Houses
            </span>
          </p>

          <ul className="vf-fbrand__status" aria-label="Studio status">
            <li className="vf-chip">
              <span className="vf-chip__dot" aria-hidden="true" />
              10 Collections live
            </li>
            <li className="vf-chip">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 11a8 8 0 1 0-2.3 5.7" />
                <path d="M20 4v7h-7" />
              </svg>
              SS27 · Updated today
            </li>
            <li className="vf-chip">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z" />
              </svg>
              4.9 Fit Accuracy
            </li>
          </ul>
        </div>

        <nav className="vf-col vf-col--menu" aria-label="Runways">
          <h3 className="vf-col__title">Runways</h3>
          <ul className="vf-col__list">
            {RUNWAY_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} onClick={(e) => scrollTo(e, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="vf-col" aria-label="Rails">
          <h3 className="vf-col__title">Boutique Rails</h3>
          <ul className="vf-col__list">
            {RAIL_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} onClick={(e) => scrollTo(e, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="vf-col" aria-label="From our houses">
          <h3 className="vf-col__title">From our houses</h3>
          <ul className="vf-col__list">
            {STUDIO_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} onClick={(e) => scrollTo(e, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
