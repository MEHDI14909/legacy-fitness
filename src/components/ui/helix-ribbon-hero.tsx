/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';

export type HelixProject = {
  /** Poster / fallback image source. */
  src: string;
  /** Looping video URL (MP4/WebM). */
  video?: string;
  /** Main light label shown beneath the video (e.g. "Gym Coach", "Gym Tour"). */
  title: string;
  /** Optional subtle secondary note beside the label (e.g. "1-on-1 Coaching"). */
  category?: string;
};

export interface HelixRibbonHeroProps {
  /** Height of the sticky 3D helix stage. */
  height?: string;
  /** Extra screen heights of scroll for the helix intro before the open gallery. */
  screens?: number;
  /** First line of the headline. */
  greeting?: string;
  /** Second line, set under the first. */
  name?: string;
  /** All videos to display (top 8 ride the 3D helix; ALL render big in the open gallery). */
  projects?: HelixProject[];
  /** Number of reels on the 3D helix ribbon (kept compact so GPU decodes stay silky 60fps). */
  helixCount?: number;
  /** Small gentle label under the headline. */
  count?: string;
  bio?: string;
  scrollHint?: string;
  /** Optional light heading above the full gallery flow. */
  galleryHeading?: string;
  /** Solid fallback color behind gradient. */
  background?: string;
  /** Soft CSS gradient for the stage backdrop. */
  backgroundGradient?: string;
  /** Type color. */
  foreground?: string;
  /** Subtle warm accent color. */
  accent?: string;
  fontHref?: string | null;
  className?: string;
}

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@300;400;500;600&display=swap';

export const clamp01 = (v: number) => (!Number.isFinite(v) ? 0 : v < 0 ? 0 : v > 1 ? 1 : v);
export const seg = (p: number, a: number, b: number) =>
  clamp01((p - a) / Math.max(1e-6, b - a));
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

const PHASE = {
  bio: [0, 0.14] as const,
  split: [0.08, 0.44] as const,
  helix: [0.04, 1.0] as const,
  calmOut: [0.06, 0.34] as const,
};

const HELIX = { perTurn: 6, pitch: 1.28, tiltZ: -13, tiltX: -7 };

function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]));
  return { l1: t, l2: -t, gone: t >= 1 };
}

function helix(p: number) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1]);
  return {
    rise: easeSine(t) * 0.35 + t * 0.65,
    spin: -0.75 * Math.PI + t * 2.1 * Math.PI,
    t,
  };
}

/**
 * GPU-friendly looping video:
 * - Plays ONLY when visible in/near the viewport (and when lightbox is closed)
 * - Immediately pauses when scrolled off-screen to free hardware video decoders
 * - Keeps `preload="metadata"` until visible so 18 clips never fight for bandwidth/CPU
 */
function SmartVideo({
  src,
  poster,
  suspended = false,
  className,
}: {
  src: string;
  poster?: string;
  suspended?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLVideoElement | null>(null);
  const inViewRef = React.useRef(false);
  const suspendedRef = React.useRef(suspended);
  suspendedRef.current = suspended;

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    el.loop = true;

    const tryPlay = () => {
      if (inViewRef.current && !suspendedRef.current && el.paused) {
        if (el.preload !== 'auto') el.preload = 'auto';
        el.play().catch(() => undefined);
      }
    };

    const onReady = () => tryPlay();
    const onEnded = () => {
      if (!inViewRef.current || suspendedRef.current) return;
      try {
        el.currentTime = 0;
      } catch {
        // ignore seek error before metadata
      }
      el.play().catch(() => undefined);
    };

    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && el.preload !== 'auto') {
          el.preload = 'auto';
        }
      },
      { rootMargin: '1600px 0px', threshold: 0.01 },
    );

    const playIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !suspendedRef.current) {
          tryPlay();
        } else if (!el.paused) {
          el.pause();
        }
      },
      { rootMargin: '800px 0px', threshold: 0.01 },
    );

    el.addEventListener('loadeddata', onReady);
    el.addEventListener('canplay', onReady);
    el.addEventListener('ended', onEnded);

    preloadIo.observe(el);
    playIo.observe(el);

    const onVisibility = () => {
      if (!document.hidden) tryPlay();
    };
    const onUnlock = () => tryPlay();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onUnlock, { passive: true });
    window.addEventListener('pointerdown', onUnlock, { passive: true, once: true });
    window.addEventListener('touchstart', onUnlock, { passive: true, once: true });

    return () => {
      preloadIo.disconnect();
      playIo.disconnect();
      el.removeEventListener('loadeddata', onReady);
      el.removeEventListener('canplay', onReady);
      el.removeEventListener('ended', onEnded);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onUnlock);
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('touchstart', onUnlock);
      if (!el.paused) el.pause();
    };
  }, [src]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (suspended) {
      if (!el.paused) el.pause();
    } else if (inViewRef.current && el.paused) {
      el.play().catch(() => undefined);
    }
  }, [suspended]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      className={className}
      draggable={false}
    />
  );
}

