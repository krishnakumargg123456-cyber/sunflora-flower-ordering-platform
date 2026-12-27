import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Cake,
  Check,
  Flower2,
  Gift,
  Heart,
  Home,
  Leaf,
  PartyPopper,
  Plus,
  Sparkles,
  Star,
  Sun,
  Users,
} from 'lucide-react';
import { getSellerById, resolveDeliveryLabel } from '../../data/cities';
import {
  OCCASIONS_LIST,
  PERSONALISED_ITEMS,
  type BlogArticle,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';
import { EditorialLowerSections } from './EditorialLowerSections';
import { SunflowerMuseLookbook } from './SunflowerMuseLookbook';
import type { BannerDto, HomepageConfigDto } from '../../lib/adminApi';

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
  homepageConfig?: HomepageConfigDto | null;
  activeBanners?: BannerDto[];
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
  onOpenCustomEvent?: () => void;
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
  { num: '01', name: 'Personalised Mugs', note: 'Custom name or quiet message · preview before dispatch', price: PERSONALISED_ITEMS[0]?.price ?? 349, tag: 'Digital proof' },
  { num: '02', name: 'Photo Frames', note: 'Warm timber & ivory frames for shared memories', price: PERSONALISED_ITEMS[1]?.price ?? 549, tag: 'Hand-packed' },
  { num: '03', name: 'Custom Cushions', note: 'Soft cotton weave with subtle embroidered detail', price: PERSONALISED_ITEMS[2]?.price ?? 499, tag: 'Made to order' },
  { num: '04', name: 'Greeting Cards', note: 'Handwritten textured cotton note cards included free', price: 0, tag: 'Included free' },
  { num: '05', name: 'Personalised Gift Boxes', note: 'Curated hampers sealed with wax & ribbon tags', price: PERSONALISED_ITEMS[5]?.price ?? 999, tag: 'Wax-sealed' },
  { num: '06', name: 'Memory Keepsakes', note: 'Small tokens made to stay after petals rest', price: PERSONALISED_ITEMS[3]?.price ?? 599, tag: 'Limited studio' },
];

const STUDIO_PROMISES = [
  { title: 'Morning-Cut Daily', note: 'Fresh stems conditioned at 5 AM' },
  { title: 'Same-Day Dispatch', note: 'Before 6:30 PM in eligible zones' },
  { title: 'Cotton Note Cards', note: 'Handwritten message included free' },
  { title: 'Linen & Satin Wraps', note: '100% plastic-free atelier packaging' },
];

const MARQUEE_PHRASES = [
  'Hand-Tied at Dawn in Mathura',
  '100% Plastic-Free Linen Wraps',
  'Complimentary Handwritten Cotton Cards',
  'Same-Day Dispatch Before 6:30 PM',
  'Free Delivery Above ₹999',
  'UPI · Card · Netbanking · Cash on Delivery',
  'First Order 10% Off · Code SUNFLORA10',
];

type EditFilterId = 'featured' | 'single' | 'double' | 'bouquet' | 'combo';

const EDIT_TABS: { id: EditFilterId; label: string }[] = [
  { id: 'featured', label: 'Curated Edit' },
  { id: 'single', label: 'Single Stems' },
  { id: 'double', label: 'Double Duos' },
  { id: 'bouquet', label: 'Bouquets' },
  { id: 'combo', label: 'Combos' },
];

function getOccasionIcon(id: string) {
  switch (id) {
    case 'birthday':
      return Cake;
    case 'anniversary':
    case 'valentines-day':
      return Heart;
    case 'wedding':
    case 'engagement':
    case 'just-because':
      return Sparkles;
    case 'congratulations':
      return PartyPopper;
    case 'thank-you':
      return Sun;
    case 'friendship':
      return Users;
    case 'get-well-soon':
      return Leaf;
    case 'housewarming':
      return Home;
    case 'festivals':
      return Flower2;
    default:
      return Gift;
  }
}

