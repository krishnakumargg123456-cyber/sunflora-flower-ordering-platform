import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Flower2,
  Gift,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Ribbon,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem } from '../../data/storeData';
import {
  ATELIER_ADDONS,
  ATELIER_CARDS,
  ATELIER_FILLERS,
  ATELIER_FLOWERS,
  ATELIER_RIBBONS,
  ATELIER_STYLES,
  ATELIER_TEMPLATES,
  ATELIER_WRAPS,
  getColorSwatch,
  getFlowerDef,
  type AddonId,
  type AtelierTemplate,
  type BouquetStyleId,
  type CardFinishId,
  type FillerId,
  type FlowerSpeciesId,
  type SelectedStemEntry,
  type WrapFinishId,
} from '../../data/atelierData';
import { LiveBouquetCanvas } from './LiveBouquetCanvas';

type AtelierTab = 'templates' | 'flowers' | 'style' | 'ribbon' | 'addons';

const TABS: { id: AtelierTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'templates', label: 'Templates', icon: Sparkles },
  { id: 'flowers', label: 'Flowers & Greens', icon: Flower2 },
  { id: 'style', label: 'Style & Wrap', icon: Layers },
  { id: 'ribbon', label: 'Ribbon & Card', icon: Ribbon },
  { id: 'addons', label: 'Gift Add-ons', icon: Gift },
];

interface BespokeBouquetAtelierProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

const DEFAULT_TEMPLATE = ATELIER_TEMPLATES[0];

