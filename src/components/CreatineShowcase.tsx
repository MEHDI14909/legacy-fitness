/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Activity,
  Droplets,
  Flame,
  Heart,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { ProductTub3D, type CreatineVariantKey } from './CreatineTub3D';
import { HeartBurst } from './HeartBurst';
import { PortalOverlayLayer } from './PortalOverlayLayer';

interface CreatineFeature {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

interface CreatineStep {
  id: string;
  from: number;
  to: number;
  jumpAt: number;
  variant: CreatineVariantKey;
  color: string;
  num: string;
  total: string;
  icon: React.ReactNode;
  name: string;
  category: string;
  flavor: string;
  price: number;
  purity: string;
  dose: string;
  title: string;
  description: string;
  tagline: string;
  label: string;
  features: [CreatineFeature, CreatineFeature, CreatineFeature];
  facts: {
    servingSize: string;
    primaryLabel: string;
    primaryAmount: string;
    mesh: string;
    servingsPerTub: number;
    bestTime: string;
    keyIngredients: string[];
  };
}

const CREATINE_STEPS: CreatineStep[] = [
  {
    id: 'crea-volt',
    from: 0.0,
    to: 0.3,
    jumpAt: 0.1,
    variant: 'volt',
    color: '#91C918',
    num: '01',
    total: '04',
    icon: <Sparkles className="w-4 h-4" />,
    name: 'Crea Volt',
    category: 'MONOHYDRATE',
    flavor: 'UNFLAVORED',
    price: 36,
    purity: '99.9%',
    dose: '5.0G DOSE',
    title: 'Crea Volt · Pure 5g.',
    description:
      'Micronized 200-mesh creatine monohydrate engineered for explosive reps, raw strength output, and full muscle volume.',
    tagline: 'Pure 5g monohydrate for explosive output and daily ATP power.',
    label: 'Purity',
    features: [
      { icon: <Sparkles className="w-3.5 h-3.5" />, title: '5g Pure Monohydrate', subtitle: 'HPLC LAB VERIFIED' },
      { icon: <Droplets className="w-3.5 h-3.5" />, title: '200-Mesh Micronized', subtitle: 'SMOOTH SUSPENSION' },
      { icon: <ShieldCheck className="w-3.5 h-3.5" />, title: 'Zero Fillers', subtitle: 'SINGLE INGREDIENT' },
    ],
    facts: {
      servingSize: '5g (1 scoop)',
      primaryLabel: 'Creatine Mono',
      primaryAmount: '5,000mg',
      mesh: '200-mesh ultra fine',
      servingsPerTub: 60,
      bestTime: 'Daily, any time with water',
      keyIngredients: ['100% micronized creatine monohydrate'],
    },
  },
  {
    id: 'crea-glacier',
    from: 0.3,
    to: 0.6,
    jumpAt: 0.44,
    variant: 'glacier',
    color: '#3B82F6',
    num: '02',
    total: '04',
    icon: <ShieldCheck className="w-4 h-4" />,
    name: 'Crea Glacier',
    category: 'CRYSTALLINE',
    flavor: 'ARCTIC CLEAR',
    price: 39,
    purity: '99.8%',
    dose: '5.0G DOSE',
    title: 'Crea Glacier · Instant Mix.',
    description:
      'Ultra-filtered crystalline creatine that dissolves cleanly in cold water with zero grit and effortless daily absorption.',
    tagline: 'Zero-grit cold-water solubility built for effortless daily mixing.',
    label: 'Solubility',
    features: [
      { icon: <Droplets className="w-3.5 h-3.5" />, title: 'Instant Dissolve', subtitle: 'ZERO BOTTOM GRIT' },
      { icon: <Activity className="w-3.5 h-3.5" />, title: 'Clean Digestion', subtitle: 'GENTLE ON STOMACH' },
      { icon: <ShieldCheck className="w-3.5 h-3.5" />, title: 'Banned-Sub Tested', subtitle: 'BATCH CERTIFIED' },
    ],
    facts: {
      servingSize: '5g (1 scoop)',
      primaryLabel: 'Crystalline Crea',
      primaryAmount: '5,000mg',
      mesh: 'Micro-filtered crystal',
      servingsPerTub: 60,
      bestTime: 'Post-workout or morning glass',
      keyIngredients: ['Ultra-filtered crystalline creatine', 'Trace silica-free matrix'],
    },
  },
  {
    id: 'crea-crimson',
    from: 0.6,
    to: 0.85,
    jumpAt: 0.72,
    variant: 'crimson',
    color: '#E83B48',
    num: '03',
    total: '04',
    icon: <Flame className="w-4 h-4" />,
    name: 'Crea Crimson',
    category: 'HCL POWER',
    flavor: 'TART CHERRY',
    price: 42,
    purity: '99.9%',
    dose: '2.0G DOSE',
    title: 'Crea Crimson · HCl Power.',
    description:
      'Concentrated creatine hydrochloride built for rapid uptake, zero water bloat, and sharper recovery between heavy sets.',
    tagline: 'High-uptake HCl formula designed for lean strength with zero bloat.',
    label: 'Power',
    features: [
      { icon: <Flame className="w-3.5 h-3.5" />, title: '2g Micro-Dose HCl', subtitle: 'RAPID UPTAKE' },
      { icon: <Zap className="w-3.5 h-3.5" />, title: 'Zero Water Bloat', subtitle: 'LEAN DEFINITION' },
      { icon: <Activity className="w-3.5 h-3.5" />, title: 'Fast Set Recovery', subtitle: 'ATP RELOAD' },
    ],
    facts: {
      servingSize: '2.5g (1 scoop)',
      primaryLabel: 'Creatine HCl',
      primaryAmount: '2,000mg',
      mesh: 'Soluble salt crystal',
      servingsPerTub: 60,
      bestTime: '20 min pre-workout',
      keyIngredients: ['Creatine hydrochloride', 'Natural tart cherry extract'],
    },
  },
  {
    id: 'crea-stack',
    from: 0.85,
    to: 1.01,
    jumpAt: 0.94,
    variant: 'volt',
    color: '#8B5CF6',
    num: '04',
    total: '04',
    icon: <Zap className="w-4 h-4" />,
    name: 'Daily Stack',
    category: 'PERFORMANCE',
    flavor: 'UNFLAVORED',
    price: 38,
    purity: '99.9%',
    dose: '5.0G DAILY',
    title: 'Built For Daily Strength.',
    description:
      'Clean lab-tested creatine formulas made to power every working set, every single day.',
    tagline: 'Consistent daily saturation for long-term strength and power output.',
    label: 'Strength',
    features: [
      { icon: <Zap className="w-3.5 h-3.5" />, title: 'Daily Saturation', subtitle: 'NO LOADING PHASE' },
      { icon: <ShieldCheck className="w-3.5 h-3.5" />, title: 'Third-Party Lab', subtitle: 'PURITY REPORT' },
      { icon: <Sparkles className="w-3.5 h-3.5" />, title: 'Pairs With Protein', subtitle: 'FULL RECOVERY STACK' },
    ],
    facts: {
      servingSize: '5g (1 scoop)',
      primaryLabel: 'Creatine Matrix',
      primaryAmount: '5,000mg',
      mesh: '200-mesh clinical grade',
      servingsPerTub: 60,
      bestTime: 'Mix directly into post-workout shake',
      keyIngredients: ['Micronized monohydrate', 'Electrolyte trace support'],
    },
  },
];

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

const PORTAL_END = 0.36;

export function CreatineShowcase() {
  const sequenceRef = useRef<HTMLDivElement | null>(null);
  const targetPRef = useRef(0);
  const displayPRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [portalP, setPortalP] = useState(0);
  const [portalWashIn, setPortalWashIn] = useState(0);
  const [smoothP, setSmoothP] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [subHidden, setSubHidden] = useState(false);
  const [tiltBias, setTiltBias] = useState({ x: 0, y: 0 });

  // Interactive Controls mirroring the Protein section
  const [factsOpen, setFactsOpen] = useState(false);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});
  const [cartCounts, setCartCounts] = useState<Record<string, number>>({});
  const [heartBurstKey, setHeartBurstKey] = useState(0);
  const [keyPopY, setKeyPopY] = useState(false);
  const [keyPopB, setKeyPopB] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  useEffect(() => {
    if (!toastText) return;
    const t = window.setTimeout(() => setToastText(null), 1900);
    return () => window.clearTimeout(t);
  }, [toastText]);

  // Unified single-canvas scroll loop across 640vh:
  // [0.00 .. PORTAL_END] -> Brusha-style letter-by-letter "CREATINE" + transparent radial aperture
  // [PORTAL_END .. 1.00] -> Damped 3D tub rotation across all 4 formulas
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduce = mq.matches;
    if (reduce) {
      setReducedMotion(true);
      setPortalP(1);
    }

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
      const rawP = clamp01(-rect.top / total);

      const vh = Math.max(1, window.innerHeight || 0);
      const enterProgress = clamp01((vh - rect.top) / Math.max(1, vh * 0.72));

      if (reduce) {
        targetPRef.current = rawP;
        setPortalP(1);
        setPortalWashIn(1);
        setSubHidden(rawP > 0.025);
      } else {
        const pPortal = clamp01(rawP / PORTAL_END);
        const pFormula = clamp01((rawP - PORTAL_END) / (1 - PORTAL_END));
        setPortalP(pPortal);
        setPortalWashIn(enterProgress);
        targetPRef.current = pFormula;
        setSubHidden(pFormula > 0.025);
      }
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
  const isSaved = !!savedMap[activeStep.id];
  const totalAdded = Object.values(cartCounts).reduce((sum, n) => sum + n, 0);

  const jumpToStep = (step: CreatineStep) => {
    const wrap = sequenceRef.current;
    if (!wrap) return;
    const total = Math.max(1, wrap.offsetHeight - window.innerHeight);
    const wrapTop = wrap.getBoundingClientRect().top + window.scrollY;
    const mapped = reducedMotion ? step.jumpAt : PORTAL_END + step.jumpAt * (1 - PORTAL_END);
    const targetY = wrapTop + total * mapped;
    if (typeof window.jumpToY === 'function') {
      window.jumpToY(targetY, 0.9);
      return;
    }
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleSave = () => {
    const next = !savedMap[activeStep.id];
    setSavedMap((prev) => ({ ...prev, [activeStep.id]: next }));
    setToastText(next ? `Saved ${activeStep.name}` : `Removed ${activeStep.name}`);
    if (next) {
      setHeartBurstKey((k) => k + 1);
    }
    setKeyPopY(false);
    requestAnimationFrame(() => setKeyPopY(true));
  };

  const handleAdd = () => {
    setCartCounts((prev) => ({ ...prev, [activeStep.id]: (prev[activeStep.id] ?? 0) + 1 }));
    setToastText(`${activeStep.name} added to stack`);
    setKeyPopB(false);
    requestAnimationFrame(() => setKeyPopB(true));
  };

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
          SINGLE-CANVAS 640vh STAGE:
          Peach Brusha-style letter-by-letter "CREATINE" overlay sits DIRECTLY
          on top of the live sticky 3D Creatine stage — opens via true
          transparent circular aperture with ZERO blank white page or seam!
         ══════════════════════════════════════════════════════════════════ */}
      <div
        ref={sequenceRef}
        className="fsh-root relative w-full"
        style={{ height: reducedMotion ? '500vh' : '650vh' }}
      >
        <div
          className="fsh-stage relative overflow-hidden"
          onPointerMove={onStagePointerMove}
          onPointerLeave={onStagePointerLeave}
        >
          {/* Layer 0: LIVE sticky 3D Creatine stage (always present underneath portal) */}
          <div className="relative z-0 flex flex-col justify-between w-full h-full px-5 sm:px-8 lg:px-14 pt-[72px] sm:pt-[76px] pb-3.5 lg:pb-4 overflow-hidden">
            {/* Soft subtle color aura behind the rotating tub */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full blur-[110px] transition-colors duration-700"
            style={{
              backgroundColor: activeStep.color,
              opacity: 0.14,
            }}
          />

          {/* ── TOP ROW: Lab Purity Metric (left) + Formula Info & Specs (right) ── */}
          <div className="relative z-20 flex items-start justify-between gap-4 max-w-[1440px] w-full mx-auto">
            {/* Top-left Purity & Dose Badge (mirrors Protein's Member Points block) */}
            <div className="flex items-center gap-3 sm:gap-3.5">
              <div
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-500 border border-[#111315]/10 shadow-[0_8px_20px_rgba(17,19,21,0.06)]"
                style={{ backgroundColor: `${activeStep.color}22`, color: '#111315' }}
              >
                {activeStep.icon}
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] leading-none text-[#111315]/55">
                  Lab Certified · HPLC
                </span>
                <div className="inline-flex items-center gap-2.5 mt-1.5 h-6">
                  <span className="text-xl sm:text-2xl font-extrabold tabular-nums leading-none tracking-[-0.02em] text-[#111315]">
                    {activeStep.purity}
                  </span>
                  <span
                    className="inline-flex items-center justify-center h-5 px-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.14em] leading-none shrink-0 text-[#111315] transition-colors duration-500"
                    style={{ backgroundColor: `${activeStep.color}38` }}
                  >
                    {activeStep.dose}
                  </span>
                </div>
              </div>
            </div>

            {/* Top-right Formula Info Panel + Floating 3 Feature Rows (cleared from floating MENU+ pill) */}
            <div className="relative text-right flex flex-col items-end shrink-0 lg:pr-[132px]">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <h3 className="font-extrabold tracking-[-0.02em] leading-tight text-lg sm:text-2xl lg:text-[26px] text-[#111315]">
                    {activeStep.name}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#111315]/55">
                    {activeStep.category} · {activeStep.flavor}
                  </p>
                </div>
                <span
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-sm sm:text-base font-black tabular-nums text-[#111315] border border-[#111315]/10 transition-colors duration-500 shrink-0"
                  style={{ backgroundColor: `${activeStep.color}28` }}
                >
                  {activeStep.num}
                </span>
              </div>

              {/* 3 Feature Spec Rows floating cleanly on right side so they never push bottom bar down */}
              <ul className="hidden lg:flex flex-col items-end gap-2 lg:absolute lg:right-[132px] lg:top-full lg:mt-4 z-30 pointer-events-none">
                {activeStep.features.map((feat) => (
                  <li key={feat.title} className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[13px] font-bold leading-tight text-[#111315] whitespace-nowrap">
                        {feat.title}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111315]/52 whitespace-nowrap">
                        {feat.subtitle}
                      </p>
                    </div>
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-[#111315] border border-[#111315]/10 transition-colors duration-500 shrink-0"
                      style={{ backgroundColor: `${activeStep.color}22` }}
                    >
                      {feat.icon}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── CENTER STAGE: Raised Bold Display Title + Bigger 3D Tub + Left Card + Right Box Lineup ── */}
          <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1440px] mx-auto flex flex-col items-center justify-start pt-0 lg:-mt-4">
            {/* Display Title positioned cleanly higher up */}
            <div className="text-center px-4 pointer-events-none mb-0 sm:mb-1 shrink-0">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em] text-[#58606a]/75 mb-1">
                Micronized · Monohydrate · HCl
              </p>
              <h2
                className="fsh-title !leading-[0.9]"
                style={{ fontSize: 'clamp(2.4rem, 5.8vw, 4.9rem)' }}
              >
                <span className="fsh-title-dark">RAW POWER</span>{' '}
                <span className="fsh-title-plain">CREATINE</span>
              </h2>
              <p className={`fsh-sub !mt-1.5 !text-[12px] sm:!text-[13px] ${subHidden ? 'fsh-sub-hidden' : ''}`}>
                Scroll to rotate through every formula.
              </p>
            </div>

            {/* Bigger, higher 3D Creatine Tub commanding center stage */}
            <div className="relative z-20 flex-1 min-h-0 w-full flex flex-col items-center justify-center -mt-1 sm:-mt-2">
              <div className="relative w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] lg:w-[clamp(290px,47vh,440px)] lg:h-[clamp(290px,47vh,440px)] pointer-events-none">
                <ProductTub3D
                  variant={activeStep.variant}
                  scrollProgress={smoothP}
                  tiltBias={tiltBias}
                  cameraZ={6.9}
                />
              </div>

              {/* Soft ground contact shadow under tub */}
              <div
                aria-hidden="true"
                className="pointer-events-none w-[220px] sm:w-[300px] h-[24px] rounded-full blur-[16px] -mt-4 transition-colors duration-700"
                style={{
                  background: `radial-gradient(ellipse at center, ${activeStep.color}42 0%, rgba(17,19,21,0.12) 48%, transparent 74%)`,
                }}
              />
            </div>

            {/* Left Floating Glass Step Card (larger, crisp readability) */}
            <div className="hidden md:block absolute left-0 bottom-3 z-30 w-[320px] lg:w-[356px] h-[196px] pointer-events-none">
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
                    <div className="fsh-card-inner !p-5">
                      <span aria-hidden="true" className="fsh-card-glow" />
                      <div className="fsh-card-head">
                        <span className="fsh-card-num">
                          <strong>{s.num}</strong> / {s.total}
                        </span>
                        <span aria-hidden="true" className="fsh-card-icon">
                          {s.icon}
                        </span>
                      </div>
                      <h3 className="fsh-card-title !text-[20px]">{s.title}</h3>
                      <p className="fsh-card-desc !text-[13px]">{s.description}</p>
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

            {/* Right-side Clickable Creatine Lineup Boxes (white hover & active box matching top cards, NO dots) */}
            <nav
              aria-label="Creatine lineup"
              className="hidden lg:flex flex-col items-stretch gap-2 absolute right-0 bottom-3 z-30 w-[238px]"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#111315]/48 mb-0.5 text-right pr-1">
                Creatine Lineup
              </span>
              {CREATINE_STEPS.map((s, i) => {
                const isActive = i === activeIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpToStep(s)}
                    className={`group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#111315] border-[#111315]/14 shadow-[0_12px_28px_rgba(17,19,21,0.10)] -translate-x-1'
                        : 'bg-[#111315]/[0.035] text-[#111315]/75 border-transparent hover:bg-white hover:text-[#111315] hover:border-[#111315]/12 hover:shadow-[0_8px_22px_rgba(17,19,21,0.08)] hover:-translate-x-0.5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black tabular-nums text-[#111315] border border-[#111315]/10 shrink-0 transition-transform duration-300 group-hover:scale-105"
                        style={{
                          backgroundColor: isActive ? `${s.color}36` : `${s.color}1F`,
                        }}
                      >
                        {s.num}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold leading-tight truncate text-[#111315]">
                          {s.name}
                        </p>
                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#111315]/52 truncate">
                          {s.category}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* ── BOTTOM ACTION BAR (always visible inside 100svh: tagline | progress | X Y B keys) ── */}
          <div className="relative z-20 shrink-0 w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-8 pt-2.5 border-t border-[#111315]/10">
            {/* Short formula note */}
            <p className="text-xs sm:text-[13px] leading-relaxed max-w-sm text-center lg:text-left mx-auto lg:mx-0 font-medium text-[#111315]/68">
              {activeStep.tagline}
            </p>

            {/* Formula Sequence Progress Bar */}
            <div className="flex flex-col items-center lg:items-start w-full max-w-[300px] mx-auto lg:mx-0">
              <div className="w-full flex items-center justify-between text-[11px] font-bold mb-1.5">
                <span className="text-[#111315] tabular-nums">
                  Formula {activeStep.num} / {activeStep.total}
                </span>
                <span className="uppercase tracking-[0.1em] text-[#111315]/52">
                  {activeStep.label} · {activeStep.facts.servingsPerTub} Servings
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden p-[2px] bg-[#111315]/8">
                <div
                  className="h-full rounded-full transition-all duration-200 ease-out"
                  style={{
                    width: `${Math.max(8, smoothP * 100)}%`,
                    backgroundColor: activeStep.color,
                  }}
                />
              </div>
            </div>

            {/* Clean Normal X / Y / B Console Keys matching Protein */}
            <div className="flex items-center justify-center lg:justify-end gap-4 sm:gap-5">
              {/* X: Facts */}
              <button
                type="button"
                onClick={() => setFactsOpen((prev) => !prev)}
                className="group flex items-center gap-2 cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black bg-[#F3F4F6] text-[#111315] border border-[#111315]/12 shadow-[0_3px_0_rgba(17,19,21,0.12)] transition-transform group-hover:scale-105 group-active:scale-95">
                  X
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#111315]">
                  Facts
                </span>
              </button>

              {/* Y: Save with exploding HeartBurst */}
              <button
                type="button"
                onClick={handleSave}
                className={`group relative flex items-center gap-2 cursor-pointer ${keyPopY ? 'supp-key-pop' : ''}`}
              >
                <span
                  className="relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-black transition-all duration-200 group-hover:scale-105 group-active:scale-95 border"
                  style={{
                    backgroundColor: isSaved ? '#E0314B' : '#F3F4F6',
                    color: isSaved ? '#FFFFFF' : '#111315',
                    borderColor: isSaved ? '#E0314B' : 'rgba(17,19,21,0.12)',
                    boxShadow: isSaved
                      ? '0 3px 12px rgba(224,49,75,0.34)'
                      : '0 3px 0 rgba(17,19,21,0.12)',
                  }}
                >
                  <HeartBurst triggerKey={heartBurstKey} />
                  {isSaved ? (
                    <Heart className={`w-4 h-4 fill-current ${heartBurstKey > 0 ? 'supp-heart-pop' : ''}`} />
                  ) : (
                    'Y'
                  )}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#111315]">
                  {isSaved ? 'Saved' : 'Save'}
                </span>
              </button>

              {/* B: Add (clean normal style matching X & Y) */}
              <button
                type="button"
                onClick={handleAdd}
                className={`group relative flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.97] ${
                  keyPopB ? 'supp-key-pop' : ''
                }`}
              >
                <span className="relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-black bg-[#F3F4F6] text-[#111315] border border-[#111315]/12 shadow-[0_3px_0_rgba(17,19,21,0.12)] transition-transform group-hover:scale-105 group-active:scale-95">
                  B
                  {totalAdded > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-black tabular-nums bg-[#111315] text-white ring-2 ring-white">
                      {totalAdded}
                    </span>
                  )}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#111315] whitespace-nowrap">
                  Add · ${activeStep.price}
                </span>
              </button>
            </div>
          </div>

          {/* ── Nutrition Profile Popover (triggered by X Facts) ── */}
          {factsOpen && (
            <div
              role="dialog"
              aria-modal="false"
              aria-label={`${activeStep.name} nutrition facts`}
              className="supp-modal-in fixed sm:absolute bottom-24 sm:bottom-28 right-4 sm:right-8 lg:right-14 z-40 w-[calc(100vw-2rem)] max-w-[330px] rounded-2xl p-5 bg-white/95 backdrop-blur-xl text-[#111315] border border-[#111315]/12 shadow-[0_22px_50px_rgba(17,19,21,0.18)]"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#111315]/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#111315]/50">
                    Lab Profile · {activeStep.num}
                  </p>
                  <h3 className="text-lg font-extrabold leading-tight">{activeStep.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFactsOpen(false)}
                  aria-label="Close nutrition facts"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/8 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-3 mt-3.5 text-xs">
                <div>
                  <dt className="uppercase tracking-[0.08em] text-[#111315]/50">Serving</dt>
                  <dd className="font-bold mt-0.5">{activeStep.facts.servingSize}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.08em] text-[#111315]/50">
                    {activeStep.facts.primaryLabel}
                  </dt>
                  <dd className="font-extrabold mt-0.5">{activeStep.facts.primaryAmount}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.08em] text-[#111315]/50">Grade</dt>
                  <dd className="font-bold mt-0.5">{activeStep.facts.mesh}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.08em] text-[#111315]/50">Purity / Tub</dt>
                  <dd className="font-bold mt-0.5">
                    {activeStep.purity} · {activeStep.facts.servingsPerTub} srv
                  </dd>
                </div>
              </dl>

              <p className="mt-3.5 pt-3 border-t border-[#111315]/10 text-[11px] leading-relaxed">
                <span className="font-bold uppercase tracking-[0.08em]">Best time:</span>{' '}
                {activeStep.facts.bestTime}
              </p>
              <p className="mt-1.5 text-[11px] text-[#111315]/65">
                {activeStep.facts.keyIngredients.join(' · ')}
              </p>
            </div>
          )}

          {/* Subtle Toast */}
          {toastText && (
            <div
              role="status"
              className="supp-modal-in fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-[0.12em] shadow-xl pointer-events-none bg-[#111315] text-white"
            >
              {toastText}
            </div>
          )}

            {/* Thin Bottom Scroll Progress Hairline */}
            <div className="fsh-progress">
              <span
                className="fsh-progress-fill"
                style={{
                  width: `${smoothP * 100}%`,
                  backgroundColor: activeStep.color,
                }}
              />
            </div>
          </div>

          {/* Layer 30: Clean scroll-illuminated editorial manifesto (zero circles, zero overlap) */}
          {!reducedMotion && (
            <PortalOverlayLayer
              headline="Every rep counts."
              headlineAccent="Outlast the noise."
              subtitle="Built for the final rep."
              topLeft="Series 01 Complete"
              topRight="Chapter 02 · Next Stage"
              bottomLeft="Unstoppable Output"
              bottomRight="Peak Standard"
              progress={portalP}
              washIn={portalWashIn}
              revealEnd={0.62}
              openStart={0.66}
              openEnd={0.97}
              backgroundColor="#0E473B"
              backgroundDeep="#07261F"
              textColor="#F0FAF5"
              accentTextColor="#9DF0C8"
              mutedTextColor="rgba(240, 250, 245, 0.74)"
              accentLineColor="rgba(240, 250, 245, 0.28)"
              spotlightColor="rgba(255, 255, 255, 0.12)"
            />
          )}
        </div>
      </div>
    </section>
  );
}
