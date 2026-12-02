import { memo } from 'react';
import { RW_LOOKS, RW_PRODUCTS, RW_SEC_ID } from './catalog';

export const RunwayStage = memo(function RunwayStage() {
  return (
    <main>
      <runway-section
        id={`Runway-${RW_SEC_ID}`}
        className="rw rw--add-icon rw--popup rw--list has-dividers has-border"
        data-feel="balanced"
        data-blur="true"
        data-mblur="true"
        data-style="ring"
        data-mstyle="classic"
        data-fit="true"
        data-height-mode="original"
        data-height-vh="100"
        data-mheight-mode="custom"
        data-mheight-vh="109"
        data-reflect="false"
        data-autoplay="true"
        data-speed="5000"
        data-after-add="stay"
        data-bundle-code=""
        data-msg-choose="Pick a size for: [items]"
        data-msg-error="Couldn’t add to bag. Please try again."
        data-msg-soldout="Sold out"
        style={
          {
            '--rw-c-stage': '#ffffff',
            '--rw-c-panel': '#ffffff',
            '--rw-c-text': '#151413',
            '--rw-c-muted': '#66625c',
            '--rw-c-accent': '#0e0e0e',
            '--rw-c-on-accent': '#ffffff',
            '--rw-c-line': '#c8c8c8',
            '--rw-card': '#DFDFDF',
            '--rw-hf': 'var(--font-heading--family,inherit)',
            '--rw-hw': '400',
            '--rw-h-d': '46px',
            '--rw-h-m': '24px',
            '--rw-sub-d': '12px',
            '--rw-sub-m': '12px',
            '--rw-eyebrow-d': '11px',
            '--rw-eyebrow-m': '10px',
            '--rw-label-d': '10px',
            '--rw-label-m': '9px',
            '--rw-chip-d': '17px',
            '--rw-chip-m': '18px',
            '--rw-ph-d': '18px',
            '--rw-ph-m': '16px',
            '--rw-pt-size-d': '13px',
            '--rw-pt-size-m': '12px',
            '--rw-price-d': '12px',
            '--rw-price-m': '12px',
            '--rw-opt-d': '11px',
            '--rw-opt-m': '11px',
            '--rw-total-d': '16px',
            '--rw-total-m': '16px',
            '--rw-thumb-d': '92px',
            '--rw-thumb-m': '62px',
            '--rw-tag-top': '18px',
            '--rw-tag-left': '0px',
            '--rw-thumb-radius': '0px',
            '--rw-morph': '900ms',
            '--rw-bar-r': '20px',
            '--rw-panel-w': '380px',
            '--rw-panel-pad-d': '32px',
            '--rw-radius': '0px',
            '--rw-max': 'none',
            '--rw-speed': '5s',
            '--rw-ax': '40%',
            '--rw-btn-radius': '0px',
            '--rw-pill-radius': '30px',
            '--rw-add-radius': '20px',
          } as React.CSSProperties
        }
      >
        <div className="rw__sticky">
          <div className="rw__grid">
            <div className="rw__left">
              <div className="rw__head">
                <div className="rw__intro">
                  <h2 className="rw__title">Try the Look.</h2>
                  <p className="rw__sub">Six looks, styled head to toe. Tap a pin to see the piece.</p>
                </div>
                <span className="rw__sr" aria-live="polite" aria-atomic="true" data-rw-live="" />
              </div>

              <div
                className="rw__stage"
                data-rw-stage=""
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Try the Look. — use arrow keys or swipe to change look"
              >
                <div className="rw__actors" data-rw-actors="">
                  {RW_LOOKS.map((look, i) => {
                    const src640 = `https://reel-ref-try-the-look.vercel.app/assets/model-${look.modelNum}-640.webp`;
                    const src1080 = `https://reel-ref-try-the-look.vercel.app/assets/original-look-${look.modelNum}.webp`;
                    return (
                      <div key={look.key} className="rw__model" data-rw-model="" data-index={i} aria-hidden="true">
                        <span className="rw__shadow" />
                        <div className="rw__figure" style={{ '--rw-ar': '0.5625' } as React.CSSProperties}>
                          <div className="rw__art">
                            <img
                              src={src640}
                              srcSet={`${src640} 640w, ${src1080} 1080w`}
                              sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                              loading="eager"
                              decoding="async"
                              width={1100}
                              height={1956}
                              draggable={false}
                              data-model-image=""
                              alt={look.name}
                            />
                            <button
                              type="button"
                              className="rw__hit"
                              data-rw-go={i}
                              aria-label={`Look ${i + 1}: ${look.name}`}
                              tabIndex={-1}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rw__heroes" data-rw-heroes="">
                  {RW_LOOKS.map((look, i) => {
                    const src640 = `https://reel-ref-try-the-look.vercel.app/assets/model-${look.modelNum}-640.webp`;
                    const src1080 = `https://reel-ref-try-the-look.vercel.app/assets/original-look-${look.modelNum}.webp`;
                    return (
                      <div
                        key={look.key}
                        className={`rw__hero${i === 0 ? ' is-on' : ''}`}
                        data-rw-hero=""
                        data-index={i}
                        data-name={look.name}
                        data-label={`Look ${i + 1}: ${look.name}`}
                        data-probe={src640}
                        aria-hidden={i === 0 ? 'false' : 'true'}
                      >
                        <div className="rw__morph">
                          <span className="rw__shadow" />
                          <div className="rw__figure" style={{ '--rw-ar': '0.5625' } as React.CSSProperties}>
                            <div className="rw__art">
                              <img
                                src={src640}
                                srcSet={`${src640} 640w, ${src1080} 1080w`}
                                sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                                loading="eager"
                                decoding="async"
                                width={1100}
                                height={1956}
                                draggable={false}
                                data-model-image=""
                                alt={look.name}
                              />
                              <button
                                type="button"
                                className="rw__zoom"
                                data-rw-zoom=""
                                aria-label={`View look: ${look.name}`}
                                tabIndex={i === 0 ? 0 : -1}
                              />
                              <div className="rw__pins">
                                {look.pins.map((pin, pIdx) => {
                                  const prod = RW_PRODUCTS[pin.productId];
                                  return (
                                    <button
                                      key={`${look.key}-${pIdx}`}
                                      type="button"
                                      className="rw__pin"
                                      data-rw-pin={pIdx + 1}
                                      data-tip={prod.name}
                                      style={{ left: `${pin.left}%`, top: `${pin.top}%`, '--pi': pIdx + 1 } as React.CSSProperties}
                                      aria-label={`${pIdx + 1}: ${prod.name}`}
                                      tabIndex={-1}
                                    >
                                      <span className="rw__pin-dot">{pIdx + 1}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <span className="rw__sweep" />
                <span className="rw__cursor" data-rw-cursor="">
                  <span className="rw__cursor-in">
                    <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                    <span className="rw__cursor-label rw__cursor-view">View</span>
                  </span>
                </span>
                <span className="rw__walk">
                  <span className="rw__walk-line" />
                </span>
              </div>

              <div className="rw__controls">
                <button type="button" className="rw__icon" data-rw-prev="" aria-label="Previous look">
                  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M25 7H1M7 1L1 7l6 6" />
                  </svg>
                </button>
                <div className="rw__ticks">
                  {RW_LOOKS.map((look, i) => (
                    <button
                      key={look.key}
                      type="button"
                      className="rw__tick"
                      data-rw-tick={i}
                      aria-current={i === 0 ? 'true' : 'false'}
                      aria-label={`Look ${i + 1}: ${look.name}`}
                    >
                      <span className="rw__tick-bar" />
                      <span className="rw__tick-label">
                        0{i + 1}
                        <span className="rw__tick-name">&nbsp;&nbsp;{look.name}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" className="rw__icon rw__auto" data-rw-auto="" aria-pressed="false" aria-label="Autoplay">
                  <svg className="rw__ico-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                  <svg className="rw__ico-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                  </svg>
                </button>
                <button type="button" className="rw__icon" data-rw-next="" aria-label="Next look">
                  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 7h24M19 1l6 6-6 6" />
                  </svg>
                </button>
              </div>

              <div className="rw__lb" data-rw-lb="" data-word="Look" role="region" aria-label="View look" aria-hidden="true">
                <div className="rw__lb-stage" data-rw-lb-stage="" />
                <div className="rw__lb-top">
                  <p className="rw__lb-cap">
                    <span className="rw__lb-kicker" data-rw-lb-kicker="" />
                    <span className="rw__lb-name" data-rw-lb-name="" />
                  </p>
                  <button type="button" className="rw__lb-close" data-rw-zoom-close="" aria-label="Close">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M5 5l14 14M19 5L5 19" />
                    </svg>
                  </button>
                </div>
                <p className="rw__lb-hint">Tap a dot to shop the piece</p>
              </div>
            </div>

            <div className="rw__panel has-rule">
              <div className="rw__panel-inner">
                <div className="rw__panel-head">
                  <h3 className="rw__panel-title">In this look</h3>
                  <span className="rw__label" data-rw-pieces="">
                    3 pieces
                  </span>
                </div>
                {RW_LOOKS.map((look, i) => (
                  <div
                    key={look.key}
                    className={`rw__look-panel${i === 0 ? ' is-in' : ''}`}
                    data-rw-panel={i}
                    hidden={i !== 0}
                  >
                    <div className="rw__mhead">
                      <span className="rw__mhead-title">{look.name}</span>
                      <span className="rw__label">3 pieces</span>
                    </div>
                    <ul className="rw__items" role="list">
                      {look.pins.map((pin, pIdx) => {
                        const prod = RW_PRODUCTS[pin.productId];
                        const num = pIdx + 1;
                        const pickerId = `Picker-${RW_SEC_ID}-look_${look.key}-${num}`;
                        const optName = `Opt-${RW_SEC_ID}-look_${look.key}-${num}-1`;
                        return (
                          <li
                            key={`${look.key}-${num}`}
                            className="rw__item"
                            data-rw-card={num}
                            style={{ '--i': num } as React.CSSProperties}
                            data-title={prod.name}
                          >
                            {pin.tag && (
                              <span className="rw__tag">
                                <span className="rw__tag-text">{pin.tag}</span>
                              </span>
                            )}
                            <a
                              className="rw__media"
                              href={prod.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              tabIndex={-1}
                              aria-hidden="true"
                            >
                              <img src={prod.image} width={400} height={prod.h} loading="lazy" decoding="async" alt="" />
                              <span className="rw__num">{num}</span>
                            </a>
                            <div className="rw__info">
                              <span className="rw__type">{prod.vendor}</span>
                              <a className="rw__name" href={prod.url} target="_blank" rel="noopener noreferrer">
                                {prod.name}
                              </a>
                              <span className="rw__price">
                                <span>{prod.priceStr}</span>
                              </span>
                            </div>
                            <button
                              type="button"
                              className="rw__add"
                              data-rw-add=""
                              aria-expanded="false"
                              aria-controls={pickerId}
                              aria-label={`Add to bag: ${prod.name}`}
                              data-added-label={`Added to bag: ${prod.name}`}
                            >
                              <svg className="rw__ico-plus" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                                <path d="M12 4v16M4 12h16" />
                              </svg>
                              <svg className="rw__ico-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M4.5 12.5l5 5L19.5 7" />
                              </svg>
                              <svg className="rw__ico-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M12 3a9 9 0 1 1-9 9" />
                              </svg>
                            </button>
                            <div className="rw__picker" id={pickerId} data-rw-picker="" hidden>
                              <script
                                type="application/json"
                                data-rw-variants=""
                                dangerouslySetInnerHTML={{ __html: JSON.stringify(prod.variants) }}
                              />
                              <div className="rw__picker-head">
                                <img
                                  className="rw__picker-img"
                                  src={prod.image}
                                  width={160}
                                  height={prod.sh}
                                  loading="lazy"
                                  decoding="async"
                                  alt=""
                                />
                                <div className="rw__picker-meta">
                                  <span className="rw__picker-title">{prod.name}</span>
                                  <span className="rw__picker-price">{prod.priceStr}</span>
                                </div>
                                <button type="button" className="rw__picker-close" data-rw-pick-close="" aria-label="Close">
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M5 5l14 14M19 5L5 19" />
                                  </svg>
                                </button>
                              </div>
                              <fieldset className="rw__opt">
                                <legend className="rw__opt-name">{prod.legend}</legend>
                                <div className="rw__vals">
                                  {prod.variants.map((v, vIdx) => (
                                    <label key={v.id} className="rw__pill">
                                      <input
                                        type="radio"
                                        name={optName}
                                        value={v.o[0]}
                                        data-rw-option="0"
                                        defaultChecked={vIdx === 0}
                                      />
                                      <span className="rw__pill-label">{v.o[0]}</span>
                                    </label>
                                  ))}
                                </div>
                              </fieldset>
                              <button type="button" className="rw__confirm" data-rw-confirm="">
                                <span data-rw-confirm-label="" data-add="Add to bag">
                                  Add to bag
                                </span>
                                <span className="rw__sr"> — {prod.name}</span>
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="rw__bundle has-rule">
                      <p className="rw__msg" data-rw-msg="" role="status" aria-live="polite" />
                      <div className="rw__bundle-row">
                        <div className="rw__bundle-copy">
                          <span className="rw__bundle-title">Complete the look</span>
                          <span className="rw__bundle-note">Bundle all 3 and save 10%</span>
                        </div>
                        <div className="rw__bundle-price">
                          <s>$547.00</s>
                          <strong>$492.30</strong>
                        </div>
                      </div>
                      <button type="button" className="rw__cta" data-rw-all="">
                        <span className="rw__cta-add">Add full look to bag</span>
                        <span className="rw__cta-m">Add full look — $492.30</span>
                        <span className="rw__cta-done">Full look in your bag</span>
                        <svg className="rw__ico-arrow" width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 7h24M19 1l6 6-6 6" />
                        </svg>
                        <svg className="rw__ico-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M12 3a9 9 0 1 1-9 9" />
                        </svg>
                      </button>
                    </div>
                    <template data-rw-pieces-text="" data-text="3 pieces" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </runway-section>
    </main>
  );
});
