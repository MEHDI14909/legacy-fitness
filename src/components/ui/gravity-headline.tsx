"use client";

import * as React from "react";
import Matter from "matter-js";
import { cn } from "../../lib/utils";

export interface GravityHeadlineHandle {
  drop: () => void;
  shake: () => void;
  rebuild: () => void;
}

export interface GravityHeadlineProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  trigger?: "hover" | "view" | "click" | "manual";
  delay?: number;
  gravity?: number;
  bounce?: number;
  jelly?: number;
  snapBack?: boolean;
  outline?: boolean;
  cursor?: boolean;
  cursorRadius?: number;
  textClassName?: string;
  onFall?: () => void;
  onRebuild?: () => void;
}

type Spring = { v: number; vel: number };

type Letter = {
  ch: string;
  el: HTMLSpanElement | null;
  ghost: HTMLSpanElement | null;
  inkX: number;
  inkY: number;
  inkW: number;
  inkH: number;
  homeX: number;
  homeY: number;
  mode: "home" | "free" | "returning";
  body: Matter.Body | null;
  x: number;
  y: number;
  a: number;
  rx: Spring;
  ry: Spring;
  ra: Spring;
  squash: Spring;
  normal: number;
  lift: Spring;
  dropAt: number;
  returnAt: number;
  near: boolean;
  away: boolean;
};

const STEP = 1000 / 60;
const WALL = 400;
const MAX_SPEED = 28;

const spring = (v = 0): Spring => ({ v, vel: 0 });

