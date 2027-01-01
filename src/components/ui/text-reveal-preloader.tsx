/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

'use client';

// Text Reveal Preloader by Dot: https://bydot.co/component/text-reveal-preloader

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type TargetAndTransition,
} from 'framer-motion';

export type TextRevealExitStyle =
  | 'swipe-up'
  | 'curtain-up'
  | 'center-split'
  | 'scale-through'
  | 'fade-out';

export type TextRevealPreloaderProps = {
  /** Sequence of words to reveal one after another. */
  words?: string[];
  /** Overlay background color. */
  backgroundColor?: string;
  /** Primary display word color. */
  textColor?: string;
  /** How the overlay exits once the sequence completes. */
  exitStyle?: TextRevealExitStyle;
  /** Font size CSS value for the monumental word. */
  fontSize?: string;
  /** Font family CSS value for the display word. */
  fontFamily?: string;
  /** Kinetic skew angle (degrees) while rising into the mask. */
  skew?: number;
  /** Duration per word before advancing (ms). */
  wordDuration?: number;
  /** Initial delay before the first word starts (ms). */
  startDelay?: number;
  /** Optional class name on the outer fixed overlay. */
  className?: string;
  /** Optional inline styles on the outer fixed overlay. */
  style?: CSSProperties;
  /** Called once the exit transition begins. */
  onComplete?: () => void;
  /** Controlled visibility toggle. */
  show?: boolean;
};

const subscribeNoop = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const DEFAULT_WORDS = ['FUEL', 'PURE', 'NUTRITION'];
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_CUBIC: [number, number, number, number] = [0.55, 0, 1, 0.45];

function getExitAnimation(style: TextRevealExitStyle): TargetAndTransition {
  switch (style) {
    case 'curtain-up':
      return {
        y: '-100%',
        transition: { duration: 0.78, ease: EASE_OUT_EXPO },
      };
    case 'swipe-up':
      return {
        y: '-105%',
        opacity: 0.92,
        transition: { duration: 0.68, ease: EASE_IN_CUBIC },
      };
    case 'scale-through':
      return {
        scale: 1.18,
        opacity: 0,
        transition: { duration: 0.65, ease: EASE_OUT_EXPO },
      };
    case 'fade-out':
      return {
        opacity: 0,
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      };
    case 'center-split':
      return {
        opacity: 0,
        transition: { duration: 0.65, ease: EASE_OUT_EXPO },
      };
  }
}

export function TextRevealPreloader({
  words = DEFAULT_WORDS,
  backgroundColor = '#141210',
  textColor = '#F5ECE2',
  exitStyle = 'curtain-up',
  fontSize = 'clamp(3rem, 11vw, 9.5rem)',
  fontFamily = '"Schibsted Grotesk", system-ui, sans-serif',
  skew = 6,
  wordDuration = 1050,
  startDelay = 120,
  className = '',
  style,
  onComplete,
  show = true,
}: TextRevealPreloaderProps) {
  const isClient = useIsClient();
  const prefersReduced = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [done, setDone] = useState(false);
  const completedRef = useRef(false);
  const safeWords = words.length > 0 ? words : DEFAULT_WORDS;

  useLayoutEffect(() => {
    if (!show) return;
    setWordIndex(0);
    setDone(false);
    completedRef.current = false;
  }, [show, safeWords.length]);

  useEffect(() => {
    if (!show || !isClient) return;
    if (prefersReduced) {
      setDone(true);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
      return;
    }

    const delay = wordIndex === 0 ? startDelay + wordDuration : wordDuration;
    const timer = window.setTimeout(() => {
      if (wordIndex < safeWords.length - 1) {
        setWordIndex((prev) => prev + 1);
      } else {
        setDone(true);
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [show, isClient, prefersReduced, wordIndex, safeWords.length, wordDuration, startDelay, onComplete]);

  if (!isClient) return null;

  const currentWord = safeWords[Math.min(wordIndex, safeWords.length - 1)] ?? '';
  const chars = Array.from(currentWord);
  const visible = show && !done;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="text-reveal-preloader"
          aria-live="polite"
          role="status"
          className={`fixed inset-0 z-[9998] flex items-center justify-center overflow-hidden select-none ${className}`}
          style={{
            backgroundColor: exitStyle === 'center-split' ? 'transparent' : backgroundColor,
            color: textColor,
            ...style,
          }}
          initial={{ y: 0, opacity: 1, scale: 1 }}
          exit={getExitAnimation(exitStyle)}
        >
          {exitStyle === 'center-split' && (
            <>
              <motion.div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1/2"
                style={{ backgroundColor }}
                exit={{ y: '-100%', transition: { duration: 0.72, ease: EASE_OUT_EXPO } }}
              />
              <motion.div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/2"
                style={{ backgroundColor }}
                exit={{ y: '100%', transition: { duration: 0.72, ease: EASE_OUT_EXPO } }}
              />
            </>
          )}

          <div className="relative z-10 flex items-center justify-center px-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${wordIndex}-${currentWord}`}
                className="flex items-center justify-center overflow-hidden py-[0.14em]"
                style={{
                  fontFamily,
                  fontSize,
                  fontWeight: 900,
                  lineHeight: 0.94,
                  letterSpacing: chars.length >= 9 ? '0.01em' : '0.02em',
                  textTransform: 'uppercase',
                }}
              >
                {chars.map((ch, idx) => (
                  <span key={`${ch}-${idx}`} className="inline-block overflow-hidden">
                    <motion.span
                      className="inline-block will-change-transform"
                      initial={{ y: '135%', skewY: skew, scale: 0.92, opacity: 0 }}
                      animate={{
                        y: '0%',
                        skewY: 0,
                        scale: 1,
                        opacity: 1,
                        transition: {
                          duration: 0.62,
                          delay: idx * 0.032,
                          ease: EASE_OUT_EXPO,
                        },
                      }}
                      exit={{
                        y: '-125%',
                        skewY: -skew * 0.6,
                        opacity: 0.2,
                        transition: {
                          duration: 0.42,
                          delay: idx * 0.018,
                          ease: EASE_IN_CUBIC,
                        },
                      }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </motion.span>
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default TextRevealPreloader;
