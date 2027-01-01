/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type TubVariantKey =
  | 'volt'
  | 'glacier'
  | 'crimson'
  | 'iso-green'
  | 'pre-ember'
  | 'bcaa-aqua'
  | 'rest-lilac'
  | 'whey-ruby'
  | 'mass-gold'
  | 'dusk-nitro';

export type CreatineVariantKey = 'volt' | 'glacier' | 'crimson';

interface VariantConfig {
  bodyHex: string;
  lidHex: string;
  ringHex: string;
  labelBg: string;
  labelInk: string;
  labelMuted: string;
  labelAccent: string;
  wordmark: string;
  subtitle: string;
  serving: string;
  active: string;
  servings: string;
  calories: string;
  note: string;
  tall?: boolean;
  shadowTint?: string;
}

const VARIANTS: Record<TubVariantKey, VariantConfig> = {
  volt: {
    bodyHex: '#181A18',
    lidHex: '#111211',
    ringHex: '#B8F018',
    labelBg: '#191B19',
    labelInk: '#F4F7EE',
    labelMuted: '#9EA894',
    labelAccent: '#C4F01A',
    wordmark: 'CREA',
    subtitle: '5G PURE MONOHYDRATE',
    serving: '5g (1 Scoop)',
    active: 'Creatine Monohydrate  5,000mg',
    servings: '60 Servings · 300g',
    calories: '0 kcal / 0g',
    note: '200-mesh micronized · Zero fillers',
  },
  glacier: {
    bodyHex: '#EDF2F7',
    lidHex: '#14243D',
    ringHex: '#2563EB',
    labelBg: '#F1F5F9',
    labelInk: '#0F2544',
    labelMuted: '#4A678A',
    labelAccent: '#2563EB',
    wordmark: 'CREA',
    subtitle: 'MICRONIZED CRYSTAL',
    serving: '5g (1 Scoop)',
    active: 'Instant-Mix Creatine  5,000mg',
    servings: '60 Servings · 300g',
    calories: '0 kcal / 0g',
    note: 'Ultra-filtered crystal · Zero grit',
  },
  crimson: {
    bodyHex: '#2C171B',
    lidHex: '#121011',
    ringHex: '#E83B48',
    labelBg: '#32191E',
    labelInk: '#FCF3F4',
    labelMuted: '#CFA8AE',
    labelAccent: '#F04350',
    wordmark: 'CREA',
    subtitle: 'HCL PURE FORMULA',
    serving: '2g (1 Micro Scoop)',
    active: 'Creatine Hydrochloride  2,000mg',
    servings: '60 Servings · 120g',
    calories: '0 kcal / 0g',
    note: 'High solubility · Zero water bloat',
  },
  'iso-green': {
    bodyHex: '#255B3E',
    lidHex: '#10311F',
    ringHex: '#D8F59C',
    labelBg: '#1F5237',
    labelInk: '#FFFFFF',
    labelMuted: '#CFE5D7',
    labelAccent: '#DCF7A1',
    wordmark: 'ISO',
    subtitle: '25G PROTEIN ISOLATE',
    serving: '30g (1 Scoop)',
    active: 'Whey Protein Isolate  25g',
    servings: '30 Servings · 900g',
    calories: '110 kcal / 0.8g',
    note: 'Cold-filtered · Fast absorption',
    tall: true,
  },
  'pre-ember': {
    bodyHex: '#B5451A',
    lidHex: '#2E140B',
    ringHex: '#FFD27A',
    labelBg: '#A63D15',
    labelInk: '#FFFFFF',
    labelMuted: '#F5D5C4',
    labelAccent: '#FFE09E',
    wordmark: 'PRE',
    subtitle: 'EXPLOSIVE ENERGY',
    serving: '12g (1 Scoop)',
    active: 'Citrulline Malate  6,000mg',
    servings: '30 Servings · 360g',
    calories: '15 kcal / 0g',
    note: '200mg natural caffeine · No crash',
  },
  'bcaa-aqua': {
    bodyHex: '#2A7DA8',
    lidHex: '#0C2F45',
    ringHex: '#C2F4FF',
    labelBg: '#226E96',
    labelInk: '#FFFFFF',
    labelMuted: '#D8F0FA',
    labelAccent: '#C9F6FF',
    wordmark: 'BCAA',
    subtitle: 'ELECTROLYTE RECOVERY',
    serving: '11g (1 Scoop)',
    active: 'Vegan BCAA 2:1:1  7,000mg',
    servings: '30 Servings · 330g',
    calories: '10 kcal / 0g',
    note: 'Sea electrolytes · Zero sugar',
  },
  'rest-lilac': {
    bodyHex: '#5F468D',
    lidHex: '#24123D',
    ringHex: '#EDE0FF',
    labelBg: '#533B7E',
    labelInk: '#FFFFFF',
    labelMuted: '#E6DCF7',
    labelAccent: '#F0E5FF',
    wordmark: 'CASEIN',
    subtitle: 'NIGHT RECOVERY',
    serving: '33g (1 Scoop)',
    active: 'Micellar Casein  24g',
    servings: '30 Servings · 990g',
    calories: '120 kcal / 1g',
    note: 'Slow 8-hour overnight release',
    tall: true,
  },
  'whey-ruby': {
    bodyHex: '#6E1E2E',
    lidHex: '#2E0A12',
    ringHex: '#FFD2D8',
    labelBg: '#661A29',
    labelInk: '#FDF2F4',
    labelMuted: '#E6BDC6',
    labelAccent: '#FFD2D8',
    wordmark: 'WHEY',
    subtitle: 'PURE BLEND',
    serving: '32g (1 Scoop)',
    active: 'Whey Isolate & Conc.  24g',
    servings: '30 Servings · 960g',
    calories: '125 kcal / 1.5g',
    note: '5.5g BCAAs · Rich cacao taste',
    tall: true,
  },
  'mass-gold': {
    bodyHex: '#A67A45',
    lidHex: '#3A240E',
    ringHex: '#FFE2A6',
    labelBg: '#F0E5D1',
    labelInk: '#3A240E',
    labelMuted: '#785B38',
    labelAccent: '#A66F24',
    wordmark: 'MASS',
    subtitle: 'CLEAN GAINER',
    serving: '150g (2 Scoops)',
    active: 'Protein / Clean Carbs  42g / 92g',
    servings: '16 Servings · 2.4kg',
    calories: '640 kcal / 4g',
    note: 'Whole oats · MCT healthy fats',
    tall: true,
  },
  'dusk-nitro': {
    bodyHex: '#1E2C54',
    lidHex: '#101830',
    ringHex: '#E5BE5C',
    labelBg: '#1C294F',
    labelInk: '#F4F6FB',
    labelMuted: '#B2BEE0',
    labelAccent: '#E5BE5C',
    wordmark: 'NITRO',
    subtitle: 'STIM-FREE PUMP',
    serving: '14g (1 Scoop)',
    active: 'Pump Matrix  8,000mg',
    servings: '30 Servings · 420g',
    calories: '15 kcal / 0g',
    note: 'Zero caffeine · Late-night safe',
  },
};

