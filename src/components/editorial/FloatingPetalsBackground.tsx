import { useEffect, useRef } from 'react';

type BotanicalPetalKind =
  | 'crimson-rose'
  | 'blush-peony'
  | 'sunflower-ray'
  | 'daisy-ivory'
  | 'lavender-floret'
  | 'sky-hydrangea'
  | 'coral-tulip'
  | 'jasmine-pearl';

type DriftDirection =
  | 'down-right'
  | 'down-left'
  | 'left-to-right'
  | 'right-to-left'
  | 'up-swirl'
  | 'gentle-fall';

interface PetalPalette {
  kind: BotanicalPetalKind;
  inner: string;
  mid: string;
  outer: string;
  rim: string;
  vein: string;
  shadow: string;
  baseSize: number;
}

const BOTANICAL_PALETTES: PetalPalette[] = [
  {
    kind: 'crimson-rose',
    inner: '#dc5679',
    mid: '#a6264b',
    outer: '#6b122c',
    rim: 'rgba(255, 224, 232, 0.45)',
    vein: 'rgba(255, 214, 226, 0.30)',
    shadow: 'rgba(78, 15, 36, 0.14)',
    baseSize: 28,
  },
  {
    kind: 'blush-peony',
    inner: '#ffeaf0',
    mid: '#f4aec3',
    outer: '#d97695',
    rim: 'rgba(255, 255, 255, 0.62)',
    vein: 'rgba(255, 245, 248, 0.36)',
    shadow: 'rgba(140, 29, 64, 0.11)',
    baseSize: 32,
  },
  {
    kind: 'sunflower-ray',
    inner: '#ffec8b',
    mid: '#f5b92a',
    outer: '#cf820a',
    rim: 'rgba(255, 250, 210, 0.56)',
    vein: 'rgba(255, 244, 180, 0.38)',
    shadow: 'rgba(146, 86, 8, 0.12)',
    baseSize: 29,
  },
  {
    kind: 'daisy-ivory',
    inner: '#ffffff',
    mid: '#fffaf0',
    outer: '#f0dfcc',
    rim: 'rgba(255, 255, 255, 0.78)',
    vein: 'rgba(214, 188, 156, 0.28)',
    shadow: 'rgba(92, 68, 42, 0.10)',
    baseSize: 25,
  },
  {
    kind: 'lavender-floret',
    inner: '#efe6ff',
    mid: '#a88bd8',
    outer: '#6f4ea8',
    rim: 'rgba(255, 255, 255, 0.54)',
    vein: 'rgba(235, 224, 255, 0.32)',
    shadow: 'rgba(72, 46, 118, 0.13)',
    baseSize: 22,
  },
  {
    kind: 'sky-hydrangea',
    inner: '#f2f7ff',
    mid: '#a9c8f0',
    outer: '#6f96cf',
    rim: 'rgba(255, 255, 255, 0.65)',
    vein: 'rgba(220, 236, 255, 0.34)',
    shadow: 'rgba(46, 78, 128, 0.11)',
    baseSize: 24,
  },
  {
    kind: 'coral-tulip',
    inner: '#ffd9c9',
    mid: '#f08a7a',
    outer: '#c94c53',
    rim: 'rgba(255, 238, 228, 0.55)',
    vein: 'rgba(255, 226, 214, 0.30)',
    shadow: 'rgba(130, 38, 46, 0.12)',
    baseSize: 30,
  },
  {
    kind: 'jasmine-pearl',
    inner: '#ffffff',
    mid: '#fef2f6',
    outer: '#e6c6d2',
    rim: 'rgba(255, 255, 255, 0.80)',
    vein: 'rgba(196, 134, 156, 0.24)',
    shadow: 'rgba(110, 38, 60, 0.09)',
    baseSize: 22,
  },
];

const DIRECTIONS: DriftDirection[] = [
  'down-right',
  'down-left',
  'left-to-right',
  'right-to-left',
  'up-swirl',
  'gentle-fall',
];

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  layer: 'far' | 'mid' | 'bokeh';
  depth: number;
  direction: DriftDirection;
  vx: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  opacity: number;
  palette: PetalPalette;
  curl: number;
}

