/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Heart,
  Moon,
  RotateCw,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  BASE_MEMBER_POINTS,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_STACK_SUBTOTAL,
  SUPPLEMENTS,
  type SupplementIconKey,
  type SupplementItem,
} from '../data/supplements';
import { ProductTub3D, type TubVariantKey } from './CreatineTub3D';
import { HeartBurst } from './HeartBurst';

function toTubVariant(id: string): TubVariantKey {
  if (id === 'crea-volt') return 'volt';
  return id as TubVariantKey;
}

function FeatureIcon({ icon, className }: { icon: SupplementIconKey; className?: string }) {
  switch (icon) {
    case 'protein':
      return <Sparkles className={className} />;
    case 'bolt':
      return <Zap className={className} />;
    case 'droplet':
      return <Droplets className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'pulse':
      return <Activity className={className} />;
  }
}

interface HexBadgeProps {
  className?: string;
  fill?: string;
  stroke?: string;
  shadowColor?: string;
  children?: React.ReactNode;
}

function HexBadge({
  className = 'w-12 h-14',
  fill = 'var(--supp-hexS)',
  stroke = 'rgba(255,255,255,0.65)',
  shadowColor = 'var(--supp-tip)',
  children,
}: HexBadgeProps) {
  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ filter: `drop-shadow(0 5px 10px color-mix(in srgb, ${shadowColor} 38%, transparent))` }}
    >
      <svg
        viewBox="0 0 100 112"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <path
          d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

interface FlyerItem {
  id: number;
  image: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface SupplementShowcaseProps {
  items?: SupplementItem[];
  sectionId?: string;
  sectionLabel?: string;
  initialIndex?: number;
  onClose?: () => void;
}

export function SupplementShowcase({
  items = SUPPLEMENTS,
  sectionId = 'protein',
  sectionLabel = 'PROTEIN',
  initialIndex = 0,
  onClose,
}: SupplementShowcaseProps) {
  const safeInit = ((initialIndex % items.length) + items.length) % items.length;
  const [activeIndex, setActiveIndex] = useState(safeInit);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [transitionDir, setTransitionDir] = useState<1 | -1>(1);
  const [displayIndex, setDisplayIndex] = useState(safeInit);
  const [spinDeg, setSpinDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragRot, setDragRot] = useState({ x: 0.14, y: 0 });
  const dragBaseRef = useRef({ x: 0.14, y: 0, startY: 0 });

  // Interactive shopping-style Aero Drift cues
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [stackCounts, setStackCounts] = useState<Record<string, number>>({});
  const [factsOpen, setFactsOpen] = useState(false);
  const [keyPopB, setKeyPopB] = useState(false);
  const [keyPopY, setKeyPopY] = useState(false);
  const [heartBurstKey, setHeartBurstKey] = useState(0);
  const [toastText, setToastText] = useState<string | null>(null);
  const [flyers, setFlyers] = useState<FlyerItem[]>([]);

  // Animated progress subtotal display
  const rawSubtotal = useMemo(() => {
    const added = Object.entries(stackCounts).reduce((sum, [id, qty]) => {
      const item = items.find((s) => s.id === id);
      return sum + (item ? item.price * qty : 0);
    }, 0);
    return INITIAL_STACK_SUBTOTAL + added;
  }, [stackCounts, items]);

  const totalItemsAdded = useMemo(
    () => Object.values(stackCounts).reduce((sum, n) => sum + n, 0),
    [stackCounts],
  );

  const memberPoints = BASE_MEMBER_POINTS + totalItemsAdded * 120;
  const [shownSubtotal, setShownSubtotal] = useState(INITIAL_STACK_SUBTOTAL);

  useEffect(() => {
    let raf = 0;
    const startVal = shownSubtotal;
    const diff = rawSubtotal - startVal;
    if (diff === 0) return;
    const t0 = performance.now();
    const duration = 520;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShownSubtotal(Math.round(startVal + diff * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSubtotal]);

  // Refs
  const sectionRef = useRef<HTMLElement | null>(null);
  const tubAnchorRef = useRef<HTMLDivElement | null>(null);
  const bKeyRef = useRef<HTMLButtonElement | null>(null);
  const interactedRef = useRef(false);
  const busyRef = useRef(false);
  const wheelLockRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number; dx: number; moved: boolean }>({
    active: false,
    startX: 0,
    dx: 0,
    moved: false,
  });

  // Tilt state for live 3D perspective inspection
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, dragX: 0 });
  const [inView, setInView] = useState(false);

