/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PortalOverlayLayer } from './PortalOverlayLayer';

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function smooth(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Seamless single-canvas scroll wrapper around the live 3D SupplementShowcase:
 * - Warm peach overlay sits DIRECTLY on top of the sticky live 3D stage (z-30 over z-0).
 * - Sweeping coral line + letter-by-letter "NUTRITION" reveal on scroll.
 * - True transparent expanding circular hole punches through the peach overlay straight
 *   onto the real live 3D Iso Green tub & UI — ZERO blank green page, ZERO sliding seam!
 */
export function ProteinPortal({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState({ progress: 0, washIn: 0, reduced: false });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setState({ progress: 1, washIn: 1, reduced: true });
      return;
    }

    let raf = 0;
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const vh = Math.max(1, window.innerHeight || 0);
      const total = Math.max(1, el.offsetHeight - vh);
      const rect = el.getBoundingClientRect();
      const raw = clamp01(-rect.top / total);
      const enterProgress = clamp01((vh - rect.top) / Math.max(1, vh * 0.65));
      setState({ progress: raw, washIn: smooth(enterProgress), reduced: false });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  if (state.reduced) {
    return <div className="relative w-full">{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      aria-label="Formula lab interactive showcase"
      className="relative w-full"
      style={{ height: '260vh' }}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Layer 0: ACTUAL live 3D Protein Showcase — never slides up separately */}
        <div className="relative z-0 h-full w-full">{children}</div>

        {/* Layer 30: Clean scroll-illuminated editorial manifesto (zero circles, zero overlap) */}
        <PortalOverlayLayer
          headline="Show up daily."
          headlineAccent="Earn every inch."
          subtitle="Crafted for the daily ritual."
          topLeft="Classes Complete"
          topRight="Chapter 01 · Legacy Series"
          bottomLeft="7 Studio Formulas"
          bottomRight="Daily Standard"
          progress={state.progress}
          washIn={state.washIn}
          revealEnd={0.62}
          openStart={0.66}
          openEnd={0.97}
          backgroundColor="#F6E4D4"
          backgroundDeep="#E5C4AA"
          textColor="#231A14"
          accentTextColor="#C84A0C"
          mutedTextColor="rgba(35, 26, 20, 0.64)"
          accentLineColor="rgba(35, 26, 20, 0.22)"
          spotlightColor="rgba(255, 255, 255, 0.36)"
        />
      </div>
    </div>
  );
}
