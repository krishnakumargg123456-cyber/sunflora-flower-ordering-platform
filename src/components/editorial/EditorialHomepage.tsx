import { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Plus,
  Sparkles,
} from 'lucide-react';
import { getSellerById, resolveDeliveryLabel } from '../../data/cities';
import {
  OCCASIONS_LIST,
  type BlogArticle,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';
import { EditorialLowerSections } from './EditorialLowerSections';
import { SunflowerMuseLookbook } from './SunflowerMuseLookbook';

const HERO_IMAGE = '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg';
const PHILOSOPHY_IMAGE = '/src/assets/images/sunflora_florist_arranging_1798115306155.jpg';
const TYING_IMAGE = '/src/assets/images/sunflora_tying_bouquet_1798115306927.jpg';
const PLANTS_IMAGE = '/src/assets/images/sunflora_green_living_1798115308061.jpg';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EditorialHomepageProps {
  activeCity: CityConfig;
  cities: CityConfig[];
  products: StoreProduct[];
  wishlistIds: string[];
  selectedPinZone: PinZoneInfo | null;
  orderCount: number;
  onSelectCity: (cityId: string) => void;
  onSelectPinZone: (zone: PinZoneInfo | null) => void;
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string; occasion?: string | null }) => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder: () => void;
  onOpenTracker: () => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
  onOpenArticle: (article: BlogArticle) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onOpenShowcase: () => void;
  onOpenAuth?: () => void;
}

const COLLECTIONS: {
  num: string;
  title: string;
  subtitle: string;
  image: string;
  section: MenuSectionId;
  query?: string;
  blend?: boolean;
  span: string;
}[] = [
  {
    num: '01',
    title: 'The Rose Edit',
    subtitle: 'Velvety garden & crimson stems',
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    section: 'roses-romance',
    blend: true,
    span: 'lg:col-span-5',
  },
  {
    num: '02',
    title: 'Sunshine Collection',
    subtitle: 'Golden sunflowers & chamomile',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    section: 'sunflowers-brights',
    span: 'lg:col-span-7',
  },
  {
    num: '03',
    title: 'Seasonal Flowers',
    subtitle: 'Arching tulips & fragrant lavender',
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    section: 'signature-bouquets',
    blend: true,
    span: 'lg:col-span-4',
  },
  {
    num: '04',
    title: 'The Lily Collection',
    subtitle: 'Calm white oriental lilies',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    section: 'lilies-orchids',
    span: 'lg:col-span-4',
  },
  {
    num: '05',
    title: 'Orchid & Luxury',
    subtitle: 'Stoneware vase centrepieces',
    image: '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
    section: 'lilies-orchids',
    blend: true,
    span: 'lg:col-span-4',
  },
  {
    num: '06',
    title: 'Wildflower Stories',
    subtitle: 'Chamomile, Shasta daisies & meadow bluebells',
    image: '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
    section: 'sunflowers-brights',
    query: 'daisy',
    blend: true,
    span: 'lg:col-span-12',
  },
];

const COMBO_PAIRINGS = [
  {
    title: 'Red Roses + Dark Truffle Box',
    subtitle: '12 ruby garden roses & eggless dark cocoa truffles',
    image: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
    productId: 'rose-chocolate-combo',
  },
  {
    title: 'Red Roses + Plush Teddy & Box',
    subtitle: 'Crimson rose bunch with 10-inch cream teddy & gift box',
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    productId: 'teddy-bear-gift',
  },
  {
    title: 'Lilies & Orchid Ceramic Vase',
    subtitle: 'White oriental lilies & plum orchids in stoneware vase',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    productId: 'premium-flower-basket',
  },
  {
    title: 'Sunflowers + Blush Roses Hamper',
    subtitle: 'Our flagship sunflower, rose & ivory gift box pairing',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    productId: 'elegant-gift-hamper',
  },
  {
    title: 'Blush Garden Roses + Linen Wrap',
    subtitle: 'Soft tea roses with handwritten cotton note card',
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    productId: 'pink-rose-arrangement',
  },
  {
    title: 'Dark Truffle Keepsake Box',
    subtitle: '16 eggless dark cocoa truffles & gold-foil craft bars',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    productId: 'chocolate-celebration-box',
  },
];

