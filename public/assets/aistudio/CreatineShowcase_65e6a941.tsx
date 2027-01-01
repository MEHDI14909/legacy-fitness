/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Flame, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { ProductTub3D, type CreatineVariantKey } from './CreatineTub3D';

interface CreatineStep {
  from: number;
  to: number;
  variant: CreatineVariantKey;
  color: string;
  num: string;
  total: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  label: string;
}

const CREATINE_STEPS: CreatineStep[] = [
  {
    from: 0.0,
    to: 0.3,
    variant: 'volt',
    color: '#91C918',
    num: '01',
    total: '04',
    icon: <Sparkles className="w-4 h-4" />,
    title: 'Crea Volt · Pure 5g.',
    description:
      'Micronized 200-mesh creatine monohydrate engineered for explosive reps, raw strength output, and full muscle volume.',
    label: 'Purity',
  },
  {
    from: 0.3,
    to: 0.6,
    variant: 'glacier',
    color: '#3B82F6',
    num: '02',
    total: '04',
    icon: <ShieldCheck className="w-4 h-4" />,
    title: 'Crea Glacier · Instant Mix.',
    description:
      'Ultra-filtered crystalline creatine that dissolves cleanly in cold water with zero grit and effortless daily absorption.',
    label: 'Solubility',
  },
  {
    from: 0.6,
    to: 0.85,
    variant: 'crimson',
    color: '#E83B48',
    num: '03',
    total: '04',
    icon: <Flame className="w-4 h-4" />,
    title: 'Crea Crimson · HCl Power.',
    description:
      'Concentrated creatine hydrochloride built for rapid uptake, zero water bloat, and sharper recovery between heavy sets.',
    label: 'Power',
  },
  {
    from: 0.85,
    to: 1.01,
    variant: 'volt',
    color: '#8B5CF6',
    num: '04',
    total: '04',
    icon: <Zap className="w-4 h-4" />,
    title: 'Built For Daily Strength.',
    description:
      'Clean lab-tested creatine formulas made to power every working set, every single day.',
    label: 'Strength',
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smooth(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function CreatineShowcase() {
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const zoomTitleRef = useRef<HTMLHeadingElement | null>(null);
  const portalCircleRef = useRef<HTMLDivElement | null>(null);
  const portalMetaTopRef = useRef<HTMLDivElement | null>(null);
  const portalMetaBotRef = useRef<HTMLDivElement | null>(null);
  const portalRingRef = useRef<HTMLDivElement | null>(null);
  const portalRuleRef = useRef<HTMLDivElement | null>(null);

  const sequenceRef = useRef<HTMLDivElement | null>(null);
  const targetPRef = useRef(0);
  const displayPRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [smoothP, setSmoothP] = useState(0);
  const [subHidden, setSubHidden] = useState(false);
  const [tiltBias, setTiltBias] = useState({ x: 0, y: 0 });

  // Full-screen sticky zoom-through chapter portal (Protein → Creatine)
  useEffect(() => {
    let raf = 0;
    const updateDivider = () => {
      const el = dividerRef.current;
      if (!el) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const rect = el.getBoundingClientRect();
      const raw = clamp01(-rect.top / total);

      // Phase A: gentle entrance & ring build (0..0.42), Phase B: full zoom-through white portal (0.35..1.0)
      const zoomEase = smooth(raw);
      const openEase = smooth(Math.max(0, (raw - 0.18) / 0.78));
      const fadeChrome = 1 - smooth(Math.max(0, (raw - 0.08) / 0.36));
      const titleFade = 1 - smooth(Math.max(0, (raw - 0.48) / 0.36));

      if (zoomTitleRef.current) {
        const s = lerp(0.86, 4.4, zoomEase * zoomEase * 0.8 + zoomEase * 0.2);
        zoomTitleRef.current.style.transform = `scale(${s}) translate3d(0, 0, 0)`;
        zoomTitleRef.current.style.opacity = `${titleFade}`;
        zoomTitleRef.current.style.letterSpacing = `${lerp(-0.03, 0.12, zoomEase)}em`;
      }
      if (portalCircleRef.current) {
        // Expands seamlessly from a crisp subtle center disc into full-viewport pure white stage
        const maxScale = Math.hypot(window.innerWidth, window.innerHeight) / 140 + 1;
        const cs = lerp(0.0, maxScale, openEase * openEase);
        portalCircleRef.current.style.transform = `scale(${cs})`;
        portalCircleRef.current.style.opacity = `${raw > 0.14 ? 1 : 0}`;
      }
      if (portalRingRef.current) {
        portalRingRef.current.style.transform = `scale(${lerp(0.88, 1.85, zoomEase)})`;
        portalRingRef.current.style.opacity = `${lerp(0.32, 0, smooth(raw / 0.75))}`;
      }
      if (portalMetaTopRef.current) {
        portalMetaTopRef.current.style.opacity = `${fadeChrome}`;
        portalMetaTopRef.current.style.transform = `translate3d(0, ${lerp(0, -24, zoomEase)}px, 0)`;
      }
      if (portalMetaBotRef.current) {
        portalMetaBotRef.current.style.opacity = `${fadeChrome}`;
        portalMetaBotRef.current.style.transform = `translate3d(0, ${lerp(0, 24, zoomEase)}px, 0)`;
      }
      if (portalRuleRef.current) {
        portalRuleRef.current.style.transform = `scaleX(${raw})`;
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateDivider);
    };
    updateDivider();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Smooth damped scroll loop across 500vh (slightly brisker pacing)
  useEffect(() => {
    const startLoop = () => {
      if (rafRef.current !== null) return;
      const tick = () => {
        const diff = targetPRef.current - displayPRef.current;
        if (Math.abs(diff) < 0.0003) {
          displayPRef.current = targetPRef.current;
          setSmoothP(displayPRef.current);
          rafRef.current = null;
          return;
        }
        displayPRef.current += diff * 0.13;
        setSmoothP(displayPRef.current);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const wrap = sequenceRef.current;
      if (!wrap) return;
      const total = Math.max(1, wrap.offsetHeight - window.innerHeight);
      const rect = wrap.getBoundingClientRect();
      const p = clamp01(-rect.top / total);
      targetPRef.current = p;
      setSubHidden(p > 0.025);
      startLoop();
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  let activeIdx = 0;
  let stepLocal = 0;
  for (let i = 0; i < CREATINE_STEPS.length; i++) {
    const s = CREATINE_STEPS[i];
    if (smoothP >= s.from && smoothP < s.to) {
      activeIdx = i;
      stepLocal = clamp01((smoothP - s.from) / (s.to - s.from));
      break;
    }
  }
  const activeStep = CREATINE_STEPS[activeIdx];

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTiltBias({ x: nx, y: ny });
  };

  const onStagePointerLeave = () => {
    setTiltBias({ x: 0, y: 0 });
  };

  return (
    <section id="creatine" aria-label="Creatine series" className="w-full">
      {/* ══════════════════════════════════════════════════════════════════
          PART 1: PREMIUM FULL-SCREEN STICKY ZOOM-THROUGH PORTAL
                  Clean warm peach chapter break (NO image, straight CREATINE)
                  zooming straight through into the white Creatine stage.
         ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={dividerRef}
        className="relative w-full"
        style={{ height: '210vh' }}
      >
        <div
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center px-6 sm:px-10"
          style={{
            background: 'linear-gradient(180deg, #F6E9DD 0%, #EFE0D3 55%, #F8F1EA 100%)',
            color: '#181412',
          }}
        >
          {/* Expanding pure-white portal disc that fills the entire screen as you zoom through */}
          <div
            ref={portalCircleRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 w-[140px] h-[140px] -ml-[70px] -mt-[70px] rounded-full bg-white will-change-transform"
            style={{ transform: 'scale(0)', opacity: 0 }}
          />

          {/* Subtle hairline circular framing ring */}
          <div
            ref={portalRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 w-[min(68vw,520px)] h-[min(68vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#8E6F5A]/30 will-change-transform"
          />

          {/* Top editorial chapter metadata (signals clearly: Protein ended → Creatine begins) */}
          <div
            ref={portalMetaTopRef}
            className="absolute top-22 sm:top-24 inset-x-6 sm:inset-x-12 max-w-[1360px] mx-auto flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#7D6352] will-change-transform"
          >
            <span>01 · Protein Series Complete</span>
            <span className="hidden sm:inline h-px flex-1 mx-6 bg-[#8E6F5A]/25" />
            <span>Chapter 02 · Next</span>
          </div>

          {/* Monumental straight CREATINE title zooming straight toward viewer */}
          <div className="relative z-10 flex flex-col items-center text-center pointer-events-none">
            <h2
              ref={zoomTitleRef}
              className="font-black uppercase leading-none text-[#151414] will-change-transform select-none"
              style={{
                fontFamily: '"Schibsted Grotesk", system-ui, sans-serif',
                fontSize: 'clamp(3.2rem, 11.5vw, 9.6rem)',
                letterSpacing: '-0.03em',
              }}
            >
              CREATINE
            </h2>
          </div>

          {/* Bottom chapter details + scroll cue */}
          <div
            ref={portalMetaBotRef}
            className="absolute bottom-8 sm:bottom-11 inset-x-6 sm:inset-x-12 max-w-[1360px] mx-auto flex flex-col items-center gap-4 will-change-transform"
          >
            <div className="w-full flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#7D6352]">
              <span>Pure 5g · Monohydrate</span>
              <span className="hidden sm:inline">Scroll To Enter</span>
              <span>Instant Mix · HCl</span>
            </div>
            <div className="w-full h-[2px] bg-[#8E6F5A]/20 rounded-full overflow-hidden">
              <div
                ref={portalRuleRef}
                className="h-full w-full origin-left bg-[#181412]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          PART 2: SMOOTH 500vh PINNED 360° + UP/DOWN 3D CREATINE TUB
                  Sleeker compact tub shifted cleanly away from left glass card!
         ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={sequenceRef}
        className="fsh-root relative w-full"
        style={{ height: '500vh' }}
      >
        <div
          className="fsh-stage"
          onPointerMove={onStagePointerMove}
          onPointerLeave={onStagePointerLeave}
        >
          {/* Soft subtle color aura tinting behind the rotating tub */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[54%] left-1/2 lg:left-[56%] -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full blur-[100px] transition-colors duration-700"
            style={{
              backgroundColor: activeStep.color,
              opacity: 0.13,
            }}
          />

          {/* Bold ALL-CAPS display heading — zero gradient */}
          <div className="fsh-copy">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-[#58606a]/80 mb-2">
              Micronized · Monohydrate · HCl
            </p>
            <h2 className="fsh-title">
              <span className="fsh-title-dark">RAW POWER</span>{' '}
              <span className="fsh-title-plain">CREATINE</span>
            </h2>
            <p className={`fsh-sub ${subHidden ? 'fsh-sub-hidden' : ''}`}>
              Scroll to rotate through every formula.
            </p>
          </div>

          {/* Sleek Compact 3D Tub — nicely centered vertically & balanced beside the info card */}
          <div className="relative z-20 w-[250px] h-[250px] sm:w-[320px] sm:h-[320px] lg:w-[390px] lg:h-[390px] mt-10 sm:mt-16 lg:mt-20 lg:ml-[150px] xl:ml-[180px] pointer-events-none">
            <ProductTub3D
              variant={activeStep.variant}
              scrollProgress={smoothP}
              tiltBias={tiltBias}
              cameraZ={7.5}
            />
          </div>

          {/* Ultra-transparent Floating Glass Step Card (never overlaps the 3D tub!) */}
          <div className="fsh-cards">
            {CREATINE_STEPS.map((s, i) => {
              const isActive = activeIdx === i;
              const isPrev = activeIdx >= 0 && i < activeIdx;
              return (
                <article
                  key={s.num}
                  style={{ ['--c' as string]: s.color }}
                  className={`fsh-card ${isActive ? 'fsh-card-active' : ''} ${
                    isPrev ? 'fsh-card-prev' : ''
                  }`}
                >
                  <div className="fsh-card-inner">
                    <span aria-hidden="true" className="fsh-card-glow" />
                    <div className="fsh-card-head">
                      <span className="fsh-card-num">
                        <strong>{s.num}</strong> / {s.total}
                      </span>
                      <span aria-hidden="true" className="fsh-card-icon">
                        {s.icon}
                      </span>
                    </div>
                    <h3 className="fsh-card-title">{s.title}</h3>
                    <p className="fsh-card-desc">{s.description}</p>
                    <div className="fsh-card-foot">
                      <div className="fsh-ticks">
                        {CREATINE_STEPS.map((_, j) => {
                          const done = j < activeIdx;
                          const cur = j === activeIdx;
                          return (
                            <i key={j} className="fsh-tick">
                              <span
                                style={{
                                  transform: `scaleX(${done ? 1 : cur ? stepLocal : 0})`,
                                  transition: done ? 'none' : 'transform 140ms linear',
                                }}
                              />
                            </i>
                          );
                        })}
                      </div>
                      <span className="fsh-card-label">{s.label}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Thin Bottom Scroll Progress Fill */}
          <div className="fsh-progress">
            <span
              className="fsh-progress-fill"
              style={{ width: `${smoothP * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
