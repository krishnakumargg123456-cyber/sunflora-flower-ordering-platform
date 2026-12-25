import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Fan,
  Minus,
  Plus,
  ReceiptText,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ATELIER_ADDONS,
  ATELIER_FILLERS,
  type AddonId,
  type AtelierCardDef,
  type AtelierRibbonDef,
  type AtelierStyleDef,
  type AtelierWrapDef,
  type FillerId,
  type FlowerSpeciesId,
  type SelectedStemEntry,
  getColorSwatch,
  getFlowerDef,
} from '../../data/atelierData';

export type PreviewFocus =
  | { type: 'flower'; flowerId: FlowerSpeciesId; colorId: string; count?: number }
  | { type: 'style'; styleId: AtelierStyleDef['id'] }
  | { type: 'addon'; addonId: AddonId }
  | null;

interface LiveBouquetCanvasProps {
  bouquetTitle: string;
  stems: SelectedStemEntry[];
  fillers: FillerId[];
  styleDef: AtelierStyleDef;
  wrapDef: AtelierWrapDef;
  ribbonDef: AtelierRibbonDef;
  cardDef: AtelierCardDef;
  addons: AddonId[];
  cardMessage: string;
  recipientName?: string;
  senderName?: string;
  occasionTag?: string;
  activeTemplateImage?: string | null;
  previewFocus?: PreviewFocus;
  burstKey: number;
  priceBreakdown: {
    stemsCost: number;
    fillersCost: number;
    addonsCost: number;
    baseAndWrap: number;
    total: number;
  };
  onStepStem?: (flowerId: FlowerSpeciesId, delta: number, colorId: string) => void;
  onRemoveStemEntry?: (flowerId: FlowerSpeciesId, colorId: string) => void;
}

const DARK_BG_IMAGES = new Set([
  '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
  '/src/assets/images/real_bouquet_daisies_1798097743761.jpg',
]);

const CONTAIN_CUTOUT_IMAGES = new Set([
  '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
  '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
  '/src/assets/images/natural_bouquet_sunflowers_1798103519326.jpg',
  '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
  '/src/assets/images/natural_bouquet_bluebells_1798103517687.jpg',
  '/src/assets/images/real_bouquet_roses_1798097741790.jpg',
  '/src/assets/images/real_bouquet_tulips_1798097742181.jpg',
  '/src/assets/images/real_bouquet_sunflowers_1798097743229.jpg',
  '/src/assets/images/real_bouquet_lavender_1798097743666.jpg',
  '/src/assets/images/real_bouquet_bluebells_1798097744060.jpg',
  '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
  '/src/assets/images/real_bouquet_daisies_1798097743761.jpg',
  '/src/assets/images/single_red_rose_stem.jpg',
  '/src/assets/images/single_sunflower_stem.jpg',
  '/src/assets/images/single_pink_lotus_stem.jpg',
  '/src/assets/images/double_red_white_roses.jpg',
  '/src/assets/images/double_peony_pair.jpg',
  '/src/assets/images/double_lilies_pair.jpg',
]);

