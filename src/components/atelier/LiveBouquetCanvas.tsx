import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ATELIER_ADDONS,
  type AddonId,
  type AtelierCardDef,
  type AtelierRibbonDef,
  type AtelierStyleDef,
  type AtelierWrapDef,
  type FillerId,
  type SelectedStemEntry,
  getColorSwatch,
  getFlowerDef,
} from '../../data/atelierData';
import { AuthPetalsCanvas } from '../auth/AuthLayout';

interface LiveBouquetCanvasProps {
  stems: SelectedStemEntry[];
  fillers: FillerId[];
  styleDef: AtelierStyleDef;
  wrapDef: AtelierWrapDef;
  ribbonDef: AtelierRibbonDef;
  cardDef: AtelierCardDef;
  addons: AddonId[];
  cardMessage: string;
  activeTemplateImage?: string | null;
  burstKey: number;
}

/** Pick the closest real studio photograph for the user's current mix & style */
function resolveLivePhoto(
  stems: SelectedStemEntry[],
  styleDef: AtelierStyleDef,
  activeTemplateImage?: string | null
): { src: string; caption: string } {
  if (activeTemplateImage) {
    return { src: activeTemplateImage, caption: `${styleDef.name} · Studio Preview` };
  }

  if (stems.length === 0) {
    return { src: styleDef.image, caption: `${styleDef.name} · Add blooms to customize` };
  }

  // Sort by highest stem count to highlight the dominant bloom in the bouquet
  const sorted = [...stems].sort((a, b) => b.count - a.count);
  const top = sorted[0];
  const topFlower = getFlowerDef(top.flowerId);
  const topColor = getColorSwatch(top.flowerId, top.colorId);

  // Use the real photo of the chosen silhouette when it aligns with the dominant bloom/color
  if (top.flowerId === 'sunflowers') {
    return {
      src: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg',
      caption: `${topColor.name} Sunflowers · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'roses' && top.colorId === 'ruby') {
    return {
      src:
        styleDef.id === 'cascade'
          ? '/src/assets/images/royal_wine_cascade_1798126024856.jpg'
          : '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
      caption: `${topColor.name} Garden Roses · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'roses' && (top.colorId === 'blush' || top.colorId === 'peach')) {
    return {
      src: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
      caption: `${topColor.name} Garden Roses · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'roses' && top.colorId === 'ivory') {
    return {
      src: '/src/assets/images/pure_white_dome_1798126025813.jpg',
      caption: `${topColor.name} Garden Roses · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'peonies') {
    return {
      src:
        top.colorId === 'crimson-peony'
          ? '/src/assets/images/royal_wine_cascade_1798126024856.jpg'
          : '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
      caption: `${topColor.name} Peonies · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'lilies') {
    return {
      src: '/src/assets/images/pure_white_dome_1798126025813.jpg',
      caption: `${topColor.name} Lilies · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'orchids') {
    return {
      src:
        top.colorId === 'pearl-orchid'
          ? '/src/assets/images/pure_white_dome_1798126025813.jpg'
          : '/src/assets/images/royal_wine_cascade_1798126024856.jpg',
      caption: `${topColor.name} Orchids · ${styleDef.name}`,
    };
  }
  if (top.flowerId === 'tulips' || top.flowerId === 'lavender' || top.flowerId === 'bluebells' || top.flowerId === 'daisies') {
    if (styleDef.id === 'vase') {
      return {
        src: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
        caption: `${topFlower.name} · ${styleDef.name}`,
      };
    }
    return {
      src: topFlower.image,
      caption: `${topColor.name} ${topFlower.name} · ${styleDef.name}`,
    };
  }

  return { src: styleDef.image, caption: `${styleDef.name} · Studio Preview` };
}

export function LiveBouquetCanvas({
  stems,
  styleDef,
  wrapDef,
  ribbonDef,
  cardDef,
  addons,
  cardMessage,
  activeTemplateImage,
  burstKey,
}: LiveBouquetCanvasProps) {
  const totalStemCount = stems.reduce((sum, s) => sum + s.count, 0);

  const livePhoto = useMemo(
    () => resolveLivePhoto(stems, styleDef, activeTemplateImage),
    [stems, styleDef, activeTemplateImage]
  );

  const activeAddons = useMemo(
    () => ATELIER_ADDONS.filter((a) => addons.includes(a.id)),
    [addons]
  );

  const burstParticles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + 0.15;
        const dist = 100 + (i % 3) * 42;
        return {
          id: `${burstKey}-${i}`,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 18,
          rot: (i % 2 === 0 ? 1 : -1) * (130 + i * 20),
          color: i % 3 === 0 ? '#8C1D40' : i % 3 === 1 ? '#F2A6BC' : '#FFFFFF',
        };
      }),
    [burstKey]
  );

  const previewMsg =
    cardMessage.trim() || 'Every bloom carries a quiet wish made just for you.';

  return (
    <div
      className="relative flex w-full flex-col overflow-hidden border transition-colors duration-500"
      style={{
        backgroundColor: wrapDef.backHex,
        borderColor: `${ribbonDef.hex}55`,
      }}
    >
      {/* Mat Frame Styled to Match Selected Wrapping Paper & Satin Ribbon */}
      <div className="relative p-3 sm:p-4">
        <div className="relative aspect-[4/4.6] w-full overflow-hidden border border-white/80 bg-[#FFF5F7] shadow-[0_24px_48px_-22px_rgba(78,15,36,0.38)] sm:aspect-[4/4.4]">
          {/* Real High-Resolution Studio Bouquet Photo with Smooth Crossfade */}
          <AnimatePresence mode="wait">
            <motion.img
              key={livePhoto.src}
              src={livePhoto.src}
              alt={livePhoto.caption}
              initial={{ opacity: 0.3, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.2, scale: 0.98 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Subtle warm bottom vignette for crisp badge & card readability */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#2D141C]/58 via-[#2D141C]/18 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#2D141C]/26 to-transparent" />

          {/* Live Drifting Crimson, Blush & White Rose Petals Over Real Photo */}
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-70">
            <AuthPetalsCanvas density={18} />
          </div>

          {/* Petal Burst Reaction When Any Edit Is Made */}
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <AnimatePresence>
              {burstKey > 0 &&
                burstParticles.map((pt) => (
                  <motion.span
                    key={pt.id}
                    initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.65, rotate: 0 }}
                    animate={{
                      opacity: 0,
                      x: pt.dx,
                      y: pt.dy,
                      scale: 1.15,
                      rotate: pt.rot,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute h-3 w-4 rounded-[50%_10%_50%_10%] shadow-xs"
                    style={{ backgroundColor: pt.color }}
                  />
                ))}
            </AnimatePresence>
          </div>

          {/* Top Bar Badges: Active Style & Stem Count */}
          <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
            <span className="border border-white/60 bg-white/92 px-3 py-1 text-[10.5px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase shadow-xs backdrop-blur-sm">
              {styleDef.name}
            </span>
            <span className="border border-white/40 bg-[#4E0F24]/82 px-2.5 py-1 text-[10.5px] font-semibold tabular-nums text-white backdrop-blur-sm">
              {totalStemCount} Stems
            </span>
          </div>

          {/* Bottom-Left: Real Gift Add-On Photo Thumbnails */}
          <AnimatePresence>
            {activeAddons.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                className="absolute bottom-4 left-3 z-20 flex flex-col gap-1.5"
              >
                <span className="w-fit bg-[#4E0F24]/82 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[#FCE4EA] uppercase backdrop-blur-sm">
                  Paired Gifts
                </span>
                <div className="flex items-center gap-1.5">
                  {activeAddons.map((ad) => (
                    <motion.div
                      key={ad.id}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="group relative h-12 w-12 overflow-hidden border-2 border-white bg-white shadow-md sm:h-14 sm:w-14"
                      title={ad.name}
                    >
                      <img
                        src={ad.image}
                        alt={ad.name}
                        className="h-full w-full object-cover"
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom-Right: Realistic Textured Greeting Card Preview (clean word wrapping!) */}
          <AnimatePresence>
            {cardDef.id !== 'none' && (
              <motion.div
                key={cardDef.id}
                initial={{ opacity: 0, y: 16, rotate: 4 }}
                animate={{ opacity: 1, y: 0, rotate: 1.5 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                className="absolute bottom-4 right-3 z-20 w-[162px] border p-3 shadow-[0_14px_28px_-10px_rgba(45,20,28,0.45)] sm:w-[192px] sm:p-3.5"
                style={{
                  backgroundColor: cardDef.bgHex,
                  borderColor: cardDef.borderHex,
                }}
              >
                <div className="flex items-center justify-between gap-1 border-b pb-1.5" style={{ borderColor: cardDef.borderHex }}>
                  <span
                    className="font-editorial text-[11px] italic"
                    style={{ color: cardDef.accentHex }}
                  >
                    For You
                  </span>
                  {cardDef.id === 'wax-sealed' && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#CFA55B] bg-[#8C1D40] text-[8px] font-bold text-[#FCE4EA] shadow-xs">
                      S
                    </span>
                  )}
                </div>
                <p className="mt-1.5 break-words font-editorial text-[10.5px] leading-[1.38] text-[#2D141C] line-clamp-3 sm:text-[11px]">
                  “{previewMsg}”
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Live Satin Ribbon Bar + Wrap Finish Strip Beneath the Real Photo */}
        {(() => {
          const isLightRibbon =
            ribbonDef.id === 'pearl-ivory' || ribbonDef.id === 'blush-silk';
          return (
            <div
              className={`mt-3 flex items-center justify-between gap-3 px-4 py-2.5 shadow-sm transition-colors duration-500 ${
                isLightRibbon ? 'text-[#4E0F24]' : 'text-white'
              }`}
              style={{
                background: `linear-gradient(90deg, ${ribbonDef.shadeHex} 0%, ${ribbonDef.hex} 50%, ${ribbonDef.shadeHex} 100%)`,
              }}
            >
              <div className="min-w-0 truncate text-[11px] font-medium tracking-[0.06em]">
                <span className={isLightRibbon ? 'opacity-75' : 'opacity-85'}>Wrap:</span>{' '}
                {wrapDef.name} <span className="mx-1.5 opacity-60">·</span>
                <span className={isLightRibbon ? 'opacity-75' : 'opacity-85'}>Ribbon:</span>{' '}
                {ribbonDef.name}
              </div>
              <span className="shrink-0 text-[10px] font-semibold tracking-[0.14em] uppercase opacity-95">
                {styleDef.id === 'vase'
                  ? 'Ceramic Vase'
                  : styleDef.id === 'hatbox'
                    ? 'Velvet Box'
                    : 'Hand-Tied'}
              </span>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
