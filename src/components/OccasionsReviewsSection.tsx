import { ArrowUpRight, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS, OCCASIONS } from '../data/catalog';
import type { OccasionItem } from '../types/store';

interface OccasionsReviewsSectionProps {
  onSelectOccasion: (occasion: OccasionItem) => void;
}

export function OccasionsReviewsSection({
  onSelectOccasion,
}: OccasionsReviewsSectionProps) {
  return (
    <section id="occasions" className="bg-[#FFF9EC] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Shop by Occasion */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#526355]">
              Made for Every Milestone
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] text-[#1A3320]">
              Shop by Occasion
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#526355]">
            Select an occasion to filter matching fresh flowers, hampers, and
            gift combos delivered across Patna.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 divide-y divide-[#24452B]/12 border-y border-[#24452B]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
          {OCCASIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectOccasion(item)}
              className={`group flex flex-col justify-between p-6 text-left transition-colors hover:bg-[#F4EEE0]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#24452B] ${
                idx < 3 ? 'lg:border-b lg:border-[#24452B]/12' : ''
              } ${
                idx % 3 !== 2 ? 'lg:border-r lg:border-[#24452B]/12' : ''
              } ${
                idx % 2 === 0 ? 'sm:border-r sm:border-[#24452B]/12 lg:border-r' : 'lg:border-r'
              } ${idx < 4 ? 'sm:border-b sm:border-[#24452B]/12' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-[#526355] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-[#1A3320]">
                    {item.title}
                  </h3>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#24452B]/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1A3320]" />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-3">
                <p className="text-sm text-[#526355]">{item.subtitle}</p>
                <span className="shrink-0 text-xs font-semibold text-[#24452B] tabular-nums">
                  ₹{item.startingPrice}+
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Customer Reviews from Patna */}
        <div className="mt-16 sm:mt-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#526355]">
                Verified Patna Deliveries
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-medium leading-[1.15] text-[#1A3320]">
                Loved Across the City
              </h2>
            </div>

            <div className="flex items-center gap-2 text-sm text-[#1A3320]">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-[#F5B51B] text-[#F5B51B]"
                  />
                ))}
              </div>
              <span className="font-semibold tabular-nums">4.9 / 5</span>
              <span className="text-xs text-[#526355] tabular-nums">
                · 777+ delivered orders
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review) => (
              <figure
                key={review.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#24452B]/12 bg-[#FFFDF7] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#526355]">
                    <span>{review.orderTitle}</span>
                    <span>{review.date}</span>
                  </div>
                  <blockquote className="mt-4 text-[15px] leading-[1.65] text-[#1B2A1E]">
                    “{review.quote}”
                  </blockquote>
                </div>

                <figcaption className="mt-6 border-t border-[#24452B]/10 pt-4">
                  <p className="text-sm font-semibold text-[#1A3320]">
                    {review.author}
                  </p>
                  <p className="text-xs text-[#526355]">
                    {review.area}, Patna
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