function stepSpring(s: Spring, target: number, k: number, zeta: number, dt: number) {
  const c = 2 * zeta * Math.sqrt(k);
  const h = dt / 4;
  for (let i = 0; i < 4; i++) {
    const acc = -k * (s.v - target) - c * s.vel;
    s.vel += acc * h;
    s.v += s.vel * h;
  }
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

let measureCtx: CanvasRenderingContext2D | null = null;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export const GravityHeadline = React.forwardRef<
  GravityHeadlineHandle,
  GravityHeadlineProps
>(function GravityHeadline(
  {
    text,
    as: Tag = "h2",
    trigger = "click",
    delay = 600,
    gravity = 1,
    bounce = 0.55,
    jelly = 0.7,
    snapBack = false,
    outline = false,
    cursor = true,
    cursorRadius = 28,
    textClassName,
    onFall,
    onRebuild,
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const hintId = React.useId();

  const words = React.useMemo(() => {
    let index = 0;
    return text
      .split(/(\s+)/)
      .filter((part) => part.length > 0)
      .map((part) =>
        /^\s+$/.test(part)
          ? { space: true as const, part }
          : {
              space: false as const,
              chars: Array.from(part).map((ch) => ({ ch, index: index++ })),
            },
      );
  }, [text]);

  const lettersRef = React.useRef<Letter[]>([]);
  lettersRef.current = React.useMemo(() => {
    const list: Letter[] = [];
    for (const w of words) {
      if (w.space) continue;
      for (const { ch } of w.chars) {
        list.push({
          ch,
          el: null,
          ghost: null,
          inkX: 0,
          inkY: 0,
          inkW: 1,
          inkH: 1,
          homeX: 0,
          homeY: 0,
          mode: "home",
          body: null,
          x: 0,
          y: 0,
          a: 0,
          rx: spring(),
          ry: spring(),
          ra: spring(),
          squash: spring(),
          normal: Math.PI / 2,
          lift: spring(1),
          dropAt: 0,
          returnAt: 0,
          near: false,
          away: false,
        });
      }
    }
    return list;
  }, [words]);

  const opts = React.useRef({
    gravity,
    bounce,
    jelly,
    snapBack,
    outline,
    cursor,
    cursorRadius,
    reduced,
    onFall,
    onRebuild,
  });
  opts.current = {
    gravity,
    bounce,
    jelly,
    snapBack,
    outline,
    cursor,
    cursorRadius,
    reduced,
    onFall,
    onRebuild,
  };

  const api = React.useRef<GravityHeadlineHandle>({
    drop() {},
    shake() {},
    rebuild() {},
  });
  React.useImperativeHandle(ref, () => ({
    drop: () => api.current.drop(),
    shake: () => api.current.shake(),
    rebuild: () => api.current.rebuild(),
  }));

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const letters = lettersRef.current;
    const { Engine, Bodies, Body, Composite, Constraint, Events, Sleeping } = Matter;

    const engine = Engine.create({
      enableSleeping: true,
      positionIterations: 10,
      velocityIterations: 8,
    });
    const byBody = new Map<number, Letter>();
    let walls: Matter.Body[] = [];
    let width = 0;
    let height = 0;
    let measured = false;
    let fallen = false;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let visible = true;

    const held: {
      letter: Letter | null;
      constraint: Matter.Constraint | null;
      pointerId: number;
      startX: number;
      startY: number;
      startT: number;
      moved: boolean;
      trail: { x: number; y: number; t: number }[];
    } = {
      letter: null,
      constraint: null,
      pointerId: -1,
      startX: 0,
      startY: 0,
      startT: 0,
      moved: false,
      trail: [],
    };

    const now = () => performance.now();
    const reducedNow = () => opts.current.reduced;

    function wakeAll() {
      for (const l of letters) if (l.body) Sleeping.set(l.body, false);
    }

    function setWalls() {
      if (walls.length) Composite.remove(engine.world, walls);
      const o = { isStatic: true, friction: 0.6, restitution: 0.2 };
      walls = [
        Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, o),
        Bodies.rectangle(width / 2, -WALL / 2, width + WALL * 2, WALL, o),
        Bodies.rectangle(-WALL / 2, height / 2, WALL, height + WALL * 2, o),
        Bodies.rectangle(width + WALL / 2, height / 2, WALL, height + WALL * 2, o),
      ];
      Composite.add(engine.world, walls);
    }

    function measure() {
      const rect = root!.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      const textColor = textRef.current ? getComputedStyle(textRef.current).color : "";
      if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
      for (const l of letters) {
        const g = l.ghost;
        const el = l.el;
        if (!g || !el) continue;
        const r = g.getBoundingClientRect();
        const cs = getComputedStyle(g);
        el.style.width = `${r.width}px`;
        el.style.height = `${r.height}px`;
        el.style.fontFamily = cs.fontFamily;
        el.style.fontSize = cs.fontSize;
        el.style.fontWeight = cs.fontWeight;
        el.style.fontStyle = cs.fontStyle;
        el.style.letterSpacing = cs.letterSpacing;
        el.style.lineHeight = `${r.height}px`;
        el.style.color = textColor;

        let x0 = 0;
        let x1 = r.width;
        let y0 = 0;
        let y1 = r.height;
        if (measureCtx) {
          measureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const tt = cs.textTransform;
          const glyph =
            tt === "uppercase"
              ? l.ch.toUpperCase()
              : tt === "lowercase"
                ? l.ch.toLowerCase()
                : l.ch;
          const m = measureCtx.measureText(glyph);
          const fa = m.fontBoundingBoxAscent;
          const fd = m.fontBoundingBoxDescent;
          if (Number.isFinite(fa) && Number.isFinite(m.actualBoundingBoxAscent)) {
            const base = (r.height - (fa + fd)) / 2 + fa;
            x0 = -m.actualBoundingBoxLeft;
            x1 = m.actualBoundingBoxRight;
            y0 = base - m.actualBoundingBoxAscent;
            y1 = base + m.actualBoundingBoxDescent;
          }
        }
        l.inkW = Math.max(6, x1 - x0);
        l.inkH = Math.max(6, y1 - y0);
        l.inkX = (x0 + x1) / 2;
        l.inkY = (y0 + y1) / 2;
        l.homeX = r.left - rect.left + l.inkX;
        l.homeY = r.top - rect.top + l.inkY;
        if (l.mode === "home") {
          l.x = l.homeX;
          l.y = l.homeY;
          l.a = 0;
        }
        if (l.body) {
          const p = l.body.position;
          const cx = Math.min(width - 4, Math.max(4, p.x));
          const cy = Math.min(height - 4, Math.max(4, p.y));
          if (cx !== p.x || cy !== p.y) Body.setPosition(l.body, { x: cx, y: cy });
        }
        el.style.visibility = "visible";
      }
      setWalls();
      wakeAll();
      measured = true;
      for (const l of letters) setGhost(l, l.mode !== "home", l.near, true);
      render(0);
    }

    function setGhost(l: Letter, away: boolean, near: boolean, force = false) {
      const g = l.ghost;
      if (!g || (!force && l.away === away && l.near === near && g.dataset.ready)) return;
      g.dataset.ready = "1";
      l.away = away;
      l.near = near;
      if (!away || !opts.current.outline) {
        g.style.opacity = "0";
        return;
      }
      const color = l.el?.style.color || "currentColor";
      g.style.color = "transparent";
      g.style.setProperty("-webkit-text-stroke", `${near ? 2 : 1.25}px ${color}`);
      g.style.opacity = near ? "0.7" : "0.22";
    }

    function makeBody(l: Letter) {
      const { bounce: b } = opts.current;
      const w = l.inkW + 2;
      const h = l.inkH + 2;
      const body = Bodies.rectangle(l.x, l.y, w, h, {
        angle: l.a,
        restitution: Math.min(0.95, Math.max(0, b)),
        friction: 0.35,
        frictionStatic: 0.6,
        frictionAir: 0.028,
        density: 0.0018,
        slop: 0.02,
        chamfer: { radius: Math.min(w, h) * 0.22 },
      });
      byBody.set(body.id, l);
      l.body = body;
      l.mode = "free";
      l.dropAt = 0;
      l.returnAt = 0;
      Composite.add(engine.world, body);
      setGhost(l, true, false);
      return body;
    }

    function removeBody(l: Letter) {
      if (!l.body) return;
      Composite.remove(engine.world, l.body);
      byBody.delete(l.body.id);
      l.body = null;
      wakeAll();
    }

    function release(l: Letter, vx: number, vy: number, spin: number) {
      const body = l.body ?? makeBody(l);
      Body.setVelocity(body, { x: vx, y: vy });
      Body.setAngularVelocity(body, spin);
      Sleeping.set(body, false);
    }

    function letFall(l: Letter) {
      release(l, (Math.random() - 0.5) * 2.4, -Math.random() * 2, (Math.random() - 0.5) * 0.12);
    }

    function startReturn(l: Letter) {
      const vel = l.body?.velocity ?? { x: 0, y: 0 };
      const av = l.body?.angularVelocity ?? 0;
      removeBody(l);
      l.returnAt = 0;
      l.dropAt = 0;
      if (reducedNow()) {
        arrive(l);
        return;
      }
      l.mode = "returning";
      l.a = wrapAngle(l.a);
      l.rx = { v: l.x, vel: vel.x * 60 };
      l.ry = { v: l.y, vel: vel.y * 60 };
      l.ra = { v: l.a, vel: av * 60 };
    }

    function arrive(l: Letter) {
      l.mode = "home";
      l.x = l.homeX;
      l.y = l.homeY;
      l.a = 0;
      setGhost(l, false, false);
      if (!reducedNow()) {
        l.normal = Math.PI / 2;
        l.squash.vel += 3.2 * opts.current.jelly;
      }
      if (fallen && letters.every((x) => x.mode === "home")) {
        fallen = false;
        celebrate();
        opts.current.onRebuild?.();
      }
    }

    function celebrate() {
      if (reducedNow()) return;
      letters.forEach((l, i) => {
        window.setTimeout(() => {
          if (l.mode !== "home") return;
          l.normal = Math.PI / 2;
          l.squash.vel -= 4.5 * Math.max(0.3, opts.current.jelly);
        }, 260 + i * 35);
      });
    }

    function markFallen() {
      if (!fallen) {
        fallen = true;
        opts.current.onFall?.();
      }
    }

    api.current.drop = () => {
      if (!measured) return;
      const t = now();
      const shiver = reducedNow() ? 0 : 220;
      let order = 0;
      letters.forEach((l) => {
        if (l.mode !== "home" || l.dropAt) return;
        l.dropAt = t + shiver + order * 55 + Math.random() * 65;
        order++;
      });
      if (order) markFallen();
    };

    api.current.shake = () => {
      if (!measured) return;
      let any = false;
      for (const l of letters) {
        if (l.mode === "home") continue;
        if (l.mode === "returning") startFree(l);
        if (!l.body) continue;
        any = true;
        release(
          l,
          l.body.velocity.x + (Math.random() - 0.5) * 14,
          -(7 + Math.random() * 7) * Math.sign(opts.current.gravity || 1),
          (Math.random() - 0.5) * 0.4,
        );
      }
      if (!any || letters.some((l) => l.mode === "home")) api.current.drop();
    };

    api.current.rebuild = () => {
      if (!measured) return;
      const t = now();
      if (held.letter) endHold(null);
      let i = 0;
      for (const l of letters) {
        if (l.mode === "home") l.dropAt = 0;
        else if (l.mode === "free") l.returnAt = t + i++ * 40;
      }
      if (fallen && letters.every((l) => l.mode === "home")) {
        fallen = false;
        opts.current.onRebuild?.();
      }
    };

    function startFree(l: Letter) {
      if (l.mode === "free") return;
      const wasReturning = l.mode === "returning";
      l.dropAt = 0;
      makeBody(l);
      if (wasReturning) Body.setVelocity(l.body!, { x: l.rx.vel / 60, y: l.ry.vel / 60 });
    }

    const local = (e: PointerEvent) => {
      const r = root!.getBoundingClientRect();
      return {
        x: Math.min(width - 2, Math.max(2, e.clientX - r.left)),
        y: Math.min(height - 2, Math.max(2, e.clientY - r.top)),
      };
    };

    function onPointerDown(e: PointerEvent) {
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-letter]");
      if (!target || !measured || held.letter) return;
      const l = letters[Number(target.dataset.letter)];
      if (!l) return;
      e.preventDefault();

      const p = local(e);
      let justDropped = false;
      if (l.mode === "returning") startFree(l);
      else if (l.mode === "home") {
        l.dropAt = 0;
        makeBody(l);
        markFallen();
        justDropped = true;
      }
      const body = l.body!;
      Sleeping.set(body, false);
      wakeAll();
      if (justDropped && trigger === "click") {
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 3.5,
          y: 1.5 + Math.random() * 1.5,
        });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.24);
      }
      const c = Constraint.create({
        pointA: p,
        bodyB: body,
        pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
        length: 0,
        stiffness: 0.2,
        damping: 0.08,
      });
      Composite.add(engine.world, c);
      held.letter = l;
      held.constraint = c;
      held.pointerId = e.pointerId;
      held.startX = p.x;
      held.startY = p.y;
      held.startT = now();
      held.moved = justDropped && trigger === "click";
      held.trail = [{ ...p, t: now() }];
      l.returnAt = 0;
      target.setPointerCapture?.(e.pointerId);
      root!.dataset.grabbing = "true";
    }

    const pusher = { x: 0, y: 0, vx: 0, vy: 0, t: 0, active: false };

    function trackPusher(e: PointerEvent) {
      if (e.pointerType === "touch" || !measured) return;
      const r = root!.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const t = now();
      if (pusher.active && t > pusher.t) {
        const dt = Math.max(8, t - pusher.t);
        pusher.vx = pusher.vx * 0.35 + ((x - pusher.x) / dt) * STEP * 0.65;
        pusher.vy = pusher.vy * 0.35 + ((y - pusher.y) / dt) * STEP * 0.65;
      } else {
        pusher.vx = 0;
        pusher.vy = 0;
      }
      pusher.x = x;
      pusher.y = y;
      pusher.t = t;
      pusher.active = true;
    }

    function onPointerLeave() {
      pusher.active = false;
    }

    function push() {
      const o = opts.current;
      if (!o.cursor || !pusher.active || held.letter) return;
      if (now() - pusher.t > 60) {
        pusher.vx = 0;
        pusher.vy = 0;
        return;
      }
      const speed = Math.hypot(pusher.vx, pusher.vy);
      if (speed < 0.6) return;
      const R = o.cursorRadius;
      for (const l of letters) {
        if (l.mode === "returning") continue;
        if (trigger === "click" && l.mode === "home") continue;
        const ang = l.body ? l.body.angle : l.a;
        const cx = l.body ? l.body.position.x : l.x;
        const cy = l.body ? l.body.position.y : l.y;
        const dx = pusher.x - cx;
        const dy = pusher.y - cy;
        const cos = Math.cos(-ang);
        const sin = Math.sin(-ang);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const hx = l.inkW / 2 + 1;
        const hy = l.inkH / 2 + 1;
        const qx = Math.max(-hx, Math.min(hx, lx));
        const qy = Math.max(-hy, Math.min(hy, ly));
        const wx = cx + qx * Math.cos(ang) - qy * Math.sin(ang);
        const wy = cy + qx * Math.sin(ang) + qy * Math.cos(ang);
        let nx = wx - pusher.x;
        let ny = wy - pusher.y;
        const d = Math.hypot(nx, ny);
        if (d > R) continue;
        if (d < 0.5) {
          nx = pusher.vx / speed;
          ny = pusher.vy / speed;
        } else {
          nx /= d;
          ny /= d;
        }
        const along = pusher.vx * nx + pusher.vy * ny;
        if (along <= 0) continue;

        if (l.mode === "home") {
          if (l.dropAt) l.dropAt = 0;
          makeBody(l);
          markFallen();
        }
        const b = l.body;
        if (!b) continue;
        Sleeping.set(b, false);
        const vn = b.velocity.x * nx + b.velocity.y * ny;
        const target = Math.min(MAX_SPEED, along * 0.65 + 0.8);
        if (vn >= target) continue;
        const dv = target - vn;
        Body.setVelocity(b, { x: b.velocity.x + nx * dv, y: b.velocity.y + ny * dv });
        const rx = wx - cx;
        const ry = wy - cy;
        const torque = (rx * ny - ry * nx) * dv;
        Body.setAngularVelocity(b, Math.max(-0.25, Math.min(0.25, b.angularVelocity + torque * 0.001)));
      }
    }

    function onPointerMove(e: PointerEvent) {
      trackPusher(e);
      if (!held.letter || e.pointerId !== held.pointerId || !held.constraint) return;
      const p = local(e);
      held.constraint.pointA = p;
      if (Math.hypot(p.x - held.startX, p.y - held.startY) > 4) held.moved = true;
      const t = now();
      held.trail.push({ ...p, t });
      while (held.trail.length > 2 && t - held.trail[0].t > 90) held.trail.shift();
      const l = held.letter;
      if (opts.current.snapBack && l.body) {
        const d = Math.hypot(l.body.position.x - l.homeX, l.body.position.y - l.homeY);
        setGhost(l, true, d < snapRadius(l));
      }
    }

    function snapRadius(l: Letter) {
      return Math.max(26, Math.max(l.inkW, l.inkH) * 0.6);
    }

    function endHold(e: PointerEvent | null) {
      const l = held.letter;
      if (!l) return;
      if (e && e.pointerId !== held.pointerId) return;
      if (held.constraint) Composite.remove(engine.world, held.constraint);
      held.constraint = null;
      held.letter = null;
      delete root!.dataset.grabbing;
      const body = l.body;
      if (!body) return;

      const first = held.trail[0];
      const lastP = held.trail[held.trail.length - 1];
      const dt = Math.max(16, lastP.t - first.t);
      let vx = ((lastP.x - first.x) / dt) * STEP;
      let vy = ((lastP.y - first.y) / dt) * STEP;
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_SPEED) {
        vx = (vx / speed) * MAX_SPEED;
        vy = (vy / speed) * MAX_SPEED;
      }

      if (!held.moved && now() - held.startT < 300) {
        release(l, body.velocity.x + (Math.random() - 0.5) * 4, -7 * Math.sign(opts.current.gravity || 1), (Math.random() - 0.5) * 0.35);
        return;
      }

      const d = Math.hypot(body.position.x - l.homeX, body.position.y - l.homeY);
      if (opts.current.snapBack && d < snapRadius(l) && speed < 14) {
        startReturn(l);
        return;
      }
      if (speed > 1) Body.setVelocity(body, { x: vx * 0.7, y: vy * 0.7 });
      setGhost(l, true, false);
    }

    function onPointerUp(e: PointerEvent) {
      endHold(e);
    }

    Events.on(engine, "collisionStart", (event) => {
      const j = opts.current.jelly;
      if (j <= 0 || reducedNow()) return;
      for (const pair of event.pairs) {
        const { bodyA, bodyB } = pair;
        const n = pair.collision.normal;
        const rel = (bodyA.velocity.x - bodyB.velocity.x) * n.x + (bodyA.velocity.y - bodyB.velocity.y) * n.y;
        const hit = Math.min(18, Math.abs(rel));
        if (hit < 1.2) continue;
        for (const b of [bodyA, bodyB]) {
          const l = byBody.get(b.id);
          if (!l) continue;
          l.normal = Math.atan2(n.y, n.x);
          l.squash.vel += hit * 0.42 * j;
        }
      }
    });

    Events.on(engine, "beforeUpdate", () => {
      push();
      engine.gravity.y = opts.current.gravity;
      for (const l of letters) {
        const b = l.body;
        if (!b) continue;
        const s = Math.hypot(b.velocity.x, b.velocity.y);
        if (s > MAX_SPEED) Body.setVelocity(b, { x: (b.velocity.x / s) * MAX_SPEED, y: (b.velocity.y / s) * MAX_SPEED });
      }
    });

    function render(dtMs: number) {
      const dt = dtMs / 1000;
      const t = now();
      const reducedM = reducedNow();
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        const el = l.el;
        if (!el) continue;

        if (l.dropAt && l.mode === "home" && t >= l.dropAt) letFall(l);
        if (l.returnAt && l.mode === "free" && t >= l.returnAt) startReturn(l);

        let jitter = 0;
        if (l.mode === "home" && l.dropAt) {
          const k = 1 - Math.max(0, (l.dropAt - t) / 300);
          jitter = Math.sin(t * 0.09 + i * 1.7) * 0.06 * k;
        }

        if (l.mode === "free" && l.body) {
          l.x = l.body.position.x;
          l.y = l.body.position.y;
          l.a = l.body.angle;
          if (l.x < -40 || l.x > width + 40 || l.y < -40 || l.y > height + 40) {
            Body.setPosition(l.body, {
              x: Math.min(width - 20, Math.max(20, l.x)),
              y: Math.min(height - 20, Math.max(20, l.y)),
            });
            Body.setVelocity(l.body, { x: 0, y: 0 });
          }
        } else if (l.mode === "returning" && dt > 0) {
          stepSpring(l.rx, l.homeX, 190, 0.62, dt);
          stepSpring(l.ry, l.homeY, 190, 0.62, dt);
          stepSpring(l.ra, 0, 160, 0.7, dt);
          l.x = l.rx.v;
          l.y = l.ry.v;
          l.a = l.ra.v;
          if (Math.hypot(l.x - l.homeX, l.y - l.homeY) < 0.6 && Math.abs(l.a) < 0.01 && Math.hypot(l.rx.vel, l.ry.vel) < 30) {
            arrive(l);
          }
        } else if (l.mode === "home") {
          l.x = l.homeX;
          l.y = l.homeY;
          l.a = 0;
        }

        if (dt > 0) {
          stepSpring(l.squash, 0, 620, 0.16, dt);
          l.squash.v = Math.max(-0.3, Math.min(0.42, l.squash.v));
          stepSpring(l.lift, held.letter === l ? 1.1 : 1, 400, 0.6, dt);
        }
        const sq = reducedM ? 0 : l.squash.v;
        const lift = reducedM ? 1 : l.lift.v;
        const n = l.normal;
        el.style.transform =
          `translate3d(${l.x.toFixed(2)}px,${l.y.toFixed(2)}px,0) ` +
          `rotate(${n}rad) scale(${(1 - sq).toFixed(4)},${(1 + sq * 0.6).toFixed(4)}) rotate(${-n}rad) ` +
          `rotate(${(l.a + jitter).toFixed(4)}rad) scale(${lift.toFixed(4)}) ` +
          `translate(${-l.inkX}px,${-l.inkY}px)`;
        el.style.zIndex = held.letter === l ? "2" : l.mode === "home" ? "0" : "1";
      }
    }

    function frame(t: number) {
      raf = requestAnimationFrame(frame);
      if (!last) last = t;
      const dtMs = Math.min(50, t - last);
      last = t;
      if (!visible || !measured) return;
      acc += dtMs;
      let n = 0;
      while (acc >= STEP && n < 4) {
        Engine.update(engine, STEP);
        acc -= STEP;
        n++;
      }
      if (n === 4) acc = 0;
      render(dtMs);
    }

    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    const mo = new MutationObserver(() => measure());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    document.fonts?.ready.then(() => measure());
    measure();

    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.5 && trigger === "view" && !reducedNow() && !timer && !fallen) {
          timer = window.setTimeout(() => api.current.drop(), delay);
        }
      },
      { threshold: [0, 0.5] },
    );
    io.observe(root);

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("pointercancel", onPointerUp);
    root.addEventListener("pointerleave", onPointerLeave);
    function onEnter() {
      if (trigger === "hover" && !fallen) api.current.drop();
    }
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("focus", onEnter);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", onPointerUp);
      root.removeEventListener("pointercancel", onPointerUp);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("focus", onEnter);
      Events.off(engine, "collisionStart");
      Events.off(engine, "beforeUpdate");
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      for (const l of letters) {
        l.body = null;
        l.mode = "home";
      }
    };
  }, [words, trigger, delay]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      api.current.shake();
    } else if (e.key === "Escape" || e.key.toLowerCase() === "r") {
      e.preventDefault();
      api.current.rebuild();
    }
  }

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="group"
      aria-roledescription="interactive headline"
      aria-describedby={hintId}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative isolate h-[200px] w-full touch-pan-y select-none overflow-hidden rounded-xl text-[clamp(3.6rem,8vw,6.8rem)] font-black leading-none tracking-[-0.04em] text-foreground outline-none cursor-pointer",
        "data-[grabbing=true]:cursor-grabbing",
        className,
      )}
      {...rest}
    >
      <Tag className="sr-only">{text}</Tag>
      <span id={hintId} className="sr-only">
        Click to drop letters, drag to toss them, press Enter to shake and Escape to rebuild.
      </span>

      <div
        ref={textRef}
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-x-0 top-0 px-1 pt-2 text-left", textClassName)}
      >
        {words.map((w, wi) =>
          w.space ? (
            <React.Fragment key={wi}> </React.Fragment>
          ) : (
            <span key={wi} className="inline-block whitespace-nowrap">
              {w.chars.map(({ ch, index }) => (
                <span
                  key={index}
                  ref={(node) => {
                    const l = lettersRef.current[index];
                    if (l) l.ghost = node;
                  }}
                  className="inline-block transition-opacity duration-200"
                >
                  {ch}
                </span>
              ))}
            </span>
          ),
        )}
      </div>

      <div aria-hidden="true" className="absolute inset-0">
        {lettersRef.current.map((l, i) => (
          <span
            key={`${i}-${l.ch}`}
            data-letter={i}
            ref={(node) => {
              l.el = node;
            }}
            style={{ visibility: "hidden", transformOrigin: "0 0" }}
            className="absolute left-0 top-0 cursor-grab touch-none whitespace-pre will-change-transform"
          >
            {l.ch}
          </span>
        ))}
      </div>
    </div>
  );
});

export default GravityHeadline;