  const themeItem = items[activeIndex] ?? items[0];
  const displayItem = items[displayIndex] ?? items[0];
  const isWished = !!wishlist[displayItem.id];

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const id = window.setTimeout(() => setToastText(null), 1900);
    return () => window.clearTimeout(id);
  }, [toastText]);

  const stopAutoplay = useCallback(() => {
    interactedRef.current = true;
  }, []);

  const goTo = useCallback(
    (nextIdx: number, manual = true) => {
      const wrapped = ((nextIdx % items.length) + items.length) % items.length;
      if (manual) stopAutoplay();
      if (wrapped === activeIndex || busyRef.current) return;

      busyRef.current = true;
      const forwardDist = (wrapped - activeIndex + items.length) % items.length;
      const dir: 1 | -1 = forwardDist <= items.length / 2 ? 1 : -1;
      setTransitionDir(dir);
      // Immediately update theme colors so the full-bleed background starts morphing smoothly
      setActiveIndex(wrapped);
      setFactsOpen(false);
      setTransitionPhase('out');

      window.setTimeout(() => {
        setDisplayIndex(wrapped);
        // Always reset newly shown tub straight back to its front logo
        setDragRot({ x: 0, y: 0 });
        setSpinDeg(0);
        setTilt({ rx: 0, ry: 0, gx: 50, dragX: 0 });
        dragBaseRef.current = { x: 0, y: 0, startY: 0 };
        setTransitionPhase('in');
        window.setTimeout(() => {
          setTransitionPhase('idle');
          busyRef.current = false;
        }, 260);
      }, 150);
    },
    [activeIndex, items.length, stopAutoplay],
  );

  const step = useCallback(
    (delta: number, manual = true) => {
      goTo(activeIndex + delta, manual);
    },
    [activeIndex, goTo],
  );

  // Trigger smooth 360-degree forward showcase spin
  const triggerSpin = useCallback(() => {
    stopAutoplay();
    if (isSpinning) return;
    setIsSpinning(true);
    setSpinDeg((deg) => deg + 360);
    window.setTimeout(() => setIsSpinning(false), 920);
  }, [isSpinning, stopAutoplay]);

  // Add to stack with flying quadratic Bezier tub animation into the B key
  const handleAddToStack = useCallback(() => {
    stopAutoplay();
    const item = items[activeIndex];
    setStackCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));
    showToast(`${item.name} added to stack`);

    const tubEl = tubAnchorRef.current;
    const bEl = bKeyRef.current;
    if (tubEl && bEl) {
      const tr = tubEl.getBoundingClientRect();
      const br = bEl.getBoundingClientRect();
      const flyerId = Date.now() + Math.random();
      setFlyers((prev) => [
        ...prev,
        {
          id: flyerId,
          image: item.image,
          startX: tr.left + tr.width / 2,
          startY: tr.top + tr.height / 2,
          endX: br.left + br.width / 2,
          endY: br.top + br.height / 2,
        },
      ]);
      window.setTimeout(() => {
        setFlyers((prev) => prev.filter((f) => f.id !== flyerId));
        setKeyPopB(false);
        requestAnimationFrame(() => setKeyPopB(true));
      }, 610);
    } else {
      setKeyPopB(false);
      requestAnimationFrame(() => setKeyPopB(true));
    }
  }, [activeIndex, items, showToast, stopAutoplay]);

  const handleToggleWishlist = useCallback(() => {
    stopAutoplay();
    const item = items[activeIndex];
    const next = !wishlist[item.id];
    setWishlist((prev) => ({ ...prev, [item.id]: next }));
    showToast(next ? `Saved ${item.name}` : `Removed ${item.name}`);
    if (next) {
      setHeartBurstKey((k) => k + 1);
    }
    setKeyPopY(false);
    requestAnimationFrame(() => setKeyPopY(true));
  }, [activeIndex, items, showToast, stopAutoplay, wishlist]);

  // Observe visibility for keyboard shortcuts & gentle autoplay
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.35));
      },
      { threshold: [0, 0.35, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle autoplay until user interacts
  useEffect(() => {
    if (!inView || interactedRef.current || factsOpen) return;
    const timer = window.setInterval(() => {
      if (!interactedRef.current && !factsOpen && !busyRef.current) {
        goTo(activeIndex + 1, false);
      }
    }, 5400);
    return () => window.clearInterval(timer);
  }, [inView, activeIndex, factsOpen, goTo]);

  // Lock body scroll while open as modal overlay
  useEffect(() => {
    if (!onClose) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // Keyboard navigation while section is in view (or always while modal is open)
  useEffect(() => {
    if (!inView && !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1, true);
      } else if (e.key.toLowerCase() === 'b') {
        handleAddToStack();
      } else if (e.key.toLowerCase() === 'y') {
        handleToggleWishlist();
      } else if (e.key.toLowerCase() === 'x') {
        stopAutoplay();
        setFactsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (factsOpen) {
          setFactsOpen(false);
        } else if (onClose) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inView, onClose, step, handleAddToStack, handleToggleWishlist, factsOpen, stopAutoplay]);

  // Horizontal wheel or Shift+wheel stepping (vertical page scroll stays completely natural)
  const onWheel = (e: ReactWheelEvent<HTMLElement>) => {
    const useHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22;
    const useShift = e.shiftKey && Math.abs(e.deltaY) > 18;
    if (!useHorizontal && !useShift) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 480) return;
    wheelLockRef.current = now;
    const val = useHorizontal ? e.deltaX : e.deltaY;
    step(val > 0 ? 1 : -1, true);
  };

  // Free 360° interactive drag rotation (horizontal Y + vertical X tilt)
  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, dx: 0, moved: false };
    dragBaseRef.current = { x: dragRot.x, y: dragRot.y, startY: e.clientY };
    setIsDragging(true);
    stopAutoplay();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragBaseRef.current.startY;
      dragRef.current.dx = dx;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragRef.current.moved = true;
      setDragRot({
        y: dragBaseRef.current.y + dx * 0.0055,
        x: Math.max(-0.48, Math.min(0.54, dragBaseRef.current.x + dy * 0.004)),
      });
    } else {
      setTilt({
        rx: ny,
        ry: nx,
        gx: 50 + nx * 32,
        dragX: 0,
      });
    }
  };

  const onStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onStagePointerLeave = () => {
    if (dragRef.current.active) return;
    setTilt({ rx: 0, ry: 0, gx: 50, dragX: 0 });
  };

  // Compute CSS custom property style object from active theme
  const stageStyle = {
    '--supp-bgA': themeItem.theme.bgA,
    '--supp-bgB': themeItem.theme.bgB,
    '--supp-bgDeep': themeItem.theme.bgDeep,
    '--supp-glow': themeItem.theme.glow,
    '--supp-ink': themeItem.theme.ink,
    '--supp-sub': themeItem.theme.sub,
    '--supp-esp': themeItem.theme.esp,
    '--supp-gold': themeItem.theme.gold,
    '--supp-burnt': themeItem.theme.burnt,
    '--supp-tip': themeItem.theme.tip,
    '--supp-pale': themeItem.theme.pale,
    '--supp-sh': themeItem.theme.sh,
    '--supp-disc': themeItem.theme.disc,
    '--supp-keyInk': themeItem.theme.keyInk,
    '--supp-hexS': themeItem.theme.hexS,
  } as CSSProperties;

  const progressPct = Math.min(100, (shownSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const shippingUnlocked = shownSubtotal >= FREE_SHIPPING_THRESHOLD;

  // Dynamic tub transform classes
  let tubTransitionClass = 'opacity-100 scale-100';
  let tubExtraTranslateX = tilt.dragX;
  let tubExtraRotateY = tilt.ry;
  if (transitionPhase === 'out') {
    tubTransitionClass = 'opacity-0 scale-[0.86]';
    tubExtraTranslateX = transitionDir * -110;
    tubExtraRotateY = transitionDir * -26;
  } else if (transitionPhase === 'in') {
    tubTransitionClass = 'opacity-100 scale-100';
  }

  return (
    <section
      id={onClose ? undefined : sectionId}
      ref={sectionRef}
      onWheel={onWheel}
      style={stageStyle}
      role={onClose ? 'dialog' : undefined}
      aria-modal={onClose ? 'true' : undefined}
      aria-label="Supplements interactive 3D studio"
      className={`supp-stage select-none flex flex-col justify-between px-5 sm:px-8 lg:px-14 pb-3 lg:pb-4 ${
        onClose
          ? 'kb-modal-enter fixed inset-0 z-50 h-[100svh] w-screen pt-16 sm:pt-20 overflow-y-auto overflow-x-hidden'
          : 'relative w-full h-full min-h-[100svh] overflow-hidden pt-[72px] sm:pt-[76px] lg:pt-[76px]'
      }`}
    >
      {/* Modal Close Button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close interactive supplement studio"
          className="fixed sm:absolute top-4 right-4 sm:top-6 sm:right-6 z-50 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold uppercase tracking-[0.12em] cursor-pointer transition-transform hover:scale-105 active:scale-95"
          style={{
            backgroundColor: 'var(--supp-esp)',
            color: 'var(--supp-gold)',
            boxShadow: '0 6px 20px rgba(0,0,0,0.22)',
          }}
        >
          <X className="w-4 h-4" />
          <span>Back</span>
        </button>
      )}

      {/* Top dark vignette removed for clean razor-crisp seamless aperture reveal */}

      {/* ── Subtle horizontal studio horizon glow ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[54%] h-[30%] opacity-45"
        style={{
          background: 'radial-gradient(ellipse 65% 65% at 50% 0%, rgba(255,255,255,0.45), transparent 72%)',
        }}
      />

      {/* ── TOP ROW: Account Hexagon Block (left) + Product Facts Panel (right) ── */}
      <div className="relative z-20 flex items-start justify-between gap-4 max-w-[1440px] w-full mx-auto">
        {/* Top-left Aero Drift account block */}
        <div className="flex items-center gap-3 sm:gap-3.5">
          <HexBadge
            className="w-12 h-14 sm:w-14 sm:h-16"
            fill="var(--supp-hexS)"
            stroke="rgba(255,255,255,0.85)"
          >
            <div className="w-[74%] h-[74%] rounded-full overflow-hidden ring-2 ring-white/80">
              <img
                src={displayItem.image}
                alt=""
                className="w-full h-full object-cover scale-[1.22]"
              />
            </div>
          </HexBadge>

          <div className="flex flex-col justify-center">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.14em] leading-none"
              style={{ color: 'var(--supp-sub)' }}
            >
              Member points
            </span>
            <div className="inline-flex items-center gap-2.5 mt-1.5 h-6">
              <span
                className="text-xl sm:text-2xl font-extrabold tabular-nums leading-none tracking-[-0.02em]"
                style={{ color: 'var(--supp-ink)' }}
              >
                {memberPoints.toLocaleString()}
              </span>
              <span
                className="inline-flex items-center justify-center h-5 px-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.14em] leading-none shrink-0"
                style={{
                  backgroundColor: 'var(--supp-esp)',
                  color: 'var(--supp-gold)',
                  boxShadow: '0 2px 0 rgba(0,0,0,0.18)',
                }}
              >
                GOLD
              </span>
            </div>
          </div>
        </div>

        {/* Top-right Product Info Panel */}
        <div className="relative text-right flex flex-col items-end shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <h2
                className="font-extrabold tracking-[-0.02em] leading-tight text-lg sm:text-2xl lg:text-[28px]"
                style={{ color: 'var(--supp-ink)' }}
              >
                {displayItem.name}
              </h2>
              <p
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: 'var(--supp-sub)' }}
              >
                {displayItem.category} · {displayItem.flavour}
              </p>
            </div>
            <HexBadge
              className="w-11 h-12 sm:w-12 sm:h-14"
              fill="var(--supp-esp)"
              stroke="rgba(255,255,255,0.25)"
            >
              <span
                className="text-sm sm:text-base font-black tabular-nums tracking-tight"
                style={{ color: 'var(--supp-gold)' }}
              >
                {displayItem.code}
              </span>
            </HexBadge>
          </div>

          {/* 3 Hexagon Feature Rows floating on right side so they never push bottom bar off-screen */}
          <ul className="hidden lg:flex flex-col items-end gap-2 lg:absolute lg:right-0 lg:top-full lg:mt-3.5 z-30 pointer-events-none">
            {displayItem.features.map((feat) => (
              <li key={feat.title} className="flex items-center gap-3">
                <div className="text-right">
                  <p
                    className="text-[13px] font-bold leading-tight whitespace-nowrap"
                    style={{ color: 'var(--supp-ink)' }}
                  >
                    {feat.title}
                  </p>
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
                    style={{ color: 'var(--supp-sub)' }}
                  >
                    {feat.subtitle}
                  </p>
                </div>
                <HexBadge
                  className="w-9 h-10"
                  fill="var(--supp-hexS)"
                  stroke="rgba(255,255,255,0.75)"
                >
                  <FeatureIcon icon={feat.icon} className="w-4 h-4 text-[var(--supp-ink)]" />
                </HexBadge>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── CENTER STAGE: Monumental Split Word + Floating Interactive 4K Tub ── */}
      <div
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        onPointerLeave={onStagePointerLeave}
        onDoubleClick={triggerSpin}
        className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center w-full max-w-[1440px] mx-auto my-1 lg:my-0 cursor-grab active:cursor-grabbing"
        style={{ perspective: '1200px', touchAction: 'pan-y' }}
      >
        {/* Giant white split model name mathematically centered around the tub for EVERY name */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-2 overflow-hidden"
        >
          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center">
            <div className="overflow-hidden py-2 flex justify-end">
              <span
                key={`l-${displayItem.id}`}
                className="block text-right font-black uppercase text-white/92 tracking-[-0.04em] leading-[0.84] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  fontSize: 'clamp(2.5rem, 8.6vw, 7.6rem)',
                  transform:
                    transitionPhase === 'out'
                      ? `translate3d(0, ${transitionDir * -38}%, 0)`
                      : 'translate3d(0, 0, 0)',
                  opacity: transitionPhase === 'out' ? 0 : 0.92,
                  textShadow: '0 14px 48px rgba(0,0,0,0.08)',
                }}
              >
                {displayItem.wordLeft}
              </span>
            </div>
            {/* Wide symmetric center spacer giving crisp studio gap around the larger tub */}
            <div className="w-[195px] sm:w-[270px] lg:w-[clamp(255px,39vh,370px)] shrink-0" />
            <div className="overflow-hidden py-2 flex justify-start">
              <span
                key={`r-${displayItem.id}`}
                className="block text-left font-black uppercase text-white/92 tracking-[-0.04em] leading-[0.84] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  fontSize: 'clamp(2.5rem, 8.6vw, 7.6rem)',
                  transform:
                    transitionPhase === 'out'
                      ? `translate3d(0, ${transitionDir * 38}%, 0)`
                      : 'translate3d(0, 0, 0)',
                  opacity: transitionPhase === 'out' ? 0 : 0.92,
                  textShadow: '0 14px 48px rgba(0,0,0,0.08)',
                }}
              >
                {displayItem.wordRight}
              </span>
            </div>
          </div>
        </div>

        {/* Soft dynamic floor shadow */}
        <div
          aria-hidden="true"
          className="supp-shadow-pulse pointer-events-none absolute bottom-[6%] sm:bottom-[8%] lg:bottom-[9%] w-[240px] sm:w-[300px] lg:w-[360px] h-[34px] sm:h-[42px] rounded-full blur-[16px]"
          style={{
            background: 'radial-gradient(ellipse at center, var(--supp-sh) 0%, transparent 72%)',
          }}
        />

        {/* Matching full-scale true 3D interactive 360° Protein tub */}
        <div
          ref={tubAnchorRef}
          className="relative z-10 flex items-center justify-center touch-none select-none"
        >
          <div
            className={`relative w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] lg:w-[clamp(260px,42vh,395px)] lg:h-[clamp(260px,42vh,395px)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${tubTransitionClass}`}
            style={{
              transform: `translate3d(${tubExtraTranslateX}px, 0, 0)`,
            }}
          >
            <ProductTub3D
              variant={toTubVariant(displayItem.id)}
              rotY={dragRot.y + (spinDeg * Math.PI) / 180}
              rotX={dragRot.x}
              tiltBias={{ x: isDragging ? 0 : tilt.ry, y: isDragging ? 0 : tilt.rx }}
              cameraZ={7.5}
              resetKey={displayItem.id}
            />
          </div>
        </div>

        {/* Crisp 360° spin button & swipe cue pill */}
        <button
          type="button"
          onClick={triggerSpin}
          aria-label="Spin supplement tub 360 degrees"
          className="relative z-20 mt-2 lg:mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur-md transition-transform active:scale-95 hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: 'rgba(255,255,255,0.22)',
            color: 'var(--supp-ink)',
            border: '1px solid rgba(255,255,255,0.45)',
          }}
        >
          <RotateCw className={`w-3 h-3 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>Drag to Rotate 360°</span>
        </button>

        {/* Mobile feature pills strip */}
        <div className="flex lg:hidden flex-wrap justify-center gap-2 mt-4">
          {displayItem.features.map((feat) => (
            <div
              key={feat.title}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: 'rgba(255,255,255,0.25)',
                color: 'var(--supp-ink)',
                border: '1px solid rgba(255,255,255,0.4)',
              }}
            >
              <FeatureIcon icon={feat.icon} className="w-3 h-3" />
              <span>{feat.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── BOTTOM RAIL: Thumbnail Disc Selector + Sliding White Select Pill ── */}
      <div className="relative z-20 shrink-0 w-full max-w-[1440px] mx-auto flex flex-col items-center gap-2 lg:gap-2 mt-1 lg:mt-0">
        <div className="flex items-center justify-center gap-2 sm:gap-3 lg:gap-4 w-full">
          {/* Prev arrow button */}
          <button
            type="button"
            onClick={() => step(-1, true)}
            aria-label="Previous supplement"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--supp-hexS)',
              color: 'var(--supp-ink)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
              border: '2px solid rgba(255,255,255,0.75)',
            }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Horizontal disc rail */}
          <div className="no-scrollbar flex items-end gap-2 sm:gap-3 lg:gap-3.5 overflow-x-auto px-2 pt-3.5 pb-0.5 max-w-full">
            {items.map((supp, idx) => {
              const selected = idx === activeIndex;
              return (
                <div key={supp.id} className="relative flex flex-col items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => goTo(idx, true)}
                    aria-label={`Select ${supp.name}`}
                    aria-pressed={selected}
                    className={`relative rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none ${
                      selected
                        ? 'w-12 h-12 sm:w-13 sm:h-13 -translate-y-2 shadow-[0_14px_26px_rgba(0,0,0,0.22)] ring-[3px] ring-white'
                        : 'w-9 h-9 sm:w-10 sm:h-10 opacity-88 hover:opacity-100 hover:-translate-y-1 ring-2 ring-white/80'
                    }`}
                    style={{ backgroundColor: supp.theme.disc }}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img
                        src={supp.image}
                        alt={supp.name}
                        draggable={false}
                        className="w-full h-full object-cover scale-[1.2]"
                      />
                    </div>
                    {supp.isNew && (
                      <span
                        title="New formula"
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full ring-2 ring-white"
                        style={{ backgroundColor: supp.theme.burnt }}
                      />
                    )}
                  </button>

                  {/* Sliding active white Select pill underneath */}
                  <div className="h-6 mt-1 flex items-center justify-center">
                    {selected && (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-[10px] font-extrabold uppercase tracking-[0.1em] shadow-[0_4px_12px_rgba(0,0,0,0.14)]"
                        style={{ color: '#171717' }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: 'var(--supp-esp)' }}
                        >
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{ backgroundColor: 'var(--supp-gold)' }}
                          />
                        </span>
                        Select
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Next arrow button */}
          <button
            type="button"
            onClick={() => step(1, true)}
            aria-label="Next supplement"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--supp-hexS)',
              color: 'var(--supp-ink)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
              border: '2px solid rgba(255,255,255,0.75)',
            }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* ── BOTTOM ACTION BAR: Description | Chunky Shipping Progress | X Y B Console Keys ── */}
        <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-8 pt-2 border-t border-white/25">
          {/* Short 2-line description */}
          <p
            className="text-xs sm:text-[13px] leading-relaxed max-w-sm text-center lg:text-left mx-auto lg:mx-0 font-medium"
            style={{ color: 'var(--supp-sub)' }}
          >
            {displayItem.description}
          </p>

          {/* Chunky rounded member shipping progress bar */}
          <div className="flex flex-col items-center lg:items-start w-full max-w-[300px] mx-auto lg:mx-0">
            <div className="w-full flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span style={{ color: 'var(--supp-ink)' }}>
                {shippingUnlocked ? 'You ship free' : `$${shownSubtotal} / $${FREE_SHIPPING_THRESHOLD}`}
              </span>
              <span className="uppercase tracking-[0.1em]" style={{ color: 'var(--supp-sub)' }}>
                {shippingUnlocked ? 'UNLOCKED' : 'FREE SHIPPING'}
              </span>
            </div>
            <div
              className="w-full h-3 rounded-full overflow-hidden p-[2px]"
              style={{
                backgroundColor: 'rgba(255,255,255,0.38)',
                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15)',
              }}
            >
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--supp-esp)',
                  boxShadow: shippingUnlocked ? '0 0 10px var(--supp-gold)' : 'none',
                }}
              />
            </div>
          </div>

          {/* Round X / Y / B Console-Style Key Buttons */}
          <div className="flex items-center justify-center lg:justify-end gap-4 sm:gap-5">
            {/* X: Nutrition facts */}
            <button
              type="button"
              onClick={() => {
                stopAutoplay();
                setFactsOpen((prev) => !prev);
              }}
              className="group flex items-center gap-2 cursor-pointer"
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-transform group-hover:scale-105 group-active:scale-95"
                style={{
                  backgroundColor: 'var(--supp-hexS)',
                  color: 'var(--supp-ink)',
                  boxShadow: '0 3px 0 rgba(0,0,0,0.18)',
                  border: '1.5px solid rgba(255,255,255,0.8)',
                }}
              >
                X
              </span>
              <span
                className="text-xs font-bold uppercase tracking-[0.08em]"
                style={{ color: 'var(--supp-ink)' }}
              >
                Facts
              </span>
            </button>

            {/* Y: Wishlist with exploding HeartBurst animation */}
            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`group relative flex items-center gap-2 cursor-pointer ${keyPopY ? 'supp-key-pop' : ''}`}
            >
              <span
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-all duration-200 group-hover:scale-105 group-active:scale-95"
                style={{
                  backgroundColor: isWished ? '#E0314B' : 'var(--supp-hexS)',
                  color: isWished ? '#fff' : 'var(--supp-ink)',
                  boxShadow: isWished ? '0 3px 12px rgba(224,49,75,0.38)' : '0 3px 0 rgba(0,0,0,0.18)',
                  border: '1.5px solid rgba(255,255,255,0.8)',
                }}
              >
                <HeartBurst triggerKey={heartBurstKey} />
                {isWished ? (
                  <Heart className={`w-4 h-4 fill-current ${heartBurstKey > 0 ? 'supp-heart-pop' : ''}`} />
                ) : (
                  'Y'
                )}
              </span>
              <span
                className="text-xs font-bold uppercase tracking-[0.08em]"
                style={{ color: 'var(--supp-ink)' }}
              >
                {isWished ? 'Saved' : 'Save'}
              </span>
            </button>

            {/* B: Add to stack (clean normal button style matching X & Y keys) */}
            <button
              ref={bKeyRef}
              type="button"
              onClick={handleAddToStack}
              className={`group relative flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.97] ${
                keyPopB ? 'supp-key-pop' : ''
              }`}
            >
              <span
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-transform group-hover:scale-105 group-active:scale-95"
                style={{
                  backgroundColor: 'var(--supp-hexS)',
                  color: 'var(--supp-ink)',
                  boxShadow: '0 3px 0 rgba(0,0,0,0.18)',
                  border: '1.5px solid rgba(255,255,255,0.8)',
                }}
              >
                B
                {totalItemsAdded > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-black tabular-nums ring-2 ring-white"
                    style={{
                      backgroundColor: 'var(--supp-esp)',
                      color: 'var(--supp-keyInk)',
                    }}
                  >
                    {totalItemsAdded}
                  </span>
                )}
              </span>
              <span
                className="text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap"
                style={{ color: 'var(--supp-ink)' }}
              >
                Add · ${displayItem.price}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Nutrition Facts Popover (triggered by X key button) ── */}
      {factsOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${displayItem.name} nutrition facts`}
          className="supp-modal-in fixed sm:absolute bottom-24 sm:bottom-28 right-4 sm:right-8 lg:right-14 z-40 w-[calc(100vw-2rem)] max-w-[330px] rounded-2xl p-5 backdrop-blur-xl"
          style={{
            backgroundColor: themeItem.theme.isDark
              ? 'rgba(20, 24, 34, 0.92)'
              : 'rgba(255, 255, 255, 0.9)',
            color: 'var(--supp-ink)',
            border: '1px solid rgba(255,255,255,0.45)',
            boxShadow: '0 22px 50px rgba(0,0,0,0.28)',
          }}
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-current/15">
            <div>
              <p
                className="text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: 'var(--supp-sub)' }}
              >
                Nutrition Profile · {displayItem.code}
              </p>
              <h3 className="text-lg font-extrabold leading-tight">{displayItem.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setFactsOpen(false)}
              aria-label="Close nutrition facts"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <dl className="grid grid-cols-2 gap-3 mt-3.5 text-xs">
            <div>
              <dt className="uppercase tracking-[0.08em] opacity-65">Serving</dt>
              <dd className="font-bold mt-0.5">{displayItem.facts.servingSize}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.08em] opacity-65">
                {displayItem.facts.primaryLabel}
              </dt>
              <dd className="font-extrabold mt-0.5">{displayItem.facts.primaryAmount}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.08em] opacity-65">Energy</dt>
              <dd className="font-bold mt-0.5">{displayItem.facts.calories}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.08em] opacity-65">Sugar / Tub</dt>
              <dd className="font-bold mt-0.5">
                {displayItem.facts.sugar} · {displayItem.facts.servingsPerTub} srv
              </dd>
            </div>
          </dl>

          <p className="mt-3.5 pt-3 border-t border-current/15 text-[11px] leading-relaxed">
            <span className="font-bold uppercase tracking-[0.08em]">Best time:</span>{' '}
            {displayItem.facts.bestTime}
          </p>
          <p className="mt-1.5 text-[11px] opacity-75">
            {displayItem.facts.keyIngredients.join(' · ')}
          </p>
        </div>
      )}

      {/* ── Subtle Toast Notification ── */}
      {toastText && (
        <div
          role="status"
          className="supp-modal-in fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-[0.12em] shadow-xl pointer-events-none"
          style={{
            backgroundColor: 'var(--supp-esp)',
            color: 'var(--supp-gold)',
          }}
        >
          {toastText}
        </div>
      )}

      {/* ── Flying Tub Animations along Quadratic Bezier toward B Key ── */}
      {flyers.map((fly) => (
        <FlyingTub key={fly.id} item={fly} />
      ))}
    </section>
  );
}

function FlyingTub({ item }: { item: FlyerItem }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctrlX = (item.startX + item.endX) / 2;
    const ctrlY = Math.min(item.startY, item.endY) - 150;
    const t0 = performance.now();
    const duration = 600;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const omt = 1 - t;
      const x = omt * omt * item.startX + 2 * omt * t * ctrlX + t * t * item.endX;
      const y = omt * omt * item.startY + 2 * omt * t * ctrlY + t * t * item.endY;
      const scale = 1 - 0.72 * t;
      const rot = 22 * t;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`;
      el.style.opacity = `${p > 0.85 ? (1 - p) / 0.15 : 1}`;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [item]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed top-0 left-0 w-24 h-24 rounded-full overflow-hidden pointer-events-none z-50 shadow-2xl ring-2 ring-white/80"
    >
      <img src={item.image} alt="" className="w-full h-full object-cover scale-[1.18]" />
    </div>
  );
}