function velocityForDirection(direction: DriftDirection, depth: number): { vx: number; vy: number } {
  switch (direction) {
    case 'left-to-right':
      return {
        vx: (26 + Math.random() * 24) * depth,
        vy: (Math.random() - 0.42) * 16 * depth,
      };
    case 'right-to-left':
      return {
        vx: -(26 + Math.random() * 24) * depth,
        vy: (Math.random() - 0.42) * 16 * depth,
      };
    case 'down-right':
      return {
        vx: (16 + Math.random() * 18) * depth,
        vy: (14 + Math.random() * 18) * depth,
      };
    case 'down-left':
      return {
        vx: -(16 + Math.random() * 18) * depth,
        vy: (14 + Math.random() * 18) * depth,
      };
    case 'up-swirl':
      return {
        vx: (Math.random() - 0.5) * 28 * depth,
        vy: -(10 + Math.random() * 14) * depth,
      };
    case 'gentle-fall':
    default:
      return {
        vx: (Math.random() - 0.5) * 16 * depth,
        vy: (14 + Math.random() * 16) * depth,
      };
  }
}

function spawnPositionForDirection(
  direction: DriftDirection,
  width: number,
  height: number,
  scatterAll: boolean
): { x: number; y: number } {
  if (scatterAll) {
    return { x: Math.random() * width, y: Math.random() * height };
  }
  const pad = 65;
  switch (direction) {
    case 'left-to-right':
      return { x: -pad - Math.random() * 60, y: Math.random() * height };
    case 'right-to-left':
      return { x: width + pad + Math.random() * 60, y: Math.random() * height };
    case 'up-swirl':
      return { x: Math.random() * width, y: height + pad + Math.random() * 50 };
    case 'down-right':
      return Math.random() < 0.5
        ? { x: -pad, y: Math.random() * height * 0.7 }
        : { x: Math.random() * width * 0.75, y: -pad };
    case 'down-left':
      return Math.random() < 0.5
        ? { x: width + pad, y: Math.random() * height * 0.7 }
        : { x: width * 0.25 + Math.random() * width * 0.75, y: -pad };
    case 'gentle-fall':
    default:
      return { x: Math.random() * width, y: -pad - Math.random() * 60 };
  }
}

function createPetal(
  width: number,
  height: number,
  layer: 'far' | 'mid' | 'bokeh',
  scatterAll = true
): PetalParticle {
  const palette = BOTANICAL_PALETTES[Math.floor(Math.random() * BOTANICAL_PALETTES.length)];
  const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  const depth =
    layer === 'far'
      ? 0.36 + Math.random() * 0.24
      : layer === 'mid'
        ? 0.68 + Math.random() * 0.34
        : 1.05 + Math.random() * 0.35;

  const sizeVariance = palette.baseSize * (0.78 + Math.random() * 0.52);
  const size =
    layer === 'far'
      ? sizeVariance * 0.64
      : layer === 'mid'
        ? sizeVariance * 0.96
        : sizeVariance * 1.65;

  const { x, y } = spawnPositionForDirection(direction, width, height, scatterAll);
  const { vx, vy } = velocityForDirection(direction, depth);

  return {
    x,
    y,
    size,
    layer,
    depth,
    direction,
    vx,
    vy,
    swayAmp: (14 + Math.random() * 24) * depth,
    swayFreq: 0.45 + Math.random() * 0.75,
    swayPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (layer === 'bokeh' ? 0.36 : 0.92),
    tilt: Math.random() * Math.PI * 2,
    tiltSpeed: 0.45 + Math.random() * 0.95,
    opacity:
      layer === 'far'
        ? 0.24 + Math.random() * 0.14
        : layer === 'mid'
          ? 0.42 + Math.random() * 0.26
          : 0.12 + Math.random() * 0.08,
    palette,
    curl: (Math.random() - 0.5) * 0.28,
  };
}

