/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface HeroCarouselItem {
  id?: string | number;
  title: string;
  image: string;
  credit?: string;
  meta?: string[];
  accent?: string;
}

export interface HeroCarouselProps {
  items: HeroCarouselItem[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  brand?: React.ReactNode;
  onBack?: () => void;
  onMenu?: () => void;
  autoplay?: boolean;
  autoplayDelay?: number;
  className?: string;
}

const CARD_H = 0.27;
const CARD_AR = 0.75;
const GAP = 0.038;
const STRIP_TOP = 0.5;
const TITLE = 0.072;
const LABEL = 0.0125;
const PAD = 0.028;
const RAIL = 0.22;

const WHEEL_THRESHOLD = 48;
const WHEEL_COOLDOWN = 420;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function HeroCarousel({
  items,
  index: controlled,
  defaultIndex = 0,
  onIndexChange,
  brand,
  onBack,
  onMenu,
  autoplay = false,
  autoplayDelay = 4500,
  className,
}: HeroCarouselProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [uncontrolled, setUncontrolled] = React.useState(defaultIndex);
  const [dragging, setDragging] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion();

  const last = items.length - 1;
  const index = clamp(controlled ?? uncontrolled, 0, Math.max(0, last));

  const go = React.useCallback(
    (next: number) => {
      const clamped = clamp(next, 0, Math.max(0, last));
      if (controlled === undefined) setUncontrolled(clamped);
      if (clamped !== index) onIndexChange?.(clamped);
    },
    [controlled, index, last, onIndexChange],
  );

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const read = () => setBox({ w: stage.clientWidth, h: stage.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const fullH = clamp(box.h * CARD_H, 112, 340);
  const halfH = fullH / 2;
  const cardW = fullH * CARD_AR;
  const gap = Math.max(5, Math.round(cardW * GAP));
  const step = cardW + gap;
  const pad = Math.max(20, Math.round(box.w * PAD));
  const label = Math.max(10, Math.round(box.h * LABEL));

  const xFor = React.useCallback(
    (i: number) => box.w / 2 - (i * step + cardW / 2),
    [box.w, step, cardW],
  );
  const x = useMotionValue(0);
  const target = xFor(index);

  const swing = reduced
    ? { duration: 0 }
    : { duration: 0.72, ease: 'easeOut' as const };
  const spring = reduced
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 220, damping: 32, mass: 0.92 };

  React.useEffect(() => {
    if (dragging || box.w === 0) return;
    const run = animate(x, target, spring);
    return () => run.stop();
  }, [target, dragging, reduced, x, box.w]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle horizontal wheel / trackpad swipe or Shift+Wheel while letting vertical page scroll pass naturally
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let acc = 0;
    let until = 0;

    const onWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4;
      const isShift = e.shiftKey && Math.abs(e.deltaY) > 4;
      if (!isHorizontal && !isShift) return;

      const delta = isHorizontal ? e.deltaX : e.deltaY;
      const stuck = (delta > 0 && index === last) || (delta < 0 && index === 0);
      if (stuck) {
        acc = 0;
        return;
      }
      e.preventDefault();
      const now = e.timeStamp;
      if (now < until) return;
      acc += delta;
      if (Math.abs(acc) < WHEEL_THRESHOLD) return;
      go(index + Math.sign(acc));
      acc = 0;
      until = now + WHEEL_COOLDOWN;
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [go, index, last]);

  React.useEffect(() => {
    if (!autoplay || paused || dragging || items.length < 2) return;
    const id = window.setTimeout(
      () => go(index === last ? 0 : index + 1),
      autoplayDelay,
    );
    return () => window.clearTimeout(id);
  }, [autoplay, autoplayDelay, dragging, go, index, items.length, last, paused]);

  const active = items[index];
  if (!active) return null;

  const lines = active.title.split('\n');

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Legacy Training Gallery"
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowLeft: index - 1,
          ArrowRight: index + 1,
          Home: 0,
          End: last,
        };
        if (!(e.key in keys)) return;
        e.preventDefault();
        go(keys[e.key]!);
      }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'relative h-full min-h-[34rem] w-full overflow-hidden bg-[#0a0a0a] text-white select-none',
        'outline-none focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:ring-inset',
        className,
      )}
    >
      {/* Background: true original natural colors (NO accent tint/multiply overlays, NO grain) */}
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className="absolute inset-0 bg-[#0a0a0a]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={swing}
        >
          <img
            src={active.image}
            alt=""
            aria-hidden
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-45"
          />
          <div className="absolute inset-0 bg-black/38 pointer-events-none" />
          <motion.img
            src={active.image}
            alt={active.title.replace(/\n/g, ' ')}
            draggable={false}
            className="relative h-full w-full object-contain object-center"
            initial={{ scale: reduced ? 1 : 1.04 }}
            animate={{ scale: 1 }}
            transition={reduced ? { duration: 0 } : { duration: 6, ease: 'linear' }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Neutral edge gradient solely for crisp white typography readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/52 via-black/10 to-black/62 pointer-events-none" />

      {/* Centered Top Bar */}
      <div
        className="absolute inset-x-0 z-20 flex items-center justify-center"
        style={{ top: Math.max(20, box.h * 0.036), gap: `${Math.max(24, box.w * 0.06)}px` }}
      >
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="opacity-85 transition-opacity hover:opacity-100 uppercase tracking-[0.16em] font-semibold cursor-pointer drop-shadow"
            style={{ fontSize: label }}
          >
            <span aria-hidden>↖</span> Classes
          </button>
        ) : null}
        {brand ? (
          <div
            className="font-black tracking-[0.24em] uppercase drop-shadow"
            style={{ fontSize: label * 1.4 }}
          >
            {brand}
          </div>
        ) : null}
        {onMenu ? (
          <button
            type="button"
            onClick={onMenu}
            className="opacity-85 transition-opacity hover:opacity-100 uppercase tracking-[0.16em] font-semibold cursor-pointer drop-shadow"
            style={{ fontSize: label }}
          >
            Nutrition <span aria-hidden>↘</span>
          </button>
        ) : null}
      </div>

      {/* Headline Block right above the filmstrip top edge */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex flex-col justify-end pointer-events-none"
        style={{
          height: `${STRIP_TOP * 100}%`,
          paddingLeft: pad,
          paddingRight: pad,
          paddingBottom: Math.round(box.h * 0.032),
        }}
      >
        <div className="flex w-full flex-wrap items-end gap-x-[5vw] gap-y-2.5">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h2
              key={index}
              className="font-extrabold uppercase leading-[0.88] tracking-[-0.03em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]"
              style={{
                fontFamily: '"Schibsted Grotesk", "Montserrat", system-ui, sans-serif',
                fontSize: Math.max(28, Math.round(box.h * TITLE)),
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
            >
              {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { duration: 0.62, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }
                    }
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
          </AnimatePresence>

          {active.credit ? (
            <motion.p
              key={`credit-${index}`}
              className="font-mono uppercase tracking-[0.16em] text-white/85 drop-shadow"
              style={{ fontSize: label }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {active.credit}
            </motion.p>
          ) : null}

          {active.meta?.length ? (
            <div
              className="ml-auto flex items-end flex-wrap"
              style={{ gap: `${Math.max(14, box.w * 0.04)}px` }}
            >
              {active.meta.map((fact, i) => (
                <motion.span
                  key={`${index}-${fact}`}
                  className="font-mono whitespace-nowrap uppercase tracking-[0.14em] text-white/85 drop-shadow"
                  style={{ fontSize: label }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.85, y: 0 }}
                  transition={
                    reduced ? { duration: 0 } : { duration: 0.45, delay: 0.12 + i * 0.06 }
                  }
                >
                  {fact}
                </motion.span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Filmstrip: original smooth shared top edge — focused card unfurls smoothly to full height */}
      <div
        className="absolute inset-x-0 z-10"
        style={{ top: `${STRIP_TOP * 100}%`, height: fullH }}
      >
        <motion.div
          className="flex items-start"
          style={{ gap, x, cursor: dragging ? 'grabbing' : 'grab' }}
          drag="x"
          dragMomentum={false}
          dragElastic={0.08}
          dragConstraints={{ left: xFor(last), right: xFor(0) }}
          onDragStart={() => setDragging(true)}
          onDragEnd={(_, info) => {
            setDragging(false);
            const thrown = x.get() + info.velocity.x * 0.12;
            go(Math.round((box.w / 2 - thrown - cardW / 2) / step));
          }}
        >
          {items.map((item, i) => (
            <motion.button
              key={item.id ?? i}
              type="button"
              aria-label={item.title.replace(/\n/g, ' ')}
              aria-current={i === index}
              onClick={() => go(i)}
              className="relative shrink-0 overflow-hidden rounded-none bg-white/5 cursor-pointer"
              style={{ width: cardW }}
              animate={{ height: i === index ? fullH : halfH }}
              transition={spring}
            >
              <img
                src={item.image}
                alt={item.title.replace(/\n/g, ' ')}
                draggable={false}
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 24%' }}
              />
              <motion.span
                aria-hidden
                className="absolute inset-0 bg-black"
                animate={{ opacity: i === index ? 0 : 0.18 }}
                transition={spring}
              />
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Bottom Position Rail + Compact Prev/Next Buttons */}
      <div
        className="absolute z-20 flex items-end justify-between inset-x-0"
        style={{ paddingLeft: pad, paddingRight: pad, bottom: Math.max(18, box.h * 0.03) }}
      >
        <div style={{ width: Math.max(150, box.w * RAIL) }}>
          <div
            className="flex justify-between font-mono tabular-nums text-white/85"
            style={{ fontSize: label }}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>{String(items.length).padStart(2, '0')}</span>
          </div>
          <div className="relative mt-2 h-px w-full bg-white/28">
            <motion.div
              className="absolute inset-y-0 bg-white"
              style={{ width: `${100 / items.length}%` }}
              animate={{ left: `${(index / items.length) * 100}%` }}
              transition={spring}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous look"
            className="w-9 h-9 rounded-full border border-white/28 bg-black/35 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white hover:text-[#141414] hover:border-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === last}
            aria-label="Next look"
            className="w-9 h-9 rounded-full border border-white/28 bg-black/35 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white hover:text-[#141414] hover:border-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
