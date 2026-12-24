import { useEffect, useRef } from 'react';

type PetalKind =
  | 'crimson-rose'
  | 'blush-rose'
  | 'white-rose'
  | 'dusty-rose'
  | 'pearl-petal'
  | 'berry-rose';

interface PetalPalette {
  kind: PetalKind;
  inner: string;
  mid: string;
  outer: string;
  rim: string;
  vein: string;
  shadow: string;
}

const PETAL_PALETTES: PetalPalette[] = [
  {
    kind: 'crimson-rose',
    inner: '#d45275',
    mid: '#a6264b',
    outer: '#6f132e',
    rim: 'rgba(255, 224, 232, 0.42)',
    vein: 'rgba(255, 210, 222, 0.28)',
    shadow: 'rgba(78, 15, 36, 0.14)',
  },
  {
    kind: 'blush-rose',
    inner: '#ffe4eb',
    mid: '#f2adc0',
    outer: '#d57491',
    rim: 'rgba(255, 255, 255, 0.56)',
    vein: 'rgba(255, 244, 247, 0.36)',
    shadow: 'rgba(140, 29, 64, 0.11)',
  },
  {
    kind: 'white-rose',
    inner: '#ffffff',
    mid: '#fef0f4',
    outer: '#ecc9d4',
    rim: 'rgba(255, 255, 255, 0.72)',
    vein: 'rgba(196, 128, 148, 0.24)',
    shadow: 'rgba(140, 29, 64, 0.1)',
  },
  {
    kind: 'dusty-rose',
    inner: '#f2c4d0',
    mid: '#d4869b',
    outer: '#a44d66',
    rim: 'rgba(255, 240, 244, 0.45)',
    vein: 'rgba(255, 234, 240, 0.3)',
    shadow: 'rgba(78, 15, 36, 0.12)',
  },
  {
    kind: 'pearl-petal',
    inner: '#ffffff',
    mid: '#fae6ec',
    outer: '#e3b5c4',
    rim: 'rgba(255, 255, 255, 0.65)',
    vein: 'rgba(180, 102, 126, 0.22)',
    shadow: 'rgba(140, 29, 64, 0.09)',
  },
  {
    kind: 'berry-rose',
    inner: '#e06788',
    mid: '#b42e57',
    outer: '#7d1938',
    rim: 'rgba(255, 228, 236, 0.38)',
    vein: 'rgba(255, 218, 228, 0.28)',
    shadow: 'rgba(78, 15, 36, 0.14)',
  },
];

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  layer: 'far' | 'mid' | 'bokeh';
  depth: number;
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

function createPetal(
  width: number,
  height: number,
  layer: 'far' | 'mid' | 'bokeh',
  scatterY = true
): PetalParticle {
  const palette = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
  const depth =
    layer === 'far'
      ? 0.32 + Math.random() * 0.24
      : layer === 'mid'
        ? 0.62 + Math.random() * 0.35
        : 1.05 + Math.random() * 0.38;

  const baseSize =
    palette.kind === 'crimson-rose' || palette.kind === 'berry-rose'
      ? 24 + Math.random() * 18
      : palette.kind === 'white-rose' || palette.kind === 'pearl-petal'
        ? 22 + Math.random() * 16
        : 20 + Math.random() * 18;

  const size =
    layer === 'far'
      ? baseSize * 0.68
      : layer === 'mid'
        ? baseSize * (0.9 + Math.random() * 0.32)
        : baseSize * (1.8 + Math.random() * 0.7);

  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -60 - Math.random() * 100,
    size,
    layer,
    depth,
    vx: (Math.random() - 0.35) * 14 * depth,
    vy: (11 + Math.random() * 18) * (layer === 'bokeh' ? 0.65 : depth),
    swayAmp: (18 + Math.random() * 28) * depth,
    swayFreq: 0.4 + Math.random() * 0.65,
    swayPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (layer === 'bokeh' ? 0.34 : 0.75),
    tilt: Math.random() * Math.PI * 2,
    tiltSpeed: 0.42 + Math.random() * 0.85,
    opacity:
      layer === 'far'
        ? 0.28 + Math.random() * 0.16
        : layer === 'mid'
          ? 0.48 + Math.random() * 0.28
          : 0.16 + Math.random() * 0.1,
    palette,
    curl: (Math.random() - 0.5) * 0.3,
  };
}

