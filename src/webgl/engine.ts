import {
  COLOR_DARK_HEX,
  COLOR_DARK_RGB,
  COLOR_LIGHT_HEX,
  COLOR_LIGHT_RGB,
  COLOR_PAGE_BG_RGB,
  FINALE_DESKTOP_SLOTS,
  FINALE_DRAW_ORDER,
  FINALE_STAY_PETALS,
  FINALE_UPRIGHT_SLOTS,
  RESTING_PETAL_LAYOUT,
  SLIDES,
} from './slides';
import {
  createBigRosePetalsTexture,
  createGiantWordTexture,
  createRibbonTexture,
  createSmallPetalsTexture,
  loadBouquetTextures,
  type UploadedTexture,
} from './textures';

export interface EngineCallbacks {
  onReady: () => void;
  onError?: (reason: string) => void;
  onSlideSwap: (index: number) => void;
  onHeroTextStyle: (state: HeroTextState) => void;
  onFinaleTextStyle: (state: FinaleTextState) => void;
  onScrollOffsets: (heroOffsetPx: number, finaleOffsetPx: number, navColorHex: string, navOpacity: number, scrolledAway: boolean) => void;
  onIntroLogoStyle: (opacity: number, visible: boolean) => void;
}

export interface HeroTextState {
  layerOpacity: number;
  labelOpacity: number;
  copyOpacity: number;
  linkOpacity: number;
  compOpacity: number;
  lineOffsetsPct: [number, number, number];
  textColorHex: string;
}

export interface FinaleTextState {
  h1Opacity: number;
  h1Y: number;
  h2Opacity: number;
  h2Y: number;
}

