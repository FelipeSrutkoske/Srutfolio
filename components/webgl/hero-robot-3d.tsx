"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const SPEECH_LINES = {
  pt: [
    "Olá! 👋",
    "Node.js, TypeScript, Go & Linux.",
    "Clique em qualquer projeto para ver os trade-offs.",
    "Já viu o go-vit? Roda direto no terminal.",
    "VehiGo: Nginx, 3 serviços, Redis 7 e Postgres.",
    "1 ano sustentando produção em MySQL e Oracle.",
    "Look4: binário nativo em Rust + GTK4 no GNOME.",
    "Disponível para vagas remotas (BR & Intl).",
    "Inglês B2 — pronto para times distribuídos.",
    "Curtiu? O currículo em PDF tá logo ali ←",
  ],
  en: [
    "Hey there! 👋",
    "Node.js, TypeScript, Go & Linux.",
    "Open any case study to inspect real trade-offs.",
    "Check out go-vit — single-binary Go TUI.",
    "VehiGo: Nginx, 3 services, Redis 7 & Postgres.",
    "1 year running production MySQL, Oracle & Linux.",
    "Look4: native Rust + GTK4 utility for GNOME.",
    "Open to remote roles worldwide.",
    "English B2 — ready for distributed teams.",
    "Want the short version? Resume PDF is right there ←",
  ],
};

/* ------------------------------------------------------------------ */
/* Rig dimensions                                                      */
/* ------------------------------------------------------------------ */

const GROUND_Y = -1.5;
const BODY_RADIUS = 0.9;
const BODY_CENTER_Y = GROUND_Y + BODY_RADIUS;

// Neck socket that rides on top of the rolling ball (never rolls itself)
const NECK_BOTTOM_Y = 0.808; // relative to the ball centre
const NECK_HEIGHT = 0.16;
const NECK_TOP_RADIUS = 0.33;
const NECK_BOTTOM_RADIUS = 0.37;

// Glass helmet (a dome cut open at the bottom, sitting on the neck collar)
const HELMET_RADIUS = 0.62;
const HELMET_SCALE: [number, number, number] = [1.08, 0.92, 1.0];
const HELMET_THETA = Math.PI * 0.8;
const HELMET_CUT_Y = Math.cos(HELMET_THETA) * HELMET_RADIUS * HELMET_SCALE[1];
const HELMET_CUT_RADIUS = Math.sin(HELMET_THETA) * HELMET_RADIUS;
// The head pivots at its base (the collar), so tilting never pulls it off the neck
const HEAD_BASE_Y = NECK_BOTTOM_Y + NECK_HEIGHT - 0.015;
const ORB_RADIUS = 0.555;

const UP = new THREE.Vector3(0, 1, 0);

/* ------------------------------------------------------------------ */
/* Face orb shader: fluid RGB glow + ring eyes + mouth                 */
/* ------------------------------------------------------------------ */

