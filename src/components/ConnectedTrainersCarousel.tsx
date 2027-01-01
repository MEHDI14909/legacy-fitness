/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback, type KeyboardEvent, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DartSendButton } from './DartSendButton';

export interface TrainerCarouselItem {
  id: string;
  num: string;
  age: number;
  category: 'Strength' | 'Conditioning' | 'Performance';
  stat: string;
  quote: string;
  author: string;
  role: string;
  schedule: string;
  floor: string;
  img: string;
  /** Exact portrait framing so EVERY coach's full head, face, shoulders & body stay visible */
  portraitPos: string;
  /** Authentic photo-matched backdrop hex color (green, blue, purple, bronze, slate, obsidian) */
  toneHex: string;
  /** RGB triplet for smooth directional scrim fusing portrait seamlessly into card */
  scrimRgb: string;
  /** Subtle accent highlight matching the coach's card palette */
  accentHex: string;
}

const TRAINER_ITEMS: TrainerCarouselItem[] = [
  {
    id: 'tariq-mahmood',
    num: '01',
    age: 36,
    category: 'Strength',
    stat: '14 yrs heavy strength mastery',
    quote:
      'Serious strength is built through clean barbell mechanics, consistent weekly progression, and disciplined recovery — never shortcuts.',
    author: 'Tariq Mahmood',
    role: 'Senior Strength Director',
    schedule: 'Mon–Sat · 7AM–3PM',
    floor: 'Barbell & Free-Weight Floor',
    img: '/assets/aistudio/tariq_clean.jpg',
    portraitPos: '50% 6%',
    toneHex: '#16231D',
    scrimRgb: '22, 35, 29',
    accentHex: '#6CE0A3',
  },
  {
    id: 'hamza-sheikh',
    num: '02',
    age: 33,
    category: 'Strength',
    stat: '11 yrs physique & hypertrophy',
    quote:
      'Every working set counts when tension, symmetry, and nutrition align — that is how we turn steady effort into stage-grade muscle.',
    author: 'Hamza Sheikh',
    role: 'Head Bodybuilding Coach',
    schedule: 'Mon–Sat · 3PM–11PM',
    floor: 'Dumbbell & Iron Sanctuary',
    img: '/assets/aistudio/895301600924456778_03507022.jpg',
    portraitPos: '50% 8%',
    toneHex: '#1B2229',
    scrimRgb: '27, 34, 41',
    accentHex: '#FF9B62',
  },
  {
    id: 'ayan-malik',
    num: '03',
    age: 24,
    category: 'Conditioning',
    stat: '5 yrs shred & core conditioning',
    quote:
      'Structured treadmill intervals paired with focused hypertrophy keep your frame full, lean, and razor-sharp through every cut.',
    author: 'Ayan Malik',
    role: 'Shred & Conditioning Coach',
    schedule: 'Mon–Sat · 6AM–2PM',
    floor: 'Cardio & Conditioning Zone',
    img: '/assets/aistudio/download__6__8644986f.jpg',
    portraitPos: '50% 6%',
    toneHex: '#142938',
    scrimRgb: '20, 41, 56',
    accentHex: '#73C7FF',
  },
  {
    id: 'kabir-siddiqui',
    num: '04',
    age: 26,
    category: 'Conditioning',
    stat: '7 yrs boxing & calisthenics',
    quote:
      'Heavy-bag rounds and strict bodyweight progressions forge real stamina, calm composure under fatigue, and functional upper-body power.',
    author: 'Kabir Siddiqui',
    role: 'Boxing & Calisthenics Coach',
    schedule: 'Tue–Sun · 4PM–10PM',
    floor: 'Boxing & Rig Bay',
    img: '/assets/aistudio/download__3__802f9934.jpg',
    portraitPos: '56% 10%',
    toneHex: '#2B1F14',
    scrimRgb: '43, 31, 20',
    accentHex: '#FFC168',
  },
  {
    id: 'zain-raza',
    num: '05',
    age: 27,
    category: 'Performance',
    stat: '6 yrs athletic speed & power',
    quote:
      'Blending explosive leg training, agility drills, and smart daily recovery turns busy members into faster, stronger everyday athletes.',
    author: 'Zain Raza',
    role: 'Athletic Performance Coach',
    schedule: 'Mon–Sat · 8AM–4PM',
    floor: 'Turf & Functional Rig',
    img: '/assets/aistudio/zain_clean.jpg',
    portraitPos: '50% 8%',
    toneHex: '#211A31',
    scrimRgb: '33, 26, 49',
    accentHex: '#B69CFF',
  },
  {
    id: 'bilal-qureshi',
    num: '06',
    age: 32,
    category: 'Performance',
    stat: '9 yrs clean form & growth',
    quote:
      'Strict machine biomechanics and a patient, structured plan let both beginners and experienced lifters grow safely year after year.',
    author: 'Bilal Qureshi',
    role: 'Hypertrophy & Form Specialist',
    schedule: 'Mon–Sat · 10AM–6PM',
    floor: 'Machine & Cable Gallery',
    img: '/assets/aistudio/download__1__89e596f2.jpg',
    portraitPos: '50% 10%',
    toneHex: '#121212',
    scrimRgb: '18, 18, 18',
    accentHex: '#FF8A4C',
  },
];