function traceBotanicalPetal(
  ctx: CanvasRenderingContext2D,
  kind: BotanicalPetalKind,
  s: number,
  curl: number
) {
  const c = curl * s;
  ctx.beginPath();

  switch (kind) {
    case 'crimson-rose':
      // Classic notched velvety rose petal
      ctx.moveTo(0, s * 0.48);
      ctx.bezierCurveTo(-s * 0.62 + c, s * 0.28, -s * 0.58, -s * 0.34, -s * 0.1, -s * 0.46);
      ctx.quadraticCurveTo(0, -s * 0.34, s * 0.1, -s * 0.46);
      ctx.bezierCurveTo(s * 0.58, -s * 0.34, s * 0.62 + c, s * 0.28, 0, s * 0.48);
      break;

    case 'blush-peony':
      // Wide ruffled peony cup petal
      ctx.moveTo(0, s * 0.44);
      ctx.bezierCurveTo(-s * 0.72 + c, s * 0.18, -s * 0.68, -s * 0.38, -s * 0.22, -s * 0.48);
      ctx.quadraticCurveTo(-s * 0.06, -s * 0.36, 0, -s * 0.5);
      ctx.quadraticCurveTo(s * 0.08, -s * 0.38, s * 0.24, -s * 0.47);
      ctx.bezierCurveTo(s * 0.68, -s * 0.36, s * 0.72 + c, s * 0.18, 0, s * 0.44);
      break;

    case 'sunflower-ray':
      // Long slender sunlit golden petal
      ctx.moveTo(0, s * 0.58);
      ctx.bezierCurveTo(-s * 0.28 + c, s * 0.24, -s * 0.26, -s * 0.28, 0, -s * 0.58);
      ctx.bezierCurveTo(s * 0.26, -s * 0.28, s * 0.28 + c, s * 0.24, 0, s * 0.58);
      break;

    case 'daisy-ivory':
      // Crisp oval chamomile/daisy petal
      ctx.moveTo(0, s * 0.54);
      ctx.bezierCurveTo(-s * 0.24 + c, s * 0.3, -s * 0.22, -s * 0.36, 0, -s * 0.54);
      ctx.bezierCurveTo(s * 0.22, -s * 0.36, s * 0.24 + c, s * 0.3, 0, s * 0.54);
      break;

    case 'lavender-floret':
      // Petite cupped violet lavender bud/petal
      ctx.moveTo(0, s * 0.46);
      ctx.bezierCurveTo(-s * 0.38 + c, s * 0.18, -s * 0.42, -s * 0.28, 0, -s * 0.46);
      ctx.bezierCurveTo(s * 0.42, -s * 0.28, s * 0.38 + c, s * 0.18, 0, s * 0.46);
      break;

    case 'sky-hydrangea':
      // Rounded wide soft hydrangea petal
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s * 0.54 + c, s * 0.24, -s * 0.52, -s * 0.4, 0, -s * 0.42);
      ctx.bezierCurveTo(s * 0.52, -s * 0.4, s * 0.54 + c, s * 0.24, 0, s * 0.4);
      break;

    case 'coral-tulip':
      // Sculpted sweeping arched tulip petal
      ctx.moveTo(0, s * 0.54);
      ctx.bezierCurveTo(-s * 0.48 + c, s * 0.32, -s * 0.38, -s * 0.32, -s * 0.04, -s * 0.52);
      ctx.quadraticCurveTo(0, -s * 0.56, s * 0.04, -s * 0.52);
      ctx.bezierCurveTo(s * 0.38, -s * 0.32, s * 0.48 + c, s * 0.32, 0, s * 0.54);
      break;

    case 'jasmine-pearl':
    default:
      // Graceful pointed teardrop jasmine/lily petal
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.4 + c, s * 0.2, -s * 0.32, -s * 0.22, 0, -s * 0.56);
      ctx.bezierCurveTo(s * 0.32, -s * 0.22, s * 0.4 + c, s * 0.2, 0, s * 0.5);
      break;
  }

  ctx.closePath();
}

function drawPetal(ctx: CanvasRenderingContext2D, p: PetalParticle) {
  const s = p.size;
  const flutterX = 0.38 + 0.62 * Math.abs(Math.cos(p.tilt));
  const flutterY = 0.84 + 0.16 * Math.sin(p.tilt * 1.28);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(flutterX, flutterY);
  ctx.globalAlpha = p.opacity;

  if (p.layer === 'mid') {
    ctx.save();
    ctx.translate(2.5 * p.depth, 4 * p.depth);
    ctx.fillStyle = p.palette.shadow;
    traceBotanicalPetal(ctx, p.palette.kind, s, p.curl);
    ctx.fill();
    ctx.restore();
  }

  const grad = ctx.createRadialGradient(-s * 0.08, -s * 0.18, s * 0.04, 0, s * 0.1, s * 0.82);
  grad.addColorStop(0, p.palette.inner);
  grad.addColorStop(0.55, p.palette.mid);
  grad.addColorStop(1, p.palette.outer);
  ctx.fillStyle = grad;
  traceBotanicalPetal(ctx, p.palette.kind, s, p.curl);
  ctx.fill();

  if (p.layer !== 'bokeh') {
    ctx.strokeStyle = p.palette.rim;
    ctx.lineWidth = Math.max(0.55, s * 0.024);
    ctx.stroke();

    ctx.strokeStyle = p.palette.vein;
    ctx.lineWidth = Math.max(0.45, s * 0.018);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.quadraticCurveTo(s * 0.04, 0, 0, -s * 0.38);
    ctx.stroke();

    if (p.layer === 'mid' && p.palette.kind !== 'sunflower-ray' && p.palette.kind !== 'daisy-ivory') {
      ctx.lineWidth = Math.max(0.35, s * 0.013);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.16);
      ctx.quadraticCurveTo(-s * 0.16, 0, -s * 0.24, -s * 0.16);
      ctx.moveTo(0, s * 0.14);
      ctx.quadraticCurveTo(s * 0.16, -s * 0.01, s * 0.24, -s * 0.16);
      ctx.stroke();
    }
  }

  ctx.restore();
}