/** Resolve exact real photo per single stem species + color for the Live Stem Fan */
function stemPhotoFor(flowerId: FlowerSpeciesId, colorId: string): string {
  switch (flowerId) {
    case 'roses':
      if (colorId === 'ivory') return '/src/assets/images/pure_white_dome_1798126025813.jpg';
      if (colorId === 'blush' || colorId === 'peach') {
        return '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg';
      }
      if (colorId === 'wine') return '/src/assets/images/royal_wine_cascade_1798126024856.jpg';
      return '/src/assets/images/single_red_rose_stem.jpg';
    case 'sunflowers':
      return '/src/assets/images/single_sunflower_stem.jpg';
    case 'lotus':
      return '/src/assets/images/single_pink_lotus_stem.jpg';
    case 'peonies':
      return colorId === 'crimson-peony'
        ? '/src/assets/images/royal_wine_cascade_1798126024856.jpg'
        : '/src/assets/images/double_peony_pair.jpg';
    case 'lilies':
      return '/src/assets/images/double_lilies_pair.jpg';
    case 'tulips':
      return colorId === 'white-tulip'
        ? '/src/assets/images/pastel_meadow_vase_1798126024947.jpg'
        : '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg';
    case 'hydrangeas':
      return '/src/assets/images/hydrangea_cloud_bouquet_1798128227584.jpg';
    case 'carnations':
      return '/src/assets/images/carnation_pastel_bouquet_1798128229755.jpg';
    case 'gerberas':
      return '/src/assets/images/gerbera_coral_bouquet_1798128231542.jpg';
    case 'orchids':
      return colorId === 'pearl-orchid'
        ? '/src/assets/images/pure_white_dome_1798126025813.jpg'
        : '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg';
    case 'marigold':
    case 'jasmine':
      return '/src/assets/images/lotus_marigold_festive_1798128231219.jpg';
    case 'daisies':
      return '/src/assets/images/real_bouquet_daisies_1798097743761.jpg';
    case 'lavender':
      return '/src/assets/images/real_bouquet_lavender_1798097743666.jpg';
    case 'bluebells':
      return '/src/assets/images/real_bouquet_bluebells_1798097744060.jpg';
    case 'ranunculus':
      return '/src/assets/images/blush_garden_hatbox_1798126025038.jpg';
    default:
      return getFlowerDef(flowerId).image;
  }
}

/** Resolve full-bleed studio shot for the secondary "Studio Photo" tab */
function resolveRealStudioPhoto(
  stems: SelectedStemEntry[],
  styleDef: AtelierStyleDef,
  activeTemplateImage?: string | null,
  previewFocus?: PreviewFocus
): { src: string; caption: string } {
  if (activeTemplateImage) {
    return { src: activeTemplateImage, caption: `${styleDef.name} · Preset Photo` };
  }
  if (previewFocus?.type === 'style') {
    return { src: styleDef.image, caption: `${styleDef.name} · Silhouette` };
  }
  if (previewFocus?.type === 'addon') {
    const ad = ATELIER_ADDONS.find((a) => a.id === previewFocus.addonId);
    if (previewFocus.addonId === 'truffles' && stems.some((s) => s.flowerId === 'roses')) {
      return {
        src: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
        caption: 'Roses + Dark Cocoa Truffles',
      };
    }
    if (previewFocus.addonId === 'teddy' && stems.some((s) => s.flowerId === 'roses')) {
      return {
        src: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
        caption: 'Roses + Plush Teddy & Box',
      };
    }
    if (ad && previewFocus.addonId !== 'fairy-lights') {
      return { src: ad.image, caption: ad.name };
    }
  }
  if (previewFocus?.type === 'flower') {
    const f = getFlowerDef(previewFocus.flowerId);
    const c = getColorSwatch(previewFocus.flowerId, previewFocus.colorId);
    return {
      src: stemPhotoFor(previewFocus.flowerId, previewFocus.colorId),
      caption: `${c.name} ${f.name}`,
    };
  }
  if (stems.length === 0) {
    return { src: styleDef.image, caption: `${styleDef.name} · Empty Canvas` };
  }
  const top = [...stems].sort((a, b) => b.count - a.count)[0];
  const f = getFlowerDef(top.flowerId);
  const c = getColorSwatch(top.flowerId, top.colorId);
  return { src: stemPhotoFor(top.flowerId, top.colorId), caption: `${c.name} ${f.name}` };
}

interface FanStemCard {
  uid: string;
  flowerId: FlowerSpeciesId;
  colorId: string;
  name: string;
  shortName: string;
  colorName: string;
  swatchHex: string;
  src: string;
  isDark: boolean;
  isCutout: boolean;
  rotDeg: number;
  offsetX: number;
  offsetY: number;
  zIndex: number;
  scale: number;
}