const CSS = [
  '.hrh-root{position:relative;width:100%;background:var(--hrh-bg-grad,var(--hrh-bg));color:var(--hrh-fg);font-family:"Inter Tight",ui-sans-serif,system-ui,sans-serif}',
  '.hrh-root img,.hrh-root video{max-width:none;display:block}',

  /* Sticky 3D Helix Runway */
  '.hrh-runway{position:relative;width:100%}',
  '.hrh-stage{position:sticky;top:0;overflow:hidden;--hrh-g:clamp(18px,2.4vw,36px)}',
  '.hrh-stage::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 68% 58% at 50% 42%,rgba(255,255,255,.42) 0%,rgba(255,255,255,0) 74%)}',
  '.hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}',
  '.hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;will-change:transform}',

  /* Pure frameless floating video slices in the 3D helix — zero pills, zero boxes */
  '.hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;background-color:#181412;border-radius:4px;cursor:pointer;pointer-events:auto;will-change:transform;contain:layout style paint}',
  '.hrh-slice video,.hrh-slice img{width:100%;height:100%;object-fit:cover;pointer-events:none;display:block;transform:translateZ(0)}',

  ".hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;line-height:1;letter-spacing:-0.005em;text-transform:uppercase;color:var(--hrh-fg);pointer-events:none}",
  '.hrh-ch{display:inline-block}',
  '.hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}',
  '.hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}',
  '.hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .4s both}',

  '.hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g);pointer-events:none}',
  '.hrh-bio{margin:0;max-width:30em;font-size:clamp(14px,1.2vw,17px);font-weight:400;line-height:1.4;letter-spacing:-0.01em;color:rgba(25,21,18,.72)}',
  '.hrh-hint{font-size:12.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;line-height:1;white-space:nowrap;color:var(--hrh-accent,#B84E1D)}',
  '.hrh-count{position:absolute;left:0;top:0;z-index:3;font-size:13px;font-weight:400;letter-spacing:.06em;line-height:1;white-space:nowrap;color:rgba(25,21,18,.58);pointer-events:none}',

  /* Large, Open, Frameless Editorial Video Gallery — ZERO boxes, ZERO overlays */
  '.hrh-gallery-wrap{position:relative;z-index:4;width:100%;padding:clamp(40px,6vw,88px) clamp(16px,2.8vw,44px) clamp(72px,9vw,136px)}',
  '.hrh-gallery-head{max-width:1680px;margin:0 auto clamp(28px,4vw,54px);display:flex;align-items:baseline;justify-content:space-between;gap:20px;flex-wrap:wrap}',
  '.hrh-gallery-title{margin:0;font-size:clamp(26px,3.2vw,44px);font-weight:300;letter-spacing:-0.025em;line-height:1.08;color:rgba(25,21,18,.88)}',
  '.hrh-gallery-meta{font-size:clamp(13px,1vw,15px);font-weight:400;color:rgba(25,21,18,.5);letter-spacing:0.01em}',

  '.hrh-gallery{max-width:1680px;margin:0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(34px,4.2vw,58px) clamp(16px,1.9vw,28px)}',
  '@media (max-width:1080px){.hrh-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  '@media (max-width:600px){.hrh-gallery{grid-template-columns:1fr;gap:34px}}',

  /* Raw borderless video item — NO box, NO shadow, NO floating icons */
  '.hrh-item{display:flex;flex-direction:column;background:transparent;border:none;padding:0;margin:0;text-align:left;cursor:pointer;appearance:none;-webkit-appearance:none;width:100%}',
  '.hrh-media{position:relative;width:100%;aspect-ratio:4/5;overflow:hidden;background:#1a1512;border-radius:4px;contain:layout style paint;transform:translateZ(0)}',
  '.hrh-media video,.hrh-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;transition:transform .7s cubic-bezier(.22,1,.36,1);transform:translateZ(0)}',
  '.hrh-item:hover .hrh-media video,.hrh-item:hover .hrh-media img{transform:scale(1.03)}',

  /* Light, airy, bigger editorial label right below each video */
  '.hrh-label{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-top:13px}',
  '.hrh-label-main{font-size:clamp(17px,1.38vw,22px);font-weight:400;line-height:1.25;letter-spacing:-0.015em;color:rgba(25,21,18,.84);transition:color .2s ease}',
  '.hrh-item:hover .hrh-label-main{color:#B84E1D}',
  '.hrh-label-sub{font-size:clamp(12px,0.92vw,14px);font-weight:300;line-height:1.2;letter-spacing:0.015em;color:rgba(25,21,18,.48);white-space:nowrap}',

  /* Full-screen Portal Lightbox — z-index 9999 above navbar, classes & nutrition */
  '.hrh-lb{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:clamp(16px,3.6vw,40px);background:rgba(12,10,9,.88);-webkit-backdrop-filter:blur(28px) saturate(1.15);backdrop-filter:blur(28px) saturate(1.15);animation:hrh-lb-in .2s ease both;font-family:"Inter Tight",ui-sans-serif,system-ui,sans-serif}',
  '.hrh-lb-glow{position:absolute;width:min(74vw,860px);height:min(74vh,660px);border-radius:999px;background:radial-gradient(circle,rgba(244,205,179,.22) 0%,rgba(232,175,140,.08) 48%,rgba(12,10,9,0) 76%);filter:blur(30px);pointer-events:none}',
  '.hrh-lb-frame{position:relative;z-index:2;width:100%;max-width:1040px;display:flex;flex-direction:column;gap:14px;animation:hrh-lb-scale .26s cubic-bezier(.22,1,.36,1) both}',
  '.hrh-lb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;color:#F7F3EE}',
  '.hrh-lb-meta{display:flex;flex-direction:column;gap:2px;min-width:0}',
  '.hrh-lb-cat{font-size:12px;font-weight:400;letter-spacing:.08em;color:#F2C4A6}',
  '.hrh-lb-title{font-size:clamp(20px,2.2vw,28px);font-weight:400;letter-spacing:-0.015em;line-height:1.15;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.hrh-lb-btns{display:flex;align-items:center;gap:8px;flex-shrink:0}',
  '.hrh-lb-icon{width:38px;height:38px;border-radius:999px;border:1px solid rgba(250,244,238,.22);background:rgba(255,255,255,.08);color:#FAF4EE;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .16s ease,color .16s ease,border-color .16s ease}',
  '.hrh-lb-icon:hover{background:#FAF4EE;color:#141210;border-color:#FAF4EE}',
  '.hrh-lb-stage{position:relative;width:100%;height:min(76vh,720px);border-radius:12px;overflow:hidden;background:#0d0b0a;box-shadow:0 32px 96px rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center}',
  '.hrh-lb-stage video,.hrh-lb-stage img{width:100%;height:100%;object-fit:contain;display:block;transition:opacity .22s ease}',
  '.hrh-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:999px;border:1px solid rgba(250,244,238,.24);background:rgba(16,14,12,.6);backdrop-filter:blur(10px);color:#FAF4EE;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .16s ease,color .16s ease;z-index:4}',
  '.hrh-lb-nav:hover{background:#FAF4EE;color:#141210}',
  '.hrh-lb-nav.prev{left:14px}',
  '.hrh-lb-nav.next{right:14px}',

  '@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}',
  '@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
  '@keyframes hrh-lb-in{from{opacity:0}to{opacity:1}}',
  '@keyframes hrh-lb-scale{from{opacity:0;transform:scale(.96) translateY(8px)}to{opacity:1;transform:none}}',
  '@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-fade{animation:none}}',
].join('\n');

