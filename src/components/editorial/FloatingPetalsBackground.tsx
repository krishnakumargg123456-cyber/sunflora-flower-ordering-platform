import { useMemo, type CSSProperties } from 'react';

type BotanicalPetalKind =
  | 'crimson-rose'
  | 'blush-peony'
  | 'sunflower-ray'
  | 'daisy-ivory'
  | 'lavender-floret'
  | 'sky-hydrangea'
  | 'coral-tulip'
  | 'jasmine-pearl';

interface PetalSpec {
  id: number;
  kind: BotanicalPetalKind;
  left: string;
  size: number;
  dur: string;
  delay: string;
  opacity: number;
  variant: 'a' | 'b' | 'c' | 'd';
  blur?: number;
}

const PETAL_GRADIENTS: Record<
  BotanicalPetalKind,
  { inner: string; mid: string; outer: string; vein: string }
> = {
  'crimson-rose': { inner: '#f38ca6', mid: '#b5284e', outer: '#6d122d', vein: 'rgba(255,224,232,0.42)' },
  'blush-peony': { inner: '#fff2f6', mid: '#f3acc1', outer: '#d67090', vein: 'rgba(255,250,252,0.52)' },
  'sunflower-ray': { inner: '#fff199', mid: '#f5b828', outer: '#cf8008', vein: 'rgba(255,248,200,0.46)' },
  'daisy-ivory': { inner: '#ffffff', mid: '#fbf4ea', outer: '#e8d4bc', vein: 'rgba(210,182,148,0.34)' },
  'lavender-floret': { inner: '#f2ebff', mid: '#a88ad9', outer: '#6c4ca6', vein: 'rgba(240,232,255,0.44)' },
  'sky-hydrangea': { inner: '#f3f8ff', mid: '#a8c8f2', outer: '#6b94ce', vein: 'rgba(228,240,255,0.46)' },
  'coral-tulip': { inner: '#ffe0d2', mid: '#ef8878', outer: '#c74850', vein: 'rgba(255,232,222,0.44)' },
  'jasmine-pearl': { inner: '#ffffff', mid: '#fdf1f5', outer: '#e2becb', vein: 'rgba(196,132,154,0.32)' },
};

const PETAL_PATHS: Record<BotanicalPetalKind, { main: string; vein: string }> = {
  // Classic notched velvet rose petal
  'crimson-rose': {
    main: 'M50 92 C18 76 12 36 32 14 C38 8 46 16 50 22 C54 16 62 8 68 14 C88 36 82 76 50 92 Z',
    vein: 'M50 86 Q52 52 50 26 M50 62 Q38 50 30 34 M50 60 Q62 48 70 34',
  },
  // Wide ruffled peony petal
  'blush-peony': {
    main: 'M50 90 C14 78 8 42 22 18 C30 8 40 18 46 12 C52 6 60 16 68 12 C80 18 92 42 82 74 C76 84 62 88 50 90 Z',
    vein: 'M50 84 Q49 52 50 18 M50 64 Q34 52 24 34 M50 62 Q66 50 76 34',
  },
  // Slender sunlit sunflower ray petal
  'sunflower-ray': {
    main: 'M50 96 C32 72 30 32 50 4 C70 32 68 72 50 96 Z',
    vein: 'M50 90 L50 12 M50 64 Q42 50 39 36 M50 64 Q58 50 61 36',
  },
  // Crisp daisy / chamomile petal
  'daisy-ivory': {
    main: 'M50 94 C35 72 34 30 50 8 C66 30 65 72 50 94 Z',
    vein: 'M50 88 L50 16',
  },
  // Petite cupped lavender floret
  'lavender-floret': {
    main: 'M50 88 C26 70 22 38 38 14 C44 8 56 8 62 14 C78 38 74 70 50 88 Z',
    vein: 'M50 82 Q51 48 50 16 M50 56 Q39 46 34 34 M50 56 Q61 46 66 34',
  },
  // Rounded soft hydrangea petal
  'sky-hydrangea': {
    main: 'M50 86 C18 76 14 34 34 16 C44 10 56 10 66 16 C86 34 82 76 50 86 Z',
    vein: 'M50 80 Q50 48 50 18 M50 58 Q36 46 28 32 M50 58 Q64 46 72 32',
  },
  // Sculpted sweeping tulip petal
  'coral-tulip': {
    main: 'M50 94 C20 78 18 38 42 12 C47 6 53 6 58 12 C82 38 80 78 50 94 Z',
    vein: 'M50 88 Q48 52 50 16 M50 68 Q36 52 32 34 M50 68 Q64 52 68 34',
  },
  // Graceful teardrop jasmine petal
  'jasmine-pearl': {
    main: 'M50 90 C24 72 24 38 50 8 C76 38 76 72 50 90 Z',
    vein: 'M50 84 Q51 50 50 16',
  },
};