export function BespokeBouquetAtelier({ open, onClose, onAdd }: BespokeBouquetAtelierProps) {
  const [activeTab, setActiveTab] = useState<AtelierTab>('templates');
  const [stems, setStems] = useState<SelectedStemEntry[]>(DEFAULT_TEMPLATE.stems);
  const [fillers, setFillers] = useState<FillerId[]>(DEFAULT_TEMPLATE.fillers);
  const [styleId, setStyleId] = useState<BouquetStyleId>(DEFAULT_TEMPLATE.styleId);
  const [wrapId, setWrapId] = useState<WrapFinishId>(DEFAULT_TEMPLATE.wrapId);
  const [ribbonId, setRibbonId] = useState<string>(DEFAULT_TEMPLATE.ribbonId);
  const [cardId, setCardId] = useState<CardFinishId>(DEFAULT_TEMPLATE.cardId);
  const [addons, setAddons] = useState<AddonId[]>(DEFAULT_TEMPLATE.addons);
  const [cardMessage, setCardMessage] = useState<string>(DEFAULT_TEMPLATE.sampleMessage);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(DEFAULT_TEMPLATE.id);
  const [burstKey, setBurstKey] = useState<number>(0);

  // Track chosen color per flower species for quick switching even before adding
  const [pickedColors, setPickedColors] = useState<Record<FlowerSpeciesId, string>>(() => {
    const map = {} as Record<FlowerSpeciesId, string>;
    for (const f of ATELIER_FLOWERS) {
      map[f.id] = f.defaultColorId;
    }
    return map;
  });

  const triggerBurst = () => setBurstKey((k) => k + 1);

  const styleDef = useMemo(
    () => ATELIER_STYLES.find((s) => s.id === styleId) ?? ATELIER_STYLES[0],
    [styleId]
  );
  const wrapDef = useMemo(
    () => ATELIER_WRAPS.find((w) => w.id === wrapId) ?? ATELIER_WRAPS[0],
    [wrapId]
  );
  const ribbonDef = useMemo(
    () => ATELIER_RIBBONS.find((r) => r.id === ribbonId) ?? ATELIER_RIBBONS[0],
    [ribbonId]
  );
  const cardDef = useMemo(
    () => ATELIER_CARDS.find((c) => c.id === cardId) ?? ATELIER_CARDS[0],
    [cardId]
  );
  const activeTemplateImage = useMemo(
    () => ATELIER_TEMPLATES.find((t) => t.id === activeTemplateId)?.image ?? null,
    [activeTemplateId]
  );

  const totalStemCount = useMemo(
    () => stems.reduce((sum, s) => sum + s.count, 0),
    [stems]
  );

  const priceBreakdown = useMemo(() => {
    const stemsCost = stems.reduce((sum, entry) => {
      const f = getFlowerDef(entry.flowerId);
      return sum + f.perStem * entry.count;
    }, 0);
    const fillersCost = fillers.reduce((sum, id) => {
      const f = ATELIER_FILLERS.find((x) => x.id === id);
      return sum + (f?.extra ?? 0);
    }, 0);
    const addonsCost = addons.reduce((sum, id) => {
      const a = ATELIER_ADDONS.find((x) => x.id === id);
      return sum + (a?.extra ?? 0);
    }, 0);
    const baseAndWrap = styleDef.baseFee + wrapDef.extra + cardDef.extra;
    return {
      stemsCost,
      fillersCost,
      addonsCost,
      baseAndWrap,
      total: stemsCost + fillersCost + addonsCost + baseAndWrap,
    };
  }, [stems, fillers, addons, styleDef.baseFee, wrapDef.extra, cardDef.extra]);

  const applyTemplate = (tpl: AtelierTemplate) => {
    setStems(tpl.stems.map((s) => ({ ...s })));
    setFillers([...tpl.fillers]);
    setStyleId(tpl.styleId);
    setWrapId(tpl.wrapId);
    setRibbonId(tpl.ribbonId);
    setCardId(tpl.cardId);
    setAddons([...tpl.addons]);
    setCardMessage(tpl.sampleMessage);
    setActiveTemplateId(tpl.id);
    setPickedColors((prev) => {
      const next = { ...prev };
      for (const s of tpl.stems) next[s.flowerId] = s.colorId;
      return next;
    });
    triggerBurst();
  };

  const handleSurpriseMe = () => {
    const candidates = ATELIER_TEMPLATES.filter((t) => t.id !== activeTemplateId);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? ATELIER_TEMPLATES[0];
    applyTemplate(pick);
  };

  const handleReset = () => {
    applyTemplate(DEFAULT_TEMPLATE);
  };

  const handleAddOrStepFlower = (flowerId: FlowerSpeciesId, delta: number) => {
    setActiveTemplateId(null);
    const colorId = pickedColors[flowerId] ?? getFlowerDef(flowerId).defaultColorId;

    setStems((prev) => {
      const existingIdx = prev.findIndex(
        (s) => s.flowerId === flowerId && s.colorId === colorId
      );
      const currentTotal = prev.reduce((sum, s) => sum + s.count, 0);
      if (delta > 0 && currentTotal >= 36) return prev;

      if (existingIdx >= 0) {
        const nextCount = prev[existingIdx].count + delta;
        if (nextCount <= 0) {
          return prev.filter((_, i) => i !== existingIdx);
        }
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], count: nextCount };
        return next;
      }
      if (delta > 0) {
        return [...prev, { flowerId, colorId, count: Math.min(delta, 36 - currentTotal) }];
      }
      return prev;
    });
    if (delta > 0) triggerBurst();
  };

  const handlePickColor = (flowerId: FlowerSpeciesId, newColorId: string) => {
    setActiveTemplateId(null);
    setPickedColors((prev) => ({ ...prev, [flowerId]: newColorId }));
    // If this flower species is already in the bouquet with the previous active color, recolor gracefully
    setStems((prev) => {
      const existing = prev.find((s) => s.flowerId === flowerId);
      if (!existing) return prev;
      return prev.map((s) =>
        s.flowerId === flowerId && s.colorId === pickedColors[flowerId]
          ? { ...s, colorId: newColorId }
          : s
      );
    });
    triggerBurst();
  };

  const handleRemoveStemEntry = (flowerId: FlowerSpeciesId, colorId: string) => {
    setActiveTemplateId(null);
    setStems((prev) => prev.filter((s) => !(s.flowerId === flowerId && s.colorId === colorId)));
  };

  const toggleFiller = (id: FillerId) => {
    setActiveTemplateId(null);
    setFillers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    triggerBurst();
  };

  const toggleAddon = (id: AddonId) => {
    setActiveTemplateId(null);
    setAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    triggerBurst();
  };

  const handleAddToBag = () => {
    if (totalStemCount === 0) return;
    const primaryFlower = getFlowerDef(stems[0].flowerId);
    const stemSummary = stems
      .map((s) => {
        const f = getFlowerDef(s.flowerId);
        const c = getColorSwatch(s.flowerId, s.colorId);
        return `${s.count} ${c.name} ${f.shortName}`;
      })
      .join(' + ');

    const fillerText =
      fillers.length > 0
        ? fillers
            .map((id) => ATELIER_FILLERS.find((x) => x.id === id)?.name)
            .filter(Boolean)
            .join(', ')
        : 'No fillers';

    const addonText =
      addons.length > 0
        ? ' · Add-ons: ' +
          addons
            .map((id) => ATELIER_ADDONS.find((x) => x.id === id)?.name)
            .filter(Boolean)
            .join(', ')
        : '';

    onAdd({
      id: `bespoke-${Date.now()}`,
      productId: `custom-bouquet-${styleId}`,
      name: `Bespoke ${styleDef.name} (${totalStemCount} Stems)`,
      subtitle: `${stemSummary} · ${wrapDef.name} · ${ribbonDef.name}${addonText}`,
      image: activeTemplateImage ?? styleDef.image ?? primaryFlower.image,
      unitPrice: priceBreakdown.total,
      quantity: 1,
      note:
        cardDef.id !== 'none'
          ? `${cardDef.name} (${fillerText}): "${cardMessage.trim() || 'With love from SUNFLORA'}"`
          : `Greenery: ${fillerText}`,
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex h-screen w-screen flex-col overflow-hidden bg-[#FFF5F7] text-[#2D141C]"
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Bespoke Bouquet Atelier"
    >
      {/* Top Atelier Header */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#8C1D40]/14 bg-white/95 px-4 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-[#8C1D40]/18 bg-[#FFF5F7] px-3 text-[12px] font-medium text-[#8C1D40] transition-colors hover:border-[#8C1D40] hover:bg-[#FCE4EA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
          <div className="hidden sm:block">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8C1D40] uppercase">
              SUNFLORA Atelier
            </p>
            <h1 className="font-editorial text-[20px] leading-none text-[#2D141C]">
              Craft Your <span className="italic text-[#8C1D40]">Bouquet</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-[#8C1D40]/22 bg-white px-3 text-[11.5px] font-semibold text-[#8C1D40] transition-colors hover:bg-[#FCE4EA]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Surprise Me</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset to signature bouquet"
            aria-label="Reset bouquet"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#8C1D40]/18 bg-white text-[#6B4350] transition-colors hover:border-[#8C1D40] hover:text-[#8C1D40]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Split Atelier Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT: Live Animated Bouquet Preview Stage */}
        <section className="flex flex-col gap-3 border-b border-[#8C1D40]/14 bg-white/75 p-4 sm:p-6 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r xl:col-span-6">
          <div className="flex-1">
            <LiveBouquetCanvas
              stems={stems}
              fillers={fillers}
              styleDef={styleDef}
              wrapDef={wrapDef}
              ribbonDef={ribbonDef}
              cardDef={cardDef}
              addons={addons}
              cardMessage={cardMessage}
              activeTemplateImage={activeTemplateImage}
              burstKey={burstKey}
            />
          </div>

          {/* Live Removable Stem Chips — Instant Add/Remove Feedback */}
          <div className="border border-[#8C1D40]/14 bg-white p-3.5">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold tracking-[0.14em] text-[#8C1D40] uppercase">
                In Your Bouquet ({totalStemCount} Stems)
              </span>
              <span className="text-[#6B4350]">Tap × to remove any bloom</span>
            </div>
            {stems.length === 0 ? (
              <p className="text-[12.5px] italic text-[#6B4350]">
                No flowers selected yet — pick a template or add stems from the panel.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {stems.map((entry) => {
                  const flower = getFlowerDef(entry.flowerId);
                  const swatch = getColorSwatch(entry.flowerId, entry.colorId);
                  return (
                    <span
                      key={`${entry.flowerId}-${entry.colorId}`}
                      className="inline-flex items-center gap-1.5 border border-[#8C1D40]/18 bg-[#FFF5F7] py-1 pl-1 pr-1.5 text-[11.5px] font-medium text-[#2D141C]"
                    >
                      <img
                        src={flower.image}
                        alt={flower.name}
                        className="h-5 w-5 shrink-0 border border-[#8C1D40]/20 object-cover"
                      />
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#8C1D40]/25"
                        style={{ backgroundColor: swatch.swatchHex }}
                      />
                      <span className="tabular-nums font-semibold text-[#8C1D40]">
                        {entry.count}×
                      </span>
                      <span>
                        {swatch.name} {flower.shortName}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${swatch.name} ${flower.name}`}
                        onClick={() => handleRemoveStemEntry(entry.flowerId, entry.colorId)}
                        className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-[#6B4350] transition-colors hover:bg-[#8C1D40] hover:text-white"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

            {/* Mini Spec Strip */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#8C1D40]/10 pt-2.5 text-[11.5px] text-[#6B4350]">
              <span>
                Wrap: <strong className="font-medium text-[#2D141C]">{wrapDef.name}</strong>
              </span>
              <span>
                Ribbon: <strong className="font-medium text-[#2D141C]">{ribbonDef.name}</strong>
              </span>
              <span>
                Card: <strong className="font-medium text-[#2D141C]">{cardDef.name}</strong>
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT: Interactive Segmented Studio Controls */}
        <section className="flex min-h-0 flex-col bg-[#FFF5F7] lg:col-span-7 lg:h-full xl:col-span-6">
          {/* Clean Horizontal Tab Bar */}
          <div className="shrink-0 overflow-x-auto border-b border-[#8C1D40]/14 bg-white px-3 sm:px-6">
            <div className="flex min-w-max items-center gap-1 py-2.5">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-[#8C1D40] text-white'
                        : 'text-[#2D141C] hover:bg-[#FCE4EA]/60 hover:text-[#8C1D40]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Tab Content */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* TEMPLATES */}
                {activeTab === 'templates' && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-editorial text-[26px] text-[#2D141C]">
                        Start with a <span className="italic text-[#8C1D40]">Signature Style</span>
                      </h2>
                      <p className="mt-1 text-[13px] text-[#6B4350]">
                        Tap any bouquet recipe to transform every flower, wrap, ribbon, and greenery live.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {ATELIER_TEMPLATES.map((tpl) => {
                        const active = activeTemplateId === tpl.id;
                        const tplStems = tpl.stems.reduce((s, x) => s + x.count, 0);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className={`group flex flex-col overflow-hidden border text-left transition-all ${
                              active
                                ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/55'
                            }`}
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FCE4EA]/40">
                              <img
                                src={tpl.image}
                                alt={tpl.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              {active && (
                                <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#8C1D40] text-white shadow-sm">
                                  <Check className="h-3.5 w-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="flex flex-1 flex-col justify-between p-3.5">
                              <div>
                                <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase">
                                  {tpl.mood}
                                </p>
                                <h3 className="font-editorial mt-1 text-[20px] leading-tight text-[#2D141C]">
                                  {tpl.name}
                                </h3>
                              </div>
                              <div className="mt-3 flex items-center gap-1.5">
                                {tpl.stems.map((s) => {
                                  const sw = getColorSwatch(s.flowerId, s.colorId);
                                  return (
                                    <span
                                      key={`${s.flowerId}-${s.colorId}`}
                                      title={`${s.count} ${sw.name} ${getFlowerDef(s.flowerId).shortName}`}
                                      className="h-3.5 w-3.5 rounded-full border border-[#8C1D40]/25"
                                      style={{ backgroundColor: sw.swatchHex }}
                                    />
                                  );
                                })}
                                <span className="ml-1.5 truncate text-[11px] text-[#6B4350]">
                                  {tplStems} stems · {ATELIER_STYLES.find((st) => st.id === tpl.styleId)?.name}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* FLOWERS & GREENERY */}
                {activeTab === 'flowers' && (
                  <div className="space-y-6">
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-editorial text-[26px] text-[#2D141C]">
                          Mix Your <span className="italic text-[#8C1D40]">Fresh Blooms</span>
                        </h2>
                        <span className="text-[12px] font-medium tabular-nums text-[#8C1D40]">
                          {totalStemCount} / 36 stems
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#6B4350]">
                        Add, remove, or blend multiple flower varieties &amp; colours — watch the bouquet bloom live.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {ATELIER_FLOWERS.map((flower) => {
                        const activeColorId = pickedColors[flower.id] ?? flower.defaultColorId;
                        const qtyInBouquet = stems
                          .filter((s) => s.flowerId === flower.id && s.colorId === activeColorId)
                          .reduce((sum, s) => sum + s.count, 0);
                        const totalForSpecies = stems
                          .filter((s) => s.flowerId === flower.id)
                          .reduce((sum, s) => sum + s.count, 0);

                        return (
                          <article
                            key={flower.id}
                            className={`flex flex-col border bg-white p-3.5 transition-all ${
                              totalForSpecies > 0
                                ? 'border-[#8C1D40] shadow-[0_12px_24px_-20px_rgba(140,29,64,0.45)]'
                                : 'border-[#8C1D40]/16 hover:border-[#8C1D40]/45'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={flower.image}
                                alt={flower.name}
                                className="h-14 w-14 shrink-0 border border-[#8C1D40]/12 object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-editorial text-[18px] leading-tight text-[#2D141C]">
                                    {flower.name}
                                  </h3>
                                  <span className="shrink-0 tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                                    ₹{flower.perStem}
                                  </span>
                                </div>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#6B4350]">
                                  {flower.meaning}
                                </p>
                                {flower.seasonal && (
                                  <span className="mt-1 inline-block bg-[#FCE4EA] px-1.5 py-0.5 text-[9.5px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase">
                                    Seasonal
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Color Swatches */}
                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                              {flower.colors.map((c) => {
                                const selected = c.id === activeColorId;
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => handlePickColor(flower.id, c.id)}
                                    title={c.name}
                                    aria-label={`${flower.name} color ${c.name}`}
                                    className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10.5px] transition-colors ${
                                      selected
                                        ? 'border-[#8C1D40] bg-[#FFF5F7] font-semibold text-[#8C1D40]'
                                        : 'border-[#8C1D40]/15 bg-white text-[#6B4350] hover:border-[#8C1D40]/45'
                                    }`}
                                  >
                                    <span
                                      className="h-2.5 w-2.5 rounded-full border border-[#8C1D40]/20"
                                      style={{ backgroundColor: c.swatchHex }}
                                    />
                                    <span>{c.name.split(' ')[0]}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Add / - / + / Remove Controls */}
                            <div className="mt-3 flex items-center justify-between border-t border-[#8C1D40]/10 pt-2.5">
                              {qtyInBouquet > 0 ? (
                                <>
                                  <div className="inline-flex items-center border border-[#8C1D40]/25 bg-[#FFF5F7]">
                                    <button
                                      type="button"
                                      aria-label={`Remove one ${flower.name}`}
                                      onClick={() => handleAddOrStepFlower(flower.id, -1)}
                                      className="inline-flex h-7 w-7 items-center justify-center text-[#8C1D40] hover:bg-[#FCE4EA]"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="w-8 text-center tabular-nums text-[12px] font-semibold text-[#2D141C]">
                                      {qtyInBouquet}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Add one more ${flower.name}`}
                                      onClick={() => handleAddOrStepFlower(flower.id, 1)}
                                      className="inline-flex h-7 w-7 items-center justify-center text-[#8C1D40] hover:bg-[#FCE4EA]"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStemEntry(flower.id, activeColorId)}
                                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B42E57] hover:underline"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    <span>Remove</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAddOrStepFlower(flower.id, 2)}
                                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 bg-[#FFF5F7] text-[11.5px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase transition-colors hover:bg-[#8C1D40] hover:text-white"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add 2 Stems</span>
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Greenery & Fillers */}
                    <div className="space-y-3 border-t border-[#8C1D40]/14 pt-5">
                      <div>
                        <h3 className="font-editorial text-[22px] text-[#2D141C]">
                          Greenery &amp; <span className="italic text-[#8C1D40]">Fillers</span>
                        </h3>
                        <p className="text-[12.5px] text-[#6B4350]">
                          Layer fragrant foliage and airy baby’s breath behind your blooms.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {ATELIER_FILLERS.map((fl) => {
                          const active = fillers.includes(fl.id);
                          return (
                            <button
                              key={fl.id}
                              type="button"
                              onClick={() => toggleFiller(fl.id)}
                              className={`flex items-center justify-between border px-3.5 py-3 text-left transition-all ${
                                active
                                  ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                  : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/45'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="h-4 w-4 shrink-0 rounded-full border border-[#8C1D40]/20"
                                  style={{ backgroundColor: fl.swatchHex }}
                                />
                                <div>
                                  <p className="text-[13px] font-medium text-[#2D141C]">{fl.name}</p>
                                  <p className="text-[11px] text-[#6B4350]">{fl.note}</p>
                                </div>
                              </div>
                              <span className="shrink-0 tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                                {active ? 'Added' : `+₹${fl.extra}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* STYLE & WRAP */}
                {activeTab === 'style' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-editorial text-[26px] text-[#2D141C]">
                        Bouquet <span className="italic text-[#8C1D40]">Silhouette</span>
                      </h2>
                      <p className="mt-1 text-[13px] text-[#6B4350]">
                        Switch between hand-tied wraps, Korean pleated paper, velvet hatboxes, and ceramic vases.
                      </p>
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {ATELIER_STYLES.map((st) => {
                          const active = st.id === styleId;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                setStyleId(st.id);
                                setActiveTemplateId(null);
                                triggerBurst();
                              }}
                              className={`group flex items-center gap-3.5 border p-2.5 text-left transition-all ${
                                active
                                  ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                  : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/50'
                              }`}
                            >
                              <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-[#8C1D40]/12 bg-[#FCE4EA]/40">
                                <img
                                  src={st.image}
                                  alt={st.name}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-editorial text-[18px] leading-tight text-[#2D141C]">
                                    {st.name}
                                  </p>
                                  <span className="shrink-0 tabular-nums text-[11.5px] font-semibold text-[#8C1D40]">
                                    {st.extra === 0 ? 'Classic' : `+₹${st.extra}`}
                                  </span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-[11.5px] text-[#6B4350]">
                                  {st.note}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-[#8C1D40]/14 pt-5">
                      <h3 className="font-editorial text-[22px] text-[#2D141C]">
                        Paper / Vessel <span className="italic text-[#8C1D40]">Palette</span>
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {ATELIER_WRAPS.map((wr) => {
                          const active = wr.id === wrapId;
                          return (
                            <button
                              key={wr.id}
                              type="button"
                              onClick={() => {
                                setWrapId(wr.id);
                                setActiveTemplateId(null);
                                triggerBurst();
                              }}
                              className={`flex items-center justify-between border px-3.5 py-3 text-left transition-all ${
                                active
                                  ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                  : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className="h-7 w-7 shrink-0 border"
                                  style={{
                                    background: `linear-gradient(135deg, ${wr.frontHex} 50%, ${wr.backHex} 50%)`,
                                    borderColor: wr.strokeHex,
                                  }}
                                />
                                <div>
                                  <p className="text-[13px] font-medium text-[#2D141C]">{wr.name}</p>
                                  <p className="text-[11px] text-[#6B4350]">{wr.note}</p>
                                </div>
                              </div>
                              <span className="shrink-0 tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                                {wr.extra === 0 ? 'Free' : `+₹${wr.extra}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* RIBBON & CARD */}
                {activeTab === 'ribbon' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-editorial text-[26px] text-[#2D141C]">
                        Satin <span className="italic text-[#8C1D40]">Ribbon &amp; Bow</span>
                      </h2>
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {ATELIER_RIBBONS.map((rb) => {
                          const active = rb.id === ribbonId;
                          return (
                            <button
                              key={rb.id}
                              type="button"
                              onClick={() => {
                                setRibbonId(rb.id);
                                setActiveTemplateId(null);
                                triggerBurst();
                              }}
                              className={`flex items-center gap-2.5 border px-3 py-3 text-left transition-all ${
                                active
                                  ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                  : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/50'
                              }`}
                            >
                              <span
                                className="h-5 w-5 shrink-0 rounded-full border border-[#8C1D40]/20"
                                style={{ backgroundColor: rb.hex }}
                              />
                              <span className="text-[12.5px] font-medium text-[#2D141C]">
                                {rb.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-[#8C1D40]/14 pt-5">
                      <h3 className="font-editorial text-[22px] text-[#2D141C]">
                        Greeting <span className="italic text-[#8C1D40]">Card Finish</span>
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {ATELIER_CARDS.map((cd) => {
                          const active = cd.id === cardId;
                          return (
                            <button
                              key={cd.id}
                              type="button"
                              onClick={() => {
                                setCardId(cd.id);
                                setActiveTemplateId(null);
                              }}
                              className={`flex items-center justify-between border px-3.5 py-3 text-left transition-all ${
                                active
                                  ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                  : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/50'
                              }`}
                            >
                              <div>
                                <p className="text-[13px] font-medium text-[#2D141C]">{cd.name}</p>
                                <p className="text-[11px] text-[#6B4350]">{cd.note}</p>
                              </div>
                              <span className="shrink-0 tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                                {cd.extra === 0 ? 'Free' : `+₹${cd.extra}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {cardId !== 'none' && (
                      <div className="space-y-2">
                        <label
                          htmlFor="atelier-card-note"
                          className="block text-[12px] font-semibold tracking-[0.12em] text-[#8C1D40] uppercase"
                        >
                          Handwritten Card Message (Live on Preview)
                        </label>
                        <textarea
                          id="atelier-card-note"
                          rows={3}
                          maxLength={140}
                          value={cardMessage}
                          onChange={(e) => setCardMessage(e.target.value)}
                          placeholder="Write your heartfelt note here..."
                          className="w-full resize-none border border-[#8C1D40]/22 bg-white p-3.5 text-[14px] text-[#2D141C] placeholder:text-[#6B4350]/60 focus:border-[#8C1D40] focus:outline-none focus:ring-2 focus:ring-[#8C1D40]/15"
                        />
                        <p className="text-right text-[11px] tabular-nums text-[#6B4350]">
                          {cardMessage.length} / 140
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* GIFT ADD-ONS */}
                {activeTab === 'addons' && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-editorial text-[26px] text-[#2D141C]">
                        Thoughtful <span className="italic text-[#8C1D40]">Pairings</span>
                      </h2>
                      <p className="mt-1 text-[13px] text-[#6B4350]">
                        Pair your custom bouquet with chocolates, plush keepsakes, or a scented rose candle.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {ATELIER_ADDONS.map((ad) => {
                        const active = addons.includes(ad.id);
                        return (
                          <button
                            key={ad.id}
                            type="button"
                            onClick={() => toggleAddon(ad.id)}
                            className={`group flex items-center gap-3 border p-2.5 text-left transition-all ${
                              active
                                ? 'border-[#8C1D40] bg-white ring-1 ring-[#8C1D40]'
                                : 'border-[#8C1D40]/16 bg-white hover:border-[#8C1D40]/50'
                            }`}
                          >
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-[#8C1D40]/12 bg-[#FCE4EA]/40">
                              <img
                                src={ad.image}
                                alt={ad.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              {active && (
                                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#8C1D40] text-white shadow-xs">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-editorial text-[18px] leading-tight text-[#2D141C]">
                                  {ad.name}
                                </p>
                                <span className="shrink-0 tabular-nums text-[11.5px] font-semibold text-[#8C1D40]">
                                  {active ? 'Added' : `+₹${ad.extra}`}
                                </span>
                              </div>
                              <p className="mt-1 text-[11.5px] text-[#6B4350]">{ad.note}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sticky Bottom Checkout Bar */}
          <footer className="shrink-0 border-t border-[#8C1D40]/16 bg-white px-4 py-3.5 shadow-[0_-12px_30px_-24px_rgba(78,15,36,0.3)] sm:px-6 sm:py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6B4350] uppercase">
                  Estimated Total · {totalStemCount} Stems
                </p>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-editorial tabular-nums text-[28px] leading-none text-[#8C1D40]">
                    ₹{priceBreakdown.total.toLocaleString('en-IN')}
                  </span>
                  <span className="hidden text-[11.5px] text-[#6B4350] sm:inline">
                    Stems ₹{priceBreakdown.stemsCost} · Crafting &amp; Wrap ₹{priceBreakdown.baseAndWrap}
                    {priceBreakdown.fillersCost > 0 ? ` · Greens ₹${priceBreakdown.fillersCost}` : ''}
                    {priceBreakdown.addonsCost > 0 ? ` · Gifts ₹${priceBreakdown.addonsCost}` : ''}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={totalStemCount === 0}
                onClick={handleAddToBag}
                className="inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap bg-[#8C1D40] px-7 text-[12px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_28px_-16px_rgba(140,29,64,0.75)] transition-colors hover:bg-[#4E0F24] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add Custom Bouquet to Bag</span>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
