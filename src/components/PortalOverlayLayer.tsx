/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

export interface PortalOverlayProps {
  /** Primary display line (crisp architectural neo-grotesk) */
  headline: string;
  /** Optional contrasting editorial second line (Newsreader italic) */
  headlineAccent?: string;
  /** Preserved italic subtitle displayed beneath the manifesto */
  subtitle?: string;
  topLeft: string;
  topRight: string;
  bottomLeft: string;
  bottomRight: string;
  /** Target scroll progress (0..1) inside the parent track */
  progress: number;
  /** Target 0..1 entrance progress as this section glides into view */
  washIn?: number;
  /** Timeline slice inside `progress` for word-by-word illumination */
  revealEnd?: number;
  /** Timeline slice inside `progress` for the borderless soft aperture reveal */
  openStart?: number;
  openEnd?: number;
  /** Rich center background color */
  backgroundColor?: string;
  /** Outer radial gradient edge color */
  backgroundDeep?: string;
  /** Primary display text color */
  textColor?: string;
  /** Contrasting accent color for the bold staggered second line */
  accentTextColor?: string;
  /** Secondary editorial text color */
  mutedTextColor?: string;
  /** Subtle hairline rule color */
  accentLineColor?: string;
  /** Subtle radial spotlight color */
  spotlightColor?: string;
}

/**
 * Editorial Apple-style scroll-scrubbed word illumination overlay:
 * - Zero stretched/weird fonts: pairs tight architectural Inter Tight with bold condensed accent type.
 * - Dynamic staggered editorial layout: line 1 sits slightly left while the bold second line shifts right.
 * - Every word glides gently up onto its baseline and illuminates smoothly from ghost
 *   opacity (0.15) to razor-sharp full ink (1.0) as you scroll.
 */
