import { useEffect, useMemo, useState } from 'react';
import { useAuthContext } from '../../auth/AuthContext';
import { sunfloraApi } from '../../lib/api';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpenText,
  Check,
  Flower2,
  Gift,
  Layers,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  Ribbon,
  Search,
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
  type FlowerGroup,
  type FlowerSpeciesId,
  type SelectedStemEntry,
  type WrapFinishId,
} from '../../data/atelierData';
import { LiveBouquetCanvas, type PreviewFocus } from './LiveBouquetCanvas';

type AtelierTab = 'flowers' | 'greens' | 'style' | 'ribbon' | 'addons' | 'templates';

const TABS: { id: AtelierTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'flowers', label: 'Stem Bar', icon: Flower2 },
  { id: 'greens', label: 'Greens', icon: Leaf },
  { id: 'style', label: 'Wrap & Box', icon: Layers },
  { id: 'ribbon', label: 'Ribbon', icon: Ribbon },
  { id: 'addons', label: 'Add-Ons', icon: Gift },
  { id: 'templates', label: 'Presets', icon: Sparkles },
];

const FLOWER_GROUP_FILTERS: { id: 'all' | FlowerGroup; label: string }[] = [
  { id: 'all', label: 'All 16 Stems' },
  { id: 'focal', label: 'Roses & Focal' },
  { id: 'luxe', label: 'Peonies & Luxe' },
  { id: 'bright', label: 'Sunlit & Wild' },
  { id: 'festive', label: 'Festive Braj' },
];

const DIARY_OCCASIONS = ['Birthday', 'Anniversary', 'Thank You', 'Sorry', 'Love', 'Festive'];

const DIARY_PROMPTS: Record<string, string> = {
  Birthday: 'Wishing you a year as bright, soft, and full of warmth as these fresh blooms.',
  Anniversary: 'Every petal holds a quiet thank you for walking beside me through every season.',
  'Thank You': 'A small hand-tied bunch to say how deeply grateful I am for your kindness.',
  Sorry: 'Please accept these fresh stems as a heartfelt apology and a fresh beginning.',
  Love: 'Picked one stem at a time, thinking of your smile at every single turn.',
  Festive: 'Warm festive blessings wrapped in fresh morning blooms from Mathura.',
};

const MAX_STEMS = 40;
const DIARY_STORAGE_KEY = 'sunflora_bouquet_diary_v1';

interface BespokeBouquetAtelierProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

const DEFAULT_TEMPLATE = ATELIER_TEMPLATES[0];