const px = (v: number) => `${v.toFixed(2)}px`;

function prefersReduced() {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

type SliceDescriptor = {
  el: HTMLDivElement;
  cardIdx: number;
};

export default function HelixRibbonHero({
  height = '100svh',
  screens = 2.4,
  greeting = 'Inside',
  name = 'The Floor',
  projects = [],
  helixCount = 8,
  count = 'Live gym & coach films',
  bio = 'Real machines, live coaching, and raw daily training filmed across Legacy clubs.',
  scrollHint = 'Scroll down ↓',
  galleryHeading = 'All Floor Films',
  background = '#F3E5D8',
  backgroundGradient = 'linear-gradient(155deg, #FAF3EC 0%, #F2E2D5 52%, #E8D0BF 100%)',
  foreground = '#191512',
  accent = '#B84E1D',
  fontHref = FONT_HREF,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const runwayRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const viewRef = React.useRef<HTMLDivElement | null>(null);
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const screwRef = React.useRef<HTMLDivElement | null>(null);
  const l1Ref = React.useRef<HTMLDivElement | null>(null);
  const l2Ref = React.useRef<HTMLDivElement | null>(null);
  const countRef = React.useRef<HTMLDivElement | null>(null);
  const footRef = React.useRef<HTMLDivElement | null>(null);

  const ribbon = React.useMemo(
    () => projects.slice(0, Math.min(projects.length, helixCount)).reverse(),
    [projects, helixCount],
  );

  const [ready, setReady] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [helixInView, setHelixInView] = React.useState(false);
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null);
  const [muted, setMuted] = React.useState(false);
  const [lbReady, setLbReady] = React.useState(false);

  const lightboxOpen = activeIdx !== null;
  const sliceDownRef = React.useRef<{ x: number; y: number; t: number } | null>(null);

  const openProject = React.useCallback(
    (project: HelixProject) => {
      const idx = projects.findIndex(
        (p) => (p.video || p.src) === (project.video || project.src) && p.title === project.title,
      );
      setLbReady(false);
      setActiveIdx(idx >= 0 ? idx : 0);
    },
    [projects],
  );

  const stepLightbox = React.useCallback(
    (delta: number) => {
      setLbReady(false);
      setActiveIdx((i) => (i === null ? 0 : (i + delta + projects.length) % projects.length));
    },
    [projects.length],
  );

  // Track whether the 3D helix runway is actually visible so off-screen helix videos pause cleanly
  React.useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    const io = new IntersectionObserver(
      (entries) => {
        setHelixInView(entries[entries.length - 1].isIntersecting);
      },
      { rootMargin: '100px 0px', threshold: 0.01 },
    );
    io.observe(runway);
    return () => io.disconnect();
  }, []);

  // Lock page scroll & keyboard nav when lightbox is open
  React.useEffect(() => {
    if (activeIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, stepLightbox]);

  React.useEffect(() => {
    setReduced(prefersReduced());
    let live = true;
    const go = () => live && setReady(true);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    const t = window.setTimeout(go, 1800);
    if (fonts) {
      Promise.all([fonts.load('400 100px Anton'), fonts.load("400 16px 'Inter Tight'")])
        .catch(() => undefined)
        .then(go);
    } else {
      go();
    }
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, []);

  // 3D Helix scroll engine
  React.useEffect(() => {
    const root = rootRef.current;
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const group = groupRef.current;
    const screw = screwRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const countEl = countRef.current;
    const foot = footRef.current;
    if (
      !ready ||
      !root ||
      !runway ||
      !stage ||
      !view ||
      !group ||
      !screw ||
      !l1 ||
      !l2 ||
      !countEl ||
      !foot
    ) {
      return;
    }

    const sliceEls = Array.from(screw.children) as HTMLDivElement[];
    const descriptors: SliceDescriptor[] = sliceEls.map((el) => ({
      el,
      cardIdx: Number(el.dataset.cardIdx || 0),
    }));
    const n = ribbon.length;

    const L = {
      W: 0,
      H: 0,
      R: 0,
      cw: 0,
      ch: 0,
      pitch: 0,
      dTheta: 0,
      persp: 0,
      zHead: 0,
    };

    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      L.W = W;
      L.H = H;
      const mobile = W < 720;

      const U = Math.max(Math.min(W, H * 1.6), H * 0.68);
      L.cw = U * (mobile ? 0.44 : 0.36);
      L.ch = L.cw * 1.18;
      L.dTheta = (Math.PI * 2) / HELIX.perTurn;
      L.R = L.cw / L.dTheta;
      L.pitch = L.ch * HELIX.pitch;
      L.persp = U * 1.1;
      view.style.perspective = px(L.persp);

      for (let k = 0; k < descriptors.length; k++) {
        const d = descriptors[k];
        const sw = 2 * L.R * Math.sin(L.dTheta / 2);
        const dy = (L.pitch * L.dTheta) / (Math.PI * 2);
        const skew = (Math.atan2(dy, sw) * 180) / Math.PI;
        const a = (d.cardIdx + 0.5) * L.dTheta;
        const y = -(L.pitch * a) / (Math.PI * 2);
        const el = d.el;
        el.style.width = px(sw + 1);
        el.style.height = px(L.ch);
        el.style.transform =
          `rotateY(${((a * 180) / Math.PI).toFixed(3)}deg)` +
          ` translate3d(${px(-sw / 2)},${px(y - L.ch / 2 + dy / 2)},${px(L.R)})` +
          ` skewY(${(-skew).toFixed(3)}deg)`;
      }

      L.zHead = -L.R * 0.45;
      const s = L.persp / (L.persp - L.zHead);
      l1.style.fontSize = '100px';
      l2.style.fontSize = '100px';
      const w1 = l1.offsetWidth;
      const w2 = l2.offsetWidth;
      const cap = 0.86;
      const base = 0.925;
      const lg = cap * 0.1;
      const bw = Math.max(w1 / 100, w2 / 100);
      const bh = cap * 2 + lg;
      const f = Math.min(((mobile ? 0.88 : 0.72) * W) / bw, ((mobile ? 0.34 : 0.44) * H) / bh);
      const capH = cap * f;
      const topY = H * (mobile ? -0.05 : -0.03) - (bh * f) / 2;

      const placeCentered = (el: HTMLElement, widthAt100: number, capTop: number) => {
        const lineW = (widthAt100 / 100) * f;
        el.style.fontSize = px(f / s);
        el.dataset.x = String((-lineW / 2) / s);
        el.dataset.y = String((capTop - base * f + capH) / s);
      };
      placeCentered(l1, w1, topY);
      placeCentered(l2, w2, topY + capH + lg * f);

      const cwCount = countEl.offsetWidth || 160;
      const baseline2 = topY + capH * 2 + lg * f;
      countEl.style.left = px(W / 2 - cwCount / 2);
      countEl.style.top = px(H / 2 + baseline2 + 26);

      draw();
    };

    let cur = 0;
    let goal = 0;

    const draw = () => {
      const p = cur;
      const { W, H } = L;
      if (!W) return;
      const calm = reduced;

      const hd = headline(p);
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1;
      const shift = W * 0.95;
      const z = L.zHead;
      const s = L.persp / (L.persp - z);
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s;
        const y = Number(el.dataset.y);
        el.style.transform = `translate3d(${px(x)},${px(y)},${px(z)})`;
        el.style.opacity = calm ? String(out) : hd.gone ? '0' : '1';
      };
      setHead(l1, calm ? 0 : hd.l1 * shift);
      setHead(l2, calm ? 0 : hd.l2 * shift);

      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1]);
      foot.style.opacity = String(1 - bioT);
      foot.style.transform = `translateY(${px(bioT * 32)})`;
      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.14);
      countEl.style.opacity = String(1 - cT);
      countEl.style.transform = `translateY(${px(cT * 18)})`;

      const hx = helix(p);
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = 'hidden';
        group.style.pointerEvents = 'none';
      } else {
        group.style.visibility = 'visible';
        group.style.pointerEvents = 'auto';
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2);
        const reach = H / 2 + span / 2 + L.ch * 1.1;
        const rise = reach - hx.rise * 2 * reach;
        const phi = hx.spin;
        const screwY = -(L.pitch * phi) / (Math.PI * 2);
        const centre = -(span / 2) + screwY;
        group.style.transform =
          `translate3d(${px(-W * 0.01)},${px(rise - centre)},${px(-L.R)})` +
          ` rotateZ(${HELIX.tiltZ}deg) rotateX(${HELIX.tiltX}deg)`;
        screw.style.transform = `rotateY(${((phi * 180) / Math.PI).toFixed(3)}deg) translateY(${px(screwY)})`;
      }
    };

    const target = () => {
      const r = runway.getBoundingClientRect();
      const run = r.height - stage.offsetHeight;
      return run > 0 ? clamp01(-r.top / run) : 0;
    };

    let raf = 0;
    let last = performance.now();
    let visible = true;

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      goal = target();
      if (reduced) {
        cur = goal;
      } else {
        const k = 1 - Math.exp(-dt / 135);
        cur += (goal - cur) * k;
        if (Math.abs(goal - cur) < 0.00005) cur = goal;
      }
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(runway);

    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    layout();
    cur = target();
    draw();
    root.setAttribute('data-ready', 'true');
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [ready, reduced, greeting, name, ribbon.length]);

  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span key={i} className="hrh-ch" style={{ animationDelay: `${delay0 + i * 0.04}s` }}>
        {c === ' ' ? <span style={{ display: 'inline-block', width: '0.16em' }} /> : c}
      </span>
    ));

  const currentItem = activeIdx !== null ? projects[activeIdx] : null;
  const nextItem =
    activeIdx !== null && projects.length > 1
      ? projects[(activeIdx + 1) % projects.length]
      : null;

  const lightboxNode =
    currentItem && activeIdx !== null ? (
      <div
        className="hrh-lb"
        role="dialog"
        aria-modal="true"
        aria-label={currentItem.title}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActiveIdx(null);
        }}
      >
        <div className="hrh-lb-glow" aria-hidden="true" />
        <div className="hrh-lb-frame">
          <div className="hrh-lb-top">
            <div className="hrh-lb-meta">
              <span className="hrh-lb-cat">
                {currentItem.category ? `${currentItem.category} · ` : ''}
                {String(activeIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
              <h3 className="hrh-lb-title">{currentItem.title}</h3>
            </div>
            <div className="hrh-lb-btns">
              {currentItem.video && (
                <button
                  type="button"
                  className="hrh-lb-icon"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute video' : 'Mute video'}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}
              <button
                type="button"
                className="hrh-lb-icon"
                onClick={() => setActiveIdx(null)}
                aria-label="Close video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="hrh-lb-stage">
            {currentItem.video ? (
              <video
                key={currentItem.video}
                src={currentItem.video}
                poster={currentItem.src}
                autoPlay
                loop
                playsInline
                controls
                preload="auto"
                muted={muted}
                style={{ opacity: lbReady ? 1 : 0.01 }}
                onCanPlay={() => setLbReady(true)}
                onPlaying={() => setLbReady(true)}
              />
            ) : (
              <img src={currentItem.src} alt={currentItem.title} />
            )}

            {/* Quiet preload of next reel for instant zero-lag switching */}
            {nextItem?.video && (
              <video
                key={`preload-${nextItem.video}`}
                src={nextItem.video}
                preload="auto"
                muted
                playsInline
                aria-hidden="true"
                style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
              />
            )}

            <button
              type="button"
              className="hrh-lb-nav prev"
              onClick={() => stepLightbox(-1)}
              aria-label="Previous video"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="hrh-lb-nav next"
              onClick={() => stepLightbox(1)}
              aria-label="Next video"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <section
      ref={rootRef}
      className={`hrh-root${className ? ` ${className}` : ''}`}
      style={{
        ['--hrh-bg' as string]: background,
        ['--hrh-bg-grad' as string]: backgroundGradient,
        ['--hrh-fg' as string]: foreground,
        ['--hrh-accent' as string]: accent,
      }}
      aria-label={`${greeting} ${name}`}
    >
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      <style>{CSS}</style>

      {/* Sticky 3D helix filmstrip intro — raw frameless videos */}
      <div
        ref={runwayRef}
        className="hrh-runway"
        style={{ height: `calc(${height} * ${screens + 1})` }}
      >
        <div ref={stageRef} className="hrh-stage" style={{ height, width: '100%' }}>
          <div ref={viewRef} className="hrh-view">
            <div className="hrh-scene">
              <h2
                ref={l1Ref}
                className="hrh-line"
                style={{ margin: 0 }}
                aria-label={`${greeting} ${name}`}
              >
                {letters(greeting, 0.08)}
              </h2>
              <div ref={l2Ref} className="hrh-line" aria-hidden="true">
                {letters(name, 0.24)}
              </div>
              <div
                ref={groupRef}
                className="hrh-group"
                aria-hidden="true"
                style={{ visibility: 'hidden' }}
              >
                <div ref={screwRef} className="hrh-screw">
                  {ribbon.map((pr, cardIdx) => (
                    <div
                      key={`h-${cardIdx}-${pr.video || pr.src}`}
                      data-card-idx={cardIdx}
                      className="hrh-slice"
                      onPointerDown={(e) => {
                        sliceDownRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
                      }}
                      onClick={(e) => {
                        const s = sliceDownRef.current;
                        sliceDownRef.current = null;
                        if (!s) return;
                        const moved = Math.hypot(e.clientX - s.x, e.clientY - s.y);
                        const dt = performance.now() - s.t;
                        if (moved > 8 || dt > 450) return;
                        openProject(pr);
                      }}
                    >
                      {pr.video ? (
                        <SmartVideo
                          src={pr.video}
                          poster={pr.src}
                          suspended={lightboxOpen || !helixInView}
                        />
                      ) : (
                        <img src={pr.src} alt={pr.title} draggable={false} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div ref={countRef} className="hrh-count">
            <span className="hrh-fade" style={{ display: 'block' }}>
              {count}
            </span>
          </div>

          <div ref={footRef} className="hrh-foot">
            <p className="hrh-bio hrh-fade">{bio}</p>
            <span className="hrh-hint hrh-fade">{scrollHint}</span>
          </div>
        </div>
      </div>

      {/* Large, Open, Frameless Editorial Video Gallery — viewport-managed 60fps playback */}
      <div className="hrh-gallery-wrap">
        <div className="hrh-gallery-head">
          <h3 className="hrh-gallery-title">{galleryHeading}</h3>
          <span className="hrh-gallery-meta">{projects.length} films · click any to expand</span>
        </div>

        <div className="hrh-gallery">
          {projects.map((pr, i) => (
            <button
              key={`g-${i}-${pr.video || pr.src}`}
              type="button"
              className="hrh-item"
              onClick={() => openProject(pr)}
              aria-label={`Open ${pr.title}`}
            >
              <div className="hrh-media">
                {pr.video ? (
                  <SmartVideo src={pr.video} poster={pr.src} suspended={lightboxOpen} />
                ) : (
                  <img src={pr.src} alt={pr.title} loading="lazy" decoding="async" draggable={false} />
                )}
              </div>
              <div className="hrh-label">
                <span className="hrh-label-main">{pr.title}</span>
                {pr.category && <span className="hrh-label-sub">{pr.category}</span>}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Render lightbox directly in document.body so NO section can ever bleed over it */}
      {typeof document !== 'undefined' && lightboxNode
        ? createPortal(lightboxNode, document.body)
        : null}
    </section>
  );
}
