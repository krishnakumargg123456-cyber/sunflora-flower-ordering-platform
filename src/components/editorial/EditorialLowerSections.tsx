import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { sunfloraApi } from '../../lib/api';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  Heart,
  Sparkles,
} from 'lucide-react';
import {
  getSellerById,
  lookupPinAcrossCities,
  resolveDeliveryLabel,
} from '../../data/cities';
import {
  APPROVED_LOGO_SRC,
  BLOG_ARTICLES,
  HOW_IT_WORKS_STEPS,
  PERSONALISED_ITEMS,
  SAMPLE_REVIEWS,
  WHY_CHOOSE_ITEMS,
  type BlogArticle,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';

const DELIVERY_PREP_IMAGE = '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EditorialLowerSectionsProps {
  activeCity: CityConfig;
  cities: CityConfig[];
  selectedPinZone: PinZoneInfo | null;
  orderCount: number;
  onSelectCity: (cityId: string) => void;
  onSelectPinZone: (zone: PinZoneInfo | null) => void;
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string; occasion?: string | null }) => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
  onOpenArticle: (article: BlogArticle) => void;
  onOpenShowcase: () => void;
  onOpenBag: () => void;
  onOpenAuth?: () => void;
}

export function EditorialLowerSections({
  activeCity,
  cities,
  selectedPinZone,
  orderCount,
  onSelectCity,
  onSelectPinZone,
  onOpenMenu,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenTracker,
  onOpenAdmin,
  onOpenInfo,
  onOpenArticle,
  onOpenShowcase,
  onOpenBag,
  onOpenAuth,
}: EditorialLowerSectionsProps) {
  const deliveryRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: deliveryRef,
    offset: ['start end', 'end start'],
  });
  const deliveryParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const [pinInput, setPinInput] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [pinStatus, setPinStatus] = useState<{
    tone: 'ok' | 'next' | 'miss';
    message: string;
    detail?: string;
  } | null>(null);

  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterJoined, setNewsletterJoined] = useState(false);

  const handleCheckPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinStatus({
        tone: 'miss',
        message: 'Enter a valid 6-digit Indian PIN code.',
        detail: `Try preview zones in ${activeCity.name}: ${activeCity.deliveryZones.map((z) => z.pincode).join(', ')}.`,
      });
      return;
    }

    // Check live backend API first, fall back cleanly to local city registry
    const apiRes = await sunfloraApi.checkPincode(cleaned);
    const localMatch = lookupPinAcrossCities(cleaned, cities);
    const match =
      apiRes.ok && apiRes.data?.serviceable && apiRes.data.zone
        ? {
            city: cities.find((c) => c.id === apiRes.data?.city?.id) ?? localMatch?.city ?? activeCity,
            zone: {
              ...(localMatch?.zone ?? activeCity.deliveryZones[0]),
              ...apiRes.data.zone,
            },
          }
        : localMatch;

    if (!match) {
      setPinStatus({
        tone: 'miss',
        message: `Delivery is not active for ${cleaned} yet.`,
        detail: `Currently available in ${activeCity.name} zones: ${activeCity.deliveryZones.map((z) => z.pincode).join(', ')}.`,
      });
      return;
    }

    if (match.city.id !== activeCity.id) {
      onSelectCity(match.city.id);
    }
    onSelectPinZone(match.zone);

    if (match.zone.sameDay) {
      setPinStatus({
        tone: 'ok',
        message: `Same-day available — ${match.zone.area}`,
        detail: `ETA ${match.zone.eta} · Cutoff ${match.zone.cutoff} · Fee ₹${match.zone.deliveryFee} (free above ₹${match.zone.freeAbove}).`,
      });
    } else {
      setPinStatus({
        tone: 'next',
        message: `Scheduled next-day slot — ${match.zone.area}`,
        detail: `${match.zone.eta} · Fee ₹${match.zone.deliveryFee} (free above ₹${match.zone.freeAbove}).`,
      });
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setNewsletterError('Please tick the box to receive seasonal studio updates.');
      return;
    }
    const res = await sunfloraApi.subscribeNewsletter(trimmed);
    if (!res.ok && res.status === 400) {
      setNewsletterError(res.error ?? 'Could not subscribe right now.');
      return;
    }
    setNewsletterJoined(true);
    setEmail('');
  };

  return (
    <>
      {/* 09 · Local Delivery — Lush Blush Rose Band */}
      <section
        ref={deliveryRef}
        id="delivery-mathura"
        className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden border border-[#8C1D40]/14 bg-white p-3 shadow-[0_24px_54px_-32px_rgba(78,15,36,0.28)] sm:p-4">
              <div className="overflow-hidden">
                <motion.img
                  style={{ y: deliveryParallaxY }}
                  src={DELIVERY_PREP_IMAGE}
                  alt="Hand-tied bouquet prepared beside an ivory gift box and cotton note card for Mathura delivery"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full scale-[1.06] object-cover"
                />
              </div>
              <p className="mt-3 text-[12px] text-[#6B4350]">
                Sample studio dispatch preview · Upright hydration wraps &amp; handwritten cotton note card
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="border border-[#8C1D40]/16 bg-white p-7 shadow-[0_24px_54px_-32px_rgba(140,29,64,0.28)] sm:p-10 lg:col-span-6"
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
              09 · Local Delivery · {activeCity.name}
            </p>
            <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
              Delivered right on{' '}
              <span className="italic text-[#8C1D40]">time.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-[#6B4350]">
              Every bouquet is prepared close to dispatch by our studio and sample local {activeCity.name} partner florists. Enter your PIN code to preview slot eligibility, cutoffs, and delivery fees.
            </p>

            {/* PIN Code Checker */}
            <form onSubmit={handleCheckPin} className="mt-8 max-w-lg">
              <label
                htmlFor="mathura-pin-checker"
                className="block text-[11px] font-semibold tracking-[0.14em] text-[#2D141C]"
              >
                Check {activeCity.name} PIN Availability (Preview Data)
              </label>
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="mathura-pin-checker"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit PIN (e.g. 281001)"
                  className="h-12 flex-1 border border-[#8C1D40]/25 bg-[#FFF5F7] px-4 text-[14px] tabular-nums text-[#2D141C] placeholder:text-[#6B4350]/65 focus:border-[#8C1D40] focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#4E0F24]"
                >
                  <span>Check Slot</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            {pinStatus ? (
              <div
                className={`mt-4 max-w-lg border px-4 py-3 text-[13px] ${
                  pinStatus.tone === 'ok'
                    ? 'border-[#8C1D40]/25 bg-[#FFF5F7] text-[#8C1D40]'
                    : pinStatus.tone === 'next'
                      ? 'border-[#B42E57]/25 bg-[#FCE4EA]/60 text-[#2D141C]'
                      : 'border-[#8C1D40]/35 bg-[#FCE4EA] text-[#4E0F24]'
                }`}
              >
                <p className="font-semibold">{pinStatus.message}</p>
                {pinStatus.detail && (
                  <p className="mt-0.5 text-[12px] text-[#6B4350]">{pinStatus.detail}</p>
                )}
              </div>
            ) : selectedPinZone ? (
              <div className="mt-4 max-w-lg border border-[#8C1D40]/18 bg-[#FFF5F7] px-4 py-3 text-[13px] text-[#2D141C]">
                <p className="font-semibold text-[#8C1D40]">
                  Active zone: {selectedPinZone.area} · {selectedPinZone.pincode}
                </p>
                <p className="mt-0.5 text-[12px] text-[#6B4350]">
                  {selectedPinZone.sameDay ? 'Same-day eligible (cutoff ' + selectedPinZone.cutoff + ')' : 'Scheduled next-day slot'} · Delivery fee ₹{selectedPinZone.deliveryFee} (free above ₹{selectedPinZone.freeAbove})
                </p>
              </div>
            ) : null}

            {/* Quick Zone Selectors */}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#8C1D40]/12 pt-5 text-[12px]">
              {activeCity.deliveryZones.slice(0, 4).map((zone) => {
                const active = selectedPinZone?.pincode === zone.pincode;
                return (
                  <button
                    key={zone.pincode}
                    type="button"
                    onClick={() => {
                      setPinInput(zone.pincode);
                      onSelectPinZone(zone);
                      setPinStatus({
                        tone: zone.sameDay ? 'ok' : 'next',
                        message: `${zone.sameDay ? 'Same-day preview' : 'Next-day slot'} — ${zone.area}`,
                        detail: `${zone.eta} · Cutoff ${zone.cutoff} · Fee ₹${zone.deliveryFee}.`,
                      });
                    }}
                    className={`tabular-nums transition-colors ${
                      active
                        ? 'font-semibold text-[#8C1D40] underline underline-offset-4'
                        : 'text-[#6B4350] hover:text-[#8C1D40]'
                    }`}
                  >
                    {zone.pincode} · {zone.area.split('/')[0].trim()}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 10 · How It Works — Crisp White Canvas */}
      <section className="editorial-wash-ivory border-b border-[#8C1D40]/14 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/16 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                10 · How It Works
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Thoughtful gifting,{' '}
                <span className="italic text-[#8C1D40]">simplified.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenTracker}
              className="editorial-link whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
            >
              <span>Track Demo Order{orderCount > 0 ? ` (${orderCount})` : ''}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { num: '01', title: 'Discover', desc: `Explore fresh hand-tied flowers, curated hampers, plants and seasonal pairings for ${activeCity.name}.` },
              { num: '02', title: 'Personalise', desc: 'Choose your bouquet size, linen wrap, satin ribbon, or add a handwritten cotton card note.' },
              { num: '03', title: 'We Prepare', desc: 'Morning stems are conditioned, arranged by hand and packed upright with hydration care.' },
              { num: '04', title: 'Delivered with Care', desc: `Dispatched inside your chosen ${activeCity.name} time window — same-day where eligible, or scheduled.` },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                className="editorial-card-white p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center bg-[#FCE4EA] tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                  {step.num}
                </span>
                <h3 className="font-editorial mt-4 text-[24px] text-[#2D141C]">{step.title}</h3>
                <p className="mt-2.5 text-[14px] leading-[1.65] text-[#6B4350]">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 11 · Why Sunflora — Lush Blush Rose Band */}
      <section className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                11 · Why Sunflora
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                The thought is what{' '}
                <span className="italic text-[#8C1D40]">matters.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.7] text-[#6B4350]">
                We focus on honest stem freshness, natural materials, and transparent local delivery rather than loud discounts or plastic packaging.
              </p>
              <button
                type="button"
                onClick={() => onOpenInfo('about')}
                className="editorial-link mt-7 whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
              >
                <span>Read Our Standards</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              {WHY_CHOOSE_ITEMS.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                  className="editorial-card-white p-6"
                >
                  <h3 className="font-editorial text-[21px] text-[#2D141C]">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.65] text-[#6B4350]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12 · The Journal — Crisp White Canvas */}
      <section className="editorial-wash-ivory border-b border-[#8C1D40]/14 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/16 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                12 · The Journal
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Notes from the{' '}
                <span className="italic text-[#8C1D40]">studio.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenArticle(BLOG_ARTICLES[0])}
              className="editorial-link whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
            >
              <span>Read Care Guides ({BLOG_ARTICLES.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BLOG_ARTICLES.slice(0, 3).map((article, idx) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                className="editorial-card-white group flex cursor-pointer flex-col"
                onClick={() => onOpenArticle(article)}
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#8C1D40]/10 bg-[#FCE4EA]/60">
                  <img
                    src={article.image}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
                      article.id === 'rose-colour-guide'
                        ? 'bg-[#FFF5F7] object-contain p-4 mix-blend-multiply'
                        : 'object-cover'
                    }`}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8C1D40]">
                    {article.category} · {article.readTime}
                  </p>
                  <h3 className="font-editorial mt-2 text-[22px] leading-[1.25] text-[#2D141C] transition-colors group-hover:text-[#8C1D40]">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-[#6B4350]">
                    {article.excerpt}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[11.5px] font-semibold tracking-[0.12em] text-[#8C1D40] uppercase">
                    <span>Read Note</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 13 · Guest Notes (Sample Preview) — Lush Blush Rose Band */}
      <section className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                13 · Guest Notes · Sample Preview
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[42px]">
                Kind words, shared{' '}
                <span className="italic text-[#8C1D40]">moments.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[12px] leading-relaxed text-[#6B4350]">
              Demo preview placeholders only — verified customer reviews will replace these notes once live {activeCity.name} deliveries begin.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_REVIEWS.map((rev) => (
              <figure
                key={rev.id}
                className="editorial-card-white flex flex-col justify-between p-7"
              >
                <blockquote className="font-editorial text-[20px] leading-[1.45] italic text-[#2D141C]">
                  “{rev.text}”
                </blockquote>
                <figcaption className="mt-6 border-t border-[#8C1D40]/12 pt-4 text-[12px] text-[#6B4350]">
                  <span className="font-semibold text-[#8C1D40]">{rev.name}</span> · {rev.area}
                  <div className="mt-0.5 text-[11px] tracking-[0.04em]">{rev.date}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter — Velvet Rose Accent Band */}
      <section className="editorial-rose-accent border-b border-white/15 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-8">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#FCE4EA]">
            Studio Dispatches
          </p>
          <h2 className="font-editorial mt-3 text-[34px] leading-[1.1] tracking-[-0.02em] text-white sm:text-[46px]">
            A little beauty in your{' '}
            <span className="italic text-[#F7C7D4]">inbox.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-white/88">
            Seasonal flower arrivals, festive gifting previews, and quiet care notes from our {activeCity.name} studio. No spam, ever.
          </p>

          {newsletterJoined ? (
            <div className="mt-8 inline-flex items-center gap-2.5 border border-white/30 bg-white px-6 py-4 text-[14px] font-semibold text-[#8C1D40]">
              <Check className="h-4 w-4" />
              <span>You’re on the preview list — thank you for joining SUNFLORA.</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="mt-8 text-left">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for SUNFLORA newsletter"
                  className="h-12 flex-1 border border-white/40 bg-white px-4 text-[14px] text-[#2D141C] placeholder:text-[#6B4350]/70 focus:border-white"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#4E0F24] px-7 text-[12px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#3A091A]"
                >
                  <span>Join the List</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <label className="mt-4 flex cursor-pointer items-start justify-center gap-2.5 text-[12px] text-[#FCE4EA]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-white"
                />
                <span>I agree to receive occasional seasonal flower notes and gifting updates from SUNFLORA.</span>
              </label>
              {newsletterError && (
                <p className="mt-2.5 text-center text-[12.5px] font-medium text-[#FFD9E3]">
                  {newsletterError}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Deep Velvet Wine-Rose Footer */}
      <footer className="bg-[#4E0F24] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center bg-white px-3.5 py-2">
                <img
                  src={APPROVED_LOGO_SRC}
                  alt="SUNFLORA — Flowers, Gifts & Happiness"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
              </div>
              <p className="font-editorial mt-5 max-w-xs text-[22px] leading-[1.35] italic text-white">
                Every Bloom Has a Story. Every Gift Has a Feeling.
              </p>
              <p className="mt-4 max-w-sm text-[13.5px] leading-[1.65] text-[#FCE4EA]/80">
                Hand-tied flowers, thoughtful hampers, indoor plants and bespoke bouquets launching in {activeCity.name}, {activeCity.state}, India.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-[12px] text-[#FCE4EA]/85">
                <span>{activeCity.supportEmail}</span>
                <span>·</span>
                <span>{activeCity.supportHours}</span>
              </div>
            </div>

            {/* Shop Column */}
            <div className="lg:col-span-2">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#F7C7D4] uppercase">
                Shop
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/85">
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'all' })} className="hover:text-[#FCE4EA]">
                    All Flowers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'roses-romance' })} className="hover:text-[#FCE4EA]">
                    Roses &amp; Tulips
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'sunflowers-brights' })} className="hover:text-[#FCE4EA]">
                    Sunflowers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'gifts-hampers' })} className="hover:text-[#FCE4EA]">
                    Gift Hampers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'combos' })} className="hover:text-[#FCE4EA]">
                    Flower + Gift Combos
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'lilies-orchids' })} className="hover:text-[#FCE4EA]">
                    Plants &amp; Vases
                  </button>
                </li>
              </ul>
            </div>

            {/* Explore Column */}
            <div className="lg:col-span-3">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#F7C7D4] uppercase">
                Explore
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/85">
                <li>
                  <button type="button" onClick={onOpenBuilder} className="hover:text-[#FCE4EA]">
                    Make Your Own Bunch
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenGiftFinder} className="hover:text-[#FCE4EA]">
                    Gift Finder
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenShowcase} className="hover:text-[#FCE4EA]">
                    6-Bloom Animation ↑
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenInfo('about')} className="hover:text-[#FCE4EA]">
                    Our Story &amp; Studio
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenArticle(BLOG_ARTICLES[0])} className="hover:text-[#FCE4EA]">
                    Flower Care Journal
                  </button>
                </li>
              </ul>
            </div>

            {/* Help Column */}
            <div className="lg:col-span-3">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#F7C7D4] uppercase">
                Help &amp; Studio
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/85">
                <li>
                  <button type="button" onClick={onOpenTracker} className="hover:text-[#FCE4EA]">
                    Track Demo Order
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenBag} className="hover:text-[#FCE4EA]">
                    Shopping Bag
                  </button>
                </li>
                {onOpenAuth && (
                  <li>
                    <button type="button" onClick={onOpenAuth} className="hover:text-[#FCE4EA]">
                      Sign In / My Account
                    </button>
                  </li>
                )}
                <li>
                  <button type="button" onClick={() => onOpenInfo('contact')} className="hover:text-[#FCE4EA]">
                    Contact &amp; Support
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenInfo('policies')} className="hover:text-[#FCE4EA]">
                    Delivery, Cancellation &amp; Policies
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[#FCE4EA] underline underline-offset-4 hover:text-white"
                  >
                    Admin Preview
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-[12px] text-[#FCE4EA]/75 sm:flex-row sm:items-center">
            <p>© 2026 SUNFLORA · {activeCity.name}, {activeCity.state}, India</p>
            <p>
              Demo Payment Mode — preview orders are stored locally; no real charges occur.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

export { getSellerById, resolveDeliveryLabel, HOW_IT_WORKS_STEPS, PERSONALISED_ITEMS, Gift, Heart, Sparkles };
export type { StoreProduct };