export function EditorialHomepage({
  activeCity,
  cities,
  products,
  wishlistIds,
  selectedPinZone,
  orderCount,
  homepageConfig,
  activeBanners = [],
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
  onOpenCustomEvent,
}: EditorialHomepageProps) {
  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const storyPhotoY = useTransform(storyScroll, [0, 1], [-18, 18]);
  const [editFilter, setEditFilter] = useState<EditFilterId>('featured');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const isSectionVisible = (key: string): boolean => {
    const sections = homepageConfig?.sections;
    if (!sections || sections.length === 0) return true;
    const found = sections.find((s) => s.key === key);
    return found ? found.visible : true;
  };
  const resolvedHeroImage = homepageConfig?.heroImage?.trim() || HERO_IMAGE;

  const handleQuickAddFeedback = (product: StoreProduct) => {
    setJustAddedId(product.id);
    onQuickAdd(product);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
  };

  const featuredProducts = useMemo(() => {
    if (editFilter === 'featured') {
      const preferredIds =
        homepageConfig?.featuredProductIds && homepageConfig.featuredProductIds.length > 0
          ? homepageConfig.featuredProductIds
          : [
              'single-crimson-rose',
              'double-blush-cream-peonies',
              'velvet-rose-korean-bouquet',
              'rose-chocolate-combo',
            ];
      const picked = preferredIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is StoreProduct => Boolean(p));
      return picked.length >= 2 ? picked.slice(0, 4) : products.slice(0, 4);
    }
    if (editFilter === 'single') {
      return products.filter((p) => p.stemType === 'single').slice(0, 4);
    }
    if (editFilter === 'double') {
      return products.filter((p) => p.stemType === 'double').slice(0, 4);
    }
    if (editFilter === 'bouquet') {
      return products.filter((p) => p.stemType === 'bouquet').slice(0, 4);
    }
    return products.filter((p) => p.stemType === 'combo' || p.stemType === 'gift').slice(0, 4);
  }, [products, editFilter, homepageConfig?.featuredProductIds]);

  const collectionCounts = useMemo(() => {
    return COLLECTIONS.reduce<Record<string, number>>((acc, col) => {
      const matches = products.filter((p) => {
        if (col.section === 'roses-romance') {
          return p.menuSection === 'roses-romance' || /rose|peony/i.test(p.flowerName);
        }
        if (col.query) {
          const hay = `${p.name} ${p.flowerName} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
          return hay.includes(col.query.toLowerCase());
        }
        return p.menuSection === col.section;
      });
      acc[col.num] = matches.length;
      return acc;
    }, {});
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
    <main id="editorial-store" className="w-full overflow-x-clip bg-transparent text-[#2A1019]">
      {/* Velvet Wine Studio Promise Band + Slow Champagne Ticker */}
      <section className="editorial-rose-accent border-y border-[#E9CEB7]/25 text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-white/12 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {STUDIO_PROMISES.map((item) => (
            <div key={item.title} className="px-6 py-5.5 text-center">
              <p className="font-editorial text-[19px] italic text-[#F6D68B]">
                {item.title}
              </p>
              <p className="mt-0.5 text-[12px] text-[#FBF6F3]/82">
                {item.note}
              </p>
            </div>
          ))}
        </div>
        <div className="overflow-hidden border-t border-white/10 bg-[#22040E]/70 py-2.5">
          <div className="animate-sunflora-marquee items-center gap-12 pr-12 text-[10px] font-medium tracking-[0.24em] text-[#E9CEB7] uppercase">
            {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map((phrase, idx) => (
              <span key={`${phrase}-${idx}`} className="inline-flex shrink-0 items-center gap-12 whitespace-nowrap">
                <span>{phrase}</span>
                <span className="text-[7px] text-[#F6D68B]">◆</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 01 · Our Story & Philosophy — Upgraded Luxury Magazine Spread */}
      {isSectionVisible('story') && (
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
                  {homepageConfig?.heroBadge || '01 · Our Story & Philosophy'}
                </p>
              </div>

              <h2
                className="font-editorial mt-4 text-[38px] leading-[1.04] tracking-[-0.025em] text-[#2A1019] sm:text-[50px]"
                style={{ textWrap: 'balance' }}
              >
                {homepageConfig?.heroHeading ? (
                  homepageConfig.heroHeading
                ) : (
                  <>
                    Flowers say what words{' '}
                    <span className="italic text-[#8C1D40]">can’t.</span>
                  </>
                )}
              </h2>

              <p className="mt-5 text-[15px] leading-[1.78] text-[#5C3A45]">
                {homepageConfig?.heroSubtitle ||
                  `Every bloom has a story. Every gift carries a feeling. Born as an independent floral studio in ${activeCity.name}, SUNFLORA began with a quiet rebellion against rushed plastic bouquets — pairing morning-cut stems with breathable cotton-linen paper, silk ribbons, and honest local delivery.`}
              </p>
              {activeBanners.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenMenu({
                      section: (activeBanners[0].ctaTarget as MenuSectionId | 'all') || 'all',
                    })
                  }
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C89D7C]/50 bg-[#FFF7EC] px-4 py-1.5 text-[11px] font-semibold text-[#5C2E04] transition-colors hover:border-[#450D20]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#9E6B4F]" />
                  <span>{activeBanners[0].title}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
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
                  onClick={() =>
                    homepageConfig?.heroCtaTarget
                      ? onOpenMenu({ section: homepageConfig.heroCtaTarget as MenuSectionId | 'all' })
                      : onOpenInfo('about')
                  }
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-[0_14px_30px_-14px_rgba(78,15,36,0.65)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                >
                  <span>{homepageConfig?.heroCtaText || 'Read Full Story'}</span>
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
                      src={resolvedHeroImage}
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
      )}

      {/* 02 · Shop by Collection — Silk Blush Band */}
      {isSectionVisible('collections') && (
      <section className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/30 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  02 · Curated Collections
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Shop by{' '}
                <span className="italic text-[#8C1D40]">collection.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'all' })}
              className="editorial-link whitespace-nowrap text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:text-[#8C1D40]"
            >
              <span>Explore Flower Shop ({products.length})</span>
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
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.6, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                onClick={() => onOpenMenu({ section: col.section, query: col.query })}
                className={`editorial-card-white group flex flex-col overflow-hidden text-left ${col.span}`}
              >
                <div
                  className={`relative w-full overflow-hidden ${
                    col.num === '06'
                      ? 'aspect-[16/7] sm:aspect-[21/7]'
                      : col.num === '02'
                        ? 'aspect-[16/10]'
                        : 'aspect-[4/3]'
                  } ${col.blend ? 'bg-[#FBF6F3]' : 'bg-[#F6E9ED]'}`}
                >
                  <img
                    src={col.image}
                    alt={`${col.title} — ${col.subtitle}`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] ${
                      col.blend
                        ? 'object-contain p-6 mix-blend-multiply sm:p-8'
                        : 'object-cover'
                    }`}
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-[#C89D7C]/45 bg-white/92 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#450D20] uppercase backdrop-blur-xs tabular-nums">
                    {collectionCounts[col.num] ?? 0} Creations
                  </span>
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-[#C89D7C]/24 bg-white p-5 sm:p-6">
                  <div>
                    <p className="tabular-nums text-[10.5px] font-semibold tracking-[0.18em] text-[#9E6B4F] uppercase">
                      {col.num} · Collection
                    </p>
                    <h3 className="font-editorial mt-1.5 text-[23px] text-[#2A1019] transition-colors group-hover:text-[#8C1D40]">
                      {col.title}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-[#6B4350]">{col.subtitle}</p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] text-[#450D20] transition-all group-hover:border-[#450D20] group-hover:bg-[#450D20] group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 03 · Featured Catalogue — Interactive Tabs + Silk Porcelain Canvas */}
      {isSectionVisible('featured-edit') && (
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-5 border-b border-[#C89D7C]/26 pb-7 lg:flex-row lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  03 · Featured Catalogue · {activeCity.name}
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                The Sunflora <span className="italic text-[#8C1D40]">edit.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Interactive Format Tabs */}
              <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#C89D7C]/35 bg-white p-1">
                {EDIT_TABS.map((tab) => {
                  const active = editFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEditFilter(tab.id)}
                      className={`relative rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap transition-colors ${
                        active ? 'text-white' : 'text-[#5C3A45] hover:text-[#450D20]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sunflora-edit-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onOpenMenu({ section: 'all' })}
                className="editorial-link whitespace-nowrap text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:text-[#8C1D40]"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={editFilter}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {featuredProducts.map((product, idx) => {
                const cityAvail = product.cityAvailability[activeCity.id];
                const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
                const delivery = resolveDeliveryLabel(
                  activeCity,
                  selectedPinZone,
                  Boolean(cityAvail?.sameDayEligible)
                );
                const isWishlisted = wishlistIds.includes(product.id);
                const isAdded = justAddedId === product.id;

                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                    className="editorial-card-white group flex flex-col overflow-hidden"
                  >
                    <div
                      className={`relative aspect-[4/4.65] w-full cursor-pointer overflow-hidden border-b border-[#C89D7C]/20 ${
                        product.blendMultiply ? 'bg-[#FBF6F3]' : 'bg-[#F6E9ED]/70'
                      }`}
                      onClick={() => onSelectProduct(product)}
                    >
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
                          product.blendMultiply
                            ? 'object-contain p-6 mix-blend-multiply'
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
                        className={`absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/92 shadow-xs backdrop-blur-xs transition-all hover:scale-105 ${
                          isWishlisted ? 'text-[#8C1D40]' : 'text-[#450D20] hover:text-[#8C1D40]'
                        }`}
                      >
                        <Heart
                          className="h-4 w-4"
                          strokeWidth={1.6}
                          fill={isWishlisted ? 'currentColor' : 'none'}
                        />
                      </button>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[#24050F]/55 via-[#24050F]/12 to-transparent pb-3.5 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="rounded-full border border-[#E9CEB7]/55 bg-white/15 px-3.5 py-1 text-[9.5px] font-semibold tracking-[0.16em] text-white uppercase backdrop-blur-sm">
                          Quick View
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[10px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                          {product.flowerName}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-[#450D20] tabular-nums">
                          <Star className="h-2.5 w-2.5 fill-[#D69E2E] text-[#D69E2E]" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-1.5 text-left font-editorial text-[21px] leading-[1.22] text-[#2A1019] transition-colors group-hover:text-[#8C1D40]"
                      >
                        {product.name}
                      </button>
                      <p className="mt-1 text-[11px] text-[#6B4350]">
                        {seller ? seller.name : product.sourceLabel} · {delivery.isSameDay ? 'Same-day' : 'Next-day'}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#C89D7C]/22 pt-4">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="font-editorial text-[22px] font-medium text-[#2A1019]">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          {product.mrp && product.mrp > product.price && (
                            <span className="text-[12.5px] text-[#6B4350]/65 line-through">
                              ₹{product.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAddFeedback(product)}
                          className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-all ${
                            isAdded
                              ? 'bg-[#2E6A4E] text-white'
                              : 'bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-white hover:brightness-110'
                          }`}
                        >
                          {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          <span>{isAdded ? 'Added' : 'Add'}</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
      )}

      {/* Campaign 01 · The Sunflower Muse — Real Portrait Editorial Lookbook */}
      {isSectionVisible('lookbook') && (
      <SunflowerMuseLookbook
        activeCityName={activeCity.name}
        sunflowerProduct={products.find((p) => p.id === 'single-golden-sunflower')}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onOpenBag={onOpenBag}
        onOpenMenu={onOpenMenu}
      />
      )}

      {/* 04 · Occasions — Refined Icon Medallions & Live Counts */}
      {isSectionVisible('occasions') && (
      <section className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/30 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  04 · Occasions
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Gifts for every{' '}
                <span className="italic text-[#8C1D40]">moment.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenGiftFinder}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/50 bg-white px-5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase shadow-xs transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#9E6B4F]" />
              <span>Help Me Choose</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {occasionCards.map((occ) => {
              const Icon = getOccasionIcon(occ.id);
              return (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() => onOpenMenu({ occasion: occ.label })}
                  className="editorial-card-white group flex items-center justify-between gap-4 p-5 text-left sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C89D7C]/40 bg-[#FBF6F3] text-[#6E1734] transition-colors group-hover:border-[#450D20] group-hover:bg-[#450D20] group-hover:text-[#F6D68B]">
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-editorial text-[21px] leading-tight text-[#2A1019] transition-colors group-hover:text-[#8C1D40]">
                        {occ.label}
                      </h3>
                      <p className="mt-0.5 truncate text-[12px] text-[#6B4350]">{occ.note}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                    <span className="tabular-nums text-[12.5px] font-semibold text-[#6E1734]">
                      {occ.minPriceLabel}
                    </span>
                    <span className="tabular-nums text-[10px] text-[#9E6B4F]">
                      {occ.count} picks →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 05 · Bespoke Studio — Deep Velvet Wine-Noir Band */}
      {isSectionVisible('bespoke') && (
      <section className="editorial-rose-surface relative overflow-hidden border-y border-[#C89D7C]/30 text-white">
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#C89D7C]/15 blur-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[340px] lg:col-span-7 lg:min-h-[520px]">
            <img
              src={TYING_IMAGE}
              alt="Florist hands tying a satin ribbon around a bespoke sunflower and blush rose bouquet"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#20040D]/65" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="relative flex flex-col justify-center px-6 py-16 sm:px-12 lg:col-span-5 lg:px-14"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#D8B294]" />
              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#E9CEB7] uppercase">
                05 · Bespoke Studio
              </p>
            </div>
            <h2 className="font-editorial mt-4 text-[36px] leading-[1.06] tracking-[-0.02em] sm:text-[48px]">
              Your Flowers.
              <br />
              Your Palette.
              <br />
              <span className="italic text-[#F6D68B]">Your Story.</span>
            </h2>
            <p className="mt-5 max-w-md text-[14.5px] leading-[1.72] text-[#FBF6F3]/85">
              Pick your stems, colour palette, wrapping paper, satin ribbon, add-on chocolates, and a handwritten cotton card note step by step with live preview.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-[#E9CEB7]">
              <span className="rounded-full border border-[#E9CEB7]/35 bg-white/6 px-3 py-1">01 · Choose Stems</span>
              <span className="rounded-full border border-[#E9CEB7]/35 bg-white/6 px-3 py-1">02 · Wrap &amp; Ribbon</span>
              <span className="rounded-full border border-[#E9CEB7]/35 bg-white/6 px-3 py-1">03 · Free Note Card</span>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#FBF6F3] px-7 text-[11.5px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#F7E5B8]"
              >
                <span>Create Your Bouquet</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenGiftFinder}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-[#E9CEB7]/45 px-6 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:border-[#F6D68B] hover:bg-white/10"
              >
                <span>Guide Me</span>
              </button>
              {onOpenCustomEvent && (
                <button
                  type="button"
                  onClick={onOpenCustomEvent}
                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-[#F6D68B]/55 bg-[#F6D68B]/12 px-6 text-[11px] font-semibold tracking-[0.14em] text-[#F6D68B] uppercase transition-colors hover:bg-[#F6D68B]/22"
                >
                  <span>Wedding &amp; Event Quote</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>
      )}

      {/* 06 · Gift Pairings — Silk Porcelain Canvas with Direct Add */}
      {isSectionVisible('pairings') && (
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/26 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  06 · Gift Pairings
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Flowers paired with{' '}
                <span className="italic text-[#8C1D40]">gifts.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenMenu({ section: 'combos' })}
              className="editorial-link whitespace-nowrap text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:text-[#8C1D40]"
            >
              <span>View All Pairings</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {COMBO_PAIRINGS.map((combo, idx) => {
              const targetProduct = products.find((p) => p.id === combo.productId);
              const isAdded = targetProduct ? justAddedId === targetProduct.id : false;
              return (
                <motion.article
                  key={combo.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{ duration: 0.55, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                  className="editorial-card-white group flex flex-col overflow-hidden text-left"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (targetProduct) {
                        onSelectProduct(targetProduct);
                      } else {
                        onOpenMenu({ section: 'combos' });
                      }
                    }}
                    className="relative aspect-[16/11] w-full overflow-hidden border-b border-[#C89D7C]/20 bg-[#F6E9ED]/65"
                  >
                    <img
                      src={combo.image}
                      alt={`${combo.title} curated gifting set`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </button>
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          if (targetProduct) {
                            onSelectProduct(targetProduct);
                          } else {
                            onOpenMenu({ section: 'combos' });
                          }
                        }}
                        className="text-left font-editorial text-[22px] leading-snug text-[#2A1019] transition-colors group-hover:text-[#8C1D40]"
                      >
                        {combo.title}
                      </button>
                      <p className="mt-1 text-[13px] text-[#6B4350]">{combo.subtitle}</p>
                    </div>
                    {targetProduct && (
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#C89D7C]/24 pt-4">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="font-editorial text-[22px] font-medium text-[#2A1019]">
                            ₹{targetProduct.price.toLocaleString('en-IN')}
                          </span>
                          {targetProduct.mrp && targetProduct.mrp > targetProduct.price && (
                            <span className="text-[12px] text-[#6B4350]/65 line-through">
                              ₹{targetProduct.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAddFeedback(targetProduct)}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-all ${
                            isAdded
                              ? 'bg-[#2E6A4E] text-white'
                              : 'border border-[#450D20]/30 bg-white text-[#450D20] hover:border-[#450D20] hover:bg-[#450D20] hover:text-white'
                          }`}
                        >
                          {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          <span>{isAdded ? 'Added' : 'Add Set'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 07 · Personalised Gifts — Soft Blush Atelier Band */}
      <section className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/30 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  07 · Personalised Gifts
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Thoughtfully{' '}
                <span className="italic text-[#8C1D40]">yours.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-[#6B4350]">
              Handwritten cotton cards are included free with every bouquet; custom prints and keepsake frames include a preview step before dispatch.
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
                  <span className="tabular-nums font-editorial text-[14px] italic text-[#9E6B4F]">
                    {item.num}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#9E6B4F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#450D20]" />
                </div>
                <h3 className="font-editorial mt-3.5 text-[23px] text-[#2A1019] group-hover:text-[#8C1D40]">
                  {item.name}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#6B4350]">{item.note}</p>
                <p className="mt-auto pt-4 text-[12px] font-semibold text-[#6E1734] tabular-nums">
                  {item.price === 0 ? 'Complimentary with bouquets' : `Starting ₹${item.price}`}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · Plants & Green Living — Silk Porcelain Canvas */}
      {isSectionVisible('plants') && (
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="rounded-3xl border border-[#C89D7C]/35 bg-white/95 p-7 shadow-[0_24px_54px_-30px_rgba(42,16,25,0.3)] sm:p-10 lg:col-span-5"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C89D7C]" />
              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                08 · Plants &amp; Vases
              </p>
            </div>
            <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
              Living greens that{' '}
              <span className="italic text-[#8C1D40]">last.</span>
            </h2>
            <p className="mt-5 text-[14.5px] leading-[1.72] text-[#6B4350]">
              From trailing indoor pothos and compact white peace lilies to stoneware orchid vases and sculptural succulents — gifts made to brighten homes well beyond the occasion.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-[#C89D7C]/24 pt-5 text-[13px] font-medium text-[#2A1019]">
              <li>· Indoor Plants</li>
              <li>· Flowering Plants</li>
              <li>· Succulents</li>
              <li>· Ceramic Planters</li>
              <li className="col-span-2">· Living Plant Gift Sets</li>
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenMenu({ section: 'plants-vases' })}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-6 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-md transition-all hover:brightness-110"
              >
                <span>Discover Plants</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenMenu({ section: 'lilies-orchids' })}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/50 bg-white px-5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase transition-colors hover:border-[#450D20]"
              >
                <span>Shop Vases</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-3xl border border-[#C89D7C]/45 bg-gradient-to-b from-white to-[#F2E7E2] p-3 shadow-[0_32px_62px_-28px_rgba(42,16,25,0.38)] sm:p-4">
              <img
                src={PLANTS_IMAGE}
                alt="Curated indoor plants including trailing pothos, peace lily and succulents in matte ceramic and terracotta planters on a warm travertine ledge"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>
      )}

      {/* Sections 09–13 + Newsletter + Footer */}
      <EditorialLowerSections
        activeCity={activeCity}
        cities={cities}
        selectedPinZone={selectedPinZone}
        orderCount={orderCount}
        sectionsConfig={homepageConfig?.sections}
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
        onOpenCustomEvent={onOpenCustomEvent}
      />
    </main>
  );
}
