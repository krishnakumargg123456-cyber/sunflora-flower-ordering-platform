import { useState } from 'react';
import { Check } from 'lucide-react';
import { BRAND_LOGO_SRC, PATNA_ZONES } from '../data/catalog';
import type { CategoryFilter, PatnaZone } from '../types/store';

interface FooterProps {
  onNavigateFilter: (filter: CategoryFilter, sectionId: string) => void;
  onSelectZone: (zone: PatnaZone) => void;
}

export function Footer({ onNavigateFilter, onSelectZone }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#24452B]/12 bg-[#FFFDF7]">
      {/* Newsletter band */}
      <div className="border-b border-[#24452B]/10 bg-[#F4EEE0]/65">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-lg">
            <h2 className="font-serif text-2xl font-medium text-[#1A3320] sm:text-3xl">
              Fresh Drops &amp; Festival Reminders
            </h2>
            <p className="mt-1.5 text-sm text-[#526355]">
              Seasonal blooms, early Patna delivery slots, and member gifting
              notes. Unsubscribe anytime.
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#24452B] px-5 py-3 text-sm font-medium text-[#FFFDF7]">
              <Check className="h-4 w-4 text-[#F5B51B]" />
              <span>You’re on the Sunflora list.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 flex-1 rounded-full border border-[#24452B]/20 bg-[#FFFDF7] px-4 text-sm text-[#1A3320] placeholder:text-[#526355]/60 focus:border-[#24452B] focus:outline-none focus:ring-2 focus:ring-[#F5B51B]/50"
              />
              <button
                type="submit"
                className="h-11 shrink-0 whitespace-nowrap rounded-full bg-[#24452B] px-6 text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main footer grid featuring the FULL uncut Sunflora logo */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="w-full max-w-[300px] overflow-hidden rounded-2xl bg-[#FFF9EC] p-3">
              <img
                src={BRAND_LOGO_SRC}
                alt="Sunflora — Flowers, Gifts & Happiness"
                referrerPolicy="no-referrer"
                className="h-auto w-full object-contain mix-blend-multiply"
              />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#526355]">
              A hybrid flowers and gifting marketplace launching in Patna,
              connecting Sunflora Studio arrangements with trusted local
              florists and gift makers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[#1A3320]">Shop</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526355]">
                {[
                  { label: 'All Collections', filter: 'all' as CategoryFilter, section: 'collection' },
                  { label: 'Fresh Flowers', filter: 'flowers' as CategoryFilter, section: 'collection' },
                  { label: 'Thoughtful Gifts', filter: 'gifts' as CategoryFilter, section: 'collection' },
                  { label: 'Signature Combos', filter: 'combos' as CategoryFilter, section: 'collection' },
                  { label: 'Build a Bouquet', filter: 'all' as CategoryFilter, section: 'bouquet-builder' },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      type="button"
                      onClick={() => onNavigateFilter(link.filter, link.section)}
                      className="transition-colors hover:text-[#1A3320]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#1A3320]">
                Patna Zones
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526355]">
                {PATNA_ZONES.map((zone) => (
                  <li key={zone.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectZone(zone);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-left transition-colors hover:text-[#1A3320]"
                    >
                      {zone.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold text-[#1A3320]">
                Customer Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#526355]">
                <li>Same-day support: 8 AM – 8 PM</li>
                <li className="tabular-nums">+91 612 000 0000</li>
                <li>care@sunflora.in</li>
                <li className="pt-1 text-xs text-[#526355]/80">
                  Boring Road Studio, Patna
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#24452B]/10 pt-6 text-xs text-[#526355] sm:flex-row sm:items-center">
          <p>© 2026 Sunflora · Flowers, Gifts &amp; Happiness.</p>
          <p>Pilot launch serving Patna, Bihar</p>
        </div>
      </div>
    </footer>
  );
}
