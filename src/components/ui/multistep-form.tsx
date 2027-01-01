/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const CLUB_EMAIL = 'syedmehdi.deve@gmail.com';
const WHATSAPP_NUMBER = '923215550194';

const STEPS = [
  { id: 'personal', title: 'Personal Info', heading: 'Tell us about yourself', desc: 'Start with your basic contact details and preferred club.' },
  { id: 'goals', title: 'Training Goals', heading: 'Your Training Goals', desc: 'Choose what you want to achieve and your current experience level.' },
  { id: 'plan', title: 'Plan & Time', heading: 'Membership & Schedule', desc: 'Select your preferred membership tier and training window.' },
  { id: 'coaching', title: 'Coaching', heading: 'Coaching Style', desc: 'Tell us how you prefer to train and which coach suits you.' },
  { id: 'timeline', title: 'Timeline', heading: 'Health & Timeline', desc: 'Share when you want to begin and any injuries or notes.' },
  { id: 'review', title: 'Review & Send', heading: 'Review & Submit', desc: 'Send your completed form directly to WhatsApp or Email.' },
] as const;

interface ClubOption {
  value: string;
  label: string;
  sub: string;
  code: string;
  badge: string;
  tint: string;
}

const PAKISTAN_CLUBS: ClubOption[] = [
  { value: 'Clifton Flagship — Karachi', label: 'Clifton Flagship — Karachi', sub: 'Block 4, Clifton · Open 24 Hours', code: 'KHI', badge: 'Flagship', tint: 'from-[#2A201A] to-[#4A3528]' },
  { value: 'DHA Phase 6 Club — Karachi', label: 'DHA Phase 6 Club — Karachi', sub: 'Bukhari Commercial · Open 24 Hours', code: 'KHI', badge: '24/7 Club', tint: 'from-[#1F2D2A] to-[#304A44]' },
  { value: 'Gulberg III House — Lahore', label: 'Gulberg III House — Lahore', sub: 'MM Alam Road · Open 24 Hours', code: 'LHR', badge: 'Flagship', tint: 'from-[#3A2418] to-[#5E3822]' },
  { value: 'DHA Phase 5 Atrium — Lahore', label: 'DHA Phase 5 Atrium — Lahore', sub: 'Sector K, DHA 5 · Open 24 Hours', code: 'LHR', badge: '24/7 Club', tint: 'from-[#242834] to-[#3A4154]' },
  { value: 'F-7 Markaz Club — Islamabad', label: 'F-7 Markaz Club — Islamabad', sub: 'Jinnah Super · Open 24 Hours', code: 'ISB', badge: 'Flagship', tint: 'from-[#16382F] to-[#23574A]' },
  { value: 'E-11 Sanctuary — Islamabad', label: 'E-11 Sanctuary — Islamabad', sub: 'E-11/2 Main Blvd · Open 24 Hours', code: 'ISB', badge: 'Sanctuary', tint: 'from-[#2D2A24] to-[#4C463B]' },
  { value: 'Bahria Town Phase 7 — Rawalpindi', label: 'Bahria Town Phase 7 — Rawalpindi', sub: 'Civic Center · Open 24 Hours', code: 'RWP', badge: '24/7 Club', tint: 'from-[#2A2229] to-[#473845]' },
  { value: 'D Ground Flagship — Faisalabad', label: 'D Ground Flagship — Faisalabad', sub: 'Peoples Colony · Open 24 Hours', code: 'FSD', badge: 'Flagship', tint: 'from-[#33271B] to-[#57412B]' },
  { value: 'Gulgasht Club — Multan', label: 'Gulgasht Club — Multan', sub: 'Main Boulevard · Open 24 Hours', code: 'MUX', badge: '24/7 Club', tint: 'from-[#3D261E] to-[#633C2E]' },
  { value: 'Hayatabad Phase 3 — Peshawar', label: 'Hayatabad Phase 3 — Peshawar', sub: 'Ring Road Commercial · Open 24 Hours', code: 'PEW', badge: '24/7 Club', tint: 'from-[#1E2B2E] to-[#31484D]' },
];

const GOALS = [
  { value: 'muscle-gain', label: 'Muscle & Hypertrophy' },
  { value: 'fat-loss', label: 'Fat Loss & Lean Cut' },
  { value: 'strength', label: 'Strength & Power' },
  { value: 'conditioning', label: 'Stamina & Conditioning' },
  { value: 'personal-training', label: '1-on-1 Personal Training' },
  { value: 'club-tour', label: 'Private Club Tour' },
];