/** Arrange every single added stem as a layered, fanned real-photo bouquet! */
function buildStemFan(
  stems: SelectedStemEntry[],
  styleId: AtelierStyleDef['id']
): FanStemCard[] {
  const flat: { flowerId: FlowerSpeciesId; colorId: string; n: number }[] = [];
  const maxC = stems.reduce((m, s) => Math.max(m, s.count), 0);
  // Interleave species cleanly so mixed bouquets look balanced like a real florist fan
  let counter = 0;
  for (let round = 0; round < maxC; round++) {
    for (const entry of stems) {
      if (round < entry.count) {
        flat.push({ flowerId: entry.flowerId, colorId: entry.colorId, n: counter++ });
      }
    }
  }

  // Cap visual fan cards at 22 so large 30–40 stem orders stay lush, legible & fast
  const visible = flat.slice(0, 22);
  const total = visible.length;
  if (total === 0) return [];

  const spreadAngle =
    total === 1
      ? 0
      : styleId === 'dome'
        ? Math.min(54, total * 8)
        : styleId === 'cascade'
          ? Math.min(68, total * 9.5)
          : Math.min(62, total * 8.8);

  const spreadX =
    total === 1
      ? 0
      : styleId === 'hatbox'
        ? Math.min(185, total * 24)
        : Math.min(205, total * 26);

  return visible.map((item, idx) => {
    const f = getFlowerDef(item.flowerId);
    const c = getColorSwatch(item.flowerId, item.colorId);
    const src = stemPhotoFor(item.flowerId, item.colorId);

    const isBackRow = total >= 7 && idx % 2 === 0;
    const norm = total === 1 ? 0 : idx / (total - 1) - 0.5; // -0.5 → +0.5
    const rotDeg = norm * spreadAngle;
    const offsetX = norm * spreadX;
    // Graceful dome curve + second back tier for depth
    const archDrop = Math.abs(norm) * Math.abs(norm) * (styleId === 'cascade' ? 120 : 78);
    const backLift = isBackRow ? -42 : 0;
    const offsetY = archDrop + backLift;

    const scale =
      total === 1
        ? 1.15
        : total <= 3
          ? 1.04
          : total <= 6
            ? 0.96
            : total <= 12
              ? 0.88
              : 0.8;

    return {
      uid: `${item.flowerId}-${item.colorId}-${item.n}`,
      flowerId: item.flowerId,
      colorId: item.colorId,
      name: f.name,
      shortName: f.shortName,
      colorName: c.name,
      swatchHex: c.swatchHex,
      src,
      isDark: DARK_BG_IMAGES.has(src),
      isCutout: CONTAIN_CUTOUT_IMAGES.has(src),
      rotDeg,
      offsetX,
      offsetY,
      zIndex: isBackRow ? 10 + Math.round((0.5 - Math.abs(norm)) * 10) : 30 + Math.round((0.5 - Math.abs(norm)) * 10),
      scale,
    };
  });
}

const FAIRY_POSITIONS = [
  { left: '22%', top: '28%', delay: 0 },
  { left: '38%', top: '18%', delay: 0.4 },
  { left: '54%', top: '14%', delay: 0.8 },
  { left: '70%', top: '24%', delay: 0.2 },
  { left: '78%', top: '40%', delay: 0.6 },
  { left: '28%', top: '46%', delay: 1.0 },
  { left: '46%', top: '38%', delay: 0.35 },
  { left: '62%', top: '42%', delay: 0.95 },
];