const ALL_SPECIES: BotanicalPetalKind[] = [
  'crimson-rose',
  'blush-peony',
  'sunflower-ray',
  'daisy-ivory',
  'lavender-floret',
  'sky-hydrangea',
  'coral-tulip',
  'jasmine-pearl',
];

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildPetals(count: number, seed: number): PetalSpec[] {
  const rand = seeded(seed);
  const variants: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
  return Array.from({ length: count }, (_, i) => {
    const kind = ALL_SPECIES[i % ALL_SPECIES.length];
    const isFar = i % 4 === 0;
    const isBokeh = i % 9 === 0;
    const baseSize = isBokeh ? 28 + rand() * 8 : isFar ? 14 + rand() * 6 : 19 + rand() * 10;
    const durSec = isFar ? 18 + rand() * 8 : isBokeh ? 22 + rand() * 6 : 13 + rand() * 7;
    const delaySec = -(rand() * durSec);
    // Distribute evenly across horizontal lanes so petals stay balanced & airy
    const slot = ((i + rand() * 0.72) / count) * 96 + 1;
    return {
      id: i,
      kind,
      left: `${slot.toFixed(2)}%`,
      size: Math.round(baseSize),
      dur: `${durSec.toFixed(1)}s`,
      delay: `${delaySec.toFixed(1)}s`,
      opacity: isBokeh ? 0.24 : isFar ? 0.42 : 0.62,
      variant: variants[i % variants.length],
      blur: isBokeh ? 1.4 : isFar ? 0.35 : 0,
    };
  });
}

function BotanicalPetalSvg({ kind, idPrefix }: { kind: BotanicalPetalKind; idPrefix: string }) {
  const g = PETAL_GRADIENTS[kind];
  const p = PETAL_PATHS[kind];
  const gradId = `${idPrefix}-${kind}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className="block h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="42%" cy="28%" r="72%">
          <stop offset="0%" stopColor={g.inner} />
          <stop offset="56%" stopColor={g.mid} />
          <stop offset="100%" stopColor={g.outer} />
        </radialGradient>
      </defs>
      <path d={p.main} fill={`url(#${gradId})`} />
      <path
        d={p.vein}
        fill="none"
        stroke={g.vein}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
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
  const petals = useMemo(() => {
    const base = mode === 'modal' ? 20 : 28;
    const count = Math.max(8, Math.min(34, Math.round(base * intensity)));
    const seed = mode === 'modal' ? 771122 : 20261227;
    return buildPetals(count, seed);
  }, [mode, intensity]);

  const idPrefix = mode === 'modal' ? 'sf-pm' : mode === 'fixed' ? 'sf-pf' : 'sf-ps';

  const layer = (
    <>
      {petals.map((petal) => (
        <span
          key={petal.id}
          className={`sf-svg-petal sf-svg-petal-${petal.variant}`}
          style={
            {
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              filter: petal.blur ? `blur(${petal.blur}px) drop-shadow(0 3px 6px rgba(78,15,36,0.12))` : 'drop-shadow(0 4px 8px rgba(78,15,36,0.14))',
              '--petal-opacity': String(petal.opacity),
              '--petal-dur': petal.dur,
              '--petal-delay': petal.delay,
            } as CSSProperties
          }
        >
          <BotanicalPetalSvg kind={petal.kind} idPrefix={idPrefix} />
        </span>
      ))}
    </>
  );

  if (mode === 'fixed') {
    return (
      <div
        className={`pointer-events-none fixed inset-0 z-[12] overflow-hidden ${className}`}
        aria-hidden="true"
      >
        {layer}
      </div>
    );
  }

  if (mode === 'modal') {
    return (
      <div
        className={`pointer-events-none fixed inset-0 z-[2] overflow-hidden ${className}`}
        aria-hidden="true"
      >
        {layer}
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-clip ${className}`}
      aria-hidden="true"
    >
      <div className="sticky top-0 h-[100svh] w-full">{layer}</div>
    </div>
  );
}