const EXPERIENCE = ['Beginner', 'Intermediate', 'Advanced', 'Athlete'];

const PLANS = [
  { value: 'Base — $220/mo', label: 'Base — $220/mo', note: 'Strength floor & free weights' },
  { value: 'Plus — $310/mo', label: 'Plus — $310/mo', note: 'Floor + classes & sauna' },
  { value: 'All Access — $420/mo', label: 'All Access — $420/mo', note: 'All 10 clubs + coaching credit' },
  { value: 'Book Private Tour First', label: 'Private Tour First', note: 'Walk the club before deciding' },
];

const TIME_SLOTS = [
  { value: 'Early Morning (05:30 – 09:00)', label: 'Early Morning (05:30 – 09:00)' },
  { value: 'Midday (09:00 – 16:00)', label: 'Midday (09:00 – 16:00)' },
  { value: 'Evening (16:00 – 21:00)', label: 'Evening (16:00 – 21:00)' },
  { value: 'Late Night (21:00 – 03:00)', label: 'Late Night (21:00 – 03:00)' },
];

const DAYS_OPTIONS = [
  { value: '2–3 days / week', label: '2–3 days / week' },
  { value: '4 days / week', label: '4 days / week' },
  { value: '5–6 days / week', label: '5–6 days / week' },
  { value: 'Daily Training', label: 'Daily Training' },
];

const STYLE_OPTIONS = [
  { value: '1-on-1 Personal Coaching', label: '1-on-1 Coaching' },
  { value: 'Small Group Training', label: 'Small Group' },
  { value: 'Open Gym Training', label: 'Open Gym' },
  { value: 'Hybrid Program', label: 'Hybrid Plan' },
];

const TRAINERS = [
  { value: 'No Preference — Match Me', label: 'No Preference — Match Me' },
  { value: 'Tariq Mahmood (Strength)', label: 'Tariq Mahmood — Strength' },
  { value: 'Hamza Sheikh (Hypertrophy)', label: 'Hamza Sheikh — Hypertrophy' },
  { value: 'Zainab Raza (Conditioning)', label: 'Zainab Raza — Conditioning' },
  { value: 'Bilal Qureshi (Boxing)', label: 'Bilal Qureshi — Boxing' },
  { value: 'Ayesha Malik (Mobility)', label: 'Ayesha Malik — Mobility' },
  { value: 'Omar Farooq (Athletic)', label: 'Omar Farooq — Athletic' },
];

const TIMELINES = [
  { value: 'ASAP — This Week', label: 'ASAP — This Week' },
  { value: 'Private Tour Tomorrow', label: 'Tour Tomorrow' },
  { value: 'Within 2 Weeks', label: 'Within 2 Weeks' },
  { value: 'Next Month', label: 'Next Month' },
];

interface FormData {
  name: string;
  email: string;
  phone: string;
  club: string;
  primaryGoal: string;
  experience: string;
  plan: string;
  preferredTime: string;
  daysPerWeek: string;
  coachingStyle: string;
  trainer: string;
  nutritionAddon: boolean;
  timeline: string;
  notes: string;
}

const contentVariants = {
  hidden: { opacity: 0, x: 28 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const } },
  exit: { opacity: 0, x: -24, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] as const } },
};

type DropdownOption = { value: string; label: string; sub?: string };