function buildLabelTexture(v: VariantConfig, maxAnisotropy = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 3072;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  ctx.fillStyle = v.labelBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle printed matte micro-grain
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < canvas.height; y += 8) {
    ctx.fillRect(0, y, canvas.width, 1);
  }

  // Wrapping top & bottom accent bands
  ctx.fillStyle = v.labelAccent;
  ctx.fillRect(0, 44, canvas.width, 14);
  ctx.fillRect(0, canvas.height - 58, canvas.width, 8);

  // ── FRONT FACE (u=0.5 -> x=1536) — framed compactly so 100% of text reads clearly! ──
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = v.labelMuted;
  ctx.font = '800 34px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('LEGACY FITNESS', 1536, 212);

  // Fit every wordmark comfortably inside the front curvature without wrapping/clipping
  const wmSize =
    v.wordmark.length >= 6
      ? 152
      : v.wordmark.length >= 5
        ? 178
        : v.wordmark.length >= 4
          ? 202
          : 236;
  ctx.fillStyle = v.labelInk;
  ctx.font = `900 ${wmSize}px "Barlow Condensed", "Archivo Black", Arial, sans-serif`;
  ctx.fillText(v.wordmark, 1536, 466);

  ctx.fillStyle = v.labelAccent;
  ctx.fillRect(1366, 594, 340, 8);

  ctx.fillStyle = v.labelAccent;
  ctx.font = '800 38px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText(v.subtitle, 1536, 668);

  ctx.fillStyle = v.labelMuted;
  ctx.font = '700 30px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText(v.servings.toUpperCase(), 1536, 792);

  // ── LEFT SIDE ──
  ctx.textAlign = 'left';
  ctx.fillStyle = v.labelAccent;
  ctx.font = '800 34px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('SUGGESTED USE', 290, 290);

  ctx.fillStyle = v.labelInk;
  ctx.font = '600 30px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('Mix 1 serving with cold water', 290, 360);
  ctx.fillText('daily around your workout.', 290, 410);
  ctx.fillText('Clean formula built for real', 290, 480);
  ctx.fillText('strength and recovery.', 290, 530);

  ctx.fillStyle = v.labelMuted;
  ctx.font = '700 28px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText(v.note, 290, 640);

  ctx.strokeStyle = v.labelMuted;
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 718, 348, 84);
  ctx.fillStyle = v.labelInk;
  ctx.font = '800 26px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('THIRD-PARTY TESTED', 322, 760);

  // ── BACK SUPPLEMENT FACTS PANEL ──
  ctx.strokeStyle = v.labelInk;
  ctx.lineWidth = 4;
  ctx.strokeRect(2220, 200, 616, 624);

  ctx.fillStyle = v.labelInk;
  ctx.font = '900 44px "Barlow Condensed", "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('SUPPLEMENT FACTS', 2260, 268);

  ctx.fillStyle = v.labelMuted;
  ctx.font = '700 28px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText(`Serving Size: ${v.serving}`, 2260, 326);
  ctx.fillText(v.servings, 2260, 364);

  ctx.fillStyle = v.labelInk;
  ctx.fillRect(2260, 398, 536, 9);

  ctx.font = '800 28px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText(v.active, 2260, 456);

  ctx.fillStyle = v.labelMuted;
  ctx.fillRect(2260, 492, 536, 3);

  ctx.fillStyle = v.labelInk;
  ctx.font = '700 28px "Schibsted Grotesk", Arial, sans-serif';
  ctx.fillText('Calories / Sugar', 2260, 548);
  ctx.textAlign = 'right';
  ctx.fillText(v.calories, 2796, 548);

  ctx.textAlign = 'left';
  ctx.fillStyle = v.labelMuted;
  ctx.fillRect(2260, 584, 536, 3);

  ctx.fillStyle = v.labelInk;
  ctx.fillText('Artificial Fillers', 2260, 638);
  ctx.textAlign = 'right';
  ctx.fillText('None (0%)', 2796, 638);

  // Clean barcode
  ctx.fillStyle = v.labelInk;
  let bx = 2260;
  const widths = [3, 6, 2, 4, 2, 7, 3, 2, 5, 3, 2, 6, 4, 2, 3, 5, 2, 4, 3, 6, 2, 5, 3, 4, 2, 3, 6, 2];
  for (let i = 0; i < widths.length; i++) {
    if (i % 2 === 0) ctx.fillRect(bx, 706, widths[i] * 3.15, 84);
    bx += widths[i] * 3.15 + 4.5;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ProductTub3DProps {
  variant: TubVariantKey;
  /** Scroll-driven 0..1 progress (used by Creatine section) */
  scrollProgress?: number;
  /** Direct free 3D drag/spin angles in radians (used by Protein section) */
  rotY?: number;
  rotX?: number;
  /** Subtle pointer hover tilt bias */
  tiltBias?: { x: number; y: number };
  /** Camera zoom distance (higher = sleeker smaller tub) */
  cameraZ?: number;
  /** Change this key to snap the tub straight back to front-facing logo (0°) */
  resetKey?: string | number;
}

export function ProductTub3D({
  variant,
  scrollProgress,
  rotY,
  rotX,
  tiltBias = { x: 0, y: 0 },
  cameraZ = 7.4,
  resetKey,
}: ProductTub3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number | undefined>(scrollProgress);
  const rotYRef = useRef<number | undefined>(rotY);
  const rotXRef = useRef<number | undefined>(rotX);
  const tiltRef = useRef(tiltBias);
  const variantRef = useRef<TubVariantKey>(variant);
  const snapFrontRef = useRef(false);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    rotYRef.current = rotY;
  }, [rotY]);

  useEffect(() => {
    rotXRef.current = rotX;
  }, [rotX]);

  useEffect(() => {
    tiltRef.current = tiltBias;
  }, [tiltBias]);

  useEffect(() => {
    if (resetKey !== undefined) {
      snapFrontRef.current = true;
    }
  }, [resetKey]);

  const matsRef = useRef<{
    body: THREE.MeshStandardMaterial;
    lid: THREE.MeshStandardMaterial;
    ring: THREE.MeshStandardMaterial;
    label: THREE.MeshStandardMaterial;
    tub: THREE.Group;
    maxAniso: number;
    texCache: Partial<Record<TubVariantKey, THREE.CanvasTexture>>;
  } | null>(null);

  useEffect(() => {
    variantRef.current = variant;
    const m = matsRef.current;
    if (!m) return;
    const v = VARIANTS[variant];
    if (!m.texCache[variant]) {
      m.texCache[variant] = buildLabelTexture(v, m.maxAniso);
    }
    m.body.color.set(v.bodyHex);
    m.lid.color.set(v.lidHex);
    m.ring.color.set(v.ringHex);
    m.label.map = m.texCache[variant] ?? null;
    m.label.needsUpdate = true;
    // Slight realistic height variation for taller protein tubs
    m.tub.scale.set(1, v.tall ? 1.09 : 1.0, 1);
  }, [variant]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    camera.position.set(0, 0.25, cameraZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 8);

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = roomEnv;

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe8edf2, 0.88);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(4.5, 5.2, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf1f5ff, 1.15);
    rimLight.position.set(-4.5, 2.5, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xfff6ee, 0.65);
    fillLight.position.set(-3.0, -1.5, 4.0);
    scene.add(fillLight);

    const texCache: Partial<Record<TubVariantKey, THREE.CanvasTexture>> = {};
    const initialV = VARIANTS[variantRef.current];
    texCache[variantRef.current] = buildLabelTexture(initialV, maxAniso);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: initialV.bodyHex,
      roughness: 0.44,
      metalness: 0.06,
    });

    const lidMat = new THREE.MeshStandardMaterial({
      color: initialV.lidHex,
      roughness: 0.34,
      metalness: 0.12,
    });

    const ringMat = new THREE.MeshStandardMaterial({
      color: initialV.ringHex,
      roughness: 0.22,
      metalness: 0.88,
    });

    // Matte printed vinyl label with low environment reflection so typography stays razor-sharp
    const labelMat = new THREE.MeshStandardMaterial({
      map: texCache[variantRef.current] ?? null,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.16,
    });

    // ── Composite Cylindrical Supplement Tub Group ──
    const tub = new THREE.Group();
    tub.scale.set(1, initialV.tall ? 1.09 : 1.0, 1);
    scene.add(tub);

    const bodyProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.25),
      new THREE.Vector2(0.92, -1.25),
      new THREE.Vector2(1.06, -1.21),
      new THREE.Vector2(1.13, -1.08),
      new THREE.Vector2(1.14, 0.56),
      new THREE.Vector2(1.10, 0.72),
      new THREE.Vector2(0.98, 0.82),
      new THREE.Vector2(0.98, 0.96),
      new THREE.Vector2(0.0, 0.96),
    ];
    const bodyGeo = new THREE.LatheGeometry(bodyProfile, 64);
    tub.add(new THREE.Mesh(bodyGeo, bodyMat));

    const labelGeo = new THREE.CylinderGeometry(1.148, 1.148, 1.56, 72, 1, true);
    // Rotate so u=0.5 front face points directly at +Z camera at rotY=0
    labelGeo.rotateY(Math.PI);
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.25;
    tub.add(labelMesh);

    const ringGeo = new THREE.TorusGeometry(1.095, 0.028, 20, 72);
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.72;
    tub.add(ringMesh);

    const lidGeo = new THREE.CylinderGeometry(1.11, 1.12, 0.44, 64);
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.position.y = 1.04;
    tub.add(lidMesh);

    const topDiscGeo = new THREE.CylinderGeometry(0.98, 1.04, 0.06, 64);
    const topDisc = new THREE.Mesh(topDiscGeo, lidMat);
    topDisc.position.y = 1.27;
    tub.add(topDisc);

    const topRingGeo = new THREE.TorusGeometry(0.92, 0.012, 12, 64);
    topRingGeo.rotateX(Math.PI / 2);
    const topRing = new THREE.Mesh(topRingGeo, ringMat);
    topRing.position.y = 1.305;
    tub.add(topRing);

    const ribCount = 72;
    const ribGeo = new THREE.BoxGeometry(0.036, 0.36, 0.038);
    const ribs = new THREE.InstancedMesh(ribGeo, lidMat, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.118, 1.04, Math.sin(a) * 1.118);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    tub.add(ribs);

    // Subtle soft ground shadow beneath the floating tub
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 256;
    shCanvas.height = 256;
    const sctx = shCanvas.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(128, 128, 10, 128, 128, 118);
      g.addColorStop(0, 'rgba(17, 19, 21, 0.22)');
      g.addColorStop(0.55, 'rgba(17, 19, 21, 0.08)');
      g.addColorStop(1, 'rgba(17, 19, 21, 0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 256, 256);
    }
    const shTex = new THREE.CanvasTexture(shCanvas);
    const shGeo = new THREE.PlaneGeometry(3.2, 1.2);
    shGeo.rotateX(-Math.PI / 2);
    const shMat = new THREE.MeshBasicMaterial({
      map: shTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shGeo, shMat);
    shadowDisc.position.set(0, -1.68, 0);
    scene.add(shadowDisc);

    matsRef.current = { body: bodyMat, lid: lidMat, ring: ringMat, label: labelMat, tub, maxAniso, texCache };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;
      if (w < 4 || h < 4) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    let currentRotY = 0;
    let currentRotX = 0.14;
    let currentRotZ = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (contextLost) return;
      const t = (now - startTime) * 0.001;

      let targetY = 0;
      let targetX = 0.12;
      let targetZ = 0;

      if (progressRef.current !== undefined) {
        // Scroll-driven mode (Creatine section): full smooth 360° Y spins + graceful up/down X & roll Z tilt
        const p = progressRef.current;
        targetY = p * Math.PI * 6 + tiltRef.current.x * 0.2;
        targetX = 0.1 + Math.sin(p * Math.PI * 4) * 0.36 + tiltRef.current.y * 0.1;
        targetZ = Math.sin(p * Math.PI * 3) * 0.1;
      } else {
        // Free interactive drag mode (Protein section): calm, silky, controlled 360° inspection
        targetY = (rotYRef.current ?? 0) + tiltRef.current.x * 0.12;
        targetX = (rotXRef.current ?? 0.1) + tiltRef.current.y * 0.08;
        targetZ = 0;
      }

      if (snapFrontRef.current) {
        snapFrontRef.current = false;
        currentRotY = 0;
        currentRotX = 0.08;
        currentRotZ = 0;
      }

      const damp = progressRef.current !== undefined ? 0.095 : 0.055;
      currentRotY += (targetY - currentRotY) * damp;
      currentRotX += (targetX - currentRotX) * damp;
      currentRotZ += (targetZ - currentRotZ) * damp;

      const bob = Math.sin(t * 0.85) * 0.024;
      tub.position.y = bob;
      tub.rotation.set(currentRotX, currentRotY, currentRotZ);

      shadowDisc.scale.setScalar(1 - bob * 0.35);
      shMat.opacity = 0.85 - bob * 0.5;

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      matsRef.current = null;

      bodyGeo.dispose();
      labelGeo.dispose();
      ringGeo.dispose();
      lidGeo.dispose();
      topDiscGeo.dispose();
      topRingGeo.dispose();
      ribGeo.dispose();
      shGeo.dispose();

      bodyMat.dispose();
      lidMat.dispose();
      ringMat.dispose();
      labelMat.dispose();
      shMat.dispose();

      Object.values(texCache).forEach((tex) => tex?.dispose());
      shTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cameraZ]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center"
      aria-hidden="true"
    />
  );
}

/** Backwards-compatible alias for Creatine section imports */
export const CreatineTub3D = ProductTub3D;