function tracePetalOutline(
  ctx: CanvasRenderingContext2D,
  kind: PetalKind,
  s: number,
  curl: number
) {
  const c = curl * s;
  ctx.beginPath();
  if (kind === 'crimson-rose' || kind === 'blush-rose' || kind === 'berry-rose') {
    ctx.moveTo(0, s * 0.49);
    ctx.bezierCurveTo(-s * 0.6 + c, s * 0.28, -s * 0.56, -s * 0.34, -s * 0.09, -s * 0.47);
    ctx.quadraticCurveTo(0, -s * 0.36, s * 0.09, -s * 0.47);
    ctx.bezierCurveTo(s * 0.56, -s * 0.34, s * 0.6 + c, s * 0.28, 0, s * 0.49);
  } else {
    ctx.moveTo(0, s * 0.52);
    ctx.bezierCurveTo(-s * 0.52 + c, s * 0.24, -s * 0.46, -s * 0.34, -s * 0.06, -s * 0.48);
    ctx.quadraticCurveTo(0, -s * 0.4, s * 0.06, -s * 0.48);
    ctx.bezierCurveTo(s * 0.46, -s * 0.34, s * 0.52 + c, s * 0.24, 0, s * 0.52);
  }
  ctx.closePath();
}

function drawPetal(ctx: CanvasRenderingContext2D, p: PetalParticle) {
  const s = p.size;
  const flutterX = 0.36 + 0.64 * Math.abs(Math.cos(p.tilt));
  const flutterY = 0.85 + 0.15 * Math.sin(p.tilt * 1.25);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(flutterX, flutterY);
  ctx.globalAlpha = p.opacity;

  // Soft depth shadow for mid-layer crisp rose petals
  if (p.layer === 'mid') {
    ctx.save();
    ctx.translate(3 * p.depth, 5 * p.depth);
    ctx.fillStyle = p.palette.shadow;
    tracePetalOutline(ctx, p.palette.kind, s, p.curl);
    ctx.fill();
    ctx.restore();
  }

  // Multi-stop velvety rose gradient fill
  const grad = ctx.createRadialGradient(-s * 0.08, -s * 0.18, s * 0.05, 0, s * 0.12, s * 0.84);
  grad.addColorStop(0, p.palette.inner);
  grad.addColorStop(0.55, p.palette.mid);
  grad.addColorStop(1, p.palette.outer);
  ctx.fillStyle = grad;
  tracePetalOutline(ctx, p.palette.kind, s, p.curl);
  ctx.fill();

  if (p.layer !== 'bokeh') {
    ctx.strokeStyle = p.palette.rim;
    ctx.lineWidth = Math.max(0.6, s * 0.024);
    ctx.stroke();

    ctx.strokeStyle = p.palette.vein;
    ctx.lineWidth = Math.max(0.5, s * 0.02);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.43);
    ctx.quadraticCurveTo(s * 0.04, 0, 0, -s * 0.36);
    ctx.stroke();

    if (p.layer === 'mid') {
      ctx.lineWidth = Math.max(0.4, s * 0.014);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.18);
      ctx.quadraticCurveTo(-s * 0.16, s * 0.02, -s * 0.24, -s * 0.15);
      ctx.moveTo(0, s * 0.15);
      ctx.quadraticCurveTo(s * 0.16, -s * 0.01, s * 0.24, -s * 0.16);
      ctx.moveTo(0, -s * 0.05);
      ctx.quadraticCurveTo(-s * 0.12, -s * 0.16, -s * 0.17, -s * 0.28);
      ctx.moveTo(0, -s * 0.06);
      ctx.quadraticCurveTo(s * 0.12, -s * 0.17, s * 0.17, -s * 0.28);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function FloatingPetalsBackground() {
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
      const farCount = width < 640 ? 14 : 24;
      const midCount = width < 640 ? 18 : width < 1024 ? 26 : 34;
      const bokehCount = width < 640 ? 4 : 8;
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
      scrollBoost = Math.max(-220, Math.min(220, scrollBoost + dy * 0.5));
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

      const breeze = Math.sin(elapsed * 0.32) * 14 + Math.cos(elapsed * 0.19) * 8;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const sway = Math.sin(elapsed * p.swayFreq + p.swayPhase) * p.swayAmp;

        let pushX = 0;
        let pushY = 0;
        if (pointerX > -500 && p.layer !== 'far') {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const distSq = dx * dx + dy * dy;
          const radius = 155;
          if (distSq > 4 && distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 72 * p.depth;
            pushX = (dx / dist) * force;
            pushY = (dy / dist) * force * 0.7;
          }
        }

        p.x += (p.vx + breeze * p.depth + sway + pushX) * dt;
        p.y += (p.vy - scrollBoost * 0.24 * p.depth + pushY) * dt;
        p.rot += (p.rotSpeed + pushX * 0.008) * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > height + 90) {
          petals[i] = createPetal(width, height, p.layer, false);
        } else if (p.y < -140) {
          p.y = height + 65;
          p.x = Math.random() * width;
        }
        if (p.x > width + 90) p.x = -65;
        if (p.x < -90) p.x = width + 65;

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
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-clip"
      aria-hidden="true"
    >
      <div className="sticky top-0 h-[100svh] w-full">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