/** Sleek custom animated dropdown matching 21st.dev Select aesthetic (no native OS select). */
function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  id,
  autoScroll = false,
  showPin = false,
}: {
  value: string;
  onChange: (val: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  id?: string;
  autoScroll?: boolean;
  showPin?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const pausedRef = React.useRef(false);
  const userInteractedRef = React.useRef(0);
  const dirRef = React.useRef(1);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Gentle ping-pong auto-scroll matching the Book a Tour dropdown; pauses on hover, wheel, touch, or drag
  React.useEffect(() => {
    if (!open || !autoScroll) return;
    let rafId = 0;
    let lastTs = 0;
    let waitUntil = performance.now() + 550;
    let acc = 0;
    dirRef.current = 1;
    pausedRef.current = false;

    const tick = (now: number) => {
      const el = listRef.current;
      if (el) {
        const dt = lastTs ? Math.min(48, now - lastTs) : 16;
        lastTs = now;
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (
          maxScroll > 4 &&
          !pausedRef.current &&
          now >= waitUntil &&
          now - userInteractedRef.current > 1400
        ) {
          acc += dt * 0.032 * dirRef.current;
          if (Math.abs(acc) >= 0.6) {
            const next = el.scrollTop + acc;
            acc = 0;
            if (next >= maxScroll) {
              el.scrollTop = maxScroll;
              dirRef.current = -1;
              waitUntil = now + 900;
            } else if (next <= 0) {
              el.scrollTop = 0;
              dirRef.current = 1;
              waitUntil = now + 900;
            } else {
              el.scrollTop = next;
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, autoScroll]);

  const active = options.find((o) => o.value === value);

  return (
    <div ref={wrapRef} className="relative w-full">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'w-full h-11 px-4 rounded-xl border bg-white text-left text-sm flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer',
          open
            ? 'border-[#E05A14] ring-2 ring-[#E05A14]/15 text-[#171412]'
            : 'border-black/15 text-[#171412] hover:border-black/30',
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          {showPin && (
            <MapPin
              className={cn(
                'w-4 h-4 shrink-0 transition-colors',
                open ? 'text-[#E05A14]' : 'text-black/45',
              )}
            />
          )}
          <span className={cn('truncate', !active && 'text-black/40')}>
            {active ? active.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-black/45 shrink-0 transition-transform duration-200',
            open && 'rotate-180 text-[#E05A14]',
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl border border-black/10 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.18)] p-1.5 overflow-hidden"
          >
            <div
              ref={listRef}
              onMouseEnter={() => {
                pausedRef.current = true;
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
              }}
              onWheel={() => {
                userInteractedRef.current = performance.now();
              }}
              onTouchStart={() => {
                userInteractedRef.current = performance.now();
              }}
              onPointerDown={() => {
                userInteractedRef.current = performance.now();
              }}
              style={
                autoScroll
                  ? {
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'rgba(23,20,18,0.28) rgba(23,20,18,0.05)',
                    }
                  : undefined
              }
              className={cn(
                'max-h-60 overflow-y-auto pr-1 space-y-0.5',
                autoScroll &&
                  '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-black/[0.05] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/25 hover:[&::-webkit-scrollbar-thumb]:bg-[#E05A14]/70',
              )}
            >
              {options.map((opt) => {
                const selected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer',
                      selected
                        ? 'bg-[#FFF3EC] text-[#B8430A]'
                        : 'text-[#171412] hover:bg-black/[0.045]',
                    )}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {showPin && (
                        <MapPin
                          className={cn(
                            'w-3.5 h-3.5 mt-0.5 shrink-0',
                            selected ? 'text-[#E05A14]' : 'text-black/35',
                          )}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{opt.label}</div>
                        {opt.sub && (
                          <div className="text-[11.5px] text-black/50 truncate">{opt.sub}</div>
                        )}
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 text-[#E05A14] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const CLUB_SEARCH_HINTS = [
  'Search city or club...',
  'Try "Karachi" or "DHA"...',
  'Try "Lahore" or "Islamabad"...',
];

/** Equipment-section replica dropdown: pill search input, ALL LOCATIONS header, smooth sliding hover glider, city tiles, right terracotta badge, Lenis wheel lock, and gentle auto-scrolling. */
function ClubLocationDropdown({
  value,
  onChange,
  clubs,
  id,
}: {
  value: string;
  onChange: (val: string) => void;
  clubs: ClubOption[];
  id?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [hintIdx, setHintIdx] = React.useState(0);
  const [glider, setGlider] = React.useState<{ top: number; height: number; visible: boolean }>({
    top: 0,
    height: 0,
    visible: false,
  });

  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const pausedRef = React.useRef(false);
  const userInteractedRef = React.useRef(0);
  const dirRef = React.useRef(1);

  const activeClub = clubs.find((c) => c.value === value);
  const q = query.trim().toLowerCase();
  const filtered = React.useMemo(
    () =>
      clubs.filter(
        (c) =>
          !q ||
          `${c.label} ${c.sub} ${c.code} ${c.badge}`.toLowerCase().includes(q),
      ),
    [clubs, q],
  );

  // Rotate search hints gently when idle
  React.useEffect(() => {
    const t = window.setInterval(() => {
      if (document.activeElement === inputRef.current || query) return;
      setHintIdx((i) => (i + 1) % CLUB_SEARCH_HINTS.length);
    }, 3400);
    return () => window.clearInterval(t);
  }, [query]);

  // Close on outside click or Escape
  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Gentle ping-pong auto-scroll; pauses instantly on hover, wheel, touch, drag, or search query
  React.useEffect(() => {
    if (!open || q.length > 0) return;
    let rafId = 0;
    let lastTs = 0;
    let waitUntil = performance.now() + 500;
    let acc = 0;
    dirRef.current = 1;
    pausedRef.current = false;

    const tick = (now: number) => {
      const el = listRef.current;
      if (el) {
        const dt = lastTs ? Math.min(48, now - lastTs) : 16;
        lastTs = now;
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (
          maxScroll > 4 &&
          !pausedRef.current &&
          now >= waitUntil &&
          now - userInteractedRef.current > 1600
        ) {
          acc += dt * 0.036 * dirRef.current;
          if (Math.abs(acc) >= 0.5) {
            const next = el.scrollTop + acc;
            acc = 0;
            if (next >= maxScroll) {
              el.scrollTop = maxScroll;
              dirRef.current = -1;
              waitUntil = now + 900;
            } else if (next <= 0) {
              el.scrollTop = 0;
              dirRef.current = 1;
              waitUntil = now + 900;
            } else {
              el.scrollTop = next;
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, q]);

  const targetScrollRef = React.useRef(0);
  const wheelRafRef = React.useRef<number | null>(null);
  const wheelActiveRef = React.useRef(false);

  // Silky RAF inertial wheel scroll matching the Equipment dropdown's __attachSmoothWheel
  React.useEffect(() => {
    const el = listRef.current;
    if (!open || !el) return;

    targetScrollRef.current = el.scrollTop;

    const stepWheel = () => {
      const node = listRef.current;
      if (!node) {
        wheelRafRef.current = null;
        return;
      }
      const diff = targetScrollRef.current - node.scrollTop;
      if (Math.abs(diff) < 0.35) {
        node.scrollTop = targetScrollRef.current;
        wheelRafRef.current = null;
        wheelActiveRef.current = false;
        return;
      }
      node.scrollTop += diff * 0.095;
      wheelRafRef.current = requestAnimationFrame(stepWheel);
    };

    const onWheel = (e: WheelEvent) => {
      const node = listRef.current;
      if (!node) return;
      const maxScroll = node.scrollHeight - node.clientHeight;
      if (maxScroll <= 1) return;

      e.preventDefault();
      e.stopPropagation();

      if (!wheelActiveRef.current) {
        targetScrollRef.current = node.scrollTop;
      }
      wheelActiveRef.current = true;
      userInteractedRef.current = performance.now();
      pausedRef.current = true;

      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * node.clientHeight : e.deltaY;
      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + delta * 0.42),
      );

      if (wheelRafRef.current === null) {
        wheelRafRef.current = requestAnimationFrame(stepWheel);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelRafRef.current !== null) {
        cancelAnimationFrame(wheelRafRef.current);
        wheelRafRef.current = null;
      }
      wheelActiveRef.current = false;
    };
  }, [open, filtered.length]);

  const moveGlider = (btn: HTMLButtonElement) => {
    setGlider({
      top: btn.offsetTop,
      height: btn.offsetHeight,
      visible: true,
    });
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      {/* Equipment-style pill search & club selector trigger */}
      <div
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
        className={cn(
          'w-full h-11 pl-3.5 pr-2.5 rounded-full border bg-white flex items-center gap-2.5 transition-all duration-200 cursor-text',
          open
            ? 'border-[#E05A14] ring-2 ring-[#E05A14]/18 shadow-[0_6px_18px_rgba(224,90,20,0.12)]'
            : 'border-black/15 hover:border-black/30',
        )}
      >
        <Search
          className={cn(
            'w-4 h-4 shrink-0 transition-colors',
            open ? 'text-[#E05A14]' : 'text-black/45',
          )}
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={open ? query : activeClub?.label ?? ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder={open ? CLUB_SEARCH_HINTS[hintIdx] : 'Select preferred club...'}
          aria-haspopup="listbox"
          aria-expanded={open}
          autoComplete="off"
          className="w-full bg-transparent border-0 outline-none text-sm font-medium text-[#171412] placeholder:text-black/40 truncate"
        />
        {open && query ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="w-6 h-6 rounded-full bg-black/[0.06] hover:bg-black/12 flex items-center justify-center text-black/60 shrink-0 cursor-pointer border-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="h-6 px-2 rounded-full bg-[#F5F2EE] border border-black/10 text-[10px] font-bold uppercase tracking-wider text-black/60 inline-flex items-center gap-1 shrink-0">
            <MapPin className="w-3 h-3 text-[#E05A14]" />
            {activeClub?.code ?? 'PK'}
          </span>
        )}
      </div>

      {/* Equipment-style floating dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            className="absolute left-0 right-0 md:left-auto md:right-0 md:min-w-[430px] top-[calc(100%+8px)] z-50 rounded-2xl border border-black/10 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)] overflow-hidden"
          >
            {/* Header row matching "ALL SYSTEMS · 12 ITEMS" */}
            <div className="px-4 py-2.5 border-b border-black/[0.07] flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[0.14em] text-black/48 bg-[#FCFAF8]">
              <span>{q ? 'Matching Clubs' : 'All Locations'}</span>
              <span className="tabular-nums">{filtered.length} clubs</span>
            </div>

            {/* Scrollable list with Lenis lock + silky inertial wheel + smooth sliding hover glider */}
            <div
              ref={listRef}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              onMouseEnter={() => {
                pausedRef.current = true;
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
                setGlider((g) => ({ ...g, visible: false }));
              }}
              onScroll={(e) => {
                if (!wheelActiveRef.current) {
                  targetScrollRef.current = e.currentTarget.scrollTop;
                }
              }}
              onTouchStart={() => {
                wheelActiveRef.current = false;
                userInteractedRef.current = performance.now();
              }}
              onPointerDown={() => {
                wheelActiveRef.current = false;
                userInteractedRef.current = performance.now();
              }}
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(224,90,20,0.35) rgba(23,20,18,0.04)',
                scrollBehavior: 'auto',
              }}
              className="relative max-h-[272px] overflow-y-auto p-1.5 space-y-0.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-black/[0.04] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/22 hover:[&::-webkit-scrollbar-thumb]:bg-[#E05A14]/65"
            >
              {/* Smooth floating hover glider pill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 right-2 rounded-xl bg-[#FFF3EB] border border-[#E05A14]/20 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  top: `${glider.top}px`,
                  height: `${glider.height}px`,
                  opacity: glider.visible ? 1 : 0,
                }}
              >
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#E05A14]" />
              </div>

              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-black/50">
                  No clubs found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((club) => {
                  const selected = club.value === value;
                  return (
                    <button
                      key={club.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={(e) => moveGlider(e.currentTarget)}
                      onFocus={(e) => moveGlider(e.currentTarget)}
                      onClick={() => {
                        onChange(club.value);
                        setQuery('');
                        setOpen(false);
                      }}
                      className={cn(
                        'relative z-10 w-full px-2.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer bg-transparent border-0',
                        selected && !glider.visible && 'bg-[#FFF5EE]',
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-xl bg-gradient-to-br text-white flex flex-col items-center justify-center shrink-0 shadow-sm',
                            club.tint,
                          )}
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#FF9966]" />
                          <span className="text-[8.5px] font-extrabold tracking-wider leading-none mt-0.5">
                            {club.code}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div
                            className={cn(
                              'text-[13.5px] font-semibold truncate transition-colors',
                              selected ? 'text-[#B8430A]' : 'text-[#171412]',
                            )}
                          >
                            {club.label}
                          </div>
                          <div className="text-[11.5px] text-black/52 truncate">
                            {club.sub}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={cn(
                            'px-2 py-1 rounded-md text-[9.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap',
                            selected
                              ? 'bg-[#E05A14] text-white'
                              : 'bg-[#FFF1E8] text-[#D14F0D]',
                          )}
                        >
                          {club.badge}
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#E05A14]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Clean footer displaying currently selected club */}
            <div className="px-4 py-2 border-t border-black/[0.07] bg-[#FCFAF8] flex items-center justify-between text-[11px] text-black/55">
              <span className="truncate">
                Selected: <strong className="text-[#171412] font-semibold">{activeClub?.label}</strong>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-black/40 shrink-0 ml-2">
                24/7 Access
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MultistepForm() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const [formData, setFormData] = React.useState<FormData>({
    name: '',
    email: '',
    phone: '',
    club: PAKISTAN_CLUBS[0].value,
    primaryGoal: 'strength',
    experience: 'Intermediate',
    plan: PLANS[1].value,
    preferredTime: TIME_SLOTS[2].value,
    daysPerWeek: DAYS_OPTIONS[1].value,
    coachingStyle: STYLE_OPTIONS[0].value,
    trainer: TRAINERS[0].value,
    nutritionAddon: false,
    timeline: TIMELINES[0].value,
    notes: '',
  });

  const update = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isStepValid = () => {
    if (currentStep === 0) {
      return (
        formData.name.trim() !== '' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
      );
    }
    return true;
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1 && isStepValid()) {
      setCurrentStep((p) => p + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep((p) => p - 1);
  };

  const goalLabel = GOALS.find((g) => g.value === formData.primaryGoal)?.label || formData.primaryGoal;

  const summaryText = [
    'LEGACY FITNESS — INQUIRY / TOUR BOOKING',
    '----------------------------------------',
    `Full Name: ${formData.name || '—'}`,
    `Email: ${formData.email || '—'}`,
    `Phone / WhatsApp: ${formData.phone || 'Not provided'}`,
    `Preferred Club: ${formData.club}`,
    `Primary Goal: ${goalLabel}`,
    `Experience: ${formData.experience}`,
    `Plan: ${formData.plan}`,
    `Time Window: ${formData.preferredTime}`,
    `Frequency: ${formData.daysPerWeek}`,
    `Coaching Style: ${formData.coachingStyle}`,
    `Trainer: ${formData.trainer}`,
    `Nutrition Plan: ${formData.nutritionAddon ? 'Yes' : 'No'}`,
    `Timeline: ${formData.timeline}`,
    formData.notes.trim() ? `Notes: ${formData.notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`;
  const mailtoUrl = `mailto:${CLUB_EMAIL}?subject=${encodeURIComponent(`Legacy Fitness Inquiry — ${formData.name || 'New Member'}`)}&body=${encodeURIComponent(summaryText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const step = STEPS[currentStep];

  return (
    <div className="w-full" style={{ fontFamily: '"Inter Tight", ui-sans-serif, system-ui, sans-serif' }}>
      {/* Horizontal 6-step Progress Indicator */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2.5 gap-2">
          {STEPS.map((s, idx) => {
            const done = idx < currentStep;
            const active = idx === currentStep;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (idx <= currentStep) setCurrentStep(idx);
                }}
                className="flex flex-col items-center gap-1.5 group cursor-pointer bg-transparent border-0 p-0"
              >
                <span
                  className={cn(
                    'w-4 h-4 rounded-full transition-all duration-300 flex items-center justify-center',
                    done && 'bg-[#E05A14] text-white',
                    active && 'bg-[#E05A14] ring-4 ring-[#E05A14]/30 scale-110',
                    !done && !active && 'bg-white/25',
                  )}
                >
                  {done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
                <span
                  className={cn(
                    'text-[11.5px] hidden sm:block whitespace-nowrap transition-colors',
                    active ? 'text-white font-semibold' : done ? 'text-white/85' : 'text-white/45',
                  )}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
          <motion.div
            className="h-full bg-[#E05A14] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Wide Horizontal Card (21st.dev @arihantcodes multistep-form adapted full-width) */}
      <div className="w-full bg-white text-[#171412] rounded-3xl border border-white/60 shadow-[0_28px_72px_rgba(0,0,0,0.34)] overflow-visible">
        <div className="p-6 sm:p-8 lg:px-10 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={contentVariants}
            >
              <div className="mb-6">
                <h3 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-[#171412] m-0">
                  {step.heading}
                </h3>
                <p className="text-sm text-black/55 mt-1 m-0">{step.desc}</p>
              </div>

              {/* Step 1: Personal Info — wide horizontal 2-column grid */}
              {currentStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                    Full Name
                    <input
                      type="text"
                      placeholder="Hamza Khan"
                      value={formData.name}
                      onChange={(e) => update('name', e.target.value)}
                      className="h-11 px-4 rounded-xl border border-black/15 bg-white text-sm text-[#171412] outline-none focus:border-[#E05A14] focus:ring-2 focus:ring-[#E05A14]/15 transition-all"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                    Email Address
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => update('email', e.target.value)}
                      className="h-11 px-4 rounded-xl border border-black/15 bg-white text-sm text-[#171412] outline-none focus:border-[#E05A14] focus:ring-2 focus:ring-[#E05A14]/15 transition-all"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                    Phone / WhatsApp (Optional)
                    <input
                      type="tel"
                      placeholder="+92 300 0000000"
                      value={formData.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      className="h-11 px-4 rounded-xl border border-black/15 bg-white text-sm text-[#171412] outline-none focus:border-[#E05A14] focus:ring-2 focus:ring-[#E05A14]/15 transition-all"
                    />
                  </label>
                  <div className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                    <label htmlFor="ms-club">Preferred Club Location</label>
                    <ClubLocationDropdown
                      id="ms-club"
                      value={formData.club}
                      onChange={(v) => update('club', v)}
                      clubs={PAKISTAN_CLUBS}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Training Goals — wide horizontal 3-col cards */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div>
                    <div className="text-sm font-medium text-[#221D1A] mb-2.5">Primary Goal</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {GOALS.map((g) => {
                        const on = formData.primaryGoal === g.value;
                        return (
                          <button
                            key={g.value}
                            type="button"
                            onClick={() => update('primaryGoal', g.value)}
                            className={cn(
                              'px-4 py-3 rounded-xl border text-left text-sm font-medium flex items-center gap-2.5 transition-all cursor-pointer',
                              on
                                ? 'border-[#E05A14] bg-[#FFF4EC] text-[#B8430A]'
                                : 'border-black/12 bg-white text-[#171412] hover:bg-black/[0.03]',
                            )}
                          >
                            <span
                              className={cn(
                                'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                                on ? 'border-[#E05A14]' : 'border-black/25',
                              )}
                            >
                              {on && <span className="w-2 h-2 rounded-full bg-[#E05A14]" />}
                            </span>
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#221D1A] mb-2.5">Experience Level</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {EXPERIENCE.map((exp) => (
                        <button
                          key={exp}
                          type="button"
                          onClick={() => update('experience', exp)}
                          className={cn(
                            'h-10 rounded-full border text-sm font-medium transition-all cursor-pointer',
                            formData.experience === exp
                              ? 'bg-[#E05A14] border-[#E05A14] text-white'
                              : 'bg-[#F8F6F3] border-black/12 text-[#221D1A] hover:border-[#E05A14]/50',
                          )}
                        >
                          {exp}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Plan & Schedule — horizontal layout */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {PLANS.map((pl) => {
                      const on = formData.plan === pl.value;
                      return (
                        <button
                          key={pl.value}
                          type="button"
                          onClick={() => update('plan', pl.value)}
                          className={cn(
                            'p-3.5 rounded-xl border text-left transition-all cursor-pointer',
                            on
                              ? 'border-[#E05A14] bg-[#FFF4EC]'
                              : 'border-black/12 bg-[#FAF8F6] hover:border-black/25',
                          )}
                        >
                          <div className="text-sm font-semibold text-[#171412]">{pl.label}</div>
                          <div className="text-xs text-black/55 mt-0.5">{pl.note}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                      <label htmlFor="ms-time">Preferred Time Window</label>
                      <CustomSelect
                        id="ms-time"
                        value={formData.preferredTime}
                        onChange={(v) => update('preferredTime', v)}
                        options={TIME_SLOTS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                      <label htmlFor="ms-days">Weekly Schedule</label>
                      <CustomSelect
                        id="ms-days"
                        value={formData.daysPerWeek}
                        onChange={(v) => update('daysPerWeek', v)}
                        options={DAYS_OPTIONS}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Coaching Preferences */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {STYLE_OPTIONS.map((st) => (
                      <button
                        key={st.value}
                        type="button"
                        onClick={() => update('coachingStyle', st.value)}
                        className={cn(
                          'h-11 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer',
                          formData.coachingStyle === st.value
                            ? 'bg-[#E05A14] border-[#E05A14] text-white'
                            : 'bg-[#FAF8F6] border-black/12 text-[#171412] hover:border-[#E05A14]/50',
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <div className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                      <label htmlFor="ms-trainer">Preferred Coach</label>
                      <CustomSelect
                        id="ms-trainer"
                        value={formData.trainer}
                        onChange={(v) => update('trainer', v)}
                        options={TRAINERS}
                      />
                    </div>
                    <label className="h-11 px-4 rounded-xl border border-black/12 bg-[#FAF8F6] flex items-center gap-2.5 text-sm font-medium text-[#171412] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.nutritionAddon}
                        onChange={(e) => update('nutritionAddon', e.target.checked)}
                        className="w-4 h-4 accent-[#E05A14]"
                      />
                      Include Protein &amp; Nutrition plan guidance
                    </label>
                  </div>
                </div>
              )}

              {/* Step 5: Timeline & Notes */}
              {currentStep === 4 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                  <div>
                    <div className="text-sm font-medium text-[#221D1A] mb-2.5">Expected Start</div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {TIMELINES.map((tl) => (
                        <button
                          key={tl.value}
                          type="button"
                          onClick={() => update('timeline', tl.value)}
                          className={cn(
                            'px-3.5 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer text-left',
                            formData.timeline === tl.value
                              ? 'border-[#E05A14] bg-[#FFF4EC] text-[#B8430A]'
                              : 'border-black/12 bg-white text-[#171412] hover:bg-black/[0.03]',
                          )}
                        >
                          {tl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-[#221D1A]">
                    Anything else we should know? (Optional)
                    <textarea
                      rows={4}
                      placeholder="Injuries, training targets, or preferred visit time..."
                      value={formData.notes}
                      onChange={(e) => update('notes', e.target.value)}
                      className="p-3.5 rounded-xl border border-black/15 bg-white text-sm text-[#171412] outline-none resize-none focus:border-[#E05A14] focus:ring-2 focus:ring-[#E05A14]/15 transition-all"
                    />
                  </label>
                </div>
              )}

              {/* Step 6: Review & Send to WhatsApp + Email */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF6F2] border border-black/8 text-sm">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Member</span>
                      <strong className="font-semibold text-[#171412]">{formData.name || '—'}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Email</span>
                      <strong className="font-semibold text-[#171412] break-all">{formData.email || '—'}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Club</span>
                      <strong className="font-semibold text-[#171412]">{formData.club}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Goal &amp; Level</span>
                      <strong className="font-semibold text-[#171412]">{goalLabel} · {formData.experience}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Plan &amp; Time</span>
                      <strong className="font-semibold text-[#171412]">{formData.plan}</strong>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-black/45 block">Coaching</span>
                      <strong className="font-semibold text-[#171412]">{formData.coachingStyle}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-12 px-6 rounded-xl bg-[#1FA855] border border-[#1FA855] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-white hover:text-[#16803F] transition-colors no-underline"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send on WhatsApp
                    </a>
                    <a
                      href={mailtoUrl}
                      className="h-12 px-6 rounded-xl bg-[#E05A14] border border-[#E05A14] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-white hover:text-[#E05A14] transition-colors no-underline"
                    >
                      <Mail className="w-4 h-4" />
                      Send via Email
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="h-12 px-5 rounded-xl border border-black/15 text-[#171412] text-sm font-medium inline-flex items-center gap-2 hover:border-black/40 transition-colors cursor-pointer bg-white"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#16803F]" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy Summary'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 sm:px-8 lg:px-10 py-4 border-t border-black/8 flex items-center justify-between gap-4 bg-[#FCFAF8] rounded-b-3xl">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 0}
            className="h-11 px-5 rounded-2xl border border-black/15 bg-white text-sm font-semibold text-[#171412] inline-flex items-center gap-1.5 hover:border-black/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          <span className="text-xs sm:text-sm text-black/50 font-medium hidden sm:inline">
            Step {currentStep + 1} of {STEPS.length}: {step.title}
          </span>

          {currentStep < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={!isStepValid()}
              className="h-11 px-6 rounded-2xl bg-[#E05A14] border border-[#E05A14] text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-white hover:text-[#E05A14] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentStep(0)}
              className="h-11 px-5 rounded-2xl border border-black/15 bg-white text-sm font-semibold text-[#171412] inline-flex items-center gap-1.5 hover:border-black/40 transition-all cursor-pointer"
            >
              Edit Form
            </button>
          )}
        </div>
      </div>

      {/* Step Indicator below card on mobile */}
      <div className="mt-3 text-center text-xs text-white/60 sm:hidden">
        Step {currentStep + 1} of {STEPS.length}: {step.title}
      </div>
    </div>
  );
}

export default MultistepForm;