export function PortalOverlayLayer({
  headline,
  headlineAccent,
  subtitle,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
  progress: targetProgress,
  washIn: targetWashIn = 1,
  revealEnd = 0.62,
  openStart = 0.66,
  openEnd = 0.97,
  backgroundColor = '#F6E4D4',
  backgroundDeep = '#E5C4AA',
  textColor = '#231A14',
  accentTextColor,
  mutedTextColor = 'rgba(35, 26, 20, 0.64)',
  accentLineColor = 'rgba(35, 26, 20, 0.2)',
  spotlightColor = 'rgba(255, 255, 255, 0.34)',
}: PortalOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Frame-rate-independent inertial RAF damper
  const targetPRef = useRef(clamp01(targetProgress));
  const targetWRef = useRef(clamp01(targetWashIn));
  const displayPRef = useRef(clamp01(targetProgress));
  const displayWRef = useRef(clamp01(targetWashIn));
  const lastTsRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [smoothed, setSmoothed] = useState({
    p: clamp01(targetProgress),
    w: clamp01(targetWashIn),
  });

  useEffect(() => {
    targetPRef.current = clamp01(targetProgress);
    targetWRef.current = clamp01(targetWashIn);

    if (rafRef.current !== null) return;
    lastTsRef.current = 0;

    const tick = (now: number) => {
      const dt = lastTsRef.current ? Math.min(48, now - lastTsRef.current) : 16.67;
      lastTsRef.current = now;
      const alphaP = 1 - Math.exp(-dt * 0.0085);
      const alphaW = 1 - Math.exp(-dt * 0.011);

      const dp = targetPRef.current - displayPRef.current;
      const dw = targetWRef.current - displayWRef.current;

      if (Math.abs(dp) < 0.00025 && Math.abs(dw) < 0.0005) {
        displayPRef.current = targetPRef.current;
        displayWRef.current = targetWRef.current;
        setSmoothed({ p: displayPRef.current, w: displayWRef.current });
        rafRef.current = null;
        return;
      }

      displayPRef.current += dp * alphaP;
      displayWRef.current += dw * alphaW;
      setSmoothed({ p: displayPRef.current, w: displayWRef.current });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [targetProgress, targetWashIn]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const progress = clamp01(smoothed.p);
  const washIn = easeOutCubic(clamp01(smoothed.w));

  const line1Words = headline.split(' ').filter(Boolean);
  const line2Words = headlineAccent ? headlineAccent.split(' ').filter(Boolean) : [];
  const totalWords = Math.max(1, line1Words.length + line2Words.length);

  // Word-by-word illumination sweep across [0.00 .. revealEnd]
  const sweepT = clamp01(progress / Math.max(0.01, revealEnd));
  const wordSpan = 1.0 / Math.max(1, totalWords * 0.68);
  const wordStep = (1 - Math.min(0.45, wordSpan * 0.55)) / Math.max(1, totalWords - 1 || 1);

  const getWordState = (globalIdx: number) => {
    const start = totalWords === 1 ? 0 : globalIdx * wordStep;
    const dur = Math.max(0.24, 1 - start - Math.max(0, (totalWords - 1 - globalIdx) * 0.04));
    const local = clamp01((sweepT - start) / Math.max(0.18, Math.min(0.42, dur)));
    const boosted =
      globalIdx === 0 && progress < 0.03 ? Math.max(local, washIn * 0.65) : local;
    const eased = easeOutCubic(boosted);
    return {
      opacity: 0.14 + eased * 0.86,
      ty: (1 - eased) * 14,
    };
  };

  // Smooth centered divider rule grows outward right after words illuminate
  const ruleT = easeOutCubic(clamp01((progress - revealEnd * 0.45) / (revealEnd * 0.52)));

  // Soft borderless reveal aperture opening directly onto the live 3D showcase
  const openT = clamp01((progress - openStart) / Math.max(0.01, openEnd - openStart));
  const openEased = easeInOutQuart(openT);
  const fullyOpen = progress >= openEnd - 0.002;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const maxRadius = Math.hypot(vw, vh) * 0.62;
  const radius = openEased > 0.001 ? openEased * maxRadius : 0;
  const feather = radius + Math.max(28, openEased * 100);

  const maskValue =
    radius > 0
      ? `radial-gradient(circle at 50% 50%, transparent ${radius.toFixed(1)}px, black ${feather.toFixed(1)}px)`
      : 'none';

  const entryOpacity = clamp01(washIn);
  const chromeOpacity = clamp01((1 - easeOutCubic(openT * 1.6)) * entryOpacity);
  const exitTextOpacity = clamp01(1 - easeOutCubic(clamp01(openT * 1.45)));

  // Gentle opposing drift as the showcase opens
  const line1DriftY = -openEased * 22;
  const line2DriftY = openEased * 20;

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    el.style.visibility = fullyOpen ? 'hidden' : 'visible';
  }, [fullyOpen]);

  return (
    <div
      ref={overlayRef}
      aria-hidden={fullyOpen}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden px-6 sm:px-10 will-change-transform"
      style={{
        opacity: fullyOpen ? 0 : entryOpacity,
        WebkitMaskImage: maskValue,
        maskImage: maskValue,
        pointerEvents: fullyOpen || openEased > 0.18 ? 'none' : 'auto',
        background: `radial-gradient(circle at 50% 45%, ${backgroundColor} 0%, ${backgroundDeep} 100%)`,
      }}
    >
      {/* Soft ambient light wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 46%, ${spotlightColor} 0%, rgba(255,255,255,0) 64%)`,
          opacity: chromeOpacity,
        }}
      />

      {/* Top editorial metadata */}
      <div
        className="absolute top-20 sm:top-24 inset-x-6 sm:inset-x-12 max-w-[1360px] mx-auto flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] pointer-events-none"
        style={{
          color: mutedTextColor,
          opacity: chromeOpacity,
          transform: `translate3d(0, ${((1 - entryOpacity) * 10 - openEased * 14).toFixed(1)}px, 0)`,
        }}
      >
        <span>{topLeft}</span>
        <span
          className="hidden sm:inline h-px flex-1 mx-6"
          style={{ backgroundColor: accentLineColor }}
        />
        <span>{topRight}</span>
      </div>

      {/* Center: Staggered Editorial Two-Line Scroll-Illuminated Manifesto */}
      <div
        className="relative z-10 flex flex-col items-center justify-center w-full max-w-[1140px] pointer-events-none select-none"
        style={{
          opacity: exitTextOpacity,
        }}
      >
        {/* Line 1: Crisp Inter Tight shifted slightly left */}
        <h2
          className="m-0 w-full flex flex-wrap items-center justify-center sm:justify-start sm:pl-[4%] md:pl-[7%] gap-x-[0.24em] gap-y-1 font-bold leading-[1.02] tracking-[-0.035em]"
          style={{
            fontFamily: '"Inter Tight", "Schibsted Grotesk", system-ui, sans-serif',
            fontSize: 'clamp(2.4rem, 7vw, 5.8rem)',
            color: textColor,
            transform: `translate3d(0, ${line1DriftY.toFixed(1)}px, 0)`,
          }}
        >
          {line1Words.map((w, i) => {
            const st = getWordState(i);
            return (
              <span
                key={`l1-${w}-${i}`}
                className="inline-block will-change-transform"
                style={{
                  opacity: st.opacity,
                  transform: `translate3d(0, ${st.ty.toFixed(1)}px, 0)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </h2>

        {/* Line 2: Bold uppercase Barlow Condensed accent line shifted cleanly to the right */}
        {line2Words.length > 0 && (
          <p
            className="m-0 mt-2 sm:mt-1.5 w-full flex flex-wrap items-center justify-center sm:justify-end sm:pr-[3%] md:pr-[6%] gap-x-[0.2em] gap-y-1 font-extrabold uppercase leading-[0.95] tracking-[0.02em]"
            style={{
              fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
              fontSize: 'clamp(2.9rem, 8.8vw, 7.2rem)',
              color: accentTextColor || textColor,
              transform: `translate3d(0, ${line2DriftY.toFixed(1)}px, 0)`,
            }}
          >
            {line2Words.map((w, i) => {
              const st = getWordState(line1Words.length + i);
              return (
                <span
                  key={`l2-${w}-${i}`}
                  className="inline-block will-change-transform"
                  style={{
                    opacity: st.opacity,
                    transform: `translate3d(0, ${st.ty.toFixed(1)}px, 0)`,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </p>
        )}

        {/* Delicate centered hairline rule expanding outward as illumination completes */}
        <div
          aria-hidden="true"
          className="mt-7 sm:mt-8 h-px w-24 sm:w-28 origin-center will-change-transform"
          style={{
            backgroundColor: accentLineColor,
            transform: `scaleX(${ruleT.toFixed(3)})`,
            opacity: ruleT * chromeOpacity,
          }}
        />

        {/* Preserved italic subtitle below */}
        {subtitle && (
          <p
            className="mt-5 sm:mt-6 m-0 text-base sm:text-xl italic tracking-[0.01em]"
            style={{
              fontFamily: '"Newsreader", Georgia, serif',
              color: mutedTextColor,
              opacity: chromeOpacity,
              transform: `translate3d(0, ${((1 - entryOpacity) * 8 + openEased * 10).toFixed(1)}px, 0)`,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Bottom metadata + sleek hairline progress */}
      <div
        className="absolute bottom-8 sm:bottom-11 inset-x-6 sm:inset-x-12 max-w-[1360px] mx-auto flex flex-col items-center gap-3.5 pointer-events-none"
        style={{
          opacity: chromeOpacity,
          transform: `translate3d(0, ${(openEased * 14).toFixed(1)}px, 0)`,
        }}
      >
        <div
          className="w-full flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: mutedTextColor }}
        >
          <span>{bottomLeft}</span>
          <span className="hidden sm:inline">Scroll To Reveal</span>
          <span>{bottomRight}</span>
        </div>
        <div
          className="w-full h-[2px] rounded-full overflow-hidden"
          style={{ backgroundColor: accentLineColor }}
        >
          <div
            className="h-full w-full origin-left will-change-transform"
            style={{
              backgroundColor: textColor,
              transform: `scaleX(${clamp01(progress / Math.max(0.01, openEnd)).toFixed(4)})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