export function BespokeBouquetAtelier({ open, onClose, onAdd }: BespokeBouquetAtelierProps) {
  const { addDiaryNote, getApiToken, isSignedIn } = useAuthContext();
  const [activeTab, setActiveTab] = useState<AtelierTab>('flowers');
  const [flowerGroup, setFlowerGroup] = useState<'all' | FlowerGroup>('all');
  const [flowerQuery, setFlowerQuery] = useState('');

  const [stems, setStems] = useState<SelectedStemEntry[]>(DEFAULT_TEMPLATE.stems);
  const [fillers, setFillers] = useState<FillerId[]>(DEFAULT_TEMPLATE.fillers);
  const [styleId, setStyleId] = useState<BouquetStyleId>(DEFAULT_TEMPLATE.styleId);
  const [wrapId, setWrapId] = useState<WrapFinishId>(DEFAULT_TEMPLATE.wrapId);
  const [ribbonId, setRibbonId] = useState<string>(DEFAULT_TEMPLATE.ribbonId);
  const [cardId, setCardId] = useState<CardFinishId>(DEFAULT_TEMPLATE.cardId);
  const [addons, setAddons] = useState<AddonId[]>(DEFAULT_TEMPLATE.addons);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(DEFAULT_TEMPLATE.id);
  const [previewFocus, setPreviewFocus] = useState<PreviewFocus>(null);
  const [burstKey, setBurstKey] = useState<number>(0);

  // Pocket Florist Note Diary state (persisted to localStorage)
  const [bouquetTitle, setBouquetTitle] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [occasionTag, setOccasionTag] = useState('Birthday');
  const [cardMessage, setCardMessage] = useState(DEFAULT_TEMPLATE.sampleMessage);
  const [diarySavedFlash, setDiarySavedFlash] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DIARY_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as {
        bouquetTitle?: string;
        recipientName?: string;
        senderName?: string;
        occasionTag?: string;
        cardMessage?: string;
      };
      if (parsed.bouquetTitle !== undefined) setBouquetTitle(parsed.bouquetTitle);
      if (parsed.recipientName !== undefined) setRecipientName(parsed.recipientName);
      if (parsed.senderName !== undefined) setSenderName(parsed.senderName);
      if (parsed.occasionTag) setOccasionTag(parsed.occasionTag);
      if (parsed.cardMessage) setCardMessage(parsed.cardMessage);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSaveDiary = () => {
    try {
      localStorage.setItem(
        DIARY_STORAGE_KEY,
        JSON.stringify({ bouquetTitle, recipientName, senderName, occasionTag, cardMessage })
      );
      setDiarySavedFlash(true);
      window.setTimeout(() => setDiarySavedFlash(false), 1800);
    } catch {
      // ignore quota errors
    }
  };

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

  const filteredFlowers = useMemo(() => {
    const q = flowerQuery.trim().toLowerCase();
    return ATELIER_FLOWERS.filter((f) => {
      const matchGroup = flowerGroup === 'all' || f.group === flowerGroup;
      const matchQ =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.meaning.toLowerCase().includes(q) ||
        f.fragrance.toLowerCase().includes(q) ||
        f.colors.some((c) => c.name.toLowerCase().includes(q));
      return matchGroup && matchQ;
    });
  }, [flowerGroup, flowerQuery]);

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
    setPreviewFocus(null);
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

  const handleClearAll = () => {
    setActiveTemplateId(null);
    setPreviewFocus(null);
    setStems([]);
    setFillers([]);
    setAddons([]);
  };

  const handleReset = () => applyTemplate(DEFAULT_TEMPLATE);

  const handleAddOrStepFlower = (
    flowerId: FlowerSpeciesId,
    delta: number,
    explicitColorId?: string
  ) => {
    setActiveTemplateId(null);
    const colorId = explicitColorId ?? pickedColors[flowerId] ?? getFlowerDef(flowerId).defaultColorId;

    const existingNow = stems.find((s) => s.flowerId === flowerId && s.colorId === colorId);
    const currentTotal = stems.reduce((sum, s) => sum + s.count, 0);
    const nextCount =
      delta > 0 && currentTotal >= MAX_STEMS
        ? existingNow?.count ?? 0
        : Math.max(0, (existingNow?.count ?? 0) + Math.min(delta, MAX_STEMS - currentTotal));

    setPreviewFocus({ type: 'flower', flowerId, colorId, count: nextCount });

    setStems((prev) => {
      const existingIdx = prev.findIndex(
        (s) => s.flowerId === flowerId && s.colorId === colorId
      );
      const total = prev.reduce((sum, s) => sum + s.count, 0);
      if (delta > 0 && total >= MAX_STEMS) return prev;

      if (existingIdx >= 0) {
        const updated = prev[existingIdx].count + delta;
        if (updated <= 0) {
          return prev.filter((_, i) => i !== existingIdx);
        }
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          count: Math.min(updated, prev[existingIdx].count + (MAX_STEMS - total)),
        };
        return next;
      }
      if (delta > 0) {
        return [...prev, { flowerId, colorId, count: Math.min(delta, MAX_STEMS - total) }];
      }
      return prev;
    });
    if (delta > 0) triggerBurst();
  };

  const handlePickColor = (flowerId: FlowerSpeciesId, newColorId: string) => {
    setActiveTemplateId(null);
    setPickedColors((prev) => ({ ...prev, [flowerId]: newColorId }));
    const existingCount = stems
      .filter((s) => s.flowerId === flowerId && s.colorId === newColorId)
      .reduce((sum, s) => sum + s.count, 0);
    setPreviewFocus({ type: 'flower', flowerId, colorId: newColorId, count: existingCount });
    triggerBurst();
  };

  const handleRemoveStemEntry = (flowerId: FlowerSpeciesId, colorId: string) => {
    setActiveTemplateId(null);
    setStems((prev) => prev.filter((s) => !(s.flowerId === flowerId && s.colorId === colorId)));
  };

  const toggleFiller = (id: FillerId) => {
    setActiveTemplateId(null);
    setFillers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    triggerBurst();
  };

  const toggleAddon = (id: AddonId) => {
    setActiveTemplateId(null);
    const willAdd = !addons.includes(id);
    setAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    if (willAdd && id !== 'fairy-lights') {
      setPreviewFocus({ type: 'addon', addonId: id });
    }
    triggerBurst();
  };

  const handleAddToBag = () => {
    if (totalStemCount === 0) return;
    handleSaveDiary();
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

    const toFrom =
      recipientName.trim() || senderName.trim()
        ? ` [To: ${recipientName.trim() || 'Special Someone'} · From: ${senderName.trim() || 'With Love'}]`
        : '';

    // Save diary note + custom bouquet recipe to user dashboard / backend API
    if (cardMessage.trim()) {
      addDiaryNote({
        bouquetTitle: bouquetTitle.trim() || `Custom ${styleDef.name}`,
        recipientName: recipientName.trim(),
        senderName: senderName.trim(),
        occasionTag,
        message: cardMessage.trim(),
      });
    }
    void (async () => {
      const token = isSignedIn ? await getApiToken() : null;
      void sunfloraApi.saveCustomBouquet(
        {
          title: bouquetTitle.trim() || `Custom ${styleDef.name}`,
          stems: stems.map((s) => ({
            flowerId: s.flowerId,
            colorId: s.colorId,
            count: s.count,
          })),
          estimatedTotal: priceBreakdown.total,
        },
        token
      );
    })();

    onAdd({
      id: `bespoke-${Date.now()}`,
      productId: `custom-bouquet-${styleId}`,
      name: bouquetTitle.trim()
        ? `${bouquetTitle.trim()} (${totalStemCount} Stems)`
        : `Custom ${styleDef.name} (${totalStemCount} Stems)`,
      subtitle: `${stemSummary} · ${wrapDef.name} · ${ribbonDef.name}${addonText}`,
      image: activeTemplateImage ?? styleDef.image ?? primaryFlower.image,
      unitPrice: priceBreakdown.total,
      quantity: 1,
      note:
        cardDef.id !== 'none'
          ? `${cardDef.name} · ${occasionTag}${toFrom} (${fillerText}): "${cardMessage.trim() || 'With love from SUNFLORA'}"`
          : `Greenery: ${fillerText} · Note: "${cardMessage.trim() || 'With love'}"`,
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex h-screen w-screen flex-col overflow-hidden bg-[#F7F1EC] text-[#2A1019]"
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Bouquet Studio & Stem Bar"
    >
      {/* Grand Editorial Bouquet Studio Header */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#C89D7C]/30 bg-white/98 px-4 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-3.5 text-[11px] font-semibold tracking-[0.1em] text-[#450D20] uppercase transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
          <div className="hidden sm:block">
            <p className="text-[9.5px] font-semibold tracking-[0.26em] text-[#9E6B4F] uppercase">
              SUNFLORA · Real Market Stem Bar
            </p>
            <h1 className="font-editorial text-[23px] leading-none text-[#2A1019]">
              Bouquet <span className="italic text-[#7A1937]">Studio</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-[#F5E8EC] px-3.5 py-1.5 text-[11px] font-semibold tabular-nums text-[#450D20] md:inline-flex">
            <Flower2 className="h-3.5 w-3.5 text-[#8C1D40]" />
            {totalStemCount} / {MAX_STEMS} Stems
          </span>
          <button
            type="button"
            onClick={handleClearAll}
            title="Start fresh with 0 stems"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-white px-3.5 text-[11px] font-medium text-[#6B4350] transition-colors hover:border-[#8C1D40] hover:text-[#8C1D40]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear Stems</span>
          </button>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#450D20]/25 bg-[#F5E8EC] px-3.5 text-[11px] font-semibold text-[#450D20] transition-colors hover:bg-[#450D20] hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Surprise Me</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset bouquet"
            aria-label="Reset bouquet"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C89D7C]/45 bg-white text-[#6B4350] transition-colors hover:border-[#450D20] hover:text-[#450D20]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main BIG Two-Column Florist Counter */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT (WIDER!): Live Real-Photo Stem Fan + Mini Pocket Florist Diary */}
        <section className="flex flex-col gap-5 border-b border-[#C89D7C]/28 bg-[#F4ECE6] p-4 sm:p-6 lg:col-span-6 lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r xl:col-span-7">
          <LiveBouquetCanvas
            bouquetTitle={bouquetTitle}
            stems={stems}
            fillers={fillers}
            styleDef={styleDef}
            wrapDef={wrapDef}
            ribbonDef={ribbonDef}
            cardDef={cardDef}
            addons={addons}
            cardMessage={cardMessage}
            recipientName={recipientName}
            senderName={senderName}
            occasionTag={occasionTag}
            activeTemplateImage={activeTemplateImage}
            previewFocus={previewFocus}
            burstKey={burstKey}
            priceBreakdown={priceBreakdown}
            onStepStem={(flowerId, delta, colorId) =>
              handleAddOrStepFlower(flowerId, delta, colorId)
            }
            onRemoveStemEntry={(flowerId, colorId) =>
              handleRemoveStemEntry(flowerId, colorId)
            }
          />

          {/* ── MINI POCKET FLORIST NOTE DIARY ── */}
          <div
            className="relative overflow-hidden rounded-3xl border border-[#C89D7C]/50 bg-[#FFFDF8] p-5 shadow-[0_22px_48px_-28px_rgba(48,14,24,0.34)] sm:p-6"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(200,157,124,0.16) 32px)',
            }}
          >
            {/* Subtle Left Book Spine Stitch Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-5 w-px border-l border-dashed border-[#C89D7C]/45"
            />

            <div className="relative pl-4 sm:pl-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C89D7C]/35 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3A0A1A] text-[#F6D68B] shadow-xs">
                    <BookOpenText className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[9.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                      Pocket Florist Diary · Free Card Note
                    </p>
                    <h2 className="font-editorial text-[21px] leading-tight text-[#2A1019]">
                      Write Your <span className="italic text-[#7A1937]">Personal Note</span>
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] italic text-[#9E6B4F]">
                    25 Dec 2026
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveDiary}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#3A0A1A]/25 bg-white px-3.5 text-[10.5px] font-semibold text-[#3A0A1A] shadow-xs transition-colors hover:bg-[#3A0A1A] hover:text-white"
                  >
                    {diarySavedFlash ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <span>Save Note</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Bouquet Name + To + From */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[9.5px] font-semibold tracking-[0.14em] text-[#7A1937] uppercase">
                    Name Your Bouquet
                  </label>
                  <input
                    type="text"
                    value={bouquetTitle}
                    onChange={(e) => setBouquetTitle(e.target.value)}
                    placeholder="e.g. Morning Sunshine"
                    maxLength={40}
                    className="mt-1 h-9 w-full rounded-xl border border-[#C89D7C]/40 bg-white/92 px-3 font-editorial text-xs text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-semibold tracking-[0.14em] text-[#7A1937] uppercase">
                    Dear (To)
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Priya"
                    maxLength={32}
                    className="mt-1 h-9 w-full rounded-xl border border-[#C89D7C]/40 bg-white/92 px-3 text-xs text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-semibold tracking-[0.14em] text-[#7A1937] uppercase">
                    With Love (From)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Rohan"
                    maxLength={32}
                    className="mt-1 h-9 w-full rounded-xl border border-[#C89D7C]/40 bg-white/92 px-3 text-xs text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                  />
                </div>
              </div>

              {/* Quick Occasion Prompt Chips */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[9.5px] font-semibold tracking-[0.12em] text-[#9E6B4F] uppercase">
                  Occasion:
                </span>
                {DIARY_OCCASIONS.map((occ) => {
                  const active = occasionTag === occ;
                  return (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => {
                        setOccasionTag(occ);
                        if (DIARY_PROMPTS[occ]) setCardMessage(DIARY_PROMPTS[occ]);
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                        active
                          ? 'border-[#3A0A1A] bg-[#3A0A1A] text-white'
                          : 'border-[#C89D7C]/40 bg-white text-[#4A2230] hover:border-[#3A0A1A]/50'
                      }`}
                    >
                      {occ}
                    </button>
                  );
                })}
              </div>

              {/* Ruled Diary Note Textarea */}
              <div className="mt-3">
                <div className="flex items-center justify-between">
                  <label className="text-[9.5px] font-semibold tracking-[0.14em] text-[#7A1937] uppercase">
                    Your Handwritten Message
                  </label>
                  <span className="text-[10px] tabular-nums text-[#6B4350]">
                    {cardMessage.length} / 280
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={280}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Write anything straight from the heart — our florist will handwrite it on your cotton card..."
                  className="mt-1 w-full rounded-xl border border-[#C89D7C]/40 bg-white/90 p-3 font-editorial text-[13.5px] italic leading-[1.65] text-[#2A1019] focus:border-[#450D20] focus:bg-white focus:outline-none"
                />
              </div>

              <p className="mt-2 text-[10.5px] text-[#6B4350]">
                Card style: <strong className="text-[#450D20]">{cardDef.name}</strong> · Tap{' '}
                <strong>Ribbon</strong> tab to switch card finish (Cotton Free, Rose-Gold Foil, Wax-Sealed).
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT: REAL MARKET STEM BAR & WORKBENCH */}
        <section className="flex min-h-0 flex-col bg-[#FBF6F3] lg:col-span-6 lg:h-full xl:col-span-5">
          {/* Sleek Tab Bar */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[#C89D7C]/28 bg-white px-4 py-2.5 sm:px-5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[10.5px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                    active ? 'text-white' : 'text-[#4A2230] hover:text-[#450D20]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="atelier-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#5E122C]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Market Shelf */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
            <AnimatePresence mode="wait">
              {/* TAB 1: INDIVIDUAL STEM BAR (TAP ANY STEM → ADDS +1 DIRECTLY TO BOUQUET!) */}
              {activeTab === 'flowers' && (
                <motion.div
                  key="flowers"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="font-editorial text-[26px] font-normal leading-tight text-[#2A1019]">
                        Fresh <span className="italic text-[#7A1937]">Stem Bar</span>
                      </h2>
                      <p className="text-[11.5px] text-[#6B4350]">
                        Tap any flower stem to add <strong>+1 stem</strong> straight into your bouquet fan.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-48">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A1937]/55" />
                      <input
                        type="text"
                        value={flowerQuery}
                        onChange={(e) => setFlowerQuery(e.target.value)}
                        placeholder="Search stem..."
                        className="h-9 w-full rounded-full border border-[#C89D7C]/40 bg-white pl-8 pr-7 text-xs focus:border-[#450D20] focus:outline-none"
                      />
                      {flowerQuery && (
                        <button
                          type="button"
                          onClick={() => setFlowerQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B4350]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Category Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {FLOWER_GROUP_FILTERS.map((gf) => (
                      <button
                        key={gf.id}
                        type="button"
                        onClick={() => setFlowerGroup(gf.id)}
                        className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-semibold transition-colors ${
                          flowerGroup === gf.id
                            ? 'border-[#450D20] bg-[#450D20] text-white'
                            : 'border-[#C89D7C]/40 bg-white text-[#4A2230] hover:border-[#450D20]/45'
                        }`}
                      >
                        {gf.label}
                      </button>
                    ))}
                  </div>

                  {/* One-Stem Market Cards */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {filteredFlowers.map((flower) => {
                      const activeColorId = pickedColors[flower.id] ?? flower.defaultColorId;
                      const activeColor = getColorSwatch(flower.id, activeColorId);
                      const countThisShade = stems
                        .filter((s) => s.flowerId === flower.id && s.colorId === activeColorId)
                        .reduce((sum, s) => sum + s.count, 0);
                      const totalSpeciesCount = stems
                        .filter((s) => s.flowerId === flower.id)
                        .reduce((sum, s) => sum + s.count, 0);

                      return (
                        <div
                          key={flower.id}
                          className={`group flex flex-col rounded-2xl border bg-white p-3 transition-all ${
                            totalSpeciesCount > 0
                              ? 'border-[#7A1937]/55 shadow-[0_14px_26px_-18px_rgba(122,25,55,0.45)]'
                              : 'border-[#C89D7C]/30 hover:border-[#C89D7C]/75'
                          }`}
                        >
                          {/* Clicking the flower card itself immediately adds +1 stem! */}
                          <button
                            type="button"
                            onClick={() => handleAddOrStepFlower(flower.id, 1)}
                            className="flex items-start gap-3 text-left"
                          >
                            <div
                              className={`relative h-[74px] w-[66px] shrink-0 overflow-hidden rounded-t-full rounded-b-lg ring-1 ring-[#C89D7C]/40 ${
                                flower.id === 'daisies' ? 'bg-[#23282B]' : 'bg-[#F8F3F0]'
                              }`}
                            >
                              <img
                                src={flower.image}
                                alt={flower.name}
                                className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                                  flower.id === 'daisies' ? 'object-contain p-0.5' : 'object-cover'
                                }`}
                              />
                              {totalSpeciesCount > 0 && (
                                <span className="absolute inset-x-0 bottom-0 bg-[#3A0A1A]/90 py-0.5 text-center text-[9.5px] font-semibold tabular-nums text-white">
                                  ×{totalSpeciesCount}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="font-editorial text-[18px] leading-tight text-[#2A1019] group-hover:text-[#7A1937]">
                                {flower.name}
                              </h3>
                              <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#7A1937]">
                                ₹{flower.perStem}{' '}
                                <span className="font-normal text-[#6B4350]">/ stem</span>
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[10px] text-[#6B4350]">
                                {flower.meaning}
                              </p>
                              <p className="mt-0.5 text-[9.5px] italic text-[#9E6B4F]">
                                {flower.fragrance}
                                {flower.seasonal && ' · Seasonal'}
                              </p>
                            </div>
                          </button>

                          {/* Shade Swatches */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {flower.colors.map((c) => {
                              const selected = c.id === activeColorId;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => handlePickColor(flower.id, c.id)}
                                  title={c.name}
                                  aria-label={`Choose ${c.name}`}
                                  className={`h-5 w-5 rounded-full border transition-transform ${
                                    selected
                                      ? 'scale-115 border-[#3A0A1A] ring-2 ring-[#C89D7C]/70'
                                      : 'border-[#450D20]/25 hover:scale-110'
                                  }`}
                                  style={{ backgroundColor: c.swatchHex }}
                                />
                              );
                            })}
                            <span className="ml-0.5 truncate text-[10px] font-medium text-[#6B4350]">
                              {activeColor.name}
                            </span>
                          </div>

                          {/* Exact Stem Quantity Controls: +1 / +3 / +5 & Stepper */}
                          <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#C89D7C]/20 pt-2.5">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleAddOrStepFlower(flower.id, 3)}
                                className="rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-2 py-0.5 text-[10px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                              >
                                +3
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddOrStepFlower(flower.id, 5)}
                                className="rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-2 py-0.5 text-[10px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                              >
                                +5
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={countThisShade === 0}
                                onClick={() => handleAddOrStepFlower(flower.id, -1)}
                                aria-label={`Remove 1 ${flower.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#450D20]/25 bg-white text-[#450D20] hover:bg-[#F5E8EC] disabled:opacity-30"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-5 text-center text-xs font-semibold tabular-nums">
                                {countThisShade}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddOrStepFlower(flower.id, 1)}
                                aria-label={`Add 1 ${flower.name}`}
                                className="inline-flex h-7 items-center gap-0.5 rounded-full bg-[#3A0A1A] px-2.5 text-[10px] font-semibold text-white hover:bg-[#6E1734]"
                              >
                                <Plus className="h-3 w-3" />
                                <span>1</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* TAB 2: GREENERY & FILLERS */}
              {activeTab === 'greens' && (
                <motion.div
                  key="greens"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="font-editorial text-[26px] font-normal text-[#2A1019]">
                      Greenery &amp; <span className="italic text-[#7A1937]">Fillers</span>
                    </h2>
                    <p className="text-xs text-[#6B4350]">
                      Add airy eucalyptus, baby’s breath, olive sprigs, dried wheat, or pampas plumes.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ATELIER_FILLERS.map((fl) => {
                      const active = fillers.includes(fl.id);
                      return (
                        <button
                          key={fl.id}
                          type="button"
                          onClick={() => toggleFiller(fl.id)}
                          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? 'border-[#3A0A1A] bg-[#F5E8EC]/70 shadow-sm'
                              : 'border-[#C89D7C]/30 bg-white hover:border-[#C89D7C]/70'
                          }`}
                        >
                          <span
                            className="h-9 w-9 shrink-0 rounded-full border border-[#450D20]/15 shadow-inner"
                            style={{ backgroundColor: fl.swatchHex }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-editorial text-[17px] leading-tight text-[#2A1019]">
                              {fl.name}
                            </p>
                            <p className="mt-0.5 text-[10.5px] text-[#6B4350]">{fl.note}</p>
                            <p className="mt-0.5 text-[10.5px] font-semibold tabular-nums text-[#7A1937]">
                              +₹{fl.extra}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#3A0A1A] bg-[#3A0A1A] text-white'
                                : 'border-[#C89D7C]/50 bg-white'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: WRAP, BOX & VASE */}
              {activeTab === 'style' && (
                <motion.div
                  key="style"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="font-editorial text-[26px] font-normal text-[#2A1019]">
                      Bouquet <span className="italic text-[#7A1937]">Style</span>
                    </h2>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {ATELIER_STYLES.map((st) => {
                        const active = styleId === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setActiveTemplateId(null);
                              setStyleId(st.id);
                              setPreviewFocus({ type: 'style', styleId: st.id });
                              triggerBurst();
                            }}
                            className={`group overflow-hidden rounded-2xl border bg-white text-left transition-all ${
                              active
                                ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/55'
                                : 'border-[#C89D7C]/30 hover:border-[#C89D7C]/70'
                            }`}
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-[#FFF5F7]">
                              <img
                                src={st.image}
                                alt={st.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-2.5">
                              <p className="font-editorial text-[14px] leading-tight text-[#2A1019]">
                                {st.name}
                              </p>
                              <p className="mt-0.5 text-[10px] font-semibold tabular-nums text-[#7A1937]">
                                Base ₹{st.baseFee}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#C89D7C]/25 pt-5">
                    <h3 className="font-editorial text-[24px] font-normal text-[#2A1019]">
                      Paper, Box or <span className="italic text-[#7A1937]">Vase Color</span>
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {ATELIER_WRAPS.map((wr) => {
                        const active = wrapId === wr.id;
                        return (
                          <button
                            key={wr.id}
                            type="button"
                            onClick={() => {
                              setActiveTemplateId(null);
                              setWrapId(wr.id);
                              triggerBurst();
                            }}
                            className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                              active
                                ? 'border-[#3A0A1A] bg-[#F5E8EC]/70'
                                : 'border-[#C89D7C]/30 bg-white hover:border-[#C89D7C]/70'
                            }`}
                          >
                            <span
                              className="h-9 w-9 shrink-0 rounded-full border shadow-inner"
                              style={{
                                background: `linear-gradient(135deg, ${wr.frontHex}, ${wr.foldHex})`,
                                borderColor: wr.strokeHex,
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-[#2A1019]">
                                {wr.name}
                              </p>
                              <p className="text-[10px] text-[#6B4350]">
                                {wr.extra === 0 ? 'Included' : `+₹${wr.extra}`}
                              </p>
                            </div>
                            {active && <Check className="h-4 w-4 shrink-0 text-[#3A0A1A]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: RIBBON & CARD FINISH */}
              {activeTab === 'ribbon' && (
                <motion.div
                  key="ribbon"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="font-editorial text-[26px] font-normal text-[#2A1019]">
                      Satin <span className="italic text-[#7A1937]">Ribbon</span>
                    </h2>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {ATELIER_RIBBONS.map((rb) => {
                        const active = ribbonId === rb.id;
                        return (
                          <button
                            key={rb.id}
                            type="button"
                            onClick={() => {
                              setActiveTemplateId(null);
                              setRibbonId(rb.id);
                              triggerBurst();
                            }}
                            className={`flex items-center gap-3 rounded-full border p-2 pr-4 text-left transition-all ${
                              active
                                ? 'border-[#3A0A1A] bg-[#F5E8EC]/70'
                                : 'border-[#C89D7C]/30 bg-white hover:border-[#C89D7C]/70'
                            }`}
                          >
                            <span
                              className="h-7 w-7 shrink-0 rounded-full border border-white/60 shadow-sm"
                              style={{
                                background: `linear-gradient(135deg, ${rb.highlightHex}, ${rb.hex}, ${rb.shadeHex})`,
                              }}
                            />
                            <span className="truncate text-xs font-medium text-[#2A1019]">
                              {rb.name}
                            </span>
                            {active && <Check className="ml-auto h-3.5 w-3.5 text-[#3A0A1A]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#C89D7C]/25 pt-5">
                    <h3 className="font-editorial text-[24px] font-normal text-[#2A1019]">
                      Note Card <span className="italic text-[#7A1937]">Finish</span>
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {ATELIER_CARDS.map((cd) => {
                        const active = cardId === cd.id;
                        return (
                          <button
                            key={cd.id}
                            type="button"
                            onClick={() => setCardId(cd.id)}
                            className={`rounded-2xl border p-3 text-left transition-all ${
                              active
                                ? 'border-[#3A0A1A] bg-[#F5E8EC]/70'
                                : 'border-[#C89D7C]/30 bg-white hover:border-[#C89D7C]/70'
                            }`}
                          >
                            <p className="text-xs font-semibold text-[#2A1019]">{cd.name}</p>
                            <p className="mt-0.5 text-[10.5px] text-[#6B4350]">
                              {cd.extra === 0 ? cd.note : `+₹${cd.extra}`}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 5: LUXURY GIFT ADD-ONS */}
              {activeTab === 'addons' && (
                <motion.div
                  key="addons"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="font-editorial text-[26px] font-normal text-[#2A1019]">
                      Luxury <span className="italic text-[#7A1937]">Add-Ons</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ATELIER_ADDONS.map((ad) => {
                      const active = addons.includes(ad.id);
                      return (
                        <button
                          key={ad.id}
                          type="button"
                          onClick={() => toggleAddon(ad.id)}
                          className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                            active
                              ? 'border-[#3A0A1A] bg-[#F5E8EC]/70 shadow-sm'
                              : 'border-[#C89D7C]/30 bg-white hover:border-[#C89D7C]/70'
                          }`}
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFF5F7]">
                            <img
                              src={ad.image}
                              alt={ad.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-editorial text-[16px] leading-tight text-[#2A1019]">
                              {ad.name}
                            </p>
                            <p className="mt-0.5 text-[10.5px] text-[#6B4350]">{ad.note}</p>
                            <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#7A1937]">
                              +₹{ad.extra}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#3A0A1A] bg-[#3A0A1A] text-white'
                                : 'border-[#C89D7C]/50 bg-white'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* TAB 6: SIGNATURE PRESETS */}
              {activeTab === 'templates' && (
                <motion.div
                  key="templates"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="font-editorial text-[26px] font-normal text-[#2A1019]">
                      Signature <span className="italic text-[#7A1937]">Presets</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {ATELIER_TEMPLATES.map((tpl) => {
                      const active = activeTemplateId === tpl.id;
                      const tplStems = tpl.stems.reduce((s, e) => s + e.count, 0);
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className={`group overflow-hidden rounded-2xl border bg-white text-left transition-all ${
                            active
                              ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/60'
                              : 'border-[#C89D7C]/30 hover:border-[#C89D7C]/70'
                          }`}
                        >
                          <div className="aspect-[16/10] overflow-hidden bg-[#FFF5F7]">
                            <img
                              src={tpl.image}
                              alt={tpl.name}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-3">
                            <p className="text-[9.5px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                              {tpl.mood}
                            </p>
                            <h3 className="font-editorial mt-0.5 text-[18px] text-[#2A1019]">
                              {tpl.name}
                            </h3>
                            <p className="mt-0.5 text-[10.5px] text-[#6B4350]">
                              {tplStems} stems · {ATELIER_STYLES.find((s) => s.id === tpl.styleId)?.name}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sticky Velvet-Wine Price & Checkout Footer */}
          <footer className="shrink-0 border-t border-[#E9CEB7]/35 bg-gradient-to-r from-[#24050F] via-[#3F0B1D] to-[#561229] px-4 py-3.5 text-[#FBF6F3] sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold tracking-[0.18em] text-[#E9CEB7] uppercase tabular-nums">
                  Total · {totalStemCount} {totalStemCount === 1 ? 'Stem' : 'Stems'}
                </p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-editorial text-[28px] font-normal leading-none text-white tabular-nums">
                    ₹{priceBreakdown.total.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-[#F2DCE3]/80 tabular-nums">
                    Stems ₹{priceBreakdown.stemsCost} · Wrap ₹{priceBreakdown.baseAndWrap}
                    {priceBreakdown.fillersCost > 0 ? ` · Greens ₹${priceBreakdown.fillersCost}` : ''}
                    {priceBreakdown.addonsCost > 0 ? ` · Add-ons ₹${priceBreakdown.addonsCost}` : ''}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={totalStemCount === 0}
                onClick={handleAddToBag}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FBF6F3] px-6 text-[11px] font-semibold tracking-[0.12em] text-[#3A0A1A] uppercase shadow-lg transition-all hover:bg-[#F7E5B8] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add Bouquet to Bag</span>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
