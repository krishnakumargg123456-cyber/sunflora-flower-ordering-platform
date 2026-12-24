import { ArrowRight, Check, MapPin } from 'lucide-react';
import { HERO_IMAGE_SRC, PATNA_ZONES } from '../data/catalog';
import type { PatnaZone } from '../types/store';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  selectedZone: PatnaZone;
  onSelectZone: (zone: PatnaZone) => void;
  onExploreClick: () => void;
  onBuilderClick: () => void;
}

export function HeroSection({
  selectedZone,
  onSelectZone,
  onExploreClick,
  onBuilderClick,
}: HeroSectionProps) {
  return (
    <section id="top" className="bg-[#FFFDF7]">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12 lg:pt-12">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial column */}
          <div className="flex flex-col justify-between py-2 lg:col-span-6 lg:py-4">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#526355]">
                Patna, Bihar · Fresh flowers &amp; curated gifting
              </p>

              <h1 className="mt-4 font-serif text-[clamp(2.5rem,4.4vw,3.9rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#1A3320]">
                A Little Gift, A Lot of Happiness.
              </h1>

              <p className="mt-5 max-w-lg text-[16px] leading-[1.65] text-[#526355]">
                Hand-tied bouquets, artisan chocolate hampers, and thoughtful
                combos crafted by Sunflora Studio and verified local florists —
                delivered fresh to doorsteps across Patna the very same day.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-full bg-[#24452B] px-7 text-sm font-semibold text-[#FFFDF7] transition-all duration-150 hover:bg-[#1A3320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF7]"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150" />
                </button>

                <button
                  type="button"
                  onClick={onBuilderClick}
                  className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b border-[#24452B]/35 pb-0.5 text-sm font-semibold text-[#24452B] transition-colors hover:border-[#F5B51B] hover:text-[#1A3320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
                >
                  Build Your Bouquet
                </button>
              </div>
            </div>

            {/* Inline Patna Delivery Locality Selector */}
            <div className="mt-10 border-t border-[#24452B]/12 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label
                  htmlFor="patna-zone-select"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A3320]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#D99B48]" />
                  <span>Delivering to Patna locality</span>
                </label>

                <div className="relative">
                  <select
                    id="patna-zone-select"
                    value={selectedZone.id}
                    onChange={(e) => {
                      const next = PATNA_ZONES.find((z) => z.id === e.target.value);
                      if (next) onSelectZone(next);
                    }}
                    className="h-10 w-full cursor-pointer rounded-full border border-[#24452B]/20 bg-[#FFF9EC] pl-4 pr-9 text-sm font-medium text-[#1A3320] transition-colors hover:border-[#24452B]/40 focus:border-[#24452B] focus:outline-none focus:ring-2 focus:ring-[#F5B51B]/50 sm:w-auto"
                  >
                    {PATNA_ZONES.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name} ({zone.pincode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526355]">
                <span className="inline-flex items-center gap-1 text-[#24452B] font-medium">
                  <Check className="h-3.5 w-3.5 text-[#24452B]" />
                  Same-day available
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">ETA {selectedZone.eta}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Order before {selectedZone.cutoff}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Fee ₹{selectedZone.deliveryFee} (free above ₹{selectedZone.freeAbove})
                </span>
              </div>
            </div>
          </div>

          {/* Right full-bleed studio photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-[320px] overflow-hidden rounded-2xl bg-[#F4EEE0] sm:h-[420px] lg:h-full lg:min-h-[470px]">
              <SafeImage
                src={HERO_IMAGE_SRC}
                alt="Hand-tied bouquet of golden sunflowers and blush garden roses beside an ivory gold-ribboned gift box on warm travertine stone"
                fallbackLabel="Sunflora Signature Bouquet & Gift Box"
                loading="eager"
                className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column Service Promise strip */}
        <div className="mt-10 grid grid-cols-2 divide-y divide-[#24452B]/10 border-y border-[#24452B]/12 sm:mt-12 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {[
            {
              stat: '90–180 min',
              label: 'Same-Day Patna Delivery',
              sub: '6 active city zones',
            },
            {
              stat: 'Hybrid Model',
              label: 'Studio & Local Florists',
              sub: 'Sunflora + verified partners',
            },
            {
              stat: 'Morning Cut',
              label: 'Farm-Fresh Stems',
              sub: 'Wrapped in breathable linen',
            },
            {
              stat: 'Complimentary',
              label: 'Handwritten Note Card',
              sub: 'Added to every order free',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="px-4 py-5 first:pl-0 last:pr-0 lg:px-6"
            >
              <p className="font-serif text-xl font-medium text-[#1A3320] tabular-nums">
                {item.stat}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#1B2A1E]">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-[#526355]">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