// Easing functions from brief
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const range01 = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const out3 = (t: number) => {
  const c = 1 - clamp01(t);
  return 1 - c * c * c;
};
const out5 = (t: number) => {
  const c = 1 - clamp01(t);
  return 1 - c * c * c * c * c;
};
const in2 = (t: number) => {
  const c = clamp01(t);
  return c * c;
};
const glide = (t: number) => {
  const c = clamp01(t);
  const k = 1 - Math.pow(c, 1.6);
  return 1 - k * k * k;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function coolTintOf(rgb: [number, number, number], isDark: boolean): [number, number, number] {
  if (isDark) return lerp3(rgb, [0.2, 0.16, 0.42], 0.22);
  return lerp3(rgb, [0.7, 0.77, 0.96], 0.42);
}

function rgbToCssHex(rgb: [number, number, number]): string {
  const to = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${to(rgb[0])}${to(rgb[1])}${to(rgb[2])}`;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function isWebGL2Available(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof WebGL2RenderingContext === 'undefined') return false;
  return true;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  if (gl.isContextLost()) {
    throw new Error('WebGL2 context was lost before shader compilation.');
  }
  const sh = gl.createShader(type);
  if (!sh) {
    throw new Error('Failed to create WebGL2 shader object.');
  }
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh)?.trim();
    gl.deleteShader(sh);
    const kind = type === gl.VERTEX_SHADER ? 'vertex' : 'fragment';
    throw new Error(
      `Shader compile error (${kind}): ${info || 'context lost or unsupported GPU driver'}`
    );
  }
  return sh;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  if (gl.isContextLost()) {
    throw new Error('WebGL2 context was lost before program creation.');
  }
  const p = gl.createProgram();
  if (!p) {
    throw new Error('Failed to create WebGL2 shader program.');
  }
  let vs: WebGLShader | null = null;
  let fs: WebGLShader | null = null;
  try {
    vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(p)?.trim();
      throw new Error(
        `Program link error: ${info || 'context lost or unsupported GPU driver'}`
      );
    }
    gl.detachShader(p, vs);
    gl.detachShader(p, fs);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return p;
  } catch (err) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    gl.deleteProgram(p);
    throw err;
  }
}

// --- GLSL Shaders ---

const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}`;

const BG_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform vec3 uColorA;
uniform float uDarkA;
uniform vec3 uColorB;
uniform float uDarkB;
uniform float uWipeActive;
uniform vec2 uWipeOrigin;
uniform float uWipeRadius;
uniform float uWipeRim;
uniform vec3 uRimColor;
uniform float uFinaleFloor;
uniform float uYOffset;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 shadeBg(vec3 base, float dark, vec2 uvPx) {
  vec2 n = uvPx / uRes;
  vec2 c = n - vec2(0.5, 0.42);
  c.x *= uRes.x / max(1.0, uRes.y);
  float d = length(c) / 0.85;
  float boost = 0.03 * (1.0 - smoothstep(0.0, 0.55, d));
  float vigStrength = mix(0.038, 0.11, dark);
  float vig = vigStrength * smoothstep(0.28, 1.12, d);
  vec3 col = base * (1.0 + boost - vig);
  return col;
}

void main() {
  // Top-down CSS pixel coordinates matching stage
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y - uYOffset);
  vec3 col = shadeBg(uColorA, uDarkA, px);

  if (uWipeActive > 0.5) {
    vec2 screenPx = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
    float dist = length(screenPx - uWipeOrigin);
    float inner = smoothstep(uWipeRadius + 2.0, uWipeRadius - 2.0, dist);
    float rim = smoothstep(uWipeRadius + uWipeRim, uWipeRadius, dist) * (1.0 - inner);
    vec3 colB = shadeBg(uColorB, uDarkB, px);
    col = mix(col, uRimColor, rim * 0.45);
    col = mix(col, colB, inner);
  }

  if (uFinaleFloor > 0.001) {
    vec2 n = px / uRes;
    float fd = length(vec2((n.x - 0.5) * 1.1, (n.y - 0.96) * 5.2));
    float floorShade = pow(clamp(1.0 - fd, 0.0, 1.0), 1.6) * 0.095 * uFinaleFloor;
    col = mix(col, vec3(0.32, 0.2, 0.24), floorShade);
  }

  // Half-level dither to prevent banding
  float noise = (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  fragColor = vec4(clamp(col + noise, 0.0, 1.0), 1.0);
}`;

const SHADOW_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec2 uRadius;
out vec2 vLocal;
void main() {
  vLocal = aPos;
  vec2 px = uCenter + aPos * uRadius;
  vec2 ndc = vec2(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vLocal;
out vec4 fragColor;
uniform vec3 uColor;
uniform float uAlpha;
void main() {
  float d = length(vLocal);
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 1.7) * uAlpha;
  fragColor = vec4(uColor * a, a);
}`;

const SPRITE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos; // 0..1 quad
uniform vec2 uRes;
uniform vec2 uPos;      // top-left pivot destination in CSS px
uniform vec2 uSize;     // width, height in CSS px
uniform vec2 uPivot;    // normalized 0..1 inside sprite
uniform float uRot;     // radians
uniform float uScale;
out vec2 vUv;
void main() {
  vUv = aPos;
  vec2 local = (aPos - uPivot) * uSize * uScale;
  float c = cos(uRot);
  float s = sin(uRot);
  vec2 rot = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 px = uPos + rot;
  vec2 ndc = vec2(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

const SPRITE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTex;
uniform float uAlpha;
uniform float uBlur;
uniform float uSharp;
void main() {
  vec4 center = texture(uTex, vUv);
  if (uBlur <= 0.0004) {
    if (uSharp > 0.001 && center.a > 0.02) {
      vec2 t = vec2(0.00065, 0.00052);
      vec4 blur = (
        texture(uTex, vUv + vec2(t.x, 0.0)) +
        texture(uTex, vUv - vec2(t.x, 0.0)) +
        texture(uTex, vUv + vec2(0.0, t.y)) +
        texture(uTex, vUv - vec2(0.0, t.y))
      ) * 0.25;
      vec3 crisp = center.rgb + (center.rgb - blur.rgb) * uSharp;
      center.rgb = clamp(crisp, 0.0, center.a);
    }
    fragColor = center * uAlpha;
    return;
  }

  // Smooth 12-tap circular Poisson bokeh blur
  vec2 b = vec2(uBlur, uBlur * 0.8);
  vec4 sum = center * 0.20;
  sum += texture(uTex, vUv + vec2(0.326, -0.406) * b) * 0.075;
  sum += texture(uTex, vUv + vec2(-0.840, -0.074) * b) * 0.075;
  sum += texture(uTex, vUv + vec2(-0.696, 0.457) * b) * 0.075;
  sum += texture(uTex, vUv + vec2(-0.203, 0.621) * b) * 0.075;
  sum += texture(uTex, vUv + vec2(0.962, -0.195) * b) * 0.065;
  sum += texture(uTex, vUv + vec2(0.473, -0.480) * b) * 0.065;
  sum += texture(uTex, vUv + vec2(0.519, 0.767) * b) * 0.065;
  sum += texture(uTex, vUv + vec2(0.185, -0.893) * b) * 0.065;
  sum += texture(uTex, vUv + vec2(-0.322, -0.933) * b) * 0.060;
  sum += texture(uTex, vUv + vec2(-0.792, -0.598) * b) * 0.060;
  sum += texture(uTex, vUv + vec2(0.896, 0.412) * b) * 0.060;
  sum += texture(uTex, vUv + vec2(-0.410, 0.905) * b) * 0.060;
  fragColor = sum * uAlpha;
}`;

const RAYS_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uAngle;
uniform float uAlpha;
void main() {
  vec2 screenPx = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec2 d = screenPx - uCenter;
  float r = length(d) / (min(uRes.x, uRes.y) * 0.78);
  float ang = atan(d.y, d.x) + uAngle;
  float wave = pow(max(0.0, cos(ang * 16.0) * 0.5 + 0.5), 2.4);
  float falloff = smoothstep(0.0, 0.18, r) * (1.0 - smoothstep(0.45, 1.05, r));
  float a = wave * falloff * uAlpha;
  vec3 col = vec3(0.95, 0.9, 1.0);
  fragColor = vec4(col * a, a);
}`;

// Instanced 8x8 bent petal surface shader
const PETAL_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aGrid;       // 0..1 mesh vertex

// Per-instance attributes (stride = 16 floats packed across 4 vec4s)
layout(location = 1) in vec4 iPosSizeRot; // x, y (px), size (px), rotZ (rad)
layout(location = 2) in vec4 iTiltBend;   // rx, ry, bend, alpha
layout(location = 3) in vec4 iUvRect;     // u0, v0, du, dv
layout(location = 4) in vec4 iExtra;      // hingeBase (0/1), blur, shadeBase, zBias

uniform vec2 uRes;
out vec2 vUv;
out float vLight;
out float vAlpha;
out float vBlur;
out float vShadeBase;
out float vCoordY;

void main() {
  float x = aGrid.x - 0.5;
  float hinge = iExtra.x;
  float y = hinge > 0.5 ? (aGrid.y - 1.0) : (aGrid.y - 0.5);

  float sz = iPosSizeRot.z;
  float bend = iTiltBend.z;

  // Bend curve across surface
  float bx = x * sz;
  float by = y * sz;
  float bz = (x * x * 0.45 + (y * y) * 0.35) * bend * sz;

  // Approximate surface normal for upper-left shading
  float nx = -0.9 * x * bend;
  float ny = -0.7 * y * bend;
  vec3 n = normalize(vec3(nx, ny, 1.0));

  // Rotate X, Y, Z
  float rx = iTiltBend.x;
  float ry = iTiltBend.y;
  float rz = iPosSizeRot.w;

  float cx = cos(rx), sx = sin(rx);
  float cy = cos(ry), sy = sin(ry);
  float cz = cos(rz), szr = sin(rz);

  vec3 p = vec3(bx, by, bz);
  // Rx
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  n = vec3(n.x, n.y * cx - n.z * sx, n.y * sx + n.z * cx);
  // Ry
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  n = vec3(n.x * cy + n.z * sy, n.y, -n.x * sy + n.z * cy);
  // Rz
  p = vec3(p.x * cz - p.y * szr, p.x * szr + p.y * cz, p.z);
  n = vec3(n.x * cz - n.y * szr, n.x * szr + n.y * cz, n.z);

  float persp = 1.0 / max(0.35, 1.0 - (p.z + iExtra.w) / 1800.0);
  vec2 px = iPosSizeRot.xy + p.xy * persp;

  vec2 ndc = vec2(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);

  vUv = iUvRect.xy + aGrid * iUvRect.zw;
  vec3 lightDir = normalize(vec3(-0.55, -0.55, 0.65));
  float ndl = max(0.0, dot(normalize(n), lightDir));
  vLight = 0.90 + 0.16 * ndl;
  vAlpha = iTiltBend.w;
  vBlur = iExtra.y;
  vShadeBase = iExtra.z;
  vCoordY = aGrid.y;
}`;

const PETAL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vLight;
in float vAlpha;
in float vBlur;
in float vShadeBase;
in float vCoordY;
out vec4 fragColor;
uniform sampler2D uTex;
void main() {
  vec4 c = texture(uTex, vUv);
  if (vBlur > 0.0008) {
    vec2 o = vec2(vBlur);
    c = c * 0.30
      + texture(uTex, vUv + vec2(o.x, 0.0)) * 0.14
      + texture(uTex, vUv - vec2(o.x, 0.0)) * 0.14
      + texture(uTex, vUv + vec2(0.0, o.y)) * 0.14
      + texture(uTex, vUv - vec2(0.0, o.y)) * 0.14
      + texture(uTex, vUv + o * 0.7) * 0.035
      + texture(uTex, vUv - o * 0.7) * 0.035
      + texture(uTex, vUv + vec2(o.x, -o.y) * 0.7) * 0.035
      + texture(uTex, vUv + vec2(-o.x, o.y) * 0.7) * 0.035;
  }
  float baseShade = mix(1.0, mix(1.0, 0.70, smoothstep(0.55, 1.0, vCoordY)), vShadeBase);
  // Subtle translucent subsurface glow toward thin sunlit petal tips
  float translucency = 1.0 + (1.0 - vCoordY) * 0.06;
  c.rgb *= vLight * baseShade * translucency;
  fragColor = c * vAlpha;
}`;

const RIBBON_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;  // x, y in CSS px
layout(location = 1) in vec2 aUv;   // u along ribbon, v across 0..1
layout(location = 2) in float aShade;
layout(location = 3) in float aMask; // smooth visibility weight
uniform vec2 uRes;
out vec2 vUv;
out float vShade;
out float vMask;
void main() {
  vUv = aUv;
  vShade = aShade;
  vMask = aMask;
  vec2 ndc = vec2(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

const RIBBON_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vShade;
in float vMask;
out vec4 fragColor;
uniform sampler2D uKnit;
uniform vec3 uColor;
uniform float uAlpha;
void main() {
  if (vMask < 0.004) discard;
  vec3 k = texture(uKnit, vec2(vUv.x * 9.0, vUv.y * 0.9)).rgb;
  float edge = 1.0 - 0.22 * pow(abs(vUv.y - 0.5) * 2.0, 2.3);
  float sheen = 0.90 + 0.22 * pow(sin(vUv.y * 3.14159), 1.6);
  float spec = 0.14 * pow(max(0.0, vShade - 0.65) / 0.45, 2.2);
  vec3 col = uColor * (k * 1.1) * edge * sheen * vShade + vec3(1.0, 0.97, 0.94) * spec;
  float a = uAlpha * vMask;
  fragColor = vec4(col * a, a);
}`;

interface PetalInstance {
  x: number;
  y: number;
  size: number;
  rz: number;
  rx: number;
  ry: number;
  bend: number;
  alpha: number;
  cell: number;
  hinge: number;
  blur: number;
  shadeBase: number;
  zBias: number;
}

const RIBBON_SEGS = 260;

export class SunfloraWebGLEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private cb: EngineCallbacks;

  private rafId = 0;
  private disposed = false;
  private ready = false;
  private reducedMotion = false;

  // Dimensions
  private width = 1440;
  private height = 900;
  private u = 1;
  private upright = false;
  private dpr = 1;
  private quality = 1;
  private frameTimes: number[] = [];

  // GL programs & VAOs
  private progBg!: WebGLProgram;
  private progShadow!: WebGLProgram;
  private progSprite!: WebGLProgram;
  private progRays!: WebGLProgram;
  private progPetal!: WebGLProgram;
  private progRibbon!: WebGLProgram;

  private vaoQuad: WebGLVertexArrayObject | null = null;
  private quadBuf: WebGLBuffer | null = null;
  private vaoEmpty: WebGLVertexArrayObject | null = null;
  private vaoPetal: WebGLVertexArrayObject | null = null;
  private petalMeshBuf: WebGLBuffer | null = null;
  private petalInstanceBuf: WebGLBuffer | null = null;
  private petalVertCount = 0;
  private maxPetalInstances = 160;
  private petalData = new Float32Array(160 * 16);

  private vaoRibbon: WebGLVertexArrayObject | null = null;
  private ribbonVbo: WebGLBuffer | null = null;
  private ribbonData = new Float32Array((RIBBON_SEGS + 1) * 2 * 6);

  // Intro offscreen FBO (full res)
  private introFbo: WebGLFramebuffer | null = null;
  private introTex: WebGLTexture | null = null;
  private introW = 0;
  private introH = 0;

  // Textures
  private bouquetTex: UploadedTexture[] = [];
  private wordTex: UploadedTexture[] = [];
  private smallPetalsTex: UploadedTexture | null = null;
  private bigPetalsTex: UploadedTexture | null = null;
  private knitTex: UploadedTexture | null = null;

  private contextLostHandler: ((e: Event) => void) | null = null;
  private contextRestoredHandler: (() => void) | null = null;

  // Random seeds
  private restingJitter: { dx: number; dy: number; phase: number; tilt: number }[][] = [];
  private introLooseSeeds: { ang: number; speed: number; rz: number; rx: number; ry: number; cell: number; size: number }[] = [];
  private breezeSeeds: { yBase: number; amp: number; freq: number; size: number; dur: number; rz: number; rx: number; ry: number }[] = [];

  // State machine
  private clock = 0;
  private lastTs = 0;
  private introActive = true;
  private introElapsed = 0;
  private readonly INTRO_DURATION = 2.7;

  private currentIdx = 0;
  private nextIdx = 0;
  private transActive = false;
  private transElapsed = 0;
  private transDir: 1 | -1 = 1;
  private transSwapped = false;
  private readonly TRANS_DURATION = 1.7;
  private queuedDir: 1 | -1 | null = null;
  private settleElapsed = 0;
  private isDragging = false;

  // Critically damped scroll spring
  private rawScrollY = 0;
  private smoothScrollY = 0;
  private scrollVel = 0;
  private glideActive = false;
  private glideStart = 0;
  private glideTarget = 0;
  private glideElapsed = 0;
  private glideDuration = 1.6;

  constructor(canvas: HTMLCanvasElement, cb: EngineCallbacks, initialSlide = 0) {
    this.canvas = canvas;
    this.cb = cb;
    const clampedStart = ((initialSlide % SLIDES.length) + SLIDES.length) % SLIDES.length;
    this.currentIdx = clampedStart;
    this.nextIdx = clampedStart;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.reducedMotion) this.introActive = false;

    if (!isWebGL2Available()) {
      throw new Error('WebGL2 is unavailable in this browser.');
    }

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'default',
        premultipliedAlpha: true,
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      gl = null;
    }
    if (!gl || gl.isContextLost()) {
      throw new Error('WebGL2 context could not be initialized.');
    }
    this.gl = gl;

    this.contextLostHandler = (e: Event) => {
      e.preventDefault();
      this.ready = false;
      cancelAnimationFrame(this.rafId);
      this.cb.onError?.('WebGL2 context lost.');
    };
    this.contextRestoredHandler = () => {
      if (!this.disposed) {
        this.cb.onError?.('WebGL2 context was reset.');
      }
    };
    canvas.addEventListener('webglcontextlost', this.contextLostHandler, false);
    canvas.addEventListener('webglcontextrestored', this.contextRestoredHandler, false);

    // Seed deterministic jitter
    const rng = seededRandom(20261223);
    for (let s = 0; s < SLIDES.length; s++) {
      const list = [];
      for (let i = 0; i < 5; i++) {
        list.push({
          dx: (rng() * 2 - 1) * 0.015,
          dy: (rng() * 2 - 1) * 0.025,
          phase: rng() * Math.PI * 2,
          tilt: (rng() * 2 - 1) * 0.35,
        });
      }
      this.restingJitter.push(list);
    }
    for (let i = 0; i < 17; i++) {
      this.introLooseSeeds.push({
        ang: (i / 17) * Math.PI * 2 + (rng() - 0.5) * 0.25,
        speed: 0.85 + rng() * 0.45,
        rz: rng() * Math.PI * 2,
        rx: (rng() - 0.5) * 1.1,
        ry: (rng() - 0.5) * 1.1,
        cell: i % 4,
        size: 38 + rng() * 22,
      });
    }
    for (let i = 0; i < 9; i++) {
      this.breezeSeeds.push({
        yBase: 0.16 + rng() * 0.68,
        amp: 14 + rng() * 28,
        freq: 2.2 + rng() * 1.8,
        size: 46 + rng() * 40,
        dur: 0.75 + rng() * 0.3,
        rz: rng() * Math.PI * 2,
        rx: (rng() - 0.5) * 1.2,
        ry: (rng() - 0.5) * 1.2,
      });
    }

    try {
      // Compile programs
      this.progBg = createProgram(gl, FULLSCREEN_VS, BG_FS);
      this.progShadow = createProgram(gl, SHADOW_VS, SHADOW_FS);
      this.progSprite = createProgram(gl, SPRITE_VS, SPRITE_FS);
      this.progRays = createProgram(gl, FULLSCREEN_VS, RAYS_FS);
      this.progPetal = createProgram(gl, PETAL_VS, PETAL_FS);
      this.progRibbon = createProgram(gl, RIBBON_VS, RIBBON_FS);

      this.vaoEmpty = gl.createVertexArray();

      // Unit quad 0..1
      this.vaoQuad = gl.createVertexArray();
      gl.bindVertexArray(this.vaoQuad);
      this.quadBuf = gl.createBuffer();
      if (!this.vaoEmpty || !this.vaoQuad || !this.quadBuf) {
        throw new Error('Failed to allocate base WebGL2 geometry.');
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
        gl.STATIC_DRAW
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      // Build silky 12x12 curved bent petal mesh
      this.vaoPetal = gl.createVertexArray();
      gl.bindVertexArray(this.vaoPetal);
      const gridN = 12;
      const verts: number[] = [];
      for (let y = 0; y < gridN; y++) {
        for (let x = 0; x < gridN; x++) {
          const u0 = x / gridN;
          const v0 = y / gridN;
          const u1 = (x + 1) / gridN;
          const v1 = (y + 1) / gridN;
          verts.push(u0, v0, u1, v0, u0, v1, u0, v1, u1, v0, u1, v1);
        }
      }
      this.petalVertCount = verts.length / 2;
      this.petalMeshBuf = gl.createBuffer();
      this.petalInstanceBuf = gl.createBuffer();
      if (!this.vaoPetal || !this.petalMeshBuf || !this.petalInstanceBuf) {
        throw new Error('Failed to allocate WebGL2 petal buffers.');
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.petalMeshBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.petalInstanceBuf);
      gl.bufferData(gl.ARRAY_BUFFER, this.petalData.byteLength, gl.DYNAMIC_DRAW);
      const stride = 16 * 4;
      for (let a = 0; a < 4; a++) {
        gl.enableVertexAttribArray(1 + a);
        gl.vertexAttribPointer(1 + a, 4, gl.FLOAT, false, stride, a * 16);
        gl.vertexAttribDivisor(1 + a, 1);
      }
      gl.bindVertexArray(null);

      // Ribbon VAO
      this.vaoRibbon = gl.createVertexArray();
      this.ribbonVbo = gl.createBuffer();
      if (!this.vaoRibbon || !this.ribbonVbo) {
        throw new Error('Failed to allocate WebGL2 ribbon buffers.');
      }
      gl.bindVertexArray(this.vaoRibbon);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonVbo);
      gl.bufferData(gl.ARRAY_BUFFER, this.ribbonData.byteLength, gl.DYNAMIC_DRAW);
      const rStride = 6 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, rStride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, rStride, 8);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, rStride, 16);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 1, gl.FLOAT, false, rStride, 20);
      gl.bindVertexArray(null);

      // Intro FBO
      this.introFbo = gl.createFramebuffer();
      this.introTex = gl.createTexture();
      if (!this.introFbo || !this.introTex) {
        throw new Error('Failed to allocate WebGL2 intro framebuffer.');
      }
      gl.bindTexture(gl.TEXTURE_2D, this.introTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      // Fill canvas warm cream immediately
      gl.clearColor(COLOR_PAGE_BG_RGB[0], COLOR_PAGE_BG_RGB[1], COLOR_PAGE_BG_RGB[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } catch (err) {
      this.dispose();
      throw err;
    }
  }

  public async init(): Promise<void> {
    // Load fonts first so giant words render crisp in Newsreader
    try {
      await document.fonts.ready;
    } catch {
      // proceed
    }

    const [bouquets] = await Promise.all([loadBouquetTextures(this.gl, SLIDES)]);
    if (this.disposed) return;

    this.bouquetTex = bouquets;
    this.smallPetalsTex = createSmallPetalsTexture(this.gl);
    this.bigPetalsTex = createBigRosePetalsTexture(this.gl);
    this.knitTex = createRibbonTexture(this.gl);
    this.wordTex = SLIDES.map((s) =>
      createGiantWordTexture(
        this.gl,
        s.giantWord,
        s.dark ? COLOR_LIGHT_HEX : COLOR_DARK_HEX,
        s.dark ? 0.2 : 0.1
      )
    );

    // Warm up draws once off-clock so nothing stalls mid-transition
    this.resize(this.canvas.clientWidth || window.innerWidth, this.canvas.clientHeight || window.innerHeight);
    this.rawScrollY = window.scrollY;
    this.smoothScrollY = window.scrollY;

    this.ready = true;
    this.cb.onReady();
    this.cb.onSlideSwap(this.currentIdx);

    // Pre-draw intro buffer & frame 0
    this.renderFrame(0.016);
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public resize(w: number, h: number): void {
    const cw = Math.max(1, Math.round(w));
    const ch = Math.max(1, Math.round(h));
    this.width = cw;
    this.height = ch;
    this.upright = cw / ch < 0.9;
    this.u = this.upright
      ? Math.min(cw / 390, ch / 844)
      : Math.min(cw / 1440, ch / 900);
    document.documentElement.style.setProperty('--u', `${this.u}px`);

    this.dpr = Math.min(2, window.devicePixelRatio || 1) * this.quality;
    const pw = Math.max(1, Math.round(cw * this.dpr));
    const ph = Math.max(1, Math.round(ch * this.dpr));
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }

    // Resize intro framebuffer at full 100% HD resolution for tack-sharp blooming rose
    const iw = pw;
    const ih = ph;
    if ((this.introW !== iw || this.introH !== ih) && this.introTex && this.introFbo && !this.gl.isContextLost()) {
      this.introW = iw;
      this.introH = ih;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.introTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, iw, ih, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.introFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.introTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    if (!this.ready) {
      this.gl.viewport(0, 0, pw, ph);
      this.gl.clearColor(COLOR_PAGE_BG_RGB[0], COLOR_PAGE_BG_RGB[1], COLOR_PAGE_BG_RGB[2], 1);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    }
  }

  public setScroll(y: number): void {
    this.rawScrollY = y;
    if (this.reducedMotion) {
      this.smoothScrollY = y;
      this.scrollVel = 0;
    }
  }

  public cancelGlide(): void {
    this.glideActive = false;
  }

  public glideTo(target: 'top' | 'finale'): void {
    const track = document.querySelector('.main-scroll-track') as HTMLElement | null;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const finaleScroll = track
      ? Math.min(maxScroll, Math.max(0, track.offsetHeight - window.innerHeight))
      : maxScroll;
    const dest = target === 'top' ? 0 : finaleScroll;
    if (this.reducedMotion) {
      window.scrollTo(0, dest);
      return;
    }
    this.glideActive = true;
    this.glideStart = window.scrollY;
    this.glideTarget = dest;
    this.glideElapsed = 0;
    this.glideDuration = target === 'top' ? 1.6 : 6.5;
  }

  public setDragging(dragging: boolean): void {
    this.isDragging = dragging;
  }

  public stepSlide(dir: 1 | -1): void {
    if (!this.ready || this.introActive) return;
    if (this.reducedMotion) {
      this.currentIdx = (this.currentIdx + dir + SLIDES.length) % SLIDES.length;
      this.nextIdx = this.currentIdx;
      this.cb.onSlideSwap(this.currentIdx);
      return;
    }
    if (this.transActive) {
      this.queuedDir = dir;
      return;
    }
    this.startTransition(dir);
  }

  public goToSlide(targetIdx: number): void {
    if (!this.ready || this.introActive) return;
    const clamped = ((targetIdx % SLIDES.length) + SLIDES.length) % SLIDES.length;
    if (clamped === this.currentIdx && !this.transActive) return;
    if (this.reducedMotion) {
      this.currentIdx = clamped;
      this.nextIdx = clamped;
      this.cb.onSlideSwap(this.currentIdx);
      return;
    }
    if (this.transActive) return;
    const dir: 1 | -1 = clamped > this.currentIdx ? 1 : -1;
    this.transActive = true;
    this.transElapsed = 0;
    this.transDir = dir;
    this.transSwapped = false;
    this.nextIdx = clamped;
    this.settleElapsed = 0;
  }

  public isNearTop(): boolean {
    return this.smoothScrollY < this.height * 0.5;
  }

  private startTransition(dir: 1 | -1): void {
    this.transActive = true;
    this.transElapsed = 0;
    this.transDir = dir;
    this.transSwapped = false;
    this.nextIdx = (this.currentIdx + dir + SLIDES.length) % SLIDES.length;
    this.settleElapsed = 0;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.ready = false;
    cancelAnimationFrame(this.rafId);

    if (this.contextLostHandler) {
      this.canvas.removeEventListener('webglcontextlost', this.contextLostHandler, false);
      this.contextLostHandler = null;
    }
    if (this.contextRestoredHandler) {
      this.canvas.removeEventListener('webglcontextrestored', this.contextRestoredHandler, false);
      this.contextRestoredHandler = null;
    }

    const gl = this.gl;
    if (gl && !gl.isContextLost()) {
      for (const tex of this.bouquetTex) gl.deleteTexture(tex.tex);
      for (const tex of this.wordTex) gl.deleteTexture(tex.tex);
      if (this.smallPetalsTex) gl.deleteTexture(this.smallPetalsTex.tex);
      if (this.bigPetalsTex) gl.deleteTexture(this.bigPetalsTex.tex);
      if (this.knitTex) gl.deleteTexture(this.knitTex.tex);
      if (this.introTex) gl.deleteTexture(this.introTex);
      if (this.introFbo) gl.deleteFramebuffer(this.introFbo);

      if (this.quadBuf) gl.deleteBuffer(this.quadBuf);
      if (this.petalMeshBuf) gl.deleteBuffer(this.petalMeshBuf);
      if (this.petalInstanceBuf) gl.deleteBuffer(this.petalInstanceBuf);
      if (this.ribbonVbo) gl.deleteBuffer(this.ribbonVbo);
      if (this.shadowBuf) gl.deleteBuffer(this.shadowBuf);

      if (this.vaoQuad) gl.deleteVertexArray(this.vaoQuad);
      if (this.vaoEmpty) gl.deleteVertexArray(this.vaoEmpty);
      if (this.vaoPetal) gl.deleteVertexArray(this.vaoPetal);
      if (this.vaoRibbon) gl.deleteVertexArray(this.vaoRibbon);
      if (this.shadowVao) gl.deleteVertexArray(this.shadowVao);

      if (this.progBg) gl.deleteProgram(this.progBg);
      if (this.progShadow) gl.deleteProgram(this.progShadow);
      if (this.progSprite) gl.deleteProgram(this.progSprite);
      if (this.progRays) gl.deleteProgram(this.progRays);
      if (this.progPetal) gl.deleteProgram(this.progPetal);
      if (this.progRibbon) gl.deleteProgram(this.progRibbon);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }

    this.bouquetTex = [];
    this.wordTex = [];
    this.smallPetalsTex = null;
    this.bigPetalsTex = null;
    this.knitTex = null;
    this.introTex = null;
    this.introFbo = null;
    this.quadBuf = null;
    this.petalMeshBuf = null;
    this.petalInstanceBuf = null;
    this.ribbonVbo = null;
    this.shadowBuf = null;
    this.vaoQuad = null;
    this.vaoEmpty = null;
    this.vaoPetal = null;
    this.vaoRibbon = null;
    this.shadowVao = null;
    this.progBg = null!;
    this.progShadow = null!;
    this.progSprite = null!;
    this.progRays = null!;
    this.progPetal = null!;
    this.progRibbon = null!;
  }

  private tick = (now: number): void => {
    if (this.disposed) return;
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
    this.lastTs = now;

    // Adaptive resolution monitor outside transitions & intro (stays full HD on 60/120Hz displays)
    if (!this.introActive && !this.transActive) {
      this.frameTimes.push(rawDt * 1000);
      if (this.frameTimes.length > 90) this.frameTimes.shift();
      if (this.frameTimes.length === 90 && this.quality > 0.9) {
        const slow = this.frameTimes.filter((ms) => ms > 30).length;
        if (slow > 24) {
          this.quality = Math.max(0.9, this.quality * 0.92);
          this.frameTimes = [];
          this.resize(this.width, this.height);
        }
      }
    }

    // Handle smooth link glide
    if (this.glideActive) {
      this.glideElapsed += rawDt;
      const p = smooth(this.glideElapsed / this.glideDuration);
      const y = lerp(this.glideStart, this.glideTarget, p);
      window.scrollTo(0, y);
      this.rawScrollY = y;
      if (this.glideElapsed >= this.glideDuration) {
        this.glideActive = false;
      }
    }

    // Critically damped scroll spring (rate = 7.5, sub-step <= 4ms)
    if (this.reducedMotion) {
      this.smoothScrollY = this.rawScrollY;
      this.scrollVel = 0;
    } else {
      const k = 7.5;
      let rem = rawDt;
      while (rem > 0) {
        const step = Math.min(0.004, rem);
        const dist = this.rawScrollY - this.smoothScrollY;
        const accel = k * k * dist - 2 * k * this.scrollVel;
        this.scrollVel += accel * step;
        this.smoothScrollY += this.scrollVel * step;
        rem -= step;
      }
    }

    // Advance clocks
    if (!this.reducedMotion) this.clock += rawDt;

    if (this.introActive) {
      this.introElapsed += rawDt;
      if (this.introElapsed >= this.INTRO_DURATION) {
        this.introActive = false;
        this.settleElapsed = 0;
      }
    } else if (this.transActive) {
      this.transElapsed += rawDt;
      if (!this.transSwapped && this.transElapsed >= 0.5) {
        this.transSwapped = true;
        this.cb.onSlideSwap(this.nextIdx);
      }
      if (this.transElapsed >= this.TRANS_DURATION) {
        this.currentIdx = this.nextIdx;
        this.transActive = false;
        this.settleElapsed = 0;
        if (this.queuedDir !== null) {
          const dir = this.queuedDir;
          this.queuedDir = null;
          this.startTransition(dir);
        }
      }
    } else if (!this.reducedMotion && !this.isDragging && this.smoothScrollY <= this.height * 0.3) {
      this.settleElapsed += rawDt;
      if (this.settleElapsed >= 4.2) {
        this.startTransition(1);
      }
    }

    this.renderFrame(rawDt);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private getHeroBouquetGeometry(slideIdx: number): {
    cx: number;
    cy: number;
    w: number;
    h: number;
    shadowY: number;
    wordY: number;
    wordW: number;
    bowX: number;
    bowY: number;
  } {
    const s = SLIDES[slideIdx];
    const cx = this.width * 0.495;
    if (this.upright) {
      const topRoom = 154 * this.u;
      const bottomCopyReserve = 265 * this.u;
      const availH = Math.max(180, this.height - topRoom - bottomCopyReserve);
      const h = Math.min(availH, this.width * 1.12);
      const w = h * 0.8;
      const bottomY = this.height - bottomCopyReserve + 18 * this.u;
      const cy = bottomY - 0.5 * h;
      const shadowY = bottomY - 0.02 * h;
      const wordY = Math.max(topRoom + 38 * this.u, cy - h * 0.42);
      const wordW = this.width * 0.94;
      const bowX = cx + (s.bow[0] - 0.5) * w;
      const bowY = cy + (s.bow[1] - 0.5) * h;
      return { cx, cy, w, h, shadowY, wordY, wordW, bowX, bowY };
    }

    const h = 650 * this.u;
    const w = h * 0.8;
    const shadowY = this.height - 68 * this.u;
    const cy = this.height - (70 + 0.484 * 650) * this.u;
    const wordY = Math.max(this.height * 0.305, 224);
    const wordW = Math.min(this.width * 0.8, 860 * this.u);
    const bowX = cx + (s.bow[0] - 0.5) * w;
    const bowY = cy + (s.bow[1] - 0.5) * h;
    return { cx, cy, w, h, shadowY, wordY, wordW, bowX, bowY };
  }

  private renderFrame(_dt: number): void {
    const gl = this.gl;
    if (this.disposed || gl.isContextLost()) return;
    if (!this.vaoEmpty || !this.vaoQuad || !this.progBg || !this.progSprite) return;
    const pw = this.canvas.width;
    const ph = this.canvas.height;
    gl.viewport(0, 0, pw, ph);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Split hero/finale vertical offset rounded to whole device pixels
    const rawHeroOffset = Math.min(this.height, Math.max(0, this.smoothScrollY));
    const heroOffset = Math.round(rawHeroOffset * this.dpr) / this.dpr;
    const finaleTopY = this.height - heroOffset;

    // Finale progress q
    const qRaw = (this.smoothScrollY - 0.58 * this.height) / (2900 + 0.42 * this.height - 60);
    const q = Math.max(-0.06, Math.min(1, qRaw));

    // Update Hero & Finale DOM layers
    this.updateDomOverlays(heroOffset, finaleTopY, q);

    // Draw Hero (visible whenever heroOffset < height)
    if (heroOffset < this.height - 0.5) {
      this.drawHeroScene(-heroOffset);
    }

    // Draw Finale (visible whenever smoothScrollY > 2px)
    if (this.smoothScrollY > 2) {
      this.drawFinaleScene(this.height - heroOffset, q);
    }

    // Intro bloom rose drawn to FBO and faded over Slide 1
    if (this.introActive && this.introElapsed < 2.26 && this.introFbo && this.introTex) {
      const fadeOut = 1 - smooth(range01(this.introElapsed, 1.5, 2.25));
      if (fadeOut > 0.002) {
        this.drawIntroToFbo(this.introElapsed);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, pw, ph);
        this.drawSprite(
          this.introTex,
          this.width / 2,
          this.height / 2,
          this.width,
          -this.height,
          0.5,
          0.5,
          0,
          1,
          fadeOut,
          0
        );
      }
    }
  }

  private drawHeroScene(yOffset: number): void {
    const gl = this.gl;
    const cur = SLIDES[this.currentIdx];
    const nxt = SLIDES[this.nextIdx];

    // Background colors & circular wipe
    let bgA = cur.bgRgb;
    let darkA = cur.dark ? 1 : 0;
    let wipeActive = 0;
    let wipeRadius = 0;
    let wipeRim = 0;
    let bgB = nxt.bgRgb;
    let darkB = nxt.dark ? 1 : 0;
    let rimColor: [number, number, number] = [1, 1, 1];
    const wipeOrigin: [number, number] = [
      this.transDir > 0 ? this.width : 0,
      this.height * 0.48 + yOffset,
    ];

    if (this.transActive) {
      const t = this.transElapsed;
      const coolNew = coolTintOf(nxt.bgRgb, nxt.dark);
      const shiftOld = smooth(range01(t, 0.06, 0.4));
      bgA = lerp3(cur.bgRgb, coolNew, shiftOld);

      if (t >= 0.2) {
        wipeActive = 1;
        const p = smooth(range01(t, 0.2, 0.7));
        const maxR = Math.hypot(this.width, this.height) * 1.15;
        wipeRadius = p * maxR;
        wipeRim = 26 * this.u + wipeRadius * 0.05;
        const warmBack = smooth(range01(t, 0.85, 1.6));
        bgB = lerp3(coolNew, nxt.bgRgb, warmBack);
        rimColor = lerp3(coolNew, [1, 1, 1], 0.35);
      }
    }

    // Clip to Hero region if scrolling
    if (yOffset < -0.5) {
      gl.enable(gl.SCISSOR_TEST);
      const hPx = Math.max(0, Math.round((this.height + yOffset) * this.dpr));
      gl.scissor(0, this.canvas.height - hPx, this.canvas.width, hPx);
    }

    gl.useProgram(this.progBg);
    gl.uniform2f(gl.getUniformLocation(this.progBg, 'uRes'), this.width, this.height);
    gl.uniform3f(gl.getUniformLocation(this.progBg, 'uColorA'), bgA[0], bgA[1], bgA[2]);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uDarkA'), darkA);
    gl.uniform3f(gl.getUniformLocation(this.progBg, 'uColorB'), bgB[0], bgB[1], bgB[2]);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uDarkB'), darkB);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uWipeActive'), wipeActive);
    gl.uniform2f(gl.getUniformLocation(this.progBg, 'uWipeOrigin'), wipeOrigin[0], wipeOrigin[1]);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uWipeRadius'), wipeRadius);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uWipeRim'), wipeRim);
    gl.uniform3f(gl.getUniformLocation(this.progBg, 'uRimColor'), rimColor[0], rimColor[1], rimColor[2]);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uFinaleFloor'), 0);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uYOffset'), yOffset);
    gl.bindVertexArray(this.vaoEmpty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Lavender rotating soft light rays (only during lavender slide transition)
    if (this.transActive && (cur.id === 'lavender' || nxt.id === 'lavender')) {
      const t = this.transElapsed;
      const rayA = Math.min(smooth(range01(t, 0.3, 0.7)), 1 - smooth(range01(t, 1.0, 1.65))) * 0.13;
      if (rayA > 0.002) {
        gl.useProgram(this.progRays);
        gl.uniform2f(gl.getUniformLocation(this.progRays, 'uRes'), this.width, this.height);
        gl.uniform2f(
          gl.getUniformLocation(this.progRays, 'uCenter'),
          this.width * 0.5,
          this.height * 0.45 + yOffset
        );
        gl.uniform1f(gl.getUniformLocation(this.progRays, 'uAngle'), this.clock * 0.12);
        gl.uniform1f(gl.getUniformLocation(this.progRays, 'uAlpha'), rayA);
        gl.bindVertexArray(this.vaoEmpty);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }

    const gCur = this.getHeroBouquetGeometry(this.currentIdx);
    const gNxt = this.getHeroBouquetGeometry(this.nextIdx);

    // Floor shadows
    const drawSlideShadow = (slideIdx: number, g: ReturnType<typeof this.getHeroBouquetGeometry>, alphaMul: number, xShift: number) => {
      const s = SLIDES[slideIdx];
      const sc: [number, number, number] = s.dark
        ? [0.14, 0.03, 0.08]
        : lerp3(s.bgRgb, [0.25, 0.12, 0.16], 0.75);
      const sa = (s.dark ? 0.42 : 0.3) * alphaMul;
      this.drawShadow(g.cx + xShift, g.shadowY + yOffset, g.h * 0.42, g.h * 0.05, sc, sa);
    };

    if (!this.transActive) {
      drawSlideShadow(this.currentIdx, gCur, 1, 0);
    } else {
      const t = this.transElapsed;
      const oldExit = in2(range01(t, 0, 0.55)) * this.width * 0.2 * -this.transDir;
      const oldFade = 1 - smooth(range01(t, 0.16, 0.54));
      drawSlideShadow(this.currentIdx, gCur, oldFade, oldExit);

      const newEnter = (1 - out5(range01(t, 0.42, 1.45))) * this.width * 0.2 * this.transDir;
      const newFade = smooth(range01(t, 0.44, 0.74));
      drawSlideShadow(this.nextIdx, gNxt, newFade, newEnter);
    }

    // Giant serif flower word behind bouquet
    if (!this.transActive) {
      const wTex = this.wordTex[this.currentIdx];
      const wH = gCur.wordW * (wTex.height / wTex.width);
      this.drawSprite(wTex.tex, this.width * 0.492, gCur.wordY + yOffset, gCur.wordW, wH, 0.5, 0.5, 0, 1, 1, 0);
    } else {
      const t = this.transElapsed;
      const oldWA = 1 - smooth(range01(t, 0, 0.32));
      if (oldWA > 0.005) {
        const wTex = this.wordTex[this.currentIdx];
        const wH = gCur.wordW * (wTex.height / wTex.width);
        this.drawSprite(wTex.tex, this.width * 0.492, gCur.wordY + yOffset, gCur.wordW, wH, 0.5, 0.5, 0, 1, oldWA, 0);
      }
      const newWA = smooth(range01(t, 0.5, 1.0));
      if (newWA > 0.005) {
        const slideX = (1 - out3(range01(t, 0.5, 1.3))) * this.width * 0.06 * this.transDir;
        const wTex = this.wordTex[this.nextIdx];
        const wH = gNxt.wordW * (wTex.height / wTex.width);
        this.drawSprite(wTex.tex, this.width * 0.492 + slideX, gNxt.wordY + yOffset, gNxt.wordW, wH, 0.5, 0.5, 0, 1, newWA, 0);
      }
    }

    // Resting + breeze petals behind bouquet
    const { backPetals, frontPetals } = this.collectHeroPetals(yOffset);
    this.drawPetalsBatch(backPetals, false);

    // Ribbon BACK pass (behind bouquet)
    if (this.transActive) {
      this.updateRibbonGeometry(gNxt, yOffset, this.transElapsed);
      this.drawRibbonPass('back', cur.ribbonRgb, nxt.ribbonRgb, this.transElapsed);
    }

    // Bouquet(s) — natural dual-harmonic breathing sway around the bow knot
    const sway = this.reducedMotion
      ? 0
      : Math.sin(this.clock * 0.62) * 0.008 + Math.sin(this.clock * 1.35 + 0.7) * 0.0022;
    const drawBouquetAt = (slideIdx: number, g: ReturnType<typeof this.getHeroBouquetGeometry>, xShift: number, alpha: number, blur: number) => {
      if (alpha <= 0.002) return;
      const s = SLIDES[slideIdx];
      const tex = this.bouquetTex[slideIdx].tex;
      this.drawSprite(
        tex,
        g.bowX + xShift,
        g.bowY + yOffset,
        g.w,
        g.h,
        s.bow[0],
        s.bow[1],
        sway,
        1,
        alpha,
        blur,
        0.34
      );
    };

    if (this.introActive && this.introElapsed < 2.35) {
      // Intro Slide 1 bouquet gathers from 5 offset soft copies
      const fade = smooth(range01(this.introElapsed, 1.7, 2.0));
      const gather = 1 - out3(range01(this.introElapsed, 1.75, 2.3));
      const spread = gather * gCur.w * 0.05;
      const blur = gather * 0.012;
      if (gather > 0.01) {
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + gather * 0.8;
          drawBouquetAt(
            this.currentIdx,
            gCur,
            Math.cos(ang) * spread,
            fade * 0.34,
            blur
          );
        }
      }
      drawBouquetAt(this.currentIdx, gCur, 0, fade * (1 - gather * 0.55), blur * 0.5);
    } else if (!this.transActive) {
      drawBouquetAt(this.currentIdx, gCur, 0, 1, 0);
    } else {
      const t = this.transElapsed;
      const oldExit = in2(range01(t, 0, 0.55)) * this.width * 0.2 * -this.transDir;
      const oldFade = 1 - smooth(range01(t, 0.16, 0.54));
      const oldBlur = smooth(range01(t, 0.16, 0.54)) * 0.014;
      drawBouquetAt(this.currentIdx, gCur, oldExit, oldFade, oldBlur);

      const newEnter = (1 - out5(range01(t, 0.42, 1.45))) * this.width * 0.2 * this.transDir;
      const newFade = smooth(range01(t, 0.44, 0.74));
      const newBlur = (1 - smooth(range01(t, 0.44, 0.86))) * 0.014;
      drawBouquetAt(this.nextIdx, gNxt, newEnter, newFade, newBlur);
    }

    // Ribbon FRONT pass (in front of bouquet)
    if (this.transActive) {
      this.drawRibbonPass('front', cur.ribbonRgb, nxt.ribbonRgb, this.transElapsed);
    }

    // Resting + breeze petals in front of bouquet
    this.drawPetalsBatch(frontPetals, false);

    if (yOffset < -0.5) {
      gl.disable(gl.SCISSOR_TEST);
    }
  }

  private collectHeroPetals(yOffset: number): { backPetals: PetalInstance[]; frontPetals: PetalInstance[] } {
    const backPetals: PetalInstance[] = [];
    const frontPetals: PetalInstance[] = [];

    const buildResting = (slideIdx: number, mode: 'rest' | 'exit' | 'enter', t: number) => {
      const s = SLIDES[slideIdx];
      const sizeMul = this.upright ? 0.78 : 1;
      for (let i = 0; i < 5; i++) {
        const base = RESTING_PETAL_LAYOUT[i];
        const jit = this.restingJitter[slideIdx][i];
        let bx = base.x;
        let by = base.y;
        // Slides 2-6 move 2nd petal up to keep off copy
        if (i === 1 && slideIdx > 0) {
          bx = 0.262;
          by = 0.375;
        }
        // Slides 2, 4, 6 mirror 1st, 3rd, 4th 35% vertically
        if ((slideIdx === 1 || slideIdx === 3 || slideIdx === 5) && (i === 0 || i === 2 || i === 3)) {
          by = lerp(by, 1 - by, 0.35);
        }
        if (this.upright) {
          by = by * 0.58 + 0.08;
        }
        const driftX = this.reducedMotion ? 0 : Math.sin(this.clock * 0.32 + jit.phase) * 13 * this.u;
        const driftY = this.reducedMotion ? 0 : Math.cos(this.clock * 0.29 + jit.phase * 1.3) * 10 * this.u;
        let px = (bx + jit.dx) * this.width + driftX;
        const py = (by + jit.dy) * this.height + driftY + yOffset;
        let alpha = 1;

        if (mode === 'exit') {
          const p = in2(range01(t, i * 0.025, i * 0.025 + 0.6));
          px += p * this.width * 1.15 * -this.transDir;
          alpha = 1 - p * 0.4;
        } else if (mode === 'enter') {
          const p = out3(range01(t, 0.3 + i * 0.06, 0.3 + i * 0.06 + 0.95));
          px += (1 - p) * this.width * 0.95 * this.transDir;
          alpha = smooth(range01(t, 0.3 + i * 0.06, 0.3 + i * 0.06 + 0.28));
        }

        const inst: PetalInstance = {
          x: px,
          y: py,
          size: base.size * this.u * sizeMul,
          rz: jit.tilt + (this.reducedMotion ? 0 : Math.sin(this.clock * 0.4 + jit.phase) * 0.25),
          rx: 0.35 + Math.sin(jit.phase + this.clock * 0.3) * 0.25,
          ry: 0.25 + Math.cos(jit.phase + this.clock * 0.26) * 0.28,
          bend: 0.32,
          alpha,
          cell: s.petalCells[i % 4],
          hinge: 0,
          blur: i === 4 ? 0.005 : 0,
          shadeBase: 0,
          zBias: i === 4 ? 80 : 0,
        };
        if (i === 4) frontPetals.push(inst);
        else backPetals.push(inst);
      }
    };

    if (!this.transActive) {
      buildResting(this.currentIdx, 'rest', 0);
    } else {
      const t = this.transElapsed;
      buildResting(this.currentIdx, 'exit', t);
      buildResting(this.nextIdx, 'enter', t);

      // Nine sharp breeze petals (5 old colors, 4 new colors)
      const oldSlide = SLIDES[this.currentIdx];
      const newSlide = SLIDES[this.nextIdx];
      for (let i = 0; i < 9; i++) {
        const isOld = i < 5;
        const seed = this.breezeSeeds[i];
        const startT = isOld ? (i + 0) * 0.04 : 0.16 + (i - 5) * 0.07;
        const p = range01(t, startT, startT + seed.dur);
        if (p <= 0 || p >= 1) continue;
        const xFrom = this.transDir > 0 ? this.width + 100 * this.u : -100 * this.u;
        const xTo = this.transDir > 0 ? -100 * this.u : this.width + 100 * this.u;
        const px = lerp(xFrom, xTo, p);
        const py = seed.yBase * this.height + Math.sin(p * Math.PI * seed.freq) * seed.amp * this.u + yOffset;
        const inst: PetalInstance = {
          x: px,
          y: py,
          size: seed.size * this.u,
          rz: seed.rz + p * 3.8 * -this.transDir,
          rx: seed.rx + p * 2.2,
          ry: seed.ry + p * 1.9,
          bend: 0.36,
          alpha: Math.min(smooth(p / 0.14), smooth((1 - p) / 0.14)),
          cell: isOld ? oldSlide.petalCells[i % 4] : newSlide.petalCells[i % 4],
          hinge: 0,
          blur: 0,
          shadeBase: 0,
          zBias: i % 2 === 0 ? 40 : -40,
        };
        if (i % 2 === 0) frontPetals.push(inst);
        else backPetals.push(inst);
      }
    }

    return { backPetals, frontPetals };
  }

  private drawIntroToFbo(t: number): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.introFbo);
    gl.viewport(0, 0, this.introW, this.introH);
    gl.clearColor(COLOR_PAGE_BG_RGB[0], COLOR_PAGE_BG_RGB[1], COLOR_PAGE_BG_RGB[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const cx = this.width * 0.5;
    const cy = this.height * 0.46;
    const baseMin = Math.min(this.width, 1.3 * this.height);
    const diag = Math.hypot(this.width, this.height);
    const gp = range01(t, 0.35, 1.5);
    const growth = 0.55 * in2(gp) + 0.45 * smooth(gp);
    const roseR = lerp(baseMin * 0.115, diag * 0.74, growth);
    const spin = t * 0.22;

    const petals: PetalInstance[] = [];

    // 46 petals in golden-angle spiral (2.4 rad apart)
    for (let i = 45; i >= 0; i--) {
      const f = i / 45; // 0 inner, 1 outer
      const ang = i * 2.4 + spin;
      const openDelay = 0.3 + (1 - f) * 0.35;
      const open = out3(range01(t, openDelay, openDelay + 0.65));
      const pLen = roseR * lerp(0.36, 1.18, f) * (0.72 + 0.28 * open);
      const cell = f < 0.26 ? 0 : f < 0.54 ? 1 : f < 0.8 ? 2 : 3;
      const dist = roseR * f * 0.22 * (0.45 + 0.55 * open);
      petals.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        size: pLen,
        rz: ang + Math.PI / 2,
        rx: lerp(0.65, 0.08, f) * (1 - open * 0.35),
        ry: 0.08 * Math.sin(i * 1.7),
        bend: lerp(0.55, 0.16, f),
        alpha: 1,
        cell,
        hinge: 1,
        blur: 0,
        shadeBase: 1,
        zBias: (1 - f) * 60,
      });
    }

    // 7 small heart petals
    for (let i = 0; i < 7; i++) {
      const ang = i * 2.4 + spin * 1.25;
      petals.push({
        x: cx + Math.cos(ang) * roseR * 0.04,
        y: cy + Math.sin(ang) * roseR * 0.04,
        size: roseR * 0.28,
        rz: ang + Math.PI / 2,
        rx: 0.72,
        ry: 0,
        bend: 0.6,
        alpha: 1,
        cell: 0,
        hinge: 1,
        blur: 0,
        shadeBase: 1,
        zBias: 80,
      });
    }

    this.drawPetalsBatch(petals, true);

    // 17 loose petals flying out past edges in .9s
    const looseP = range01(t, 0.35, 1.25);
    if (looseP > 0 && looseP < 1) {
      const loose: PetalInstance[] = [];
      for (const s of this.introLooseSeeds) {
        const fly = out3(looseP);
        const r = lerp(baseMin * 0.215, diag * 0.78 * s.speed, fly);
        loose.push({
          x: cx + Math.cos(s.ang) * r,
          y: cy + Math.sin(s.ang) * r,
          size: s.size * this.u * (1 + fly),
          rz: s.rz + fly * 2.8,
          rx: s.rx + fly * 1.5,
          ry: s.ry + fly * 1.8,
          bend: 0.34,
          alpha: 1 - smooth(range01(looseP, 0.65, 1.0)),
          cell: s.cell,
          hinge: 0,
          blur: fly * 0.009,
          shadeBase: 0,
          zBias: 0,
        });
      }
      this.drawPetalsBatch(loose, false);
    }
  }

  private drawFinaleScene(topY: number, q: number): void {
    const gl = this.gl;
    gl.enable(gl.SCISSOR_TEST);
    const visH = Math.max(0, Math.round((this.height - Math.max(0, topY)) * this.dpr));
    gl.scissor(0, 0, this.canvas.width, visH);

    // Background #f3e6cf + soft vignette + floor shade
    gl.useProgram(this.progBg);
    gl.uniform2f(gl.getUniformLocation(this.progBg, 'uRes'), this.width, this.height);
    gl.uniform3f(gl.getUniformLocation(this.progBg, 'uColorA'), COLOR_PAGE_BG_RGB[0], COLOR_PAGE_BG_RGB[1], COLOR_PAGE_BG_RGB[2]);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uDarkA'), 0);
    gl.uniform3f(gl.getUniformLocation(this.progBg, 'uColorB'), 0, 0, 0);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uDarkB'), 0);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uWipeActive'), 0);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uFinaleFloor'), 1);
    gl.uniform1f(gl.getUniformLocation(this.progBg, 'uYOffset'), topY);
    gl.bindVertexArray(this.vaoEmpty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const slots = this.upright ? FINALE_UPRIGHT_SLOTS : FINALE_DESKTOP_SLOTS;
    const slotBySlide = new Map(slots.map((sl) => [sl.slideIdx, sl]));
    const spread = Math.min(1.22, this.width / (1440 * this.u));
    const sway = this.reducedMotion ? 0 : Math.sin(this.clock * 0.65) * 0.006;

    // Helper for final slot rect in screen CSS px
    const getSlotRect = (slideIdx: number) => {
      const sl = slotBySlide.get(slideIdx)!;
      if (this.upright) {
        const h = sl.height * this.u;
        const w = h * 0.8;
        const cx = (sl.x / 100) * this.width;
        const bottom = (sl.bottom / 100) * this.height;
        return { sl, cx, bottom, w, h };
      }
      const scale = this.u;
      const h = sl.height * scale;
      const w = h * 0.8;
      const cx = this.width / 2 + (sl.x - 720) * scale * spread;
      const bottom = this.height - (900 - sl.bottom) * scale;
      return { sl, cx, bottom, w, h };
    };

    // Draw 8 gathering rose petals toward first bouquet (q -0.06..0.2)
    const gatherPetals: PetalInstance[] = [];
    const roseRect = getSlotRect(0);
    const gp = range01(q, -0.06, 0.2);
    if (gp > 0 && gp < 1) {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.4;
        const r = lerp(240 * this.u, 22 * this.u, out3(gp));
        gatherPetals.push({
          x: roseRect.cx + Math.cos(ang) * r,
          y: roseRect.bottom - roseRect.h * 0.52 + Math.sin(ang) * r + topY,
          size: 46 * this.u,
          rz: ang + gp * 1.4,
          rx: 0.35,
          ry: 0.3,
          bend: 0.32,
          alpha: (1 - smooth(range01(gp, 0.6, 1))) * 0.85,
          cell: i % 4,
          hinge: 0,
          blur: 0,
          shadeBase: 0,
          zBias: 0,
        });
      }
    }

    // Shadows & bouquets in draw order: sunflowers, bluebells, lavender, tulips, daisies, roses
    const puffPetals: PetalInstance[] = [];
    for (const slideIdx of FINALE_DRAW_ORDER) {
      const { sl, cx, bottom, w, h } = getSlotRect(slideIdx);
      const t = range01(q, sl.qStart, sl.qEnd);
      const p = glide(t);
      const alpha = smooth(range01(t, 0, 0.5));
      if (alpha <= 0.002) continue;

      const blur = (1 - smooth(range01(t, 0, 0.55))) * 0.012;
      const scale = lerp(0.9, 1, p);
      let ox = 0;
      let oy = 0;
      let lean = 0;
      if (sl.from === 'below') oy = (1 - p) * h * 0.175;
      else if (sl.from === 'above') oy = -(1 - p) * h * 0.5;
      else if (sl.from === 'left') {
        ox = -(1 - p) * h * 0.5;
        lean = -(1 - p) * 0.05;
      } else if (sl.from === 'right') {
        ox = (1 - p) * h * 0.5;
        lean = (1 - p) * 0.05;
      }

      const sc = lerp3(SLIDES[slideIdx].bgRgb, [0.25, 0.12, 0.16], 0.72);
      this.drawShadow(cx + ox, bottom - h * 0.015 + topY, h * 0.3 * scale, h * 0.045 * scale, sc, 0.36 * alpha);

      this.drawSprite(
        this.bouquetTex[slideIdx].tex,
        cx + ox,
        bottom + oy + topY,
        w,
        h,
        0.5,
        1.0,
        sway + lean,
        scale,
        alpha,
        blur,
        0.28
      );

      // Small puff of 6 petals on landing (q +/- 0.13 around qEnd)
      const pt = range01(q, sl.qEnd - 0.13, sl.qEnd + 0.13);
      if (pt > 0 && pt < 1) {
        const s = SLIDES[slideIdx];
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + slideIdx * 0.7;
          const dist = out3(pt) * (55 + k * 14) * this.u;
          puffPetals.push({
            x: cx + Math.cos(ang) * dist,
            y: bottom - h * 0.55 + Math.sin(ang) * dist * 0.7 + pt * 26 * this.u + topY,
            size: (30 + (k % 3) * 12) * this.u,
            rz: ang + pt * 1.9,
            rx: 0.4,
            ry: 0.25,
            bend: 0.35,
            alpha: Math.min(smooth(pt / 0.25), smooth((1 - pt) / 0.4)) * 0.85,
            cell: s.petalCells[k % 4],
            hinge: 0,
            blur: 0,
            shadeBase: 0,
            zBias: 0,
          });
        }
      }
    }

    // Seven staying petals floating softly once their bouquet lands
    const stayPetals: PetalInstance[] = [];
    FINALE_STAY_PETALS.forEach((sp, i) => {
      const sl = slotBySlide.get(sp.slideIdx)!;
      const a = smooth(range01(q, sl.qEnd - 0.1, sl.qEnd + 0.08));
      if (a <= 0.005) return;
      const dx = this.reducedMotion ? 0 : Math.sin(this.clock * 0.34 + i * 1.4) * 9 * this.u;
      const dy = this.reducedMotion ? 0 : Math.cos(this.clock * 0.28 + i * 1.9) * 8 * this.u;
      stayPetals.push({
        x: sp.x * this.width + dx,
        y: sp.y * this.height + dy + topY,
        size: sp.size * this.u,
        rz: (i * 0.9) + (this.reducedMotion ? 0 : Math.sin(this.clock * 0.38 + i) * 0.22),
        rx: 0.3,
        ry: 0.28,
        bend: 0.32,
        alpha: a * 0.92,
        cell: sp.cell,
        hinge: 0,
        blur: 0,
        shadeBase: 0,
        zBias: 0,
      });
    });

    this.drawPetalsBatch([...gatherPetals, ...puffPetals, ...stayPetals], false);
    gl.disable(gl.SCISSOR_TEST);
  }

  private drawShadow(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: [number, number, number],
    alpha: number
  ): void {
    if (alpha <= 0.002) return;
    const gl = this.gl;
    gl.useProgram(this.progShadow);
    gl.bindVertexArray(this.getShadowVao());
    gl.uniform2f(gl.getUniformLocation(this.progShadow, 'uRes'), this.width, this.height);
    gl.uniform2f(gl.getUniformLocation(this.progShadow, 'uCenter'), cx, cy);
    gl.uniform2f(gl.getUniformLocation(this.progShadow, 'uRadius'), rx, ry);
    gl.uniform3f(gl.getUniformLocation(this.progShadow, 'uColor'), color[0], color[1], color[2]);
    gl.uniform1f(gl.getUniformLocation(this.progShadow, 'uAlpha'), alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  private shadowVao: WebGLVertexArrayObject | null = null;
  private shadowBuf: WebGLBuffer | null = null;
  private getShadowVao(): WebGLVertexArrayObject {
    if (this.shadowVao) return this.shadowVao;
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.shadowBuf = buf;
    this.shadowVao = vao;
    return vao;
  }

  private drawSprite(
    tex: WebGLTexture,
    x: number,
    y: number,
    w: number,
    h: number,
    pivotX: number,
    pivotY: number,
    rot: number,
    scale: number,
    alpha: number,
    blur: number,
    sharp = 0
  ): void {
    const gl = this.gl;
    gl.useProgram(this.progSprite);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(gl.getUniformLocation(this.progSprite, 'uTex'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progSprite, 'uRes'), this.width, this.height);
    gl.uniform2f(gl.getUniformLocation(this.progSprite, 'uPos'), x, y);
    gl.uniform2f(gl.getUniformLocation(this.progSprite, 'uSize'), w, h);
    gl.uniform2f(gl.getUniformLocation(this.progSprite, 'uPivot'), pivotX, pivotY);
    gl.uniform1f(gl.getUniformLocation(this.progSprite, 'uRot'), rot);
    gl.uniform1f(gl.getUniformLocation(this.progSprite, 'uScale'), scale);
    gl.uniform1f(gl.getUniformLocation(this.progSprite, 'uAlpha'), alpha);
    gl.uniform1f(gl.getUniformLocation(this.progSprite, 'uBlur'), blur);
    gl.uniform1f(gl.getUniformLocation(this.progSprite, 'uSharp'), sharp);
    gl.bindVertexArray(this.vaoQuad);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  private drawPetalsBatch(instances: PetalInstance[], useBigSheet: boolean): void {
    if (instances.length === 0) return;
    const texObj = useBigSheet ? this.bigPetalsTex : this.smallPetalsTex;
    if (!texObj || !this.progPetal || !this.vaoPetal || !this.petalInstanceBuf) return;
    const gl = this.gl;
    const count = Math.min(this.maxPetalInstances, instances.length);
    const cols = useBigSheet ? 2 : 4;
    const rows = useBigSheet ? 2 : 3;
    const du = 1 / cols;
    const dv = 1 / rows;

    for (let i = 0; i < count; i++) {
      const p = instances[i];
      const o = i * 16;
      const col = p.cell % cols;
      const row = Math.floor(p.cell / cols);
      this.petalData[o + 0] = p.x;
      this.petalData[o + 1] = p.y;
      this.petalData[o + 2] = p.size;
      this.petalData[o + 3] = p.rz;
      this.petalData[o + 4] = p.rx;
      this.petalData[o + 5] = p.ry;
      this.petalData[o + 6] = p.bend;
      this.petalData[o + 7] = p.alpha;
      this.petalData[o + 8] = col * du;
      this.petalData[o + 9] = row * dv;
      this.petalData[o + 10] = du;
      this.petalData[o + 11] = dv;
      this.petalData[o + 12] = p.hinge;
      this.petalData[o + 13] = p.blur;
      this.petalData[o + 14] = p.shadeBase;
      this.petalData[o + 15] = p.zBias;
    }

    gl.useProgram(this.progPetal);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texObj.tex);
    gl.uniform1i(gl.getUniformLocation(this.progPetal, 'uTex'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progPetal, 'uRes'), this.width, this.height);

    gl.bindVertexArray(this.vaoPetal);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.petalInstanceBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.petalData.subarray(0, count * 16));
    gl.drawArraysInstanced(gl.TRIANGLES, 0, this.petalVertCount, count);
    gl.bindVertexArray(null);
  }

  private updateRibbonGeometry(
    g: ReturnType<typeof this.getHeroBouquetGeometry>,
    yOffset: number,
    t: number
  ): void {
    const drawArc = out3(range01(t, 0.34, 0.62));
    const windP = range01(t, 0.56, 1.2);
    const tailCatch = smooth(range01(t, 0.98, 1.7));

    if (drawArc <= 0.001 || tailCatch >= 0.999) {
      this.ribbonData.fill(0);
      return;
    }

    const deg = Math.PI / 180;
    const baseStart = -82 * deg * this.transDir;
    const baseEnd = 82 * deg * this.transDir;
    const travel = 500 * deg * this.transDir * smooth(windP);

    const leadAng = lerp(baseStart, baseEnd, drawArc) + travel;
    const tailAng = lerp(baseStart, leadAng, tailCatch);
    const vRad = lerp(-34, 78, smooth(range01(t, 0.56, 0.95))) * this.u;
    const baseR = 392 * this.u * (this.upright ? 0.62 : 1);
    const halfW = 11.5 * this.u;

    for (let i = 0; i <= RIBBON_SEGS; i++) {
      const f = i / RIBBON_SEGS;
      const a = lerp(tailAng, leadAng, f);
      const wrapProgress = clamp01(Math.abs(a - baseStart) / (664 * deg));
      const r = baseR * (1 - 0.1 * wrapProgress);
      const climb = wrapProgress * g.h * 0.47;
      const ripple = Math.sin(f * 20 - t * 6.5) * 3.5 * this.u;

      const x = g.bowX + Math.sin(a) * r;
      const y = g.bowY + yOffset + Math.cos(a) * vRad - climb + ripple;
      const depth = Math.cos(a);

      // Tangent approx
      const da = (leadAng - tailAng) * 0.01 || 0.01;
      const nx = -Math.sin(a + da) * r;
      const ny = Math.cos(a + da) * vRad;
      const len = Math.max(0.001, Math.hypot(nx, ny));
      const perpX = -ny / len;
      const perpY = nx / len;

      // Taper ends
      const taper = Math.min(1, Math.sin(f * Math.PI) * 3.2);
      const hw = halfW * taper;
      const shade = 0.72 + 0.34 * (depth * 0.5 + 0.5);

      const o = i * 2 * 6;
      // Vertex 0 (top edge)
      this.ribbonData[o + 0] = x + perpX * hw;
      this.ribbonData[o + 1] = y + perpY * hw;
      this.ribbonData[o + 2] = f;
      this.ribbonData[o + 3] = 0;
      this.ribbonData[o + 4] = shade;
      this.ribbonData[o + 5] = depth; // pass stores depth to filter front/back
      // Vertex 1 (bottom edge)
      this.ribbonData[o + 6] = x - perpX * hw;
      this.ribbonData[o + 7] = y - perpY * hw;
      this.ribbonData[o + 8] = f;
      this.ribbonData[o + 9] = 1;
      this.ribbonData[o + 10] = shade;
      this.ribbonData[o + 11] = depth;
    }

    const gl = this.gl;
    if (!this.ribbonVbo) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ribbonData);
  }

  private drawRibbonPass(
    pass: 'back' | 'front',
    oldRgb: [number, number, number],
    newRgb: [number, number, number],
    t: number
  ): void {
    const fadeIn = smooth(range01(t, 0.34, 0.44));
    const fadeOut = 1 - smooth(range01(t, 1.56, 1.7));
    const alpha = fadeIn * fadeOut;
    if (alpha <= 0.01 || !this.knitTex || !this.progRibbon || !this.vaoRibbon || !this.ribbonVbo) return;

    // Smooth crossfade visibility mask across front/behind depth seam
    const copy = new Float32Array(this.ribbonData);
    for (let i = 0; i <= RIBBON_SEGS; i++) {
      const o = i * 2 * 6;
      const d = copy[o + 5];
      const vis =
        pass === 'back'
          ? 1 - smooth((d + 0.05) / 0.1)
          : smooth((d + 0.05) / 0.1);
      copy[o + 5] = vis;
      copy[o + 11] = vis;
    }

    const col = lerp3(oldRgb, newRgb, clamp01(0.25 + (t / 0.95) * 0.75));
    const gl = this.gl;
    gl.useProgram(this.progRibbon);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.knitTex.tex);
    gl.uniform1i(gl.getUniformLocation(this.progRibbon, 'uKnit'), 0);
    gl.uniform2f(gl.getUniformLocation(this.progRibbon, 'uRes'), this.width, this.height);
    gl.uniform3f(gl.getUniformLocation(this.progRibbon, 'uColor'), col[0], col[1], col[2]);
    gl.uniform1f(gl.getUniformLocation(this.progRibbon, 'uAlpha'), alpha);

    gl.bindVertexArray(this.vaoRibbon);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbonVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, copy);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (RIBBON_SEGS + 1) * 2);
    gl.bindVertexArray(null);
  }

  private updateDomOverlays(heroOffset: number, finaleOffset: number, q: number): void {
    // Intro logo
    if (this.introActive) {
      const logoA = 1 - smooth(range01(this.introElapsed, 0.55, 0.95));
      this.cb.onIntroLogoStyle(logoA, this.introElapsed < 1.0);
    } else {
      this.cb.onIntroLogoStyle(0, false);
    }

    // Hero text choreography
    const cur = SLIDES[this.currentIdx];
    const nxt = SLIDES[this.nextIdx];
    const curInk: [number, number, number] =
      cur.textColorRgb ?? (cur.dark ? COLOR_LIGHT_RGB : COLOR_DARK_RGB);
    const nxtInk: [number, number, number] =
      nxt.textColorRgb ?? (nxt.dark ? COLOR_LIGHT_RGB : COLOR_DARK_RGB);
    let textRgb: [number, number, number] = curInk;

    let layerOpacity = 1;
    let labelOpacity = 1;
    let copyOpacity = 1;
    let linkOpacity = 1;
    let compOpacity = 1;
    const lineOffsetsPct: [number, number, number] = [0, 0, 0];

    if (this.introActive) {
      const t = this.introElapsed;
      layerOpacity = smooth(range01(t, 1.4, 1.75));
      lineOffsetsPct[0] = (1 - out5(range01(t, 1.45, 2.1))) * 136;
      lineOffsetsPct[1] = (1 - out5(range01(t, 1.57, 2.22))) * 136;
      lineOffsetsPct[2] = (1 - out5(range01(t, 1.69, 2.34))) * 136;
      const l = smooth(range01(t, 1.9, 2.4));
      labelOpacity = l;
      copyOpacity = l;
      linkOpacity = l;
      compOpacity = smooth(range01(t, 2.2, 2.7));
    } else if (this.transActive) {
      const t = this.transElapsed;
      const colorT = smooth(range01(t, 0.22, 0.5));
      textRgb = lerp3(curInk, nxtInk, colorT);

      if (t < 0.5) {
        for (let i = 0; i < 3; i++) {
          lineOffsetsPct[i] = -in2(range01(t, i * 0.04, i * 0.04 + 0.2)) * 134;
        }
        const fOut = 1 - smooth(range01(t, 0, 0.2));
        labelOpacity = fOut;
        copyOpacity = fOut;
        linkOpacity = fOut;
        compOpacity = fOut;
      } else {
        for (let i = 0; i < 3; i++) {
          lineOffsetsPct[i] = (1 - out5(range01(t, 0.66 + i * 0.08, 0.66 + i * 0.08 + 0.7))) * 136;
        }
        const fIn = smooth(range01(t, 0.85, 1.35));
        labelOpacity = fIn;
        copyOpacity = fIn;
        linkOpacity = fIn;
        compOpacity = smooth(range01(t, 1.0, 1.5));
      }
    }

    const textColorHex = rgbToCssHex(textRgb);
    this.cb.onHeroTextStyle({
      layerOpacity,
      labelOpacity,
      copyOpacity,
      linkOpacity,
      compOpacity,
      lineOffsetsPct,
      textColorHex,
    });

    // Finale text headlines
    const h1In = smooth(range01(q, 0.5, 0.66));
    const h1Out = smooth(range01(q, 0.78, 0.86));
    const h1Opacity = h1In * (1 - h1Out);
    const h1Y = (1 - h1In) * 30 - h1Out * 22;

    const h2In = smooth(range01(q, 0.84, 0.97));
    const h2Opacity = h2In;
    const h2Y = (1 - h2In) * 30;
    this.cb.onFinaleTextStyle({ h1Opacity, h1Y, h2Opacity, h2Y });

    // Nav transitions smoothly from active slide ink to dark #4a2f3a in finale
    const navMix = smooth(range01(heroOffset / Math.max(1, this.height), 0.35, 0.75));
    const navColorHex = rgbToCssHex(lerp3(textRgb, COLOR_DARK_RGB, navMix));
    const navOpacity = this.introActive ? smooth(range01(this.introElapsed, 1.4, 1.85)) : 1;

    this.cb.onScrollOffsets(
      -heroOffset,
      this.height - heroOffset,
      navColorHex,
      navOpacity,
      heroOffset > this.height * 0.45
    );
  }
}
