import { useMemo, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import {
  BOUQUET_ADDONS,
  BOUQUET_FLOWERS,
  BOUQUET_RIBBONS,
  BOUQUET_STEM_COUNTS,
  BOUQUET_WRAPS,
  HERO_IMAGE_SRC,
} from '../data/catalog';
import type { CartItem } from '../types/store';
import { SafeImage } from './SafeImage';

interface BouquetBuilderSectionProps {
  onAddCustomBouquet: (item: CartItem) => void;
}

export function BouquetBuilderSection({
  onAddCustomBouquet,
}: BouquetBuilderSectionProps) {
  const [flowerId, setFlowerId] = useState(BOUQUET_FLOWERS[0].id);
  const [stemCount, setStemCount] = useState<number>(16);
  const [wrapId, setWrapId] = useState(BOUQUET_WRAPS[0].id);
  const [ribbonId, setRibbonId] = useState(BOUQUET_RIBBONS[0].id);
  const [addonId, setAddonId] = useState(BOUQUET_ADDONS[0].id);
  const [cardMessage, setCardMessage] = useState('');
  const [addedConfirm, setAddedConfirm] = useState(false);

  const selectedFlower = useMemo(
    () => BOUQUET_FLOWERS.find((f) => f.id === flowerId) ?? BOUQUET_FLOWERS[0],
    [flowerId]
  );
  const selectedWrap = useMemo(
    () => BOUQUET_WRAPS.find((w) => w.id === wrapId) ?? BOUQUET_WRAPS[0],
    [wrapId]
  );
  const selectedRibbon = useMemo(
    () => BOUQUET_RIBBONS.find((r) => r.id === ribbonId) ?? BOUQUET_RIBBONS[0],
    [ribbonId]
  );
  const selectedAddon = useMemo(
    () => BOUQUET_ADDONS.find((a) => a.id === addonId) ?? BOUQUET_ADDONS[0],
    [addonId]
  );

  const totalPrice = useMemo(() => {
    const stemsCost = selectedFlower.price * stemCount;
    return stemsCost + selectedWrap.price + selectedRibbon.price + selectedAddon.price;
  }, [selectedFlower, stemCount, selectedWrap, selectedRibbon, selectedAddon]);

  const handleAddCustom = () => {
    const customItem: CartItem = {
      id: `custom-${flowerId}-${stemCount}-${wrapId}-${ribbonId}-${addonId}-${Date.now()}`,
      productId: 'custom-bouquet',
      name: `Custom ${selectedFlower.label} Bouquet`,
      subtitle: `${stemCount} stems · ${selectedWrap.label}`,
      image: selectedFlower.previewImage ?? HERO_IMAGE_SRC,
      unitPrice: totalPrice,
      quantity: 1,
      deliveryDate: 'Today · Same-day',
      cardMessage: cardMessage.trim() || undefined,
      isCustomBouquet: true,
      customDetails: [
        `${stemCount} × ${selectedFlower.label}`,
        `Wrap: ${selectedWrap.label}`,
        `Ribbon: ${selectedRibbon.label}`,
        selectedAddon.id === 'card'
          ? 'Cotton Greeting Card (Free)'
          : `Add-on: ${selectedAddon.label}`,
      ],
    };

    onAddCustomBouquet(customItem);
    setAddedConfirm(true);
    window.setTimeout(() => setAddedConfirm(false), 1800);
  };

  return (
    <section
      id="bouquet-builder"
      className="bg-[#1A3320] py-16 text-[#FFF9EC] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Customization controls */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#F5B51B]">
                Signature Studio · Hand-Tied to Order
              </p>
              <h2 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.12] text-[#FFFDF7]">
                Build Your Own Bouquet
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#FFF9EC]/75 sm:text-[15px]">
                Pick your flowers, stem count, linen wrap, satin ribbon, and a
                personal card message. Our Patna florists tie it fresh before
                dispatch.
              </p>

              <div className="mt-8 space-y-6">
                {/* Step 1: Flower Type */}
                <div>
                  <p className="text-xs font-semibold text-[#FFF9EC]/90">
                    1. Choose Flowers
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {BOUQUET_FLOWERS.map((flower) => {
                      const active = flower.id === flowerId;
                      return (
                        <button
                          key={flower.id}
                          type="button"
                          onClick={() => setFlowerId(flower.id)}
                          className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B] ${
                            active
                              ? 'border-[#F5B51B] bg-[#24452B]'
                              : 'border-[#FFF9EC]/15 bg-[#FFF9EC]/[0.03] hover:border-[#FFF9EC]/35'
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/30"
                            style={{ backgroundColor: flower.swatch }}
                            aria-hidden="true"
                          />
                          <span className="mt-2 text-xs font-semibold text-[#FFFDF7]">
                            {flower.label}
                          </span>
                          <span className="mt-0.5 text-[11px] text-[#FFF9EC]/65 tabular-nums">
                            ₹{flower.price}/stem
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Stem Count + Wrap */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#FFF9EC]/90">
                      2. Stem Quantity
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {BOUQUET_STEM_COUNTS.map((opt) => {
                        const count = Number(opt.id);
                        const active = stemCount === count;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setStemCount(count)}
                            className={`rounded-xl border px-3 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B] ${
                              active
                                ? 'border-[#F5B51B] bg-[#F5B51B] text-[#1A3320]'
                                : 'border-[#FFF9EC]/18 text-[#FFFDF7] hover:border-[#FFF9EC]/40'
                            }`}
                          >
                            <span className="block text-xs font-semibold tabular-nums">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#FFF9EC]/90">
                      3. Wrapping Paper
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {BOUQUET_WRAPS.map((wrap) => {
                        const active = wrap.id === wrapId;
                        return (
                          <button
                            key={wrap.id}
                            type="button"
                            onClick={() => setWrapId(wrap.id)}
                            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B] ${
                              active
                                ? 'border-[#F5B51B] bg-[#24452B]'
                                : 'border-[#FFF9EC]/18 hover:border-[#FFF9EC]/40'
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-white/40"
                              style={{ backgroundColor: wrap.swatch }}
                              aria-hidden="true"
                            />
                            <span className="text-[11px] font-medium text-[#FFFDF7] leading-tight">
                              {wrap.label.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 4: Ribbon + Gift Add-on */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#FFF9EC]/90">
                      4. Satin Ribbon
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {BOUQUET_RIBBONS.map((ribbon) => {
                        const active = ribbon.id === ribbonId;
                        return (
                          <button
                            key={ribbon.id}
                            type="button"
                            onClick={() => setRibbonId(ribbon.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B] ${
                              active
                                ? 'border-[#F5B51B] bg-[#24452B] text-[#FFFDF7]'
                                : 'border-[#FFF9EC]/18 text-[#FFF9EC]/85 hover:border-[#FFF9EC]/40'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                              style={{ backgroundColor: ribbon.swatch }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{ribbon.label.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#FFF9EC]/90">
                      5. Optional Pairing
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {BOUQUET_ADDONS.map((addon) => {
                        const active = addon.id === addonId;
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => setAddonId(addon.id)}
                            className={`rounded-xl border px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B] ${
                              active
                                ? 'border-[#F5B51B] bg-[#24452B] text-[#FFFDF7]'
                                : 'border-[#FFF9EC]/18 text-[#FFF9EC]/85 hover:border-[#FFF9EC]/40'
                            }`}
                          >
                            <span className="block truncate text-[11px] font-semibold">
                              {addon.id === 'card'
                                ? 'Free Card'
                                : addon.id === 'chocolates'
                                ? 'Truffles'
                                : 'Teddy'}
                            </span>
                            <span className="block text-[10px] text-[#FFF9EC]/65 tabular-nums">
                              {addon.price === 0 ? '₹0' : `+₹${addon.price}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 6: Card Message */}
                <div>
                  <label
                    htmlFor="custom-bouquet-note"
                    className="block text-xs font-semibold text-[#FFF9EC]/90"
                  >
                    6. Personal Card Message (Optional)
                  </label>
                  <input
                    id="custom-bouquet-note"
                    type="text"
                    maxLength={120}
                    value={cardMessage}
                    onChange={(e) => setCardMessage(e.target.value)}
                    placeholder="e.g., Wishing you the brightest birthday ahead!"
                    className="mt-2 h-11 w-full rounded-xl border border-[#FFF9EC]/20 bg-[#FFF9EC]/[0.06] px-4 text-sm text-[#FFFDF7] placeholder:text-[#FFF9EC]/45 focus:border-[#F5B51B] focus:outline-none focus:ring-1 focus:ring-[#F5B51B]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Bouquet Preview Card */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#FFFDF7] text-[#1A3320]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EEE0]">
                <SafeImage
                  src={selectedFlower.previewImage ?? HERO_IMAGE_SRC}
                  alt={`Preview of custom ${selectedFlower.label} bouquet`}
                  fallbackLabel={selectedFlower.label}
                  className="h-full w-full object-cover transition-all duration-300"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#526355]">
                      Your Custom Arrangement
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#1A3320]">
                      {selectedFlower.label}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="font-serif text-2xl font-semibold text-[#1A3320] tabular-nums">
                      ₹{totalPrice}
                    </span>
                    <p className="text-[11px] text-[#526355]">
                      Incl. card &amp; linen wrap
                    </p>
                  </div>
                </div>

                {/* Selected recipe breakdown */}
                <dl className="mt-5 space-y-2 border-y border-[#24452B]/12 py-4 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#526355]">
                      {stemCount} stems × ₹{selectedFlower.price}
                    </dt>
                    <dd className="font-medium text-[#1A3320] tabular-nums">
                      ₹{selectedFlower.price * stemCount}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-[#526355]">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[#24452B]/20"
                        style={{ backgroundColor: selectedWrap.swatch }}
                        aria-hidden="true"
                      />
                      <span>{selectedWrap.label} Wrap</span>
                    </dt>
                    <dd className="font-medium text-[#1A3320] tabular-nums">
                      ₹{selectedWrap.price}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-[#526355]">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[#24452B]/20"
                        style={{ backgroundColor: selectedRibbon.swatch }}
                        aria-hidden="true"
                      />
                      <span>{selectedRibbon.label} Ribbon</span>
                    </dt>
                    <dd className="font-medium text-[#1A3320]">Complimentary</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#526355]">{selectedAddon.label}</dt>
                    <dd className="font-medium text-[#1A3320] tabular-nums">
                      {selectedAddon.price === 0 ? 'Free' : `₹${selectedAddon.price}`}
                    </dd>
                  </div>
                </dl>

                {/* Live Greeting Card preview */}
                <div className="mt-4 rounded-xl bg-[#FFF9EC] px-4 py-3 text-xs text-[#24452B]">
                  <p className="font-medium text-[#526355]">Greeting card preview</p>
                  <p className="mt-1 font-serif text-sm italic text-[#1A3320]">
                    “{cardMessage.trim() || 'Wishing you a day full of bright blooms and warmth.'}”
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddCustom}
                  className={`mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] ${
                    addedConfirm
                      ? 'bg-[#F5B51B] text-[#1A3320]'
                      : 'bg-[#24452B] text-[#FFFDF7] hover:bg-[#1A3320]'
                  }`}
                >
                  {addedConfirm ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added to Your Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>Add Custom Bouquet · ₹{totalPrice}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