export function LiveBouquetCanvas({
  bouquetTitle,
  stems,
  fillers,
  styleDef,
  wrapDef,
  ribbonDef,
  cardDef,
  addons,
  cardMessage,
  recipientName = '',
  senderName = '',
  occasionTag = '',
  activeTemplateImage,
  previewFocus,
  burstKey,
  priceBreakdown,
  onStepStem,
  onRemoveStemEntry,
}: LiveBouquetCanvasProps) {
  const [viewMode, setViewMode] = useState<'fan' | 'photo' | 'bill'>('fan');
  const [hoveredStem, setHoveredStem] = useState<FanStemCard | null>(null);

  const totalStemCount = stems.reduce((sum, s) => sum + s.count, 0);
  const fanCards = useMemo(() => buildStemFan(stems, styleDef.id), [stems, styleDef.id]);
  const hiddenStemCount = Math.max(0, totalStemCount - fanCards.length);

  const resolvedPhoto = useMemo(
    () => resolveRealStudioPhoto(stems, styleDef, activeTemplateImage, previewFocus),
    [stems, styleDef, activeTemplateImage, previewFocus]
  );

  const activeFillers = useMemo(
    () => ATELIER_FILLERS.filter((f) => fillers.includes(f.id)),
    [fillers]
  );
  const activeAddons = useMemo(
    () => ATELIER_ADDONS.filter((a) => addons.includes(a.id)),
    [addons]
  );
  const hasFairyLights = addons.includes('fairy-lights');
  const isLightRibbon = ribbonDef.id === 'pearl-ivory' || ribbonDef.id === 'blush-silk';
  const isDarkWrap =
    wrapDef.id === 'wine-velvet' ||
    wrapDef.id === 'midnight-plum' ||
    wrapDef.id === 'obsidian-couture';

  const fullnessPct = Math.min(100, Math.round((totalStemCount / 25) * 100));
  const fullnessLabel =
    totalStemCount === 0
      ? 'Start adding stems'
      : totalStemCount === 1
        ? 'Single Stem Gift'
        : totalStemCount === 2
          ? 'Couple Duo Pair'
          : totalStemCount <= 6
            ? 'Petite Hand Bunch'
            : totalStemCount <= 12
              ? 'Signature Bouquet'
              : totalStemCount <= 20
                ? 'Grand Lush Bouquet'
                : 'Couture Statement Piece';

  const burstParticles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2 + 0.2;
        const dist = 95 + (i % 3) * 35;
        const palette = ['#8C1D40', '#E8B8A2', '#F4AFC3', '#EBB83E', '#FFFFFF'];
        return {
          id: `${burstKey}-${i}`,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 18,
          rot: (i % 2 === 0 ? 1 : -1) * (105 + i * 26),
          color: palette[i % palette.length],
        };
      }),
    [burstKey]
  );

  return (
    <div
      className="shrink-0 overflow-hidden rounded-3xl border shadow-[0_32px_68px_-28px_rgba(38,10,20,0.38)] transition-colors duration-500"
      style={{
        background: `linear-gradient(155deg, ${wrapDef.liningHex} 0%, ${wrapDef.backHex} 100%)`,
        borderColor: `${ribbonDef.hex}45`,
      }}
    >
      {/* Top Studio Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-3 sm:px-6 ${
          isDarkWrap
            ? 'border-white/15 bg-[#1E040C]/45 text-[#FBF6F3]'
            : 'border-[#3A0A1A]/10 bg-white/70 text-[#2A1019]'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/60 shadow-xs"
              style={{ backgroundColor: ribbonDef.hex }}
            />
            <p className="truncate font-editorial text-[19px] leading-tight">
              {bouquetTitle.trim() || `My Custom ${styleDef.name}`}
            </p>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[10.5px] opacity-80">
            <span className="font-semibold uppercase tracking-[0.1em]">{styleDef.name}</span>
            <span>·</span>
            <span className="tabular-nums font-semibold">
              {totalStemCount} {totalStemCount === 1 ? 'Stem' : 'Stems'}
            </span>
            <span>·</span>
            <span>{fullnessLabel}</span>
          </div>
        </div>

        {/* 3 Instant View Modes */}
        <div
          className={`flex shrink-0 items-center gap-1 rounded-full border p-0.5 ${
            isDarkWrap
              ? 'border-white/20 bg-white/10'
              : 'border-[#3A0A1A]/12 bg-white/85'
          }`}
        >
          {[
            { id: 'fan', label: 'Stem Fan', icon: Fan },
            { id: 'photo', label: 'Photo', icon: Camera },
            { id: 'bill', label: 'Bill', icon: ReceiptText },
          ].map((m) => {
            const Icon = m.icon;
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id as 'fan' | 'photo' | 'bill')}
                className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-[10px] font-semibold tracking-[0.09em] uppercase transition-all ${
                  active
                    ? 'bg-[#3A0A1A] text-white shadow-xs'
                    : isDarkWrap
                      ? 'text-white/80 hover:text-white'
                      : 'text-[#4E2232] hover:text-[#3A0A1A]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slim Bouquet Fullness Bar */}
      <div className="h-1 w-full bg-[#3A0A1A]/10">
        <motion.div
          animate={{ width: `${fullnessPct}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 26 }}
          className="h-full"
          style={{
            background: `linear-gradient(90deg, ${ribbonDef.hex}, #C89D7C)`,
          }}
        />
      </div>

      {/* Main BIG Unclipped Stage */}
      <div className="relative p-4 sm:p-6">
        {/* Petal Burst Effect */}
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
          <AnimatePresence>
            {burstKey > 0 &&
              burstParticles.map((pt) => (
                <motion.span
                  key={pt.id}
                  initial={{ opacity: 0.92, x: 0, y: 0, scale: 0.6, rotate: 0 }}
                  animate={{
                    opacity: 0,
                    x: pt.dx,
                    y: pt.dy,
                    scale: 1.15,
                    rotate: pt.rot,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute h-2.5 w-3.5 rounded-[55%_10%_55%_10%] border border-[#3A0A1A]/10 shadow-xs"
                  style={{ backgroundColor: pt.color }}
                />
              ))}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          {/* ── VIEW 1: BIG REAL-PHOTO LIVE STEM FAN (Every single stem added appears!) ── */}
          {viewMode === 'fan' && (
            <motion.div
              key="stem-fan"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative flex min-h-[430px] w-full flex-col items-center justify-between overflow-hidden rounded-2xl border border-white/75 bg-gradient-to-b from-[#FFFFFF] via-[#FBF7F3] to-[#F2E6E0] px-3 pt-6 pb-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_44px_-22px_rgba(42,16,25,0.34)] sm:min-h-[480px]"
            >
              {/* Soft Studio Spot Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[42%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{
                  background: `radial-gradient(circle, ${wrapDef.frontHex}66 0%, transparent 72%)`,
                }}
              />

              {/* Warm Twinkling Fairy LED Glow (when Fairy Lights Add-On is active) */}
              {hasFairyLights && (
                <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
                  {FAIRY_POSITIONS.map((dot, idx) => (
                    <motion.span
                      key={idx}
                      animate={{ opacity: [0.45, 1, 0.5], scale: [0.85, 1.3, 0.9] }}
                      transition={{
                        duration: 2 + (idx % 3) * 0.45,
                        repeat: Infinity,
                        delay: dot.delay,
                      }}
                      className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: dot.left,
                        top: dot.top,
                        background:
                          'radial-gradient(circle, rgba(255,252,225,1) 0%, rgba(255,214,102,0.85) 30%, rgba(255,190,65,0) 74%)',
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Hovered Stem Tooltip */}
              <div className="relative z-50 h-7 w-full flex justify-center">
                <AnimatePresence mode="wait">
                  {hoveredStem ? (
                    <motion.div
                      key={hoveredStem.uid}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="inline-flex items-center gap-2 rounded-full bg-[#2A0612] px-3.5 py-1 text-[10.5px] font-medium text-[#FBF6F3] shadow-md"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/60"
                        style={{ backgroundColor: hoveredStem.swatchHex }}
                      />
                      <span>
                        {hoveredStem.colorName} {hoveredStem.name}
                      </span>
                      <span className="text-[#F6D68B]">· Click to remove 1</span>
                    </motion.div>
                  ) : (
                    <motion.p
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[10.5px] font-medium tracking-[0.12em] text-[#9E6B4F] uppercase"
                    >
                      {totalStemCount === 0
                        ? 'Tap any flower stem on the right to begin'
                        : `Live Real-Photo Fan · Tap any stem below to remove 1`}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* CENTER: Real-Photo Fanned Individual Stems! */}
              <div className="relative flex h-[280px] w-full items-end justify-center sm:h-[310px]">
                {fanCards.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-[#C89D7C] bg-[#FBF6F3] text-[#9E6B4F]">
                      <Plus className="h-7 w-7 stroke-[1.4]" />
                    </div>
                    <p className="font-editorial text-[24px] text-[#3A0A1A]">
                      Your Florist Table Is Ready
                    </p>
                    <p className="max-w-xs text-xs text-[#6B4350]">
                      Click any single flower stem on the right — roses, sunflowers, lotus,
                      tulips, peonies, lilies, orchids — to build your bouquet stem by stem.
                    </p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {fanCards.map((card) => (
                      <motion.button
                        key={card.uid}
                        type="button"
                        layout
                        initial={{ opacity: 0, scale: 0.45, y: 80, rotate: 0 }}
                        animate={{
                          opacity: 1,
                          scale: hoveredStem?.uid === card.uid ? card.scale * 1.12 : card.scale,
                          x: card.offsetX,
                          y: card.offsetY,
                          rotate: card.rotDeg,
                        }}
                        exit={{ opacity: 0, scale: 0.4, y: 60 }}
                        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
                        onMouseEnter={() => setHoveredStem(card)}
                        onMouseLeave={() => setHoveredStem(null)}
                        onClick={() => onStepStem?.(card.flowerId, -1, card.colorId)}
                        style={{
                          zIndex: hoveredStem?.uid === card.uid ? 60 : card.zIndex,
                          transformOrigin: '50% 110%',
                        }}
                        aria-label={`Remove 1 ${card.colorName} ${card.name}`}
                        className={`group absolute bottom-12 h-[172px] w-[124px] overflow-hidden rounded-t-[999px] rounded-b-xl border-[3px] border-white shadow-[0_18px_36px_-14px_rgba(32,6,14,0.45)] transition-shadow hover:shadow-[0_24px_46px_-12px_rgba(92,16,42,0.58)] sm:h-[192px] sm:w-[138px] ${
                          card.isDark ? 'bg-[#23282B]' : 'bg-[#F8F3F0]'
                        }`}
                      >
                        <img
                          src={card.src}
                          alt={`${card.colorName} ${card.name}`}
                          className={`h-full w-full ${
                            card.isCutout ? 'object-contain p-1.5' : 'object-cover object-center'
                          }`}
                        />
                        {/* Color Shade Dot Indicator */}
                        <span
                          className="absolute bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white shadow-xs"
                          style={{ backgroundColor: card.swatchHex }}
                        />
                        {/* Subtle Remove Hover Icon */}
                        <span className="absolute right-1.5 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#3A0A1A]/90 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <X className="h-3 w-3" />
                        </span>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                )}

                {hiddenStemCount > 0 && (
                  <span className="absolute right-2 top-0 z-50 rounded-full bg-[#3A0A1A] px-3 py-1 text-[10px] font-semibold tabular-nums text-[#F6D68B] shadow-md">
                    +{hiddenStemCount} more stems layered
                  </span>
                )}

                {/* REAL WRAPPING PAPER / HATBOX / VASE COLLAR HOLDING THE FAN */}
                {fanCards.length > 0 && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex flex-col items-center">
                    <div
                      className={`relative flex w-[235px] flex-col items-center justify-center overflow-hidden border shadow-[0_18px_36px_-14px_rgba(32,6,14,0.48)] transition-colors duration-500 sm:w-[270px] ${
                        styleDef.id === 'hatbox'
                          ? 'h-20 rounded-xl'
                          : styleDef.id === 'vase'
                            ? 'h-20 rounded-b-3xl rounded-t-md'
                            : 'h-[76px] rounded-b-[46px] rounded-t-lg'
                      }`}
                      style={{
                        background: `linear-gradient(180deg, ${wrapDef.frontHex} 0%, ${wrapDef.foldHex} 100%)`,
                        borderColor: wrapDef.strokeHex,
                      }}
                    >
                      {/* Sculpted Satin Ribbon Sash */}
                      <div
                        className="h-5 w-full shadow-inner"
                        style={{
                          background: `linear-gradient(90deg, ${ribbonDef.shadeHex} 0%, ${ribbonDef.hex} 35%, ${ribbonDef.highlightHex} 50%, ${ribbonDef.hex} 65%, ${ribbonDef.shadeHex} 100%)`,
                        }}
                      />
                      {/* Bow Emblem Center */}
                      <div
                        className={`absolute flex h-9 w-9 items-center justify-center rounded-full border shadow-md ${
                          isLightRibbon ? 'text-[#450D20]' : 'text-[#FFF8F0]'
                        }`}
                        style={{
                          background: `radial-gradient(circle at 35% 30%, ${ribbonDef.highlightHex}, ${ribbonDef.hex})`,
                          borderColor: ribbonDef.shadeHex,
                        }}
                      >
                        <span className="font-editorial text-[13px] font-semibold">S</span>
                      </div>
                      <span
                        className="mt-1.5 text-[8.5px] font-semibold tracking-[0.18em] uppercase opacity-80"
                        style={{ color: wrapDef.textHex }}
                      >
                        {wrapDef.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Mini Greens + Add-Ons Strip */}
              <div className="relative z-40 mt-2 flex w-full flex-wrap items-center justify-center gap-1.5">
                {activeFillers.map((fl) => (
                  <span
                    key={fl.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D7C]/35 bg-white/92 px-2.5 py-0.5 text-[10px] font-medium text-[#2A4D35]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: fl.swatchHex }}
                    />
                    {fl.name}
                  </span>
                ))}
                {activeAddons.map((ad) => (
                  <span
                    key={ad.id}
                    className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/40 bg-[#FDF4E2] px-2.5 py-0.5 text-[10px] font-semibold text-[#7A5114]"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {ad.name}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── VIEW 2: FULL STUDIO PHOTO PREVIEW ── */}
          {viewMode === 'photo' && (
            <motion.div
              key="photo-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`relative aspect-[4/3.65] w-full overflow-hidden rounded-2xl border border-white/80 shadow-xl ${
                DARK_BG_IMAGES.has(resolvedPhoto.src) ? 'bg-[#23282B]' : 'bg-[#F8F3F0]'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={resolvedPhoto.src}
                  src={resolvedPhoto.src}
                  alt={resolvedPhoto.caption}
                  initial={{ opacity: 0.35, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.4 }}
                  className={`h-full w-full ${
                    CONTAIN_CUTOUT_IMAGES.has(resolvedPhoto.src)
                      ? 'object-contain p-4'
                      : 'object-cover'
                  }`}
                />
              </AnimatePresence>
              <span className="absolute left-3 top-3 rounded-full bg-white/92 px-3.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#3A0A1A] uppercase shadow-sm">
                {resolvedPhoto.caption}
              </span>
            </motion.div>
          )}

          {/* ── VIEW 3: REAL FLORIST COUNTER RECEIPT / ORDER SHEET ── */}
          {viewMode === 'bill' && (
            <motion.div
              key="bill-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="min-h-[430px] rounded-2xl border border-[#C89D7C]/40 bg-[#FFFDF9] p-5 text-[#2A1019] shadow-inner sm:min-h-[480px] sm:p-6"
            >
              <div className="border-b border-dashed border-[#C89D7C]/55 pb-3 text-center">
                <p className="text-[9.5px] font-semibold tracking-[0.26em] text-[#9E6B4F] uppercase">
                  SUNFLORA · Mathura Stem Bar
                </p>
                <h3 className="font-editorial mt-1 text-[24px] text-[#3A0A1A]">
                  {bouquetTitle.trim() || 'Custom Bouquet Sheet'}
                </h3>
                <p className="text-[10.5px] text-[#6B4350]">
                  {styleDef.name} · {wrapDef.name} · {ribbonDef.name}
                  {occasionTag ? ` · ${occasionTag}` : ''}
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                {stems.length === 0 ? (
                  <p className="py-6 text-center italic text-[#6B4350]">
                    No stems added yet.
                  </p>
                ) : (
                  stems.map((entry) => {
                    const f = getFlowerDef(entry.flowerId);
                    const c = getColorSwatch(entry.flowerId, entry.colorId);
                    return (
                      <div
                        key={`${entry.flowerId}-${entry.colorId}`}
                        className="flex items-center justify-between gap-3 border-b border-[#C89D7C]/15 pb-1.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#3A0A1A]/20"
                            style={{ backgroundColor: c.swatchHex }}
                          />
                          <span className="truncate font-medium">
                            {entry.count}× {c.name} {f.name}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="tabular-nums font-semibold">
                            ₹{(f.perStem * entry.count).toLocaleString('en-IN')}
                          </span>
                          {onRemoveStemEntry && (
                            <button
                              type="button"
                              onClick={() => onRemoveStemEntry(entry.flowerId, entry.colorId)}
                              className="text-[#8C1D40]/70 hover:text-[#8C1D40]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {activeFillers.length > 0 && (
                  <div className="flex items-center justify-between border-b border-[#C89D7C]/15 pb-1.5 text-[#2A4D35]">
                    <span>Greens: {activeFillers.map((g) => g.name).join(', ')}</span>
                    <span className="tabular-nums font-semibold">₹{priceBreakdown.fillersCost}</span>
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-[#C89D7C]/15 pb-1.5 text-[#4A2230]">
                  <span>Crafting, {wrapDef.name} &amp; {cardDef.name}</span>
                  <span className="tabular-nums font-semibold">₹{priceBreakdown.baseAndWrap}</span>
                </div>

                {activeAddons.length > 0 && (
                  <div className="flex items-center justify-between border-b border-[#C89D7C]/15 pb-1.5 text-[#7A5114]">
                    <span>Add-ons: {activeAddons.map((a) => a.name).join(', ')}</span>
                    <span className="tabular-nums font-semibold">₹{priceBreakdown.addonsCost}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t-2 border-[#3A0A1A]/15 pt-3">
                <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#450D20]">
                  Estimated Total
                </span>
                <span className="font-editorial text-[28px] text-[#3A0A1A] tabular-nums">
                  ₹{priceBreakdown.total.toLocaleString('en-IN')}
                </span>
              </div>

              {(cardMessage.trim() || recipientName.trim() || senderName.trim()) && (
                <div className="mt-4 rounded-xl border border-[#C89D7C]/35 bg-[#FBF6F3] p-3">
                  <p className="text-[9.5px] font-semibold tracking-[0.18em] text-[#9E6B4F] uppercase">
                    Diary Note Attached
                  </p>
                  <p className="mt-1 font-editorial text-xs italic text-[#2A1019]">
                    {recipientName.trim() ? `Dear ${recipientName.trim()}, ` : ''}“
                    {cardMessage.trim() || 'With warmth from SUNFLORA.'}”
                    {senderName.trim() ? ` — ${senderName.trim()}` : ''}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Removable Selected Stem Strip (Always visible in Stem Fan / Photo) */}
        {viewMode !== 'bill' && stems.length > 0 && (
          <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
            {stems.map((entry) => {
              const f = getFlowerDef(entry.flowerId);
              const c = getColorSwatch(entry.flowerId, entry.colorId);
              const src = stemPhotoFor(entry.flowerId, entry.colorId);
              return (
                <div
                  key={`chip-${entry.flowerId}-${entry.colorId}`}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-white/80 bg-white/95 py-1.5 pl-1.5 pr-2 shadow-sm"
                >
                  <div
                    className={`h-9 w-9 shrink-0 overflow-hidden rounded-lg ${
                      DARK_BG_IMAGES.has(src) ? 'bg-[#23282B]' : 'bg-[#F8F3F0]'
                    }`}
                  >
                    <img src={src} alt={f.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="leading-tight">
                    <p className="whitespace-nowrap text-[11px] font-semibold text-[#2A1019]">
                      {entry.count}× {f.shortName}
                    </p>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-[9.5px] text-[#6B4350]">
                      <span
                        className="h-2 w-2 rounded-full border border-[#3A0A1A]/20"
                        style={{ backgroundColor: c.swatchHex }}
                      />
                      {c.name}
                    </span>
                  </div>
                  {onStepStem && (
                    <div className="flex items-center gap-0.5 pl-0.5">
                      <button
                        type="button"
                        onClick={() => onStepStem(entry.flowerId, -1, entry.colorId)}
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5E8EC] text-[#3A0A1A] hover:bg-[#8C1D40] hover:text-white"
                      >
                        <Minus className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onStepStem(entry.flowerId, 1, entry.colorId)}
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F5E8EC] text-[#3A0A1A] hover:bg-[#8C1D40] hover:text-white"
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom 3D Satin Ribbon Summary Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[11px] font-medium ${
          isLightRibbon ? 'text-[#450D20]' : 'text-white'
        }`}
        style={{
          background: `linear-gradient(90deg, ${ribbonDef.shadeHex} 0%, ${ribbonDef.hex} 35%, ${ribbonDef.highlightHex} 50%, ${ribbonDef.hex} 65%, ${ribbonDef.shadeHex} 100%)`,
        }}
      >
        <span className="truncate">
          Wrap: <strong>{wrapDef.name}</strong>
          <span className="mx-2 opacity-50">·</span>
          Ribbon: <strong>{ribbonDef.name}</strong>
        </span>
        <span className="shrink-0 text-[10px] font-semibold tracking-[0.14em] uppercase tabular-nums">
          {totalStemCount} / 40 Stems
        </span>
      </div>
    </div>
  );
}