interface FloatingPetalsBackgroundProps {
  /** 'fixed' blankets the whole viewport across every section; 'modal' fills an overlay; 'sticky' stays inside a wrapper */
  mode?: 'fixed' | 'modal' | 'sticky';
  /** Relative density multiplier (default 1) */
  intensity?: number;
  className?: string;
}

export function FloatingPetalsBackground({
  mode = 'sticky',
  intensity = 1,
  className = '',
}: FloatingPetalsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let petals: PetalParticle[] = [];
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let pointerX = -999;
    let pointerY = -999;

    const populate = () => {
      const farCount = Math.round((width < 640 ? 12 : 22) * intensity);
      const midCount = Math.round((width < 640 ? 16 : width < 1024 ? 26 : 36) * intensity);
      const bokehCount = Math.round((width < 640 ? 4 : 8) * intensity);
      petals = [
        ...Array.from({ length: farCount }, () => createPetal(width, height, 'far', true)),
        ...Array.from({ length: midCount }, () => createPetal(width, height, 'mid', true)),
        ...Array.from({ length: bokehCount }, () => createPetal(width, height, 'bokeh', true)),
      ];
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (petals.length === 0) populate();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onScroll = () => {
      const nextY = window.scrollY;
      const dy = nextY - lastScrollY;
      lastScrollY = nextY;
      scrollBoost = Math.max(-220, Math.min(220, scrollBoost + dy * 0.45));
    };
    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onPointerLeave = () => {
      pointerX = -999;
      pointerY = -999;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      for (const p of petals) drawPetal(ctx, p);
      return () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;
      scrollBoost *= Math.pow(0.06, dt);

      const swirlX = Math.sin(elapsed * 0.28) * 14 + Math.cos(elapsed * 0.17) * 9;
      const swirlY = Math.cos(elapsed * 0.23) * 6;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const swayX = Math.sin(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp;
        const swayY = Math.cos(elapsed * p.swayFreq * 0.8 + p.swayPhase) * (p.swayAmp * 0.45);

        let pushX = 0;
        let pushY = 0;
        if (pointerX > -500 && p.layer !== 'far') {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const distSq = dx * dx + dy * dy;
          const radius = 150;
          if (distSq > 4 && distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 76 * p.depth;
            pushX = (dx / dist) * force;
            pushY = (dy / dist) * force * 0.75;
          }
        }

        p.x += (p.vx + swirlX * p.depth * 0.55 + swayX + pushX) * dt;
        p.y += (p.vy + swirlY * p.depth * 0.55 + swayY - scrollBoost * 0.2 * p.depth + pushY) * dt;
        p.rot += (p.rotSpeed + pushX * 0.009) * dt;
        p.tilt += p.tiltSpeed * dt;

        const outOfBounds =
          p.x < -120 || p.x > width + 120 || p.y < -120 || p.y > height + 120;
        if (outOfBounds) {
          petals[i] = createPetal(width, height, p.layer, false);
        }

        drawPetal(ctx, p);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [intensity]);

  if (mode === 'fixed') {
    return (
      <div
        className={`pointer-events-none fixed inset-0 z-[12] overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    );
  }

  if (mode === 'modal') {
    return (
      <div
        className={`pointer-events-none fixed inset-0 z-[2] overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-clip ${className}`}
      aria-hidden="true"
    >
      <div className="sticky top-0 h-[100svh] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
