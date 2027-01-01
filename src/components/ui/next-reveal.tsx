/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

'use client';

import { useState, type CSSProperties } from 'react';
import { cn } from '../../lib/utils';

interface FlipTextProps {
  word?: string;
  className?: string;
  fontFamily?: string;
  showReplayButton?: boolean;
  backgroundColor?: string;
  textColor?: string;
}

export function FlipTextReveal({
  word = 'NEXT LEVEL',
  className = '',
  fontFamily = '"Oswald", "Barlow Condensed", sans-serif',
  showReplayButton = true,
  backgroundColor = '#E45F17',
  textColor = '#FFF8F0',
}: FlipTextProps) {
  const [key, setKey] = useState(0);

  const replay = () => {
    setKey((prev) => prev + 1);
  };

  return (
    <div
      className={cn(
        'nr-flip-container relative flex flex-col items-center justify-center w-full min-h-[340px] px-8 py-16 rounded-2xl overflow-hidden shadow-[0_20px_40px_-10px_rgba(0,0,0,0.18)]',
        className,
      )}
      style={{
        backgroundColor,
        color: textColor,
        perspective: '800px',
      }}
    >
      <style>{`
        .nr-char {
          display: inline-block;
          transform-origin: bottom center;
          opacity: 0;
          transform: rotateX(-90deg) translateY(36px);
          animation: nr-flip-up 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          animation-delay: calc(0.055s * var(--nr-index));
          will-change: transform, opacity;
        }
        @keyframes nr-flip-up {
          0% {
            opacity: 0;
            transform: rotateX(-90deg) translateY(40px);
          }
          100% {
            opacity: 1;
            transform: rotateX(0deg) translateY(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .nr-char {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div key={key} className="flex items-center justify-center">
        <h2
          className="m-0 flex flex-wrap justify-center font-bold uppercase leading-none tracking-[-0.02em]"
          aria-label={word}
          style={{
            fontFamily,
            fontSize: 'clamp(2.75rem, 8vw, 5.25rem)',
            transformStyle: 'preserve-3d',
            color: textColor,
          }}
        >
          {word.split('').map((char, i) => (
            <span
              key={`${key}-${i}`}
              className="nr-char"
              style={{ '--nr-index': i } as CSSProperties}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h2>
      </div>

      {showReplayButton && (
        <button
          type="button"
          onClick={replay}
          className="mt-12 px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.1em] border border-white/25 bg-black/20 text-white hover:bg-black/35 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          Replay Action
        </button>
      )}
    </div>
  );
}

export default FlipTextReveal;