const PERSONALISED_CATEGORIES = [
  { num: '01', name: 'Personalised Mugs', note: 'Custom name or quiet message · preview before dispatch' },
  { num: '02', name: 'Photo Frames', note: 'Warm timber & ivory frames for shared memories' },
  { num: '03', name: 'Custom Cushions', note: 'Soft cotton weave with subtle embroidered detail' },
  { num: '04', name: 'Greeting Cards', note: 'Handwritten textured cotton note cards included free' },
  { num: '05', name: 'Personalised Gift Boxes', note: 'Curated hampers sealed with wax & ribbon tags' },
  { num: '06', name: 'Memory Keepsakes', note: 'Small tokens made to stay after petals rest' },
];

const STUDIO_PROMISES = [
  { title: 'Morning-Cut Daily', note: 'Fresh stems conditioned before sunrise' },
  { title: 'Same-Day Dispatch', note: 'Across eligible local zones before cutoff' },
  { title: 'Cotton Note Cards', note: 'Complimentary handwritten message card' },
  { title: 'Curated Packaging', note: 'Breathable linen wraps & satin ribbons' },
];

export function EditorialHomepage({
  activeCity,
  cities,
  products,
  wishlistIds,
  selectedPinZone,
  orderCount,
  onSelectCity,
  onSelectPinZone,
  onOpenMenu,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenTracker,
  onOpenBag,
  onOpenAdmin,
  onOpenInfo,
  onOpenArticle,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onOpenShowcase,
  onOpenAuth,
}: EditorialHomepageProps) {
  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const storyPhotoY = useTransform(storyScroll, [0, 1], [-18, 18]);

  const featuredProducts = useMemo(() => {
    const preferredIds = [
      'single-crimson-rose',
      'double-blush-cream-peonies',
      'velvet-rose-korean-bouquet',
      'rose-chocolate-combo',
    ];
    const picked = preferredIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is StoreProduct => Boolean(p));
    return picked.length === 4 ? picked : products.slice(0, 4);
  }, [products]);

  const occasionCards = useMemo(() => {
    return OCCASIONS_LIST.map((occ) => {
      const matching = products.filter((p) =>
        p.occasions.some((o) => o.toLowerCase() === occ.label.toLowerCase())
      );
      const minPrice = matching.length
        ? Math.min(...matching.map((m) => m.price))
        : null;
      return {
        ...occ,
        count: matching.length,
        minPriceLabel: minPrice !== null ? `From ₹${minPrice.toLocaleString('en-IN')}` : occ.starting,
      };
    });
  }, [products]);

  return (
    <main id="editorial-store" className="w-full overflow-x-clip bg-transparent text-[#2D141C]">
      {/* Studio Promise Ribbon — Deep Velvet Rose Anchor */}
      <section className="editorial-rose-accent border-y border-white/15 text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-white/15 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {STUDIO_PROMISES.map((item) => (
            <div key={item.title} className="px-5 py-5 text-center sm:px-6">
              <p className="font-editorial text-[18px] italic text-white">
                {item.title}
              </p>
              <p className="mt-0.5 text-[12px] text-[#FCE4EA]/90">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 01 · Our Story & Philosophy — Upgraded Luxury Magazine Spread */}
      <section
        ref={storyRef}
        className="relative overflow-x-clip border-b border-[#C89D7C]/25 bg-gradient-to-b from-[#FFFFFF] via-[#FBF6F3] to-[#F5E9ED] py-20 sm:py-28"
      >
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Editorial Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
              className="order-2 lg:order-1 lg:col-span-5"
            >
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#9E6B4F] uppercase">
                  01 · Our Story &amp; Philosophy
                </p>
              </div>

              <h2
                className="font-editorial mt-4 text-[38px] leading-[1.04] tracking-[-0.025em] text-[#2A1019] sm:text-[50px]"
                style={{ textWrap: 'balance' }}
              >
                Flowers say what words{' '}
                <span className="italic text-[#8C1D40]">can’t.</span>
              </h2>

              <p className="mt-5 text-[15px] leading-[1.78] text-[#5C3A45]">
                Every bloom has a story. Every gift carries a feeling. Born as an
                independent floral studio in {activeCity.name}, SUNFLORA began with a
                quiet rebellion against rushed plastic bouquets — pairing morning-cut
                stems with breathable cotton-linen paper, silk ribbons, and honest local
                delivery.
              </p>
              <p className="mt-3.5 text-[15px] leading-[1.78] text-[#5C3A45]">
                From one dew-kissed crimson rose to a hand-tied wedding dome, every bunch
                is conditioned at 5 AM and wrapped to feel unhurried, warm, and deeply
                personal.
              </p>

              {/* 4 Quiet Craft Pillars */}
              <div className="mt-7 grid grid-cols-2 gap-3 border-y border-[#C89D7C]/30 py-5">
                {[
                  { stat: '5 AM', label: 'Daily Stem Conditioning' },
                  { stat: '100%', label: 'Plastic-Free Linen Wrap' },
                  { stat: `${products.length}+`, label: 'Curated Arrangements' },
                  { stat: 'Free', label: 'Handwritten Note Card' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-editorial text-[26px] leading-none text-[#450D20] tabular-nums">
                      {item.stat}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#6B4350]">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenInfo('about')}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_30px_-14px_rgba(78,15,36,0.65)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                >
                  <span>Read Full Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenGiftFinder}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/55 bg-white px-6 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase transition-colors hover:border-[#450D20] hover:bg-[#F5E8EC]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#9E6B4F]" />
                  <span>Open Gift Finder</span>
                </button>
              </div>
            </motion.div>

            {/* Right Cathedral Arch Dual-Photo Magazine Collage */}
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="relative grid grid-cols-12 items-end gap-4 sm:gap-6">
                <motion.div
                  style={{ y: storyPhotoY }}
                  className="col-span-7 overflow-hidden rounded-t-[999px] rounded-b-2xl bg-gradient-to-b from-white to-[#F2E7E2] p-2.5 shadow-[0_30px_62px_-26px_rgba(58,10,26,0.42)] ring-1 ring-[#C89D7C]/45"
                >
                  <div className="aspect-[4/4.35] overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#F8F3F0]">
                    <img
                      src={HERO_IMAGE}
                      alt="Abundant natural bouquet of blush and ruby garden roses, golden sunflowers, white lilies, chamomile and eucalyptus wrapped in unbleached linen"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </motion.div>

                <div className="col-span-5 mb-6 flex flex-col gap-4 sm:mb-10">
                  <div className="overflow-hidden rounded-t-[999px] rounded-b-2xl bg-gradient-to-b from-white to-[#F2E7E2] p-2 shadow-[0_24px_50px_-24px_rgba(58,10,26,0.38)] ring-1 ring-[#C89D7C]/45">
                    <div className="aspect-[3.5/4.2] overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#F8F3F0]">
                      <img
                        src={PHILOSOPHY_IMAGE}
                        alt="Florist hands thoughtfully arranging fresh blush garden roses, white chamomile and eucalyptus on a wooden workbench"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#C89D7C]/40 bg-white/95 p-4 text-center shadow-sm">
                    <p className="font-editorial text-[16px] italic text-[#450D20]">
                      “A little beauty, delivered.”
                    </p>
                    <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#9E6B4F] uppercase">
                      Hand-Tied Daily · {activeCity.name}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Step Craft Story Strip */}
          <div className="mt-16 grid grid-cols-1 gap-4 border-t border-[#C89D7C]/28 pt-10 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Morning Harvest',
                note: 'Selected daily from our Mathura studio and trusted Braj partner growers while stems are crisp.',
              },
              {
                num: '02',
                title: 'Thoughtful Wrapping',
                note: 'Breathable cotton-linen, Korean pleated tissue, satin ribbons, and zero loud cellophane plastic.',
              },
              {
                num: '03',
                title: 'Personal Delivery',
                note: 'Handwritten cotton note card included free, delivered upright inside your chosen local window.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-[#C89D7C]/30 bg-white/88 p-6 shadow-[0_14px_30px_-24px_rgba(42,16,25,0.28)]"
              >
                <span className="font-editorial text-[15px] italic text-[#9E6B4F]">
                  Chapter {step.num}
                </span>
                <h3 className="font-editorial mt-1.5 text-[22px] text-[#2A1019]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#6B4350]">
                  {step.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Shop by Collection — Lush Blush Rose Band */}
      <section className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/18 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                02 · Collections
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Shop by{' '}
                <span className="italic text-[#8C1D40]">collection.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'all' })}
              className="editorial-link whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
            >
              <span>Explore Flower Shop</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {COLLECTIONS.map((col, idx) => (
              <motion.button
                key={col.num}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.6, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                onClick={() => onOpenMenu({ section: col.section, query: col.query })}
                className={`editorial-card-white group flex flex-col text-left ${col.span}`}
              >
                <div
                  className={`relative w-full overflow-hidden ${
                    col.num === '06'
                      ? 'aspect-[16/7] sm:aspect-[21/7]'
                      : col.num === '02'
                        ? 'aspect-[16/10]'
                        : 'aspect-[4/3]'
                  } ${col.blend ? 'bg-[#FFF5F7]' : 'bg-[#FCE4EA]'}`}
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
                      col.blend
                        ? 'object-contain p-5 mix-blend-multiply sm:p-7'
                        : 'object-cover'
                    }`}
                  />
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-[#8C1D40]/12 bg-white p-5 sm:p-6">
                  <div>
                    <p className="tabular-nums text-[11px] font-semibold tracking-[0.16em] text-[#8C1D40]">
                      {col.num} · Collection
                    </p>
                    <h3 className="font-editorial mt-1.5 text-[22px] text-[#2D141C] transition-colors group-hover:text-[#8C1D40]">
                      {col.title}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#6B4350]">{col.subtitle}</p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#8C1D40]/18 bg-[#FFF5F7] text-[#8C1D40] transition-colors group-hover:bg-[#8C1D40] group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Featured Catalogue — Crisp White Canvas */}
      <section className="editorial-wash-ivory border-b border-[#8C1D40]/14 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/16 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                03 · Featured Catalogue · {activeCity.name} (Demo)
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                The Sunflora <span className="italic text-[#8C1D40]">edit.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'all' })}
              className="editorial-link whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
            >
              <span>Explore All Flowers &amp; Gifts</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product, idx) => {
              const cityAvail = product.cityAvailability[activeCity.id];
              const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
              const delivery = resolveDeliveryLabel(
                activeCity,
                selectedPinZone,
                Boolean(cityAvail?.sameDayEligible)
              );
              const isWishlisted = wishlistIds.includes(product.id);

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.55, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                  className="editorial-card-white group flex flex-col"
                >
                  <div
                    className={`relative aspect-[4/5] w-full cursor-pointer overflow-hidden border-b border-[#8C1D40]/10 ${
                      product.blendMultiply ? 'bg-[#FFF5F7]' : 'bg-[#FCE4EA]/70'
                    }`}
                    onClick={() => onSelectProduct(product)}
                  >
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
                        product.blendMultiply
                          ? 'object-contain p-5 mix-blend-multiply'
                          : 'object-cover'
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                      className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center border bg-white/95 transition-colors ${
                        isWishlisted
                          ? 'border-[#8C1D40] text-[#8C1D40]'
                          : 'border-[#8C1D40]/16 text-[#2D141C] hover:border-[#8C1D40] hover:text-[#8C1D40]'
                      }`}
                    >
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={1.7}
                        fill={isWishlisted ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[10.5px] font-semibold tracking-[0.12em] text-[#8C1D40] uppercase">
                      {product.flowerName}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B4350]">
                      {seller ? seller.name : product.sourceLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1.5 text-left font-editorial text-[21px] leading-[1.22] text-[#2D141C] transition-colors group-hover:text-[#8C1D40]"
                    >
                      {product.name}
                    </button>
                    <p className="mt-1.5 text-[12px] text-[#6B4350]">
                      {delivery.text}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#8C1D40]/12 pt-4">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-[16px] font-semibold text-[#2D141C]">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.mrp && product.mrp > product.price && (
                          <span className="text-[13px] text-[#6B4350]/75 line-through">
                            ₹{product.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onQuickAdd(product);
                          onOpenBag();
                        }}
                        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap bg-[#8C1D40] px-3.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#4E0F24]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Campaign 01 · The Sunflower Muse — Real Portrait Editorial Lookbook */}
      <SunflowerMuseLookbook
        activeCityName={activeCity.name}
        sunflowerProduct={products.find((p) => p.id === 'single-golden-sunflower')}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onOpenBag={onOpenBag}
        onOpenMenu={onOpenMenu}
      />

      {/* 04 · Occasions — Lush Blush Rose with Structured White Cards */}
      <section className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/18 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                04 · Occasions
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Gifts for every{' '}
                <span className="italic text-[#8C1D40]">moment.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenGiftFinder}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-white px-5 text-[12px] font-semibold tracking-[0.1em] text-[#8C1D40] uppercase border border-[#8C1D40]/20 transition-colors hover:bg-[#8C1D40] hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Help Me Choose</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {occasionCards.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => onOpenMenu({ occasion: occ.label })}
                className="editorial-card-white group flex items-center justify-between gap-4 p-5 text-left sm:p-6"
              >
                <div className="min-w-0">
                  <h3 className="font-editorial text-[22px] text-[#2D141C] transition-colors group-hover:text-[#8C1D40]">
                    {occ.label}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-[#6B4350]">{occ.note}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                  <span className="tabular-nums text-[12.5px] font-semibold text-[#8C1D40]">
                    {occ.minPriceLabel}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#8C1D40]/70 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Bespoke Studio — Deep Velvet Wine-Rose Accent Band */}
      <section className="editorial-rose-surface relative overflow-hidden text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[340px] lg:col-span-7 lg:min-h-[500px]">
            <img
              src={TYING_IMAGE}
              alt="Florist hands tying a satin ribbon around a bespoke sunflower and blush rose bouquet"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#4E0F24]/55" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:col-span-5 lg:px-14"
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#FCE4EA]">
              05 · Bespoke Studio
            </p>
            <h2 className="font-editorial mt-3 text-[36px] leading-[1.08] tracking-[-0.02em] sm:text-[46px]">
              Your Flowers.
              <br />
              Your Palette.
              <br />
              <span className="italic text-[#F7C7D4]">Your Story.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-[1.7] text-white/85">
              Pick your stems, colour palette, wrapping paper, satin ribbon, add-on chocolates, and a handwritten cotton card note step by step.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap bg-white px-7 text-[12px] font-semibold tracking-[0.14em] text-[#4E0F24] uppercase transition-colors hover:bg-[#FCE4EA]"
              >
                <span>Create Your Bouquet</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 06 · Gift Pairings — Crisp White Canvas */}
      <section className="editorial-wash-ivory border-b border-[#8C1D40]/14 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#8C1D40]/16 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                06 · Gift Pairings
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Flowers paired with{' '}
                <span className="italic text-[#8C1D40]">gifts.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'combos' })}
              className="editorial-link whitespace-nowrap text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase"
            >
              <span>View All Pairings</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {COMBO_PAIRINGS.map((combo, idx) => {
              const targetProduct = products.find((p) => p.id === combo.productId);
              return (
                <motion.button
                  key={combo.title}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.55, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                  onClick={() => {
                    if (targetProduct) {
                      onSelectProduct(targetProduct);
                    } else {
                      onOpenMenu({ section: 'combos' });
                    }
                  }}
                  className="editorial-card-white group flex flex-col text-left"
                >
                  <div className="aspect-[16/11] w-full overflow-hidden border-b border-[#8C1D40]/10 bg-[#FCE4EA]/65">
                    <img
                      src={combo.image}
                      alt={combo.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-editorial text-[21px] text-[#2D141C] group-hover:text-[#8C1D40]">
                        {combo.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-[#6B4350]">{combo.subtitle}</p>
                    </div>
                    {targetProduct && (
                      <div className="mt-4 flex items-center justify-between border-t border-[#8C1D40]/12 pt-3 text-[12.5px]">
                        <span className="tabular-nums font-semibold text-[#8C1D40]">
                          ₹{targetProduct.price.toLocaleString('en-IN')}
                        </span>
                        <span className="font-medium text-[#6B4350] group-hover:text-[#8C1D40]">
                          View pairing →
                        </span>
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 07 · Personalised Gifts — Lush Blush Rose with White Cards */}
      <section className="editorial-wash-champagne border-b border-[#8C1D40]/16 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
                07 · Personalised Gifts
              </p>
              <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
                Thoughtfully{' '}
                <span className="italic text-[#8C1D40]">yours.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-[#6B4350]">
              Handwritten cotton cards are included with every bouquet; custom prints and keepsake frames include a preview step before dispatch.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PERSONALISED_CATEGORIES.map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={() => onOpenMenu({ section: 'gifts-hampers' })}
                className="editorial-card-white group flex flex-col p-6 text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="tabular-nums text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40]">
                    {item.num}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#8C1D40]/65 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8C1D40]" />
                </div>
                <h3 className="font-editorial mt-3 text-[22px] text-[#2D141C] group-hover:text-[#8C1D40]">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#6B4350]">{item.note}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · Plants & Green Living — Crisp White Canvas */}
      <section className="editorial-wash-ivory border-b border-[#8C1D40]/14 py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="border border-[#8C1D40]/14 bg-white/94 p-7 shadow-[0_22px_48px_-30px_rgba(140,29,64,0.25)] sm:p-10 lg:col-span-5"
          >
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40]">
              08 · Plants &amp; Vases
            </p>
            <h2 className="font-editorial mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-[#2D141C] sm:text-[44px]">
              Living greens that{' '}
              <span className="italic text-[#8C1D40]">last.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#6B4350]">
              From trailing indoor pothos and compact white peace lilies to stoneware orchid vases and sculptural succulents — gifts made to brighten homes well beyond the occasion.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-[#8C1D40]/12 pt-5 text-[13px] font-medium text-[#2D141C]">
              <li>· Indoor Plants</li>
              <li>· Flowering Plants</li>
              <li>· Succulents</li>
              <li>· Ceramic Planters</li>
              <li className="col-span-2">· Living Plant Gift Sets</li>
            </ul>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'lilies-orchids' })}
              className="mt-8 inline-flex h-11 items-center gap-2 whitespace-nowrap bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#4E0F24]"
            >
              <span>Discover Plants</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden border border-[#8C1D40]/16 bg-[#FCE4EA] p-3 sm:p-4">
              <img
                src={PLANTS_IMAGE}
                alt="Curated indoor plants including trailing pothos, peace lily and succulents in matte ceramic and terracotta planters on a warm travertine ledge"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full border border-white object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sections 09–13 + Newsletter + Footer */}
      <EditorialLowerSections
        activeCity={activeCity}
        cities={cities}
        selectedPinZone={selectedPinZone}
        orderCount={orderCount}
        onSelectCity={onSelectCity}
        onSelectPinZone={onSelectPinZone}
        onOpenMenu={onOpenMenu}
        onOpenBuilder={onOpenBuilder}
        onOpenGiftFinder={onOpenGiftFinder}
        onOpenTracker={onOpenTracker}
        onOpenAdmin={onOpenAdmin}
        onOpenInfo={onOpenInfo}
        onOpenArticle={onOpenArticle}
        onOpenShowcase={onOpenShowcase}
        onOpenBag={onOpenBag}
        onOpenAuth={onOpenAuth}
      />
    </main>
  );
}
