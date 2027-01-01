/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CSSProperties } from 'react';
import { Heart } from 'lucide-react';

interface BurstParticle {
  tx: number;
  ty: number;
  sc: number;
  rot: number;
  size: number;
  color: string;
  delay: number;
}

const BURST_PARTICLES: BurstParticle[] = [
  { tx: 0, ty: -48, sc: 1.05, rot: -12, size: 12, color: '#FF4D6D', delay: 0 },
  { tx: 30, ty: -38, sc: 0.9, rot: 20, size: 10, color: '#FF758F', delay: 0.03 },
  { tx: 46, ty: -10, sc: 0.95, rot: 35, size: 11, color: '#E0314B', delay: 0.02 },
  { tx: 34, ty: 26, sc: 0.8, rot: 14, size: 9, color: '#FF8FA3', delay: 0.05 },
  { tx: 12, ty: 42, sc: 0.72, rot: -18, size: 8, color: '#FF4D6D', delay: 0.04 },
  { tx: -18, ty: 40, sc: 0.82, rot: 22, size: 9, color: '#E0314B', delay: 0.03 },
  { tx: -38, ty: 20, sc: 0.88, rot: -28, size: 10, color: '#FF758F', delay: 0.02 },
  { tx: -46, ty: -12, sc: 1.0, rot: -34, size: 11, color: '#FF4D6D', delay: 0.04 },
  { tx: -30, ty: -38, sc: 0.92, rot: -16, size: 10, color: '#FF8FA3', delay: 0.01 },
  { tx: 14, ty: -28, sc: 0.65, rot: 18, size: 7, color: '#FFB3C1', delay: 0.06 },
  { tx: -14, ty: -26, sc: 0.68, rot: -22, size: 7, color: '#FFB3C1', delay: 0.05 },
];

/** Radial exploding heart burst ("dil phate") rendered over the Save button circle. */
export function HeartBurst({ triggerKey, ringColor = '#FF4D6D' }: { triggerKey: number; ringColor?: string }) {
  if (triggerKey <= 0) return null;

  return (
    <span
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 w-0 h-0 z-30"
    >
      <span
        className="supp-heart-ring absolute top-0 left-0 w-9 h-9 rounded-full border-2"
        style={{ borderColor: ringColor }}
      />
      {BURST_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="supp-heart-particle absolute top-0 left-0"
          style={
            {
              '--tx': `${p.tx}px`,
              '--ty': `${p.ty}px`,
              '--sc': p.sc,
              '--rot': `${p.rot}deg`,
              animationDelay: `${p.delay}s`,
              color: p.color,
            } as CSSProperties
          }
        >
          <Heart style={{ width: p.size, height: p.size }} className="fill-current" />
        </span>
      ))}
    </span>
  );
}