const faceVertexShader = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vNormalV;
  varying vec3 vViewPos;

  void main() {
    vObj = normalize(position);
    vNormalV = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const faceFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uGaze;
  uniform float uBlink;
  uniform float uHappy;
  uniform float uSpeaking;

  varying vec3 vObj;
  varying vec3 vNormalV;
  varying vec3 vViewPos;

  float sdRing(vec2 p, float r, float t) {
    return abs(length(p) - r) - t;
  }

  // Upper half ring "^" (happy eyes)
  float sdArcUp(vec2 p, float r, float t) {
    if (p.y >= 0.0) return abs(length(p) - r) - t;
    return length(vec2(abs(p.x) - r, p.y)) - t;
  }

  // Lower half ring "u" (smile)
  float sdArcDown(vec2 p, float r, float t) {
    if (p.y <= 0.0) return abs(length(p) - r) - t;
    return length(vec2(abs(p.x) - r, p.y)) - t;
  }

  float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  float sdEye(vec2 p) {
    p.x *= 1.06;
    float r = 0.15;
    float t = 0.026;
    float dOpen = sdRing(p, r, t);
    float dClosed = sdBox(p, vec2(r * 0.95, 0.0), t * 0.9);
    float d = mix(dOpen, dClosed, uBlink);
    float dHappy = sdArcUp(p + vec2(0.0, 0.045), r * 1.02, t * 1.1);
    return mix(d, dHappy, uHappy);
  }

  void main() {
    vec3 p = normalize(vObj);
    vec3 n = normalize(vNormalV);
    vec3 v = normalize(vViewPos);
    float facing = clamp(dot(n, v), 0.0, 1.0);

    // 1. Slow fluid RGB gradient (pink top -> orange -> lime -> mint bottom)
    float t = uTime * 0.32;
    vec2 q = p.xy * 1.7;
    q += 0.22 * vec2(sin(t + q.y * 2.1), cos(t * 1.27 + q.x * 1.9));
    q += 0.12 * vec2(sin(t * 0.7 - q.y * 3.3), cos(t * 0.9 + q.x * 2.7));
    float h = p.y * 0.5 + 0.5;
    h += 0.10 * sin(q.x * 1.9 + t) + 0.07 * cos(q.y * 2.6 - t * 1.4);

    vec3 mint   = vec3(0.36, 0.90, 0.62);
    vec3 lime   = vec3(0.80, 0.93, 0.36);
    vec3 orange = vec3(1.00, 0.62, 0.30);
    vec3 pink   = vec3(1.00, 0.38, 0.58);
    vec3 col = mix(mint, lime, smoothstep(0.05, 0.36, h));
    col = mix(col, orange, smoothstep(0.34, 0.6, h));
    col = mix(col, pink, smoothstep(0.58, 0.88, h));

    // Luminous core + soft milky haze toward the silhouette (inner glass scattering)
    col = mix(col, col * 1.08 + 0.07, pow(facing, 2.5) * 0.6);
    col = mix(col, vec3(1.0, 0.95, 0.96), pow(1.0 - facing, 2.4) * 0.5);

    // 2. Face coordinates on the front of the orb
    vec2 f = vec2(atan(p.x, p.z), asin(clamp(p.y, -1.0, 1.0)));
    float front = smoothstep(0.1, 0.45, p.z);

    vec2 gaze = uGaze;
    vec2 pL = f - (vec2(-0.32, 0.02) + gaze);
    vec2 pR = f - (vec2(0.32, 0.02) + gaze);
    float dEyes = min(sdEye(pL), sdEye(pR));
    float aaE = max(fwidth(dEyes), 0.002);
    float eyeMask = (1.0 - smoothstep(-aaE, aaE, dEyes)) * front;
    float eyeGlow = exp(-max(dEyes, 0.0) * 34.0) * front;

    // 3. Mouth: tiny equalizer while speaking, little smile when happy
    vec2 pm = f - (vec2(0.0, -0.32) + gaze * vec2(0.9, 0.8));
    float dMouth = 10.0;
    for (int i = -1; i <= 1; i++) {
      float fi = float(i);
      float wave = 0.5 + 0.5 * sin(uTime * 15.0 + fi * 1.9) * cos(uTime * 9.0 - fi * 1.1);
      float barH = 0.016 + wave * 0.055 * (1.0 - abs(fi) * 0.3);
      dMouth = min(dMouth, sdBox(pm - vec2(fi * 0.085, 0.0), vec2(0.024, barH), 0.024));
    }
    float dSmile = sdArcDown(pm - vec2(0.0, 0.05), 0.085, 0.02);
    float speakW = smoothstep(0.05, 0.6, uSpeaking);
    float smileW = uHappy * (1.0 - speakW);
    float aaM = 0.006;
    float mouthMask = max(
      (1.0 - smoothstep(-aaM, aaM, dMouth)) * speakW,
      (1.0 - smoothstep(-aaM, aaM, dSmile)) * smileW
    ) * front;
    float mouthGlow = (exp(-max(dMouth, 0.0) * 36.0) * speakW +
                       exp(-max(dSmile, 0.0) * 36.0) * smileW) * front;

    vec3 glowTint = vec3(1.0, 0.96, 0.9);
    col += glowTint * (eyeGlow * 0.38 + mouthGlow * 0.25);
    col = mix(col, vec3(1.0), clamp(eyeMask + mouthMask * 0.95, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Bright white fresnel rim for the glass helmet (the glowing outline of the reference)
const rimVertexShader = /* glsl */ `
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  void main() {
    vNormalV = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const rimFragmentShader = /* glsl */ `
  uniform float uStrength;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  void main() {
    float facing = abs(dot(normalize(vNormalV), normalize(vViewPos)));
    float edge = 1.0 - facing;
    float a = pow(edge, 3.2) * 0.95 + pow(edge, 1.3) * 0.08;
    // Top-left glossy streak
    vec3 n = normalize(vNormalV);
    float streak = smoothstep(0.78, 0.96, dot(n, normalize(vec3(-0.45, 0.62, 0.64))));
    a += streak * 0.32;
    gl_FragColor = vec4(vec3(1.0), clamp(a * uStrength, 0.0, 1.0));
  }
`;

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Deterministic PRNG so the speckle pattern is identical on every load. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Isotropic speckled-ceramic texture for the ball.
 * Speckles are sampled uniformly over the sphere and pre-stretched on the
 * equirectangular map, so there is no band, seam or "waist" in any orientation.
 */
function createBodyTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 2048;
  const h = 1024;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const ctx = albedoCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    ctx.fillStyle = "#F3F1EC";
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, w, h);

    const rand = mulberry32(20261121);

    // Very soft large-scale tonal mottling (uniform on the sphere)
    for (let i = 0; i < 260; i++) {
      const z = rand() * 2 - 1;
      const lat = Math.asin(z);
      const lon = rand() * Math.PI * 2;
      const x = (lon / (Math.PI * 2)) * w;
      const y = (0.5 - lat / Math.PI) * h;
      const r = 30 + rand() * 60;
      const stretch = 1 / Math.max(Math.cos(lat), 0.08);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      const tone = rand() > 0.5 ? "232,228,220" : "250,249,246";
      g.addColorStop(0, `rgba(${tone},0.35)`);
      g.addColorStop(1, `rgba(${tone},0)`);
      for (const ox of [-w, 0, w]) {
        ctx.save();
        ctx.translate(x + ox, y);
        ctx.scale(Math.min(stretch, 12), 1);
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }

    // Terrazzo speckles
    const speckleColors = [
      "#8E8B86",
      "#7A7772",
      "#5F5C58",
      "#A9A6A0",
      "#45423F",
      "#C99A1E", // rare mustard fleck ties into the site palette
    ];
    const count = 9000;
    for (let i = 0; i < count; i++) {
      const z = rand() * 2 - 1;
      const lat = Math.asin(z);
      const lon = rand() * Math.PI * 2;
      const x = (lon / (Math.PI * 2)) * w;
      const y = (0.5 - lat / Math.PI) * h;
      const big = rand() > 0.93;
      const r = big ? 1.8 + rand() * 1.6 : 0.6 + rand() * 1.3;
      const stretch = Math.min(1 / Math.max(Math.cos(lat), 0.02), 60);
      const pick = rand();
      const color =
        pick > 0.985
          ? speckleColors[5]
          : speckleColors[Math.floor(rand() * 5)];
      const rot = rand() * Math.PI;
      const aspect = 0.7 + rand() * 0.6;

      for (const ox of [-w, 0, w]) {
        const cx = x + ox;
        if (cx + r * stretch < 0 || cx - r * stretch > w) continue;
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(stretch, 1);
        ctx.rotate(rot);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.7 + rand() * 0.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * aspect, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (big) {
          bCtx.save();
          bCtx.translate(cx, y);
          bCtx.scale(stretch, 1);
          bCtx.fillStyle = "#6A6A6A";
          bCtx.beginPath();
          bCtx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
          bCtx.fill();
          bCtx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = 8;
  albedoMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.needsUpdate = true;

  return { albedoMap, bumpMap };
}

/**
 * Conformal spherical-cap ring on a sphere (facing +Z in local space),
 * used for the small flush details on the ball.
 */
function createSphereCapRingGeometry(
  sphereRadius: number,
  innerAngle: number,
  outerAngle: number,
  peakLift: number,
  baseLift = 0.002
): THREE.BufferGeometry {
  const rSegs = 10;
  const aSegs = 48;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= rSegs; i++) {
    const t = i / rSegs;
    const theta = innerAngle + (outerAngle - innerAngle) * t;
    const lift =
      innerAngle === 0
        ? Math.cos(t * Math.PI * 0.5) * peakLift
        : Math.sin(t * Math.PI) * peakLift;
    const r = sphereRadius + baseLift + lift;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let j = 0; j <= aSegs; j++) {
      const phi = (j / aSegs) * Math.PI * 2;
      positions.push(r * sinT * Math.cos(phi), r * sinT * Math.sin(phi), r * cosT);
    }
  }

  const stride = aSegs + 1;
  for (let i = 0; i < rSegs; i++) {
    for (let j = 0; j < aSegs; j++) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Soft ground contact shadow. */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, size * 0.5);
    grad.addColorStop(0, "rgba(14, 14, 13, 0.42)");
    grad.addColorStop(0.3, "rgba(14, 14, 13, 0.22)");
    grad.addColorStop(0.65, "rgba(14, 14, 13, 0.06)");
    grad.addColorStop(1, "rgba(14, 14, 13, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function HeroRobot3D() {
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLButtonElement>(null);

  const hopImpulseRef = useRef<number>(0);
  const happyImpulseRef = useRef<number>(0.4);
  const resetSpeakTimerRef = useRef<(() => void) | null>(null);
  const lineCountRef = useRef<number>(SPEECH_LINES.pt.length);

  const [webglAvailable] = useState<boolean>(() => detectWebGL());
  const [speechIndex, setSpeechIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(true);

  const lines = locale === "en" ? SPEECH_LINES.en : SPEECH_LINES.pt;

  useEffect(() => {
    lineCountRef.current = lines.length;
  }, [lines.length]);

  const handleManualInteract = () => {
    hopImpulseRef.current = 1.0;
    happyImpulseRef.current = 1.0;
    setSpeechIndex((prev) => (prev + 1) % lines.length);
    setIsSpeaking(true);
    resetSpeakTimerRef.current?.();
  };

  useEffect(() => {
    if (!webglAvailable) return;
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const initW = Math.max(container.clientWidth, 1);
    const initH = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.035
    ).texture;
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(33, initW / initH, 0.1, 100);
    camera.position.set(0, 0.24, 6.95);
    camera.lookAt(0, 0.02, 0);

    // Soft studio lighting (bright, low contrast like a product shot)
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.35);
    keyLight.position.set(3.2, 6.0, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 16.0;
    const sd = 3.4;
    keyLight.shadow.camera.left = -sd;
    keyLight.shadow.camera.right = sd;
    keyLight.shadow.camera.top = sd;
    keyLight.shadow.camera.bottom = -sd;
    keyLight.shadow.bias = -0.0012;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0xffe6b8, 0.7);
    rimLight.position.set(-4.2, 2.8, -3.2);
    scene.add(rimLight);

    const coolKicker = new THREE.DirectionalLight(0xe3ecff, 0.45);
    coolKicker.position.set(-3.0, -1.2, 2.8);
    scene.add(coolKicker);

    const fillLight = new THREE.HemisphereLight(0xffffff, 0xd9d4c8, 0.65);
    scene.add(fillLight);

    const disposables: Array<{ dispose: () => void }> = [];

    /* -------------------------- Materials -------------------------- */

    const { albedoMap, bumpMap } = createBodyTextures();
    albedoMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    disposables.push(albedoMap, bumpMap);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: albedoMap,
      bumpMap,
      bumpScale: 0.6,
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      sheen: 0.25,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xffffff),
      envMapIntensity: 1.0,
    });

    const whiteGlossMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6f5f1,
      roughness: 0.22,
      metalness: 0.0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.2,
    });

    const neckMat = new THREE.MeshPhysicalMaterial({
      color: 0xecebe6,
      roughness: 0.35,
      metalness: 0.0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });

    const greyMetalMat = new THREE.MeshStandardMaterial({
      color: 0xb9bbbf,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 1.3,
    });

    const graphiteMat = new THREE.MeshStandardMaterial({
      color: 0x2a2b2f,
      roughness: 0.5,
      metalness: 0.4,
    });

    const seamMat = new THREE.MeshStandardMaterial({
      color: 0xb8b5ae,
      roughness: 0.6,
      metalness: 0.0,
    });

    const mustardMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0a714,
      roughness: 0.25,
      metalness: 0.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
    });

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xffd36b,
      emissive: 0xf0b323,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.2,
      depthWrite: false,
    });

    const faceUniforms = {
      uTime: { value: 0 },
      uGaze: { value: new THREE.Vector2(0, 0) },
      uBlink: { value: 0 },
      uHappy: { value: 0.4 },
      uSpeaking: { value: 1.0 },
    };
    const faceMat = new THREE.ShaderMaterial({
      vertexShader: faceVertexShader,
      fragmentShader: faceFragmentShader,
      uniforms: faceUniforms,
    });

    const rimMat = new THREE.ShaderMaterial({
      vertexShader: rimVertexShader,
      fragmentShader: rimFragmentShader,
      uniforms: { uStrength: { value: 1.0 } },
      transparent: true,
      depthWrite: false,
    });

    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });

    disposables.push(
      bodyMat,
      whiteGlossMat,
      neckMat,
      greyMetalMat,
      graphiteMat,
      seamMat,
      mustardMat,
      ledMat,
      glassMat,
      faceMat,
      rimMat,
      shadowTex,
      shadowMat
    );

    /* ----------------------------- Rig ----------------------------- */
    // roamAnchor (x/z on the floor)
    //  ├─ shadow
    //  └─ rig (hop height)
    //      ├─ bodySquash (squash & stretch) └─ bodyRoll (true rolling) └─ ball + details
    //      └─ neckPivot (pivots around the ball centre, never rolls)
    //           └─ neck socket + headPivot (yaw/pitch/roll) └─ helmet

    const roamAnchor = new THREE.Group();
    scene.add(roamAnchor);

    const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0.12, GROUND_Y + 0.004, -0.05);
    shadowMesh.renderOrder = -1;
    roamAnchor.add(shadowMesh);
    disposables.push(shadowGeo);

    const rig = new THREE.Group();
    roamAnchor.add(rig);

    // ---- Rolling ball ----
    const bodySquash = new THREE.Group();
    bodySquash.position.y = BODY_CENTER_Y;
    rig.add(bodySquash);

    const bodyRoll = new THREE.Group();
    bodyRoll.rotation.set(0.35, -0.6, 0.12);
    bodySquash.add(bodyRoll);

    const bodyGeo = new THREE.SphereGeometry(BODY_RADIUS, 128, 96);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyRoll.add(bodyMesh);
    disposables.push(bodyGeo);

    // Small flush details scattered (no belt / waist), readable in any orientation
    const capGeos = {
      seamLarge: createSphereCapRingGeometry(BODY_RADIUS, 0.255, 0.263, 0.0, 0.0015),
      seamSmall: createSphereCapRingGeometry(BODY_RADIUS, 0.14, 0.147, 0.0, 0.0015),
      grilleHole: createSphereCapRingGeometry(BODY_RADIUS, 0.0, 0.016, 0.0, 0.0012),
      screw: createSphereCapRingGeometry(BODY_RADIUS, 0.0, 0.017, 0.006),
      badgeRing: createSphereCapRingGeometry(BODY_RADIUS, 0.07, 0.105, 0.012),
      badgeBase: createSphereCapRingGeometry(BODY_RADIUS, 0.0, 0.075, 0.004),
      led: createSphereCapRingGeometry(BODY_RADIUS, 0.0, 0.032, 0.014, 0.006),
      port: createSphereCapRingGeometry(BODY_RADIUS, 0.0, 0.06, 0.0, 0.0015),
    };
    Object.values(capGeos).forEach((g) => disposables.push(g));

    const placeOnBall = (
      dir: THREE.Vector3,
      build: (panel: THREE.Group) => void
    ) => {
      const panel = new THREE.Group();
      panel.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        dir.clone().normalize()
      );
      build(panel);
      bodyRoll.add(panel);
    };

    const offsetCap = (
      parent: THREE.Group,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      ax: number,
      ay: number
    ) => {
      const holder = new THREE.Group();
      holder.rotation.set(ax, ay, 0);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      holder.add(mesh);
      parent.add(holder);
    };

    // Speaker grille panel
    placeOnBall(new THREE.Vector3(0.25, 0.15, 1), (panel) => {
      offsetCap(panel, capGeos.seamLarge, seamMat, 0, 0);
      const step = 0.055;
      for (let row = -2; row <= 2; row++) {
        const cols = 5 - Math.abs(row);
        for (let c = 0; c < cols; c++) {
          const ox = (c - (cols - 1) / 2) * step;
          const oy = row * step * 0.87;
          offsetCap(panel, capGeos.grilleHole, graphiteMat, oy, ox);
        }
      }
    });

    // Mustard status badge with LED
    placeOnBall(new THREE.Vector3(-0.85, 0.3, -0.45), (panel) => {
      offsetCap(panel, capGeos.seamSmall, seamMat, 0, 0);
      offsetCap(panel, capGeos.badgeBase, graphiteMat, 0, 0);
      offsetCap(panel, capGeos.badgeRing, mustardMat, 0, 0);
      offsetCap(panel, capGeos.led, ledMat, 0, 0);
    });

    // Service hatch with 4 micro screws
    placeOnBall(new THREE.Vector3(0.7, -0.45, -0.55), (panel) => {
      offsetCap(panel, capGeos.seamLarge, seamMat, 0, 0);
      const s = 0.17;
      [
        [s, s],
        [-s, s],
        [s, -s],
        [-s, -s],
      ].forEach(([ax, ay]) => offsetCap(panel, capGeos.screw, greyMetalMat, ax, ay));
    });

    // Charging port + 3 screws triangle
    placeOnBall(new THREE.Vector3(-0.35, -0.75, 0.55), (panel) => {
      offsetCap(panel, capGeos.seamSmall, seamMat, 0, 0);
      offsetCap(panel, capGeos.port, graphiteMat, 0, 0);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        offsetCap(panel, capGeos.screw, greyMetalMat, Math.sin(a) * 0.22, Math.cos(a) * 0.22);
      }
    });

    // Tiny mustard pinstripe dot cluster (back-top)
    placeOnBall(new THREE.Vector3(0.2, 0.8, -0.6), (panel) => {
      offsetCap(panel, capGeos.seamSmall, seamMat, 0, 0);
      offsetCap(panel, capGeos.led, mustardMat, 0, 0);
    });

    // ---- Neck (rides on the ball, pivots around the ball centre) ----
    const neckPivot = new THREE.Group();
    neckPivot.position.y = BODY_CENTER_Y;
    rig.add(neckPivot);

    const neckGeo = new THREE.CylinderGeometry(
      NECK_TOP_RADIUS,
      NECK_BOTTOM_RADIUS,
      NECK_HEIGHT,
      64,
      1,
      true
    );
    const neckMesh = new THREE.Mesh(neckGeo, neckMat);
    neckMesh.position.y = NECK_BOTTOM_Y + NECK_HEIGHT / 2;
    neckMesh.castShadow = true;
    neckMesh.receiveShadow = true;
    neckPivot.add(neckMesh);

    // Soft grey contact ring where the socket meets the ball (separates the parts visually)
    const socketRingGeo = new THREE.TorusGeometry(NECK_BOTTOM_RADIUS - 0.005, 0.018, 16, 72);
    const socketRing = new THREE.Mesh(socketRingGeo, greyMetalMat);
    socketRing.rotation.x = Math.PI / 2;
    socketRing.position.y = NECK_BOTTOM_Y + 0.012;
    neckPivot.add(socketRing);

    // Thin graphite pinline around the neck (a rounded torus, so it never z-fights the shell)
    const NECK_BAND_T = 0.45;
    const neckBandRadius =
      NECK_BOTTOM_RADIUS + (NECK_TOP_RADIUS - NECK_BOTTOM_RADIUS) * NECK_BAND_T;
    const neckBandGeo = new THREE.TorusGeometry(neckBandRadius, 0.0085, 12, 96);
    const neckBand = new THREE.Mesh(neckBandGeo, graphiteMat);
    neckBand.rotation.x = Math.PI / 2;
    neckBand.position.y = NECK_BOTTOM_Y + NECK_HEIGHT * NECK_BAND_T;
    neckPivot.add(neckBand);
    disposables.push(neckGeo, socketRingGeo, neckBandGeo);

    // ---- Head ----
    // Ball-joint cap closing the top of the neck (visible only when the head tilts)
    const neckCapGeo = new THREE.SphereGeometry(
      NECK_TOP_RADIUS,
      48,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    );
    const neckCap = new THREE.Mesh(neckCapGeo, neckMat);
    neckCap.scale.y = 0.32;
    neckCap.position.y = NECK_BOTTOM_Y + NECK_HEIGHT;
    neckPivot.add(neckCap);
    disposables.push(neckCapGeo);

    const headPivot = new THREE.Group();
    headPivot.position.y = HEAD_BASE_Y;
    headPivot.rotation.order = "YXZ";
    neckPivot.add(headPivot);

    const headCenter = new THREE.Group();
    headCenter.position.y = -HELMET_CUT_Y;
    headPivot.add(headCenter);

    const helmet = new THREE.Group();
    helmet.scale.set(...HELMET_SCALE);
    headCenter.add(helmet);

    const orbGeo = new THREE.SphereGeometry(ORB_RADIUS, 96, 64);
    const orbMesh = new THREE.Mesh(orbGeo, faceMat);
    orbMesh.position.y = 0.01;
    helmet.add(orbMesh);

    const domeGeo = new THREE.SphereGeometry(
      HELMET_RADIUS,
      96,
      64,
      0,
      Math.PI * 2,
      0,
      HELMET_THETA
    );
    const domeMesh = new THREE.Mesh(domeGeo, glassMat);
    domeMesh.renderOrder = 2;
    domeMesh.castShadow = true;
    helmet.add(domeMesh);

    const rimMesh = new THREE.Mesh(domeGeo, rimMat);
    rimMesh.scale.setScalar(1.003);
    rimMesh.renderOrder = 3;
    helmet.add(rimMesh);

    // Glossy white collar at the base of the glass
    const collarGeo = new THREE.TorusGeometry(HELMET_CUT_RADIUS, 0.042, 24, 96);
    const collar = new THREE.Mesh(collarGeo, whiteGlossMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = Math.cos(HELMET_THETA) * HELMET_RADIUS;
    collar.castShadow = true;
    collar.receiveShadow = true;
    helmet.add(collar);

    // Collar floor plate (hides the bottom of the orb inside the socket)
    const plateGeo = new THREE.CircleGeometry(HELMET_CUT_RADIUS, 64);
    const plate = new THREE.Mesh(plateGeo, neckMat);
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = Math.cos(HELMET_THETA) * HELMET_RADIUS - 0.01;
    helmet.add(plate);
    disposables.push(orbGeo, domeGeo, collarGeo, plateGeo);

    // Little side "ears"
    const earBaseGeo = new THREE.CylinderGeometry(0.068, 0.076, 0.075, 40);
    const earCapGeo = new THREE.CylinderGeometry(0.048, 0.054, 0.032, 40);
    disposables.push(earBaseGeo, earCapGeo);
    const earY = 0.15;
    const ellX =
      HELMET_RADIUS *
      HELMET_SCALE[0] *
      Math.sqrt(1 - Math.pow(earY / (HELMET_RADIUS * HELMET_SCALE[1]), 2));
    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Group();
      const base = new THREE.Mesh(earBaseGeo, greyMetalMat);
      base.rotation.z = Math.PI / 2;
      base.castShadow = true;
      const cap = new THREE.Mesh(earCapGeo, whiteGlossMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = side * 0.045;
      ear.add(base, cap);
      ear.position.set(side * (ellX + 0.012), earY, -0.02);
      ear.rotation.z = -side * 0.12;
      headCenter.add(ear);
    });

    /* ------------------------ Behaviour state ----------------------- */

    type Mode = "speaking" | "anticipate" | "moving" | "celebrate";
    type IdleAction = "none" | "curious" | "wiggle";

    let mode: Mode = "speaking";
    let modeTimer = 3.4;

    let posX = 0;
    let posZ = 0;
    let velX = 0;
    let velZ = 0;
    let accX = 0;
    let accZ = 0;
    let targetX = 0;
    let targetZ = 0;
    let waypointStep = 0;
    let arrivals = 0;
    let clicks = 0;

    let prevRenderX = 0;
    let prevRenderZ = 0;

    // Pendulum neck lean (around the ball centre)
    let tiltX = 0;
    let tiltZ = 0;
    let tiltVX = 0;
    let tiltVZ = 0;
    // Head self-levelling lag
    let lagX = 0;
    let lagZ = 0;
    let lagVX = 0;
    let lagVZ = 0;

    // Hops & squash
    let hopY = 0;
    let hopVY = 0;
    let hopQueue = 0;
    let hopQueueStrength = 0;
    let hopDelay = -1;
    let squash = 0;
    let squashV = 0;

    // Head look
    let headYaw = 0;
    let headPitch = 0;
    let headRoll = 0;
    const gaze = new THREE.Vector2(0, 0);

    // Joy spin
    let spinT = -1;
    let spinPrev = 0;
    let spinAngle = 0;
    const SPIN_DURATION = 0.95;

    // Idle repertoire
    const idleCycle: IdleAction[] = ["curious", "wiggle", "none", "curious", "wiggle"];
    let idleIndex = 0;
    let idleAction: IdleAction = "none";
    let idleDelay = 1.2;
    let idleT = 0;
    let idleSide = 1;
    const IDLE_DURATION: Record<IdleAction, number> = {
      none: 0,
      curious: 2.2,
      wiggle: 1.3,
    };

    let speakingBlend = 1.0;
    let nextBlinkTime = 2.4;
    let blinkProgress = 0;

    const normalizedWaypoints: Array<[number, number]> = [
      [0.68, 0.14],
      [-0.64, -0.15],
      [0.22, 0.22],
      [-0.75, 0.1],
      [0.75, -0.12],
      [0.0, 0.0],
    ];

    const getMaxRoamX = () => {
      const vFov = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * camera.position.z * Math.tan(vFov / 2);
      const visibleWidth = visibleHeight * camera.aspect;
      return Math.max(0.25, Math.min(2.05, visibleWidth * 0.5 - 1.45));
    };

    const pickNextWaypoint = () => {
      const maxX = getMaxRoamX();
      const [nx, nz] =
        normalizedWaypoints[waypointStep % normalizedWaypoints.length];
      waypointStep += 1;
      targetX = nx * maxX;
      targetZ = nz;
    };

    const startIdle = (delay: number) => {
      idleAction = "none";
      idleDelay = delay;
      idleT = 0;
    };

    const triggerHop = (strength: number) => {
      if (hopY <= 0.001 && hopVY <= 0) {
        hopVY = 1.8 + 2.0 * strength;
        squashV -= 2.6 * strength;
      } else {
        hopQueue = Math.max(hopQueue, 1);
        hopQueueStrength = strength * 0.8;
      }
    };

    const startSpin = () => {
      if (spinT >= 0) return;
      spinT = 0;
      spinPrev = 0;
    };

    resetSpeakTimerRef.current = () => {
      mode = "speaking";
      modeTimer = 3.8;
      startIdle(1.4);
    };

    /* --------------------------- Input --------------------------- */

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let isVisible = true;
    const bubbleAnchorWorld = new THREE.Vector3();
    const rollAxis = new THREE.Vector3();

    const onWindowPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.48;
      const nx = (e.clientX - cx) / Math.max(window.innerWidth * 0.42, 260);
      const ny = (e.clientY - cy) / Math.max(window.innerHeight * 0.42, 240);
      targetPointer.x = clamp(nx, -1, 1);
      targetPointer.y = clamp(ny, -1, 1);
    };

    const onWindowLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
    document.addEventListener("mouseleave", onWindowLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        const maxX = getMaxRoamX();
        posX = clamp(posX, -maxX, maxX);
        targetX = clamp(targetX, -maxX, maxX);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const updateBubbleScreenPosition = () => {
      const bubble = bubbleRef.current;
      if (!bubble) return;
      headPivot.getWorldPosition(bubbleAnchorWorld);
      bubbleAnchorWorld.y += 1.28;
      bubbleAnchorWorld.project(camera);

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const rawX = (bubbleAnchorWorld.x * 0.5 + 0.5) * cw;
      const rawY = (-bubbleAnchorWorld.y * 0.5 + 0.5) * ch;

      const halfBubble = Math.min(bubble.offsetWidth * 0.5 || 110, cw * 0.45);
      const bubbleH = bubble.offsetHeight || 40;
      const clampedX = clamp(rawX, halfBubble + 12, cw - halfBubble - 12);
      const clampedY = clamp(rawY, bubbleH + 12, ch - 80);

      bubble.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
    };

    /* ------------------------- Frame loop ------------------------- */

    const renderFrame = (elapsed: number, rawDelta: number) => {
      const dt = Math.max(rawDelta, 1e-4);
      faceUniforms.uTime.value = elapsed;

      const smoothing = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 5.0);
      currentPointer.x += (targetPointer.x - currentPointer.x) * smoothing;
      currentPointer.y += (targetPointer.y - currentPointer.y) * smoothing;

      let danceX = 0;
      let squashTarget = 0;
      let curiousEnv = 0;
      let curiousLook = 0;

      if (!prefersReducedMotion) {
        // Click → hop (every 3rd click also spins with joy)
        if (hopImpulseRef.current > 0.05) {
          const strength = hopImpulseRef.current;
          hopImpulseRef.current = 0;
          clicks += 1;
          triggerHop(strength);
          if (clicks % 3 === 0) startSpin();
        }

        /* ---- Mode machine ---- */
        if (mode === "speaking") {
          modeTimer -= dt;

          // Idle repertoire while chatting
          if (idleAction === "none") {
            idleDelay -= dt;
            if (idleDelay <= 0 && idleDelay > -1) {
              idleAction = idleCycle[idleIndex % idleCycle.length];
              idleIndex += 1;
              idleT = 0;
              idleSide = idleIndex % 2 === 0 ? 1 : -1;
              if (idleAction === "wiggle") happyImpulseRef.current = Math.max(happyImpulseRef.current, 0.9);
              if (idleAction === "none") idleDelay = -2; // skip this round
            }
          } else {
            idleT += dt;
            const dur = IDLE_DURATION[idleAction];
            const p = clamp(idleT / dur, 0, 1);
            const env = Math.sin(Math.PI * p);
            if (idleAction === "curious") {
              curiousEnv = env;
              curiousLook = Math.sin(p * Math.PI * 2) * idleSide;
            } else if (idleAction === "wiggle") {
              danceX = Math.sin(p * Math.PI * 2 * 3) * 0.07 * env;
              squashTarget += Math.abs(Math.sin(p * Math.PI * 6)) * 0.03 * env;
            }
            if (p >= 1) {
              idleAction = "none";
              idleDelay = -2;
            }
          }

          if (modeTimer <= 0) {
            mode = "anticipate";
            modeTimer = 0.45;
            setIsSpeaking(false);
            pickNextWaypoint();
            idleAction = "none";
          }
        } else if (mode === "anticipate") {
          modeTimer -= dt;
          squashTarget += 0.075; // crouch, wind-up
          if (modeTimer <= 0) {
            mode = "moving";
            squashV -= 2.2; // spring off
          }
        } else if (mode === "celebrate") {
          modeTimer -= dt;
          if (modeTimer <= 0) {
            mode = "speaking";
            modeTimer = 3.0;
            startIdle(0.9);
          }
        }

        /* ---- Drive physics (accelerate / cruise / brake) ---- */
        let desX = 0;
        let desZ = 0;
        const dx = targetX - posX;
        const dz = targetZ - posZ;
        const dist = Math.hypot(dx, dz);
        if (mode === "moving" && dist > 1e-4) {
          const desiredSpeed = Math.min(1.75, dist * 2.3);
          desX = (dx / dist) * desiredSpeed;
          desZ = (dz / dist) * desiredSpeed;
        }
        accX = (desX - velX) * 5.0;
        accZ = (desZ - velZ) * 5.0;
        const accMag = Math.hypot(accX, accZ);
        const maxAcc = 3.8;
        if (accMag > maxAcc) {
          accX *= maxAcc / accMag;
          accZ *= maxAcc / accMag;
        }
        velX += accX * dt;
        velZ += accZ * dt;
        posX += velX * dt;
        posZ += velZ * dt;

        if (mode === "moving" && dist < 0.03 && Math.hypot(velX, velZ) < 0.07) {
          mode = "celebrate";
          arrivals += 1;
          happyImpulseRef.current = 1.0;
          if (arrivals % 2 === 1) {
            // Double hop
            triggerHop(0.72);
            hopQueue = 1;
            hopQueueStrength = 0.55;
            modeTimer = 1.0;
          } else {
            // Joy spin with a little hop
            startSpin();
            triggerHop(0.45);
            modeTimer = 1.05;
          }
          setSpeechIndex((prev) => (prev + 1) % lineCountRef.current);
          setIsSpeaking(true);
        }

        /* ---- Joy spin ---- */
        if (spinT >= 0) {
          spinT += dt / SPIN_DURATION;
          const p = Math.min(1, spinT);
          spinAngle = easeInOutCubic(p) * Math.PI * 2;
          bodyRoll.rotateOnWorldAxis(UP, spinAngle - spinPrev);
          spinPrev = spinAngle;
          happyImpulseRef.current = Math.max(happyImpulseRef.current, 0.85);
          if (p >= 1) {
            spinT = -1;
            spinAngle = 0;
            spinPrev = 0;
          }
        }

        /* ---- Hops ---- */
        if (hopDelay >= 0) {
          hopDelay -= dt;
          if (hopDelay < 0) triggerHop(hopQueueStrength);
        }
        if (hopY > 0 || hopVY > 0) {
          hopVY -= 18 * dt;
          hopY += hopVY * dt;
          squashTarget -= Math.min(Math.abs(hopVY) * 0.017, 0.075); // stretch in the air
          if (hopY <= 0) {
            const impact = -hopVY;
            hopY = 0;
            hopVY = 0;
            squashV += impact * 0.95;
            if (hopQueue > 0) {
              hopQueue -= 1;
              hopDelay = 0.07;
            }
          }
        }

        // Breathing & chatter bounce when parked
        if (mode === "speaking" || mode === "celebrate") {
          squashTarget += Math.sin(elapsed * 2.2) * 0.01;
          squashTarget += speakingBlend * Math.max(0, Math.sin(elapsed * 8.5)) * 0.008;
        }
      }

      /* ---- Squash & stretch spring ---- */
      squashV += (260 * (squashTarget - squash) - 15 * squashV) * dt;
      squash += squashV * dt;
      const sq = clamp(squash, -0.12, 0.16);
      bodySquash.scale.set(1 + sq * 0.55, 1 - sq, 1 + sq * 0.55);
      bodySquash.position.y = BODY_CENTER_Y - BODY_RADIUS * sq;
      neckPivot.position.y = BODY_CENTER_Y - 2 * BODY_RADIUS * sq;
      rig.position.y = hopY;

      /* ---- Placement + true rolling from the actual displacement ---- */
      const renderX = posX + danceX;
      const renderZ = posZ;
      const stepX = renderX - prevRenderX;
      const stepZ = renderZ - prevRenderZ;
      const stepDist = Math.hypot(stepX, stepZ);
      if (stepDist > 1e-5) {
        rollAxis.set(stepZ / stepDist, 0, -stepX / stepDist);
        bodyRoll.rotateOnWorldAxis(rollAxis, stepDist / BODY_RADIUS);
      }
      prevRenderX = renderX;
      prevRenderZ = renderZ;
      roamAnchor.position.set(renderX, 0, renderZ);

      /* ---- Neck pendulum (inertia: back on accel, forward on brake) ---- */
      const danceLean = -danceX * 2.2;
      const leanTX = clamp(-accX * 0.068 + velX * 0.05 + danceLean, -0.32, 0.32);
      const leanTZ = clamp(-accZ * 0.068 + velZ * 0.05, -0.25, 0.25);
      tiltVX += (72 * (leanTX - tiltX) - 6.2 * tiltVX) * dt;
      tiltVZ += (72 * (leanTZ - tiltZ) - 6.2 * tiltVZ) * dt;
      tiltX += tiltVX * dt;
      tiltZ += tiltVZ * dt;
      neckPivot.rotation.z = -tiltX;
      neckPivot.rotation.x = tiltZ;

      // Head partially self-levels with a little lag → overlapping wobble
      lagVX += (110 * (tiltX * 0.45 - lagX) - 9 * lagVX) * dt;
      lagVZ += (110 * (-tiltZ * 0.45 - lagZ) - 9 * lagVZ) * dt;
      lagX += lagVX * dt;
      lagZ += lagVZ * dt;

      /* ---- Head look ---- */
      const speed = Math.hypot(velX, velZ);
      let yawT = 0;
      let pitchT = 0;
      let rollT = 0;

      if (mode === "anticipate" || (mode === "moving" && speed > 0.05)) {
        const ddx = mode === "anticipate" ? targetX - posX : velX;
        const ddz = mode === "anticipate" ? targetZ - posZ : velZ;
        const dl = Math.hypot(ddx, ddz) || 1;
        yawT = clamp((ddx / dl) * 0.7, -0.7, 0.7) + currentPointer.x * 0.1;
        pitchT = 0.06 + (ddz / dl) * 0.05;
        rollT = 0;
        gaze.x += (clamp((ddx / dl) * 0.1, -0.1, 0.1) - gaze.x) * smoothing;
        gaze.y += (0 - gaze.y) * smoothing;
      } else {
        const pointerW = 1 - curiousEnv * 0.75;
        yawT = currentPointer.x * 0.55 * pointerW + curiousLook * 0.6 * curiousEnv;
        pitchT =
          currentPointer.y * 0.24 * pointerW -
          curiousEnv * 0.06 +
          speakingBlend * Math.sin(elapsed * 6.3) * 0.03;
        rollT =
          curiousEnv * 0.24 * idleSide +
          Math.sin(elapsed * 1.25) * 0.035 -
          currentPointer.x * 0.05;
        const gx = currentPointer.x * 0.09 * pointerW + curiousLook * 0.07 * curiousEnv;
        const gy = -currentPointer.y * 0.06 * pointerW + curiousEnv * 0.03;
        gaze.x += (gx - gaze.x) * smoothing;
        gaze.y += (gy - gaze.y) * smoothing;
      }

      const lookS = prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 7);
      headYaw += (yawT - headYaw) * lookS;
      headPitch += (pitchT - headPitch) * lookS;
      headRoll += (rollT - headRoll) * lookS;

      headPivot.rotation.y = headYaw + spinAngle;
      headPivot.rotation.x = headPitch + lagZ;
      headPivot.rotation.z = headRoll + lagX;

      /* ---- Shadow ---- */
      const lift = hopY;
      const sScale = clamp(1 - lift * 0.4 + sq * 0.3, 0.6, 1.15);
      shadowMesh.scale.set(sScale, sScale, 1);
      shadowMat.opacity = clamp(1 - lift * 0.7, 0.35, 1);

      /* ---- Face ---- */
      happyImpulseRef.current *= Math.exp(-dt * 1.1);
      const targetSpeak = mode === "speaking" || mode === "celebrate" ? 1.0 : 0.0;
      speakingBlend += (targetSpeak - speakingBlend) * smoothing;

      faceUniforms.uGaze.value.copy(gaze);
      faceUniforms.uHappy.value = smoothstep(0.12, 0.55, happyImpulseRef.current);
      faceUniforms.uSpeaking.value = speakingBlend;

      if (!prefersReducedMotion) {
        if (elapsed >= nextBlinkTime) {
          blinkProgress = 1;
          nextBlinkTime = elapsed + 2.6 + (Math.sin(elapsed * 7.3) + 1) * 1.2;
        }
        if (blinkProgress > 0) {
          blinkProgress = Math.max(0, blinkProgress - dt * 6.5);
          faceUniforms.uBlink.value = Math.sin(blinkProgress * Math.PI);
        } else {
          faceUniforms.uBlink.value = 0;
        }
      }

      renderer.render(scene, camera);
      updateBubbleScreenPosition();
    };

    if (prefersReducedMotion) {
      renderFrame(0.5, 0.016);
    } else {
      const animate = (timestamp?: number) => {
        rafId = requestAnimationFrame(animate);
        timer.update(timestamp);
        if (!isVisible) return;
        const delta = Math.min(timer.getDelta(), 0.05);
        renderFrame(timer.getElapsed(), delta);
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onWindowPointerMove);
      document.removeEventListener("mouseleave", onWindowLeave);
      resetSpeakTimerRef.current = null;
      timer.dispose();

      disposables.forEach((item) => item.dispose());
      envTexture.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable]);

  if (!webglAvailable) {
    return null;
  }

  return (
    <div className="relative h-full w-full overflow-visible">
      {/* Dynamic speech bubble tracking the roaming robot smoothly */}
      <button
        ref={bubbleRef}
        type="button"
        onClick={handleManualInteract}
        className={`absolute left-0 top-0 z-10 max-w-[260px] cursor-pointer whitespace-normal border border-ink bg-paper px-3.5 py-2 text-center font-mono text-xs font-medium leading-snug text-ink shadow-[3px_3px_0px_#0E0E0D] transition-opacity duration-300 hover:bg-mustard-soft ${
          isSpeaking ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <span>{lines[speechIndex]}</span>
        <span
          aria-hidden="true"
          className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-ink bg-paper"
        />
      </button>

      {/* Frameless WebGL canvas */}
      <div
        ref={containerRef}
        onClick={handleManualInteract}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleManualInteract();
          }
        }}
        aria-label={
          locale === "en"
            ? "Interactive roaming 3D robot — click to talk"
            : "Robô 3D interativo passeando pelo hero — clique para conversar"
        }
        className="h-full w-full cursor-pointer select-none focus-visible:outline-none"
      />
    </div>
  );
}