type ScreenTier = 'mobile' | 'tablet' | 'desktop';

const DESKTOP_OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3, 4] as const;
const COMPACT_OFFSETS = [-2, -1, 0, 1, 2] as const;

const TRANSITION_SPRING = {
  type: 'spring',
  stiffness: 138,
  damping: 26,
  mass: 0.98,
} as const;

declare global {
  interface Window {
    openTrainerProfile?: (trainerId: string) => void;
  }
}

export function ConnectedTrainersCarousel({ autoPlayInterval = 6000 }: { autoPlayInterval?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);

  const [filterCat, setFilterCat] = useState<'All' | TrainerCarouselItem['category']>('All');
  const [page, setPage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [tier, setTier] = useState<ScreenTier>('desktop');
  const [viewportWidth, setViewportWidth] = useState(1280);

  const items = filterCat === 'All' ? TRAINER_ITEMS : TRAINER_ITEMS.filter((t) => t.category === filterCat);
  const total = items.length;
  const activeIndex = ((page % total) + total) % total;
  const activeTrainer = items[activeIndex] ?? TRAINER_ITEMS[0];

  useEffect(() => {
    const onFilter = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      const next =
        detail === 'Strength' || detail === 'Conditioning' || detail === 'Performance' ? detail : 'All';
      setFilterCat(next);
      setPage(0);
      elapsedRef.current = 0;
      lastTimeRef.current = null;
      setProgress(0);
    };
    window.addEventListener('legacy:trainers-filter', onFilter);
    return () => window.removeEventListener('legacy:trainers-filter', onFilter);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setViewportWidth(width);
      if (width < 768) {
        setTier('mobile');
      } else if (width < 1140) {
        setTier('tablet');
      } else {
        setTier('desktop');
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isHovered || isLaunching || total <= 1) {
      lastTimeRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = timestamp;
      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;
      elapsedRef.current += delta;

      if (elapsedRef.current >= autoPlayInterval) {
        elapsedRef.current = 0;
        lastTimeRef.current = null;
        setProgress(0);
        setPage((curr) => curr + 1);
        return;
      }

      setProgress(Math.min((elapsedRef.current / autoPlayInterval) * 100, 100));
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
    };
  }, [page, isHovered, isLaunching, autoPlayInterval, total]);

  const resetTimer = useCallback(() => {
    elapsedRef.current = 0;
    lastTimeRef.current = null;
    setProgress(0);
  }, []);

  const handlePrev = useCallback(() => {
    resetTimer();
    setPage((curr) => curr - 1);
  }, [resetTimer]);

  const handleNext = useCallback(() => {
    resetTimer();
    setPage((curr) => curr + 1);
  }, [resetTimer]);

  const handleSelectTab = (event: MouseEvent<HTMLButtonElement>) => {
    const indexStr = event.currentTarget.dataset.index;
    if (indexStr === undefined) return;
    const targetIdx = Number.parseInt(indexStr, 10);
    let diff = targetIdx - activeIndex;
    if (diff > total / 2) diff -= total;
    else if (diff < -total / 2) diff += total;
    resetTimer();
    setPage((curr) => curr + diff);
  };

  const handleSelectCard = (offset: number) => {
    if (offset === 0 || isLaunching) return;
    resetTimer();
    setPage((curr) => curr + offset);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') handlePrev();
    else if (event.key === 'ArrowRight') handleNext();
  };

  const activeDimensions = {
    desktop: { width: 840, height: 536 },
    tablet: { width: 620, height: 468 },
    mobile: { width: Math.min(352, viewportWidth - 48), height: 520 },
  }[tier];

  const visibleOffsets = total <= 2 ? COMPACT_OFFSETS : DESKTOP_OFFSETS;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Meet our coaching team"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full max-w-[1320px] mx-auto flex flex-col items-center select-none outline-none py-2 overflow-visible"
    >
      <div
        id="carousel-view-panel"
        role="tabpanel"
        aria-live="polite"
        className="relative w-full flex items-center justify-center"
        style={{ height: activeDimensions.height + 18 }}
      >
        {visibleOffsets.map((offset) => {
          const virtualIndex = page + offset;
          const itemIndex = ((virtualIndex % total) + total) % total;
          const item = items[itemIndex];
          const isActive = offset === 0;
          const hideForShortList = total <= 2 && Math.abs(offset) >= 2;

          const getVariant = () => {
            if (tier === 'mobile') {
              const activeW = activeDimensions.width;
              const activeH = activeDimensions.height;
              const gap = 14;
              const peekW = 54;
              const peekH = 408;

              if (offset === 0) {
                return { x: -activeW / 2, y: -activeH / 2, width: activeW, height: activeH, opacity: 1, zIndex: isLaunching ? 50 : 20, pointerEvents: 'auto' as const };
              }
              if (offset === -1) {
                return { x: -activeW / 2 - gap - peekW, y: -peekH / 2, width: peekW, height: peekH, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              }
              if (offset === 1) {
                return { x: activeW / 2 + gap, y: -peekH / 2, width: peekW, height: peekH, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              }
              return { x: offset < 0 ? -activeW / 2 - 220 : activeW / 2 + 220, y: -peekH / 2, width: peekW, height: peekH, opacity: 0, zIndex: 0, pointerEvents: 'none' as const };
            }

            if (tier === 'tablet') {
              const activeW = 620;
              const activeH = 468;
              const gap = 18;
              const sideW = 104;
              const sideH = 356;

              if (offset === 0) {
                return { x: -activeW / 2, y: -activeH / 2, width: activeW, height: activeH, opacity: 1, zIndex: isLaunching ? 50 : 20, pointerEvents: 'auto' as const };
              }
              if (offset === -1) {
                return { x: -activeW / 2 - gap - sideW, y: -sideH / 2, width: sideW, height: sideH, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              }
              if (offset === 1) {
                return { x: activeW / 2 + gap, y: -sideH / 2, width: sideW, height: sideH, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              }
              return { x: offset < 0 ? -activeW / 2 - 240 : activeW / 2 + 240, y: -sideH / 2, width: 76, height: 215, opacity: 0, zIndex: 0, pointerEvents: 'none' as const };
            }

            switch (offset) {
              case 0:
                return { x: -420, y: -268, width: 840, height: 536, opacity: 1, zIndex: isLaunching ? 50 : 20, pointerEvents: 'auto' as const };
              case -1:
                return { x: -546, y: -180, width: 108, height: 360, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              case 1:
                return { x: 438, y: -180, width: 108, height: 360, opacity: 1, zIndex: 30, pointerEvents: 'auto' as const };
              case -2:
                return { x: -638, y: -110, width: 76, height: 220, opacity: hideForShortList ? 0 : 1, zIndex: 30, pointerEvents: hideForShortList ? ('none' as const) : ('auto' as const) };
              case 2:
                return { x: 562, y: -110, width: 76, height: 220, opacity: hideForShortList ? 0 : 1, zIndex: 30, pointerEvents: hideForShortList ? ('none' as const) : ('auto' as const) };
              case -3:
                return { x: -766, y: -110, width: 76, height: 220, opacity: 0, zIndex: 0, pointerEvents: 'none' as const };
              case 3:
                return { x: 690, y: -110, width: 76, height: 220, opacity: 0, zIndex: 0, pointerEvents: 'none' as const };
              default:
                return { x: offset < 0 ? -910 : 910, y: -110, width: 76, height: 220, opacity: 0, zIndex: 0, pointerEvents: 'none' as const };
            }
          };

          const connectorColor = activeTrainer.toneHex;

          return (
            <motion.div
              key={`${filterCat}-${virtualIndex}`}
              data-offset={offset}
              onClick={() => handleSelectCard(offset)}
              initial={false}
              animate={getVariant()}
              transition={TRANSITION_SPRING}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                willChange: 'transform',
                backgroundColor: item.toneHex,
              }}
              className={`rounded-[28px] sm:rounded-[32px] overflow-visible shadow-[0_24px_60px_rgba(0,0,0,0.26),0_8px_22px_rgba(0,0,0,0.14)] group ${isActive ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {/* Signature Gooey SVG Bridges matching the active card's authentic color */}
              {offset === -1 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center pointer-events-none z-40"
                  style={{ width: 22, height: 42, margin: 'auto 0', left: 'calc(100% - 1px)', color: connectorColor }}
                >
                  <svg viewBox="0 0 20 37.3338" preserveAspectRatio="none" className="size-full fill-current overflow-visible block">
                    <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                  </svg>
                </div>
              )}
              {offset === 1 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center pointer-events-none z-40"
                  style={{ width: 22, height: 42, margin: 'auto 0', right: 'calc(100% - 1px)', color: connectorColor }}
                >
                  <svg viewBox="0 0 20 37.3338" preserveAspectRatio="none" className="size-full fill-current overflow-visible block">
                    <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
                  </svg>
                </div>
              )}
              {offset === -2 && tier === 'desktop' && !hideForShortList && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center pointer-events-none z-40"
                  style={{ width: 18, height: 28, margin: 'auto 0', left: 'calc(100% - 1px)', color: item.toneHex }}
                >
                  <svg viewBox="0 0 16 28" preserveAspectRatio="none" className="size-full fill-current overflow-visible block">
                    <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                  </svg>
                </div>
              )}
              {offset === 2 && tier === 'desktop' && !hideForShortList && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 flex items-center pointer-events-none z-40"
                  style={{ width: 18, height: 28, margin: 'auto 0', right: 'calc(100% - 1px)', color: item.toneHex }}
                >
                  <svg viewBox="0 0 16 28" preserveAspectRatio="none" className="size-full fill-current overflow-visible block">
                    <path d="M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z" />
                  </svg>
                </div>
              )}

              <div
                className={`size-full relative ${isActive && isLaunching ? 'overflow-visible' : 'overflow-hidden'}`}
                style={{ borderRadius: 'inherit' }}
              >
                {/* Inactive Side Peek Card */}
                <motion.div
                  initial={false}
                  animate={{ opacity: isActive ? 0 : 1 }}
                  transition={{ duration: isActive ? 0.22 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute inset-0 overflow-hidden ${isActive ? 'pointer-events-none' : ''}`}
                  style={{ borderRadius: 'inherit' }}
                >
                  <img
                    alt={`${item.author} — ${item.role}`}
                    src={item.img}
                    draggable={false}
                    className="size-full object-cover"
                    style={{ objectPosition: item.portraitPos }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(${item.scrimRgb}, 0.14) 0%, rgba(${item.scrimRgb}, 0.06) 55%, rgba(${item.scrimRgb}, 0.65) 100%)`,
                    }}
                  />
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-black tracking-[0.14em] text-white/95">
                    {item.num}
                  </span>
                </motion.div>

                {/* Active Card: Single Clean Surface (no sideways double-ghost, unclipped only during plane launch) */}
                <div
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    width: activeDimensions.width,
                    height: activeDimensions.height,
                    transform: 'translate(-50%, -50%)',
                    borderRadius: 'inherit',
                    pointerEvents: isActive ? 'auto' : 'none',
                  }}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 0.96,
                    }}
                    transition={{
                      opacity: { duration: isActive ? 0.3 : 0.14, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: isActive ? 0.4 : 0.22, ease: [0.22, 1, 0.36, 1] },
                    }}
                    className={`relative size-full ${isActive && isLaunching ? 'overflow-visible' : 'overflow-hidden'} ${!isActive ? 'pointer-events-none' : ''}`}
                    style={{ borderRadius: 'inherit' }}
                  >
                    {/* Clipped Background + Portrait Surface (keeps 3D paper plane unclipped outside!) */}
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ borderRadius: 'inherit', backgroundColor: item.toneHex }}
                    >
                    {/* Layer 1: Atmospheric blurred backdrop derived directly from the photo's real colors */}
                    <img
                      aria-hidden="true"
                      alt=""
                      src={item.img}
                      draggable={false}
                      className="absolute inset-0 size-full object-cover scale-[1.22] pointer-events-none"
                      style={{
                        filter: 'blur(32px) saturate(1.25) brightness(0.52)',
                        objectPosition: '50% 35%',
                      }}
                    />

                    {/* Subtle tonal tint glaze matching the coach's palette */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          tier === 'mobile'
                            ? `linear-gradient(180deg, rgba(${item.scrimRgb}, 0.15) 0%, rgba(${item.scrimRgb}, 0.72) 55%, rgba(${item.scrimRgb}, 0.96) 100%)`
                            : `linear-gradient(100deg, rgba(${item.scrimRgb}, 0.92) 0%, rgba(${item.scrimRgb}, 0.78) 44%, rgba(${item.scrimRgb}, 0.25) 100%)`,
                      }}
                    />

                    {/* Layer 2: Crisp UN-CROPPED full-height portrait on right half (shows FULL head + face + physique!) */}
                    <div
                      className={
                        tier === 'mobile'
                          ? 'absolute top-0 inset-x-0 h-[56%] overflow-hidden pointer-events-none'
                          : 'absolute right-0 top-0 bottom-0 w-[50%] overflow-hidden pointer-events-none'
                      }
                      style={{
                        WebkitMaskImage:
                          tier === 'mobile'
                            ? 'linear-gradient(180deg, black 0%, black 66%, transparent 100%)'
                            : 'linear-gradient(90deg, transparent 0%, black 22%, black 100%)',
                        maskImage:
                          tier === 'mobile'
                            ? 'linear-gradient(180deg, black 0%, black 66%, transparent 100%)'
                            : 'linear-gradient(90deg, transparent 0%, black 22%, black 100%)',
                      }}
                    >
                      <img
                        alt={`${item.author} — ${item.role}`}
                        src={item.img}
                        draggable={false}
                        className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        style={{
                          objectPosition: item.portraitPos,
                        }}
                      />
                    </div>
                    </div>

                    {/* Layer 3: Editorial typography & controls cleanly aligned on left */}
                    <div className="relative z-10 size-full flex flex-col justify-between p-6 sm:p-8 md:p-10">
                      <div className="max-w-[96%] md:max-w-[54%] flex flex-col gap-2.5 mt-auto md:mt-0">
                        <div
                          className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]"
                          style={{ color: item.accentHex }}
                        >
                          <span>Coach {item.num}</span>
                          <span className="opacity-50">&middot;</span>
                          <span>Age {item.age}</span>
                          <span className="opacity-50">&middot;</span>
                          <span>{item.category}</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl md:text-[37px] font-extrabold tracking-[-0.03em] text-white leading-[1.06]">
                          {item.stat}
                        </h3>
                      </div>

                      <div className="relative max-w-[96%] md:max-w-[51%] my-3 md:my-auto">
                        <p className="text-sm sm:text-base md:text-[17px] leading-relaxed text-white/90 font-medium">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-col items-start min-w-0">
                          <span className="w-fit inline-flex items-center rounded-[6px] font-semibold py-1.5 px-3 text-xs sm:text-[13px] bg-white text-[#141414] shadow-md select-none">
                            <span className="whitespace-nowrap font-extrabold">{item.author}</span>
                          </span>
                          <div className="shrink-0 flex items-center justify-start px-3.5 h-[7px] -my-[1px] text-white relative z-10">
                            <svg
                              className="block shrink-0 fill-current overflow-visible"
                              preserveAspectRatio="none"
                              viewBox="0 -2 14 12"
                              width="14"
                              height="10"
                            >
                              <path d="M0 -2 V0 C0 0 5.09091 0.49688 5.09091 4 C5.09091 7.50312 0 8 0 8 V10 H14 V8 C14 8 8.90909 7.50312 8.90909 4 C8.90909 0.49688 14 0 14 0 V-2 Z" />
                            </svg>
                          </div>
                          <span className="w-fit inline-flex items-center rounded-[6px] font-medium py-1 px-3 text-[11px] sm:text-xs bg-white/92 text-[#3A3530] shadow-md max-w-full select-none">
                            <span className="truncate">
                              {item.role} &middot; {item.schedule}
                            </span>
                          </span>
                        </div>

                        {/* 3D Paper-Plane Folding Button: flies away, THEN opens full coach profile */}
                        <div className="relative z-30 shrink-0">
                          <DartSendButton
                            label="Full Profile"
                            ariaLabel={`Open ${item.author} full profile`}
                            sentLabel="Opening"
                            theme="dark"
                            compact
                            width={172}
                            height={42}
                            speed={1.45}
                            sendDelayMs={780}
                            holdMs={450}
                            onLaunchStart={() => {
                              resetTimer();
                              setIsLaunching(true);
                            }}
                            onLaunchEnd={() => setIsLaunching(false)}
                            onSend={() => {
                              window.openTrainerProfile?.(item.id);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Controls: Prev arrow | Auto-play Orange Progress Tabs | Next arrow */}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous trainer"
          className="w-9 h-9 rounded-full border border-[#141414]/15 bg-white text-[#141414] flex items-center justify-center hover:bg-[#141414] hover:text-white hover:border-[#141414] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div role="tablist" aria-label="Select trainer" className="flex items-center gap-1.5">
          {items.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-index={idx}
                id={`carousel-tab-${idx}`}
                aria-controls="carousel-view-panel"
                onClick={handleSelectTab}
                aria-selected={isSelected}
                aria-label={item.author}
                tabIndex={isSelected ? 0 : -1}
                className={`h-[8px] rounded-[4px] overflow-hidden border-0 p-0 cursor-pointer transition-[width] duration-300 ease-out outline-none ${
                  isSelected ? 'w-[80px] bg-[#141414]/12' : 'w-[10px] bg-[#141414]/16 hover:bg-[#E05A14]/45'
                }`}
              >
                {isSelected && (
                  <div
                    className="h-full rounded-[4px] bg-[#E05A14]"
                    style={{
                      transformOrigin: '0% 50%',
                      transform: `scaleX(${progress / 100})`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next trainer"
          className="w-9 h-9 rounded-full border border-[#141414]/15 bg-white text-[#141414] flex items-center justify-center hover:bg-[#141414] hover:text-white hover:border-[#141414] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
