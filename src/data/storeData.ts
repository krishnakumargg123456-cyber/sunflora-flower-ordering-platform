import {
  CITY_REGISTRY,
  DEFAULT_CITY_ID,
  getCityById,
  type CityConfig,
  type DeliveryZoneConfig,
  type LocalSellerConfig,
} from './cities';

export { CITY_REGISTRY, DEFAULT_CITY_ID, getCityById };
export type { CityConfig, DeliveryZoneConfig, LocalSellerConfig };
export type PinZoneInfo = DeliveryZoneConfig;

export const APPROVED_LOGO_SRC =
  '/assets/aistudio/Sunflora_Flowers__Gifts___Happiness_Logo_15e067ae.png';

export const DEFAULT_CITY: CityConfig = getCityById(DEFAULT_CITY_ID);
export const ANNOUNCEMENTS: string[] = DEFAULT_CITY.announcements;

export interface StoreCategory {
  id: string;
  name: string;
  filterKey: string;
  image: string;
  alt: string;
  countLabel: string;
  lightBackdrop?: boolean;
}

export const STORE_CATEGORIES: StoreCategory[] = [
  {
    id: 'fresh-flowers',
    name: 'Fresh Flowers',
    filterKey: 'flowers',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    alt: 'Fresh white lilies and purple orchids in a ceramic vase',
    countLabel: 'Daily stems',
  },
  {
    id: 'bouquets',
    name: 'Bouquets',
    filterKey: 'flowers',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    alt: 'Hand-tied sunflower and blush rose bouquet',
    countLabel: 'Hand-tied',
  },
  {
    id: 'sunflowers',
    name: 'Sunflowers',
    filterKey: 'sunflowers',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    alt: 'Golden sunflowers wrapped in kraft paper',
    countLabel: 'Bright picks',
  },
  {
    id: 'roses',
    name: 'Roses',
    filterKey: 'roses',
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    alt: 'Blush pink garden roses with forest-green ribbon',
    countLabel: 'Garden & red',
  },
  {
    id: 'gift-hampers',
    name: 'Gift Hampers',
    filterKey: 'gifts',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    alt: 'Curated ivory keepsake gift hamper box with gold ribbon',
    countLabel: 'Curated boxes',
  },
  {
    id: 'chocolates',
    name: 'Chocolates',
    filterKey: 'gifts',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    alt: 'Artisan dark chocolate truffles and craft bars',
    countLabel: 'Eggless treats',
  },
  {
    id: 'soft-toys',
    name: 'Soft Toys',
    filterKey: 'soft-toys',
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    alt: 'Soft cream plush teddy bear beside roses',
    countLabel: 'Plush keepsakes',
  },
  {
    id: 'personalised-gifts',
    name: 'Personalised Gifts',
    filterKey: 'personalised',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    alt: 'Wrapped personalised gift box with card and blooms',
    countLabel: 'Custom notes',
  },
  {
    id: 'plants',
    name: 'Plants',
    filterKey: 'plants',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    alt: 'Botanical ceramic vase arrangement with orchids and foliage',
    countLabel: 'Living decor',
  },
  {
    id: 'gift-combos',
    name: 'Gift Combos',
    filterKey: 'combos',
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    alt: 'Red rose bouquet, teddy bear, and gold gift box combo',
    countLabel: 'Flowers + gifts',
  },
];

export interface ProductCityAvailability {
  available: boolean;
  sellerId: string;
  sameDayEligible: boolean;
  stockNote?: string;
}

export type MenuSectionId =
  | 'single-stems'
  | 'double-sets'
  | 'signature-bouquets'
  | 'roses-romance'
  | 'tulips-hydrangeas'
  | 'sunflowers-brights'
  | 'lilies-orchids'
  | 'festive-carnations'
  | 'plants-vases'
  | 'gifts-hampers'
  | 'combos';

export type StemFormatType =
  | 'single'
  | 'double'
  | 'bouquet'
  | 'vase'
  | 'plant'
  | 'gift'
  | 'combo';

export interface FlowerMenuSection {
  id: MenuSectionId;
  label: string;
  shortLabel: string;
  note: string;
  previewImage: string;
  eyebrow: string;
}

export const FLOWER_MENU_SECTIONS: FlowerMenuSection[] = [
  {
    id: 'single-stems',
    label: 'Single Stems',
    shortLabel: 'Single Stems',
    eyebrow: '01 · One Thoughtful Bloom',
    note: 'Individually wrapped single stems of every signature flower — starting ₹99',
    previewImage: '/src/assets/images/single_red_rose_stem.jpg',
  },
  {
    id: 'double-sets',
    label: 'Double & Duo Stems',
    shortLabel: 'Double Sets',
    eyebrow: '02 · Paired in Harmony',
    note: 'Romantic two-stem and couple wraps — roses, peonies, tulips, lilies, hydrangeas & more',
    previewImage: '/src/assets/images/double_peony_pair.jpg',
  },
  {
    id: 'signature-bouquets',
    label: 'Signature Luxury Bouquets',
    shortLabel: 'Signature',
    eyebrow: '03 · Studio Icons',
    note: 'Grand linen wraps, Korean pleated paper, velvet hatboxes, cascades & domes',
    previewImage: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
  },
  {
    id: 'roses-romance',
    label: 'Roses & Peonies',
    shortLabel: 'Roses & Peonies',
    eyebrow: '04 · Classic Romance',
    note: 'Ruby garden roses, crimson long stems, blush roses & ruffled peonies',
    previewImage: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
  },
  {
    id: 'tulips-hydrangeas',
    label: 'Tulips, Hydrangeas & Bluebells',
    shortLabel: 'Tulips & Hydrangeas',
    eyebrow: '05 · Spring & Cloud Blooms',
    note: 'Jumbo cloud hydrangeas, arching parrot tulips & delicate woodland bluebells',
    previewImage: '/src/assets/images/hydrangea_cloud_bouquet_1798128227584.jpg',
  },
  {
    id: 'sunflowers-brights',
    label: 'Sunflowers, Gerberas & Daisies',
    shortLabel: 'Sunflowers & Brights',
    eyebrow: '06 · Sunlit Picks',
    note: 'Golden farm-cut sunflowers, coral gerberas & crisp white Shasta daisies',
    previewImage: '/src/assets/images/gerbera_coral_bouquet_1798128231542.jpg',
  },
  {
    id: 'lilies-orchids',
    label: 'Lilies, Orchids & Lavender',
    shortLabel: 'Lilies & Lavender',
    eyebrow: '07 · Fragrance & Vases',
    note: 'Oriental white lilies, purple orchids, stoneware vases & aromatic French lavender',
    previewImage: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
  },
  {
    id: 'festive-carnations',
    label: 'Lotus, Marigold & Carnations',
    shortLabel: 'Festive & Carnations',
    eyebrow: '08 · Heritage & Soft Ruffles',
    note: 'Braj-inspired sacred lotus, golden marigold, jasmine & pastel ruffled carnations',
    previewImage: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
  },
  {
    id: 'plants-vases',
    label: 'Indoor Plants & Planters',
    shortLabel: 'Plants & Planters',
    eyebrow: '09 · Living Greens',
    note: 'Trailing pothos, peace lily, fiddle-leaf fig & succulents in ceramic planters',
    previewImage: '/src/assets/images/sunflora_green_living_1798115308061.jpg',
  },
  {
    id: 'gifts-hampers',
    label: 'Chocolates, Candles & Gifts',
    shortLabel: 'Gifts & Candles',
    eyebrow: '10 · Artisan Keepsakes',
    note: 'Eggless dark truffles, gold-foil hazelnut pralines & damask rose soy candles',
    previewImage: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg',
  },
  {
    id: 'combos',
    label: 'Flowers + Gift Combos',
    shortLabel: 'Combos',
    eyebrow: '11 · Complete Pairings',
    note: 'Exact-matched bouquets paired with cocoa truffles, plush teddies & hampers',
    previewImage: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
  },
];

export interface StoreProductVariant {
  id: string;
  label: string;
  price: number;
  mrp?: number | null;
  stock?: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  /** Exact botanical flower name(s) pictured in the photo */
  flowerName: string;
  /** Single stem, double pair, full bouquet, vase, plant, gift, or combo */
  stemType: StemFormatType;
  category: 'flowers' | 'gifts' | 'combos' | 'personalised' | 'plants';
  menuSection: MenuSectionId;
  sizeLabel: string;
  fragrance?: string;
  vaseLife?: string;
  tags: string[];
  occasions: string[];
  price: number;
  mrp?: number;
  rating: number;
  reviewCount: number;
  image: string;
  galleryImages?: string[];
  variants?: StoreProductVariant[];
  imageAlt: string;
  deliveryText: string;
  description: string;
  supportsPersonalisation?: boolean;
  sourceLabel: string;
  lightBg?: boolean;
  blendMultiply?: boolean;
  isSeasonal?: boolean;
  seasonalNote?: string;
  colors?: ('red-pink' | 'yellow' | 'white' | 'lavender-blue')[];
  cityAvailability: Record<string, ProductCityAvailability>;
}

export const STORE_PRODUCTS: StoreProduct[] = [
  // ── 01. SINGLE STEMS ───────────────────────────────────────────────────────
  {
    id: 'single-crimson-rose',
    name: 'Single Crimson Garden Rose',
    flowerName: 'Crimson Garden Rose (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 fresh long stem',
    fragrance: 'Classic damask rose',
    vaseLife: '6–7 days',
    tags: ['single', 'roses', 'flowers', 'bestseller'],
    occasions: ["Valentine's Day", 'Just Because', 'Birthday', 'Anniversary', 'Thank You'],
    price: 149,
    mrp: 199,
    rating: 4.9,
    reviewCount: 74,
    image: '/src/assets/images/single_red_rose_stem.jpg',
    imageAlt: 'Single velvety crimson red garden rose stem with green leaves wrapped in crisp ivory linen sleeve tied with burgundy satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One velvety crimson garden rose kissed with morning dew, nestled in a slim ivory linen sleeve with a deep burgundy satin bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'single-golden-sunflower',
    name: 'Single Golden Sunflower Stem',
    flowerName: 'Golden Sunflower (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 tall sunny stem',
    fragrance: 'Fresh sunlit green',
    vaseLife: '7–9 days',
    tags: ['single', 'sunflowers', 'flowers', 'bestseller'],
    occasions: ['Friendship', 'Congratulations', 'Just Because', 'Birthday', 'Thank You'],
    price: 179,
    mrp: 229,
    rating: 4.9,
    reviewCount: 51,
    image: '/src/assets/images/single_sunflower_stem.jpg',
    imageAlt: 'Single tall golden sunflower stem with dark center wrapped at base in unbleached kraft paper tied with champagne silk ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One farm-cut golden sunflower with lush broad leaves, hand-wrapped in natural kraft paper with a champagne silk bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    colors: ['yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'single-pink-lotus',
    name: 'Single Sacred Pink Lotus',
    flowerName: 'Sacred Pink Lotus (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 fresh lotus bloom',
    fragrance: 'Delicate sweet lotus',
    vaseLife: '4–5 days',
    tags: ['single', 'lotus', 'festive', 'flowers'],
    occasions: ['Festivals', 'Thank You', 'Housewarming', 'Just Because'],
    price: 199,
    mrp: 249,
    rating: 5.0,
    reviewCount: 38,
    image: '/src/assets/images/single_pink_lotus_stem.jpg',
    imageAlt: 'Single partially open blush-pink sacred lotus bloom on fresh green stem wrapped in ivory handmade cotton paper with gold satin ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A serene single blush-pink lotus stem wrapped in handmade ivory cotton paper with a gold satin bow — crafted for Braj prayers and mindful gifting.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'single-blush-garden-rose',
    name: 'Single Blush Pink Rose',
    flowerName: 'Blush Garden Rose (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 soft blush stem',
    fragrance: 'Delicate tea rose',
    vaseLife: '6–7 days',
    tags: ['single', 'roses', 'flowers'],
    occasions: ['Just Because', 'Thank You', 'Birthday', 'Friendship'],
    price: 139,
    mrp: 179,
    rating: 4.9,
    reviewCount: 41,
    image: '/src/assets/images/single_blush_rose_stem.jpg',
    imageAlt: 'Single soft blush-pink garden rose stem with fresh green leaves wrapped in slim ivory linen sleeve tied with pale blush silk bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One soft blush garden rose stem wrapped individually in an ivory cotton-linen sleeve with a pale blush silk bow.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'single-pink-tulip',
    name: 'Single Pink Parrot Tulip',
    flowerName: 'Pink Parrot Tulip (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 arching spring stem',
    fragrance: 'Light spring petal',
    vaseLife: '5–6 days',
    tags: ['single', 'tulips', 'flowers'],
    occasions: ['Just Because', 'Birthday', 'Thank You', 'Anniversary'],
    price: 229,
    mrp: 279,
    rating: 4.9,
    reviewCount: 28,
    image: '/src/assets/images/single_pink_tulip_stem.jpg',
    imageAlt: 'Single gracefully arching pink parrot tulip stem with green leaves wrapped in pearl-ivory tissue tied with dusty rose satin ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One sculptural pink parrot tulip stem wrapped in translucent pearl-ivory tissue with a dusty rose satin bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'single-blush-peony',
    name: 'Single Ruffled Blush Peony',
    flowerName: 'Blush Peony (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 jumbo peony stem',
    fragrance: 'Sweet powdery rose',
    vaseLife: '5–7 days',
    tags: ['single', 'peonies', 'flowers', 'bestseller'],
    occasions: ['Anniversary', 'Birthday', 'Engagement', 'Just Because'],
    price: 299,
    mrp: 369,
    rating: 5.0,
    reviewCount: 33,
    image: '/src/assets/images/single_blush_peony_stem.jpg',
    imageAlt: 'Single open ruffled blush-pink peony stem on warm beige studio backdrop',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'One lush ruffled blush-pink peony stem conditioned overnight for effortless vase styling and gifting.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: false },
    },
  },
  {
    id: 'single-white-daisy',
    name: 'Single White Shasta Daisy',
    flowerName: 'Shasta Daisy (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 crisp white stem',
    fragrance: 'Fresh wild grass',
    vaseLife: '6–7 days',
    tags: ['single', 'daisies', 'flowers'],
    occasions: ['Friendship', 'Just Because', 'Thank You', 'Get Well Soon'],
    price: 99,
    mrp: 129,
    rating: 4.8,
    reviewCount: 46,
    image: '/src/assets/images/single_shasta_daisy_stem.jpg',
    imageAlt: 'Single crisp white Shasta daisy stem with bright golden center wrapped in pale sage handmade paper tied with cream silk ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A minimal cheerful single Shasta daisy stem with a golden center wrapped neatly in pale sage handmade paper and cream silk ribbon.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['white', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'single-cloud-hydrangea',
    name: 'Single Cloud Hydrangea Head',
    flowerName: 'Cloud White Hydrangea (1 Jumbo Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 voluminous head stem',
    fragrance: 'Crisp airy botanical',
    vaseLife: '7–10 days',
    tags: ['single', 'hydrangeas', 'flowers'],
    occasions: ['Housewarming', 'Birthday', 'Thank You', 'Anniversary'],
    price: 349,
    mrp: 429,
    rating: 4.9,
    reviewCount: 24,
    image: '/src/assets/images/single_hydrangea_stem.jpg',
    imageAlt: 'Single voluminous cloud-white hydrangea stem on clean warm ivory background',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One pillowy cloud-white jumbo hydrangea head — minimalist, sculptural, and serene in any ceramic or glass vase.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    colors: ['white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'single-coral-gerbera',
    name: 'Single Coral Gerbera Stem',
    flowerName: 'Coral Gerbera Daisy (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 bright coral stem',
    fragrance: 'Fresh clean petal',
    vaseLife: '7–9 days',
    tags: ['single', 'gerberas', 'daisies', 'flowers'],
    occasions: ['Friendship', 'Birthday', 'Congratulations', 'Just Because'],
    price: 119,
    mrp: 149,
    rating: 4.8,
    reviewCount: 37,
    image: '/src/assets/images/single_coral_gerbera_stem.jpg',
    imageAlt: 'Single soft coral-peach gerbera daisy stem on clean neutral studio background',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One sunlit soft coral-peach gerbera daisy stem conditioned fresh for cheerful desks and everyday smiles.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'single-pastel-carnation',
    name: 'Single Ruffled Carnation Stem',
    flowerName: 'Pastel Pink Carnation (1 Stem)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: '1 ruffled stem',
    fragrance: 'Light clove-sweet',
    vaseLife: '10–14 days',
    tags: ['single', 'carnations', 'flowers'],
    occasions: ['Just Because', 'Thank You', 'Friendship', 'Birthday'],
    price: 99,
    mrp: 129,
    rating: 4.8,
    reviewCount: 30,
    image: '/src/assets/images/single_pink_carnation_stem.jpg',
    imageAlt: 'Single ruffled pastel pink carnation flower stem on soft neutral studio surface',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One long-lasting ruffled pastel pink carnation stem — delicate, crisp, and effortlessly graceful.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'single-lavender-sprig',
    name: 'Single Mini Lavender Bunch',
    flowerName: 'French Lavender (3 Sprigs)',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: 'Petite 3-sprig wrap',
    fragrance: 'Pure French lavender',
    vaseLife: '10+ days (dries nicely)',
    tags: ['single', 'lavender', 'flowers'],
    occasions: ['Thank You', 'Get Well Soon', 'Just Because'],
    price: 169,
    mrp: 219,
    rating: 4.9,
    reviewCount: 25,
    image: '/src/assets/images/single_lavender_sprig.jpg',
    imageAlt: 'Fresh aromatic purple French lavender sprigs on clean white studio background',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A dainty aromatic bunch of fresh purple French lavender sprigs — naturally calming fresh and lovely even when dried.',
    sourceLabel: 'Vrindavan Petal Studio',
    blendMultiply: true,
    isSeasonal: true,
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'single-bluebell-stem',
    name: 'Single Woodland Bluebell Stem',
    flowerName: 'Woodland Bluebells',
    stemType: 'single',
    category: 'flowers',
    menuSection: 'single-stems',
    sizeLabel: 'Delicate bell stem wrap',
    fragrance: 'Honeyed woodland',
    vaseLife: '5–6 days',
    tags: ['single', 'bluebells', 'flowers'],
    occasions: ['Just Because', 'Thank You', 'Anniversary'],
    price: 159,
    mrp: 199,
    rating: 4.7,
    reviewCount: 19,
    image: '/src/assets/images/single_bluebell_stem.jpg',
    imageAlt: 'Violet-blue woodland bluebell stems tied neatly with purple satin ribbon on crisp white background',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Fresh nodding violet-blue woodland bluebells tied cleanly with a purple ribbon — delicate, serene, and rare.',
    sourceLabel: 'Radha Floral & Gifts',
    blendMultiply: true,
    isSeasonal: true,
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'radha-floral-gifts', sameDayEligible: false },
    },
  },

  // ── 02. DOUBLE & DUO STEMS ─────────────────────────────────────────────────
  {
    id: 'double-crimson-ivory-roses',
    name: 'Red & White Rose Duo',
    flowerName: 'Crimson & Ivory Garden Roses (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 paired garden stems',
    fragrance: 'Rich velvety rose',
    vaseLife: '6–8 days',
    tags: ['double', 'roses', 'flowers', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Engagement', 'Just Because', 'Birthday'],
    price: 349,
    mrp: 429,
    rating: 5.0,
    reviewCount: 62,
    image: '/src/assets/images/double_red_white_roses.jpg',
    imageAlt: 'One deep crimson garden rose and one pure ivory white garden rose with eucalyptus wrapped in blush-white Korean linen paper tied with burgundy satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One deep crimson garden rose paired beside one pure ivory garden rose with fresh eucalyptus in Korean linen paper and a burgundy bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'double-blush-cream-peonies',
    name: 'Blush & Cream Peony Duo',
    flowerName: 'Blush & Cream Peonies (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 ruffled peony stems',
    fragrance: 'Soft powdery peony',
    vaseLife: '5–7 days',
    tags: ['double', 'peonies', 'flowers', 'bestseller'],
    occasions: ['Anniversary', 'Birthday', 'Thank You', 'Just Because', 'Engagement'],
    price: 549,
    mrp: 679,
    rating: 4.9,
    reviewCount: 35,
    image: '/src/assets/images/double_peony_pair.jpg',
    imageAlt: 'Two voluminous ruffled blush-pink and cream-white peonies wrapped in crisp white pleated cotton paper tied with burgundy velvet bow',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Two plush ruffled peonies — one blush pink and one cream white — minimally wrapped in white pleated paper with a burgundy velvet ribbon.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    seasonalNote: 'Seasonal peony duo conditioned overnight for full opening.',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'sunflora-studio-mathura',
        sameDayEligible: false,
        stockNote: 'Chilled peony stems prepared overnight.',
      },
    },
  },
  {
    id: 'double-white-pink-lilies',
    name: 'White & Blush Lily Trio Wrap',
    flowerName: 'White Oriental & Pink Asiatic Lilies (3 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '3 fragrant lily stems',
    fragrance: 'Sweet oriental lily',
    vaseLife: '7–10 days',
    tags: ['double', 'lilies', 'flowers'],
    occasions: ['Get Well Soon', 'Thank You', 'Birthday', 'Housewarming', 'Anniversary'],
    price: 599,
    mrp: 729,
    rating: 4.9,
    reviewCount: 29,
    image: '/src/assets/images/double_lilies_pair.jpg',
    imageAlt: 'Two tall white oriental lily stems and one soft pink asiatic lily stem with silver-dollar eucalyptus wrapped in ivory cotton-linen paper with blush satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Two white oriental lily stems paired with one soft pink asiatic lily and eucalyptus, wrapped in crisp ivory linen paper with a blush bow.',
    sourceLabel: 'Radha Floral & Gifts',
    colors: ['white', 'red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'radha-floral-gifts', sameDayEligible: true },
    },
  },
  {
    id: 'double-twin-crimson-roses',
    name: 'Twin Crimson Rose Pair',
    flowerName: 'Deep Crimson Roses (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 velvet red stems',
    fragrance: 'Velvet red rose',
    vaseLife: '6–7 days',
    tags: ['double', 'roses', 'flowers', 'bestseller'],
    occasions: ["Valentine's Day", 'Anniversary', 'Just Because', 'Birthday'],
    price: 299,
    mrp: 369,
    rating: 4.9,
    reviewCount: 48,
    image: '/src/assets/images/double_red_roses_pair.jpg',
    imageAlt: 'Two velvety deep crimson red roses paired together on soft muted studio backdrop',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Two velvety deep crimson roses paired together with fresh dark foliage — timeless, romantic, and hand-tied for intimate moments.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'double-sunflower-duo',
    name: 'Double Golden Sunflower Pair',
    flowerName: 'Golden Sunflowers (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 bright sunflower stems',
    fragrance: 'Fresh sunlit green',
    vaseLife: '7–9 days',
    tags: ['double', 'sunflowers', 'flowers', 'bestseller'],
    occasions: ['Friendship', 'Birthday', 'Congratulations', 'Just Because'],
    price: 349,
    mrp: 429,
    rating: 4.9,
    reviewCount: 39,
    image: '/src/assets/images/double_sunflower_pair.jpg',
    imageAlt: 'Two bright golden sunflower stems with lush green leaves on crisp white background',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Two sunlit golden sunflowers paired together with lush broad leaves — bright, cheerful, and ready to lift any room.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    colors: ['yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'double-blush-tulip-duo',
    name: 'Twin Pink Tulip Duo',
    flowerName: 'Pink Spring Tulips (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 crisp tulip stems',
    fragrance: 'Light green spring',
    vaseLife: '5–6 days',
    tags: ['double', 'tulips', 'flowers'],
    occasions: ['Anniversary', 'Birthday', 'Thank You', 'Just Because'],
    price: 429,
    mrp: 519,
    rating: 4.9,
    reviewCount: 27,
    image: '/src/assets/images/double_pink_tulips_pair.jpg',
    imageAlt: 'Two pale blush-pink spring tulips with crisp green leaves on clean light plaster backdrop',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Two graceful pale blush-pink spring tulips paired together with fresh arching leaves — minimalist, quiet, and romantic.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'double-hydrangea-duo',
    name: 'Pink & Blue Hydrangea Duo',
    flowerName: 'Blush & Sky Hydrangeas (2 Heads)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 jumbo hydrangea heads',
    fragrance: 'Crisp airy botanical',
    vaseLife: '7–10 days',
    tags: ['double', 'hydrangeas', 'flowers'],
    occasions: ['Housewarming', 'Anniversary', 'Birthday', 'Engagement'],
    price: 679,
    mrp: 799,
    rating: 4.9,
    reviewCount: 22,
    image: '/src/assets/images/double_hydrangea_pair.jpg',
    imageAlt: 'One blush pink hydrangea head and one sky blue hydrangea head paired in a textured clear glass vase',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'One soft blush-pink and one sky-blue hydrangea head paired together in airy botanical harmony — ideal for warm modern homes.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    colors: ['red-pink', 'lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'double-coral-gerbera-duo',
    name: 'Coral & Cream Gerbera Duo',
    flowerName: 'Peach-Coral Gerberas (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 vibrant gerbera stems',
    fragrance: 'Fresh clean petal',
    vaseLife: '7–9 days',
    tags: ['double', 'gerberas', 'daisies', 'flowers'],
    occasions: ['Friendship', 'Birthday', 'Congratulations', 'Get Well Soon'],
    price: 229,
    mrp: 289,
    rating: 4.8,
    reviewCount: 31,
    image: '/src/assets/images/double_gerbera_pair.jpg',
    imageAlt: 'Two soft peach-coral gerbera daisy stems paired against a deep velvet wine studio backdrop',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A luminous editorial pair of soft peach-coral gerbera daisies styled cleanly against a deep wine backdrop.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'double-lotus-pair',
    name: 'Sacred Pink Lotus Duo',
    flowerName: 'Sacred Pink Lotus (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 sacred lotus blooms',
    fragrance: 'Delicate sweet lotus',
    vaseLife: '4–5 days',
    tags: ['double', 'lotus', 'festive', 'flowers'],
    occasions: ['Festivals', 'Housewarming', 'Thank You', 'Wedding'],
    price: 369,
    mrp: 449,
    rating: 5.0,
    reviewCount: 34,
    image: '/src/assets/images/double_pink_lotus_pair.jpg',
    imageAlt: 'Two blooming blush-pink sacred lotus flowers resting among lush green lotus leaves',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A serene pair of blooming blush-pink sacred lotus stems surrounded by fresh green lotus foliage — crafted for Braj celebrations and mindful gifting.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'double-carnation-pair',
    name: 'Pastel Ruffled Carnation Duo',
    flowerName: 'Pink Ruffled Carnations (2 Stems)',
    stemType: 'double',
    category: 'flowers',
    menuSection: 'double-sets',
    sizeLabel: '2 ruffled stems',
    fragrance: 'Light clove-sweet',
    vaseLife: '10–14 days',
    tags: ['double', 'carnations', 'flowers'],
    occasions: ['Friendship', 'Birthday', 'Thank You', 'Just Because'],
    price: 189,
    mrp: 239,
    rating: 4.8,
    reviewCount: 28,
    image: '/src/assets/images/double_carnation_pair.jpg',
    imageAlt: 'Two ruffled pastel pink carnation stems standing upright in a slim pale green glass vase',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Two long-lasting ruffled pastel pink carnations paired together in a slim minimalist silhouette — effortless grace for desks and bedside tables.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },

  // ── 03. SIGNATURE LUXURY BOUQUETS ──────────────────────────────────────────
  {
    id: 'grand-heritage-linen-bouquet',
    name: 'Grand Heritage Linen Bouquet',
    flowerName: 'Roses, Sunflowers, Lilies & Lavender',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '20+ mixed signature stems',
    fragrance: 'Garden rose, lily & lavender',
    vaseLife: '7–9 days',
    tags: ['roses', 'sunflowers', 'lilies', 'lavender', 'daisies', 'flowers', 'bestseller'],
    occasions: ['Anniversary', 'Birthday', 'Wedding', 'Engagement', 'Congratulations'],
    price: 2299,
    mrp: 2699,
    rating: 5.0,
    reviewCount: 44,
    image: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
    imageAlt: 'Abundant hand-tied bouquet of blush and ruby roses, three golden sunflowers, white oriental lilies, lavender spikes, chamomile and eucalyptus in unbleached linen with sage green ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Our studio flagship: blush and ruby garden roses, golden sunflowers, white oriental lilies, French lavender, chamomile, and eucalyptus wrapped in raw unbleached linen.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink', 'yellow', 'white', 'lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'velvet-rose-korean-bouquet',
    name: 'Velvet Rose Korean Pleated Bouquet',
    flowerName: 'Ruby Roses, Blush Peonies & White Lilies',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '16 mixed luxury stems',
    fragrance: 'Rich rose & lily',
    vaseLife: '6–8 days',
    tags: ['roses', 'peonies', 'lilies', 'flowers', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Birthday', 'Wedding', 'Engagement'],
    price: 1699,
    mrp: 1999,
    rating: 5.0,
    reviewCount: 48,
    image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
    imageAlt: 'Ruby garden roses, blush peonies, white lilies, eucalyptus and baby breath in crisp white Korean pleated paper with burgundy bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Ruby garden roses, ruffled blush peonies, white lilies, eucalyptus, and airy baby’s breath wrapped in crisp white Korean pleated paper with a deep velvet rose satin bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'blush-garden-hatbox',
    name: 'Blush Garden Velvet Hatbox',
    flowerName: 'Blush Roses, Cream Peonies & Pink Tulips',
    stemType: 'vase',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '15 stems in keepsake box',
    fragrance: 'Soft garden rose',
    vaseLife: '7–9 days',
    tags: ['roses', 'peonies', 'tulips', 'flowers', 'bestseller'],
    occasions: ['Anniversary', 'Birthday', 'Engagement', 'Wedding'],
    price: 1899,
    mrp: 2249,
    rating: 4.9,
    reviewCount: 37,
    image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
    imageAlt: 'Blush roses, cream peonies and pink parrot tulips arranged in a blush-pink velvet cylindrical hatbox with pearl ivory ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A lush cylindrical blush velvet hatbox filled with blush garden roses, cream peonies, and pink parrot tulips, finished with a pearl ivory satin ribbon.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'royal-wine-cascade',
    name: 'Royal Wine & Orchid Cascade',
    flowerName: 'Crimson Roses, Plum Orchids & Wine Peonies',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '18 dramatic stems',
    fragrance: 'Deep floral spice',
    vaseLife: '7–10 days',
    tags: ['roses', 'orchids', 'peonies', 'flowers'],
    occasions: ['Anniversary', 'Wedding', 'Engagement', 'Congratulations'],
    price: 2199,
    mrp: 2599,
    rating: 4.9,
    reviewCount: 24,
    image: '/src/assets/images/royal_wine_cascade_1798126024856.jpg',
    imageAlt: 'Deep crimson roses, plum velvet orchids, berry wine peonies and olive foliage wrapped in deep burgundy velvet paper with gold satin bow',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Deep crimson roses, plum velvet orchids, berry wine peonies, and Mediterranean olive sprigs cascaded in burgundy velvet paper with a champagne gold bow.',
    sourceLabel: 'Radha Floral & Gifts',
    supportsPersonalisation: true,
    colors: ['red-pink', 'lavender-blue'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'radha-floral-gifts',
        sameDayEligible: false,
        stockNote: 'Atelier couture cascade prepared fresh overnight.',
      },
    },
  },
  {
    id: 'pure-white-dome',
    name: 'Pure White Serenity Dome',
    flowerName: 'Ivory Roses, White Lilies & Pearl Orchids',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '14 ivory stems',
    fragrance: 'Calm white lily',
    vaseLife: '7–9 days',
    tags: ['roses', 'lilies', 'orchids', 'flowers'],
    occasions: ['Wedding', 'Housewarming', 'Thank You', 'Get Well Soon'],
    price: 1599,
    mrp: 1899,
    rating: 4.9,
    reviewCount: 29,
    image: '/src/assets/images/pure_white_dome_1798126025813.jpg',
    imageAlt: 'Symmetrical round dome of pearl ivory roses, white oriental lilies and pearl orchids in crisp white cotton-linen wrap with blush silk bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A classic symmetrical round dome pairing pearl ivory roses, white oriental lilies, and pearl orchids in pure white cotton-linen wrap with a blush silk bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    colors: ['white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'golden-sunshine-spiral',
    name: 'Golden Sunshine Spiral Bouquet',
    flowerName: 'Sunflowers, Chamomile & Ivory Roses',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'signature-bouquets',
    sizeLabel: '12 golden stems',
    fragrance: 'Fresh herbal meadow',
    vaseLife: '6–8 days',
    tags: ['sunflowers', 'daisies', 'roses', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Congratulations', 'Friendship', 'Just Because'],
    price: 1199,
    mrp: 1399,
    rating: 4.9,
    reviewCount: 41,
    image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg',
    imageAlt: 'Golden sunflowers, chamomile daisies, ivory roses, dried wheat and eucalyptus wrapped in natural kraft paper with champagne gold satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Hand-tied in a classic florist spiral with bright sunflowers, chamomile daisies, ivory roses, golden wheat stalks, and fragrant eucalyptus in warm kraft paper.',
    sourceLabel: 'Sunflora Studio Mathura',
    colors: ['yellow', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },

  // ── 04. ROSES & PEONIES ────────────────────────────────────────────────────
  {
    id: 'blush-white-peony-bouquet',
    name: 'Blush & Cloud White Peony Bouquet',
    flowerName: 'Blush & White Peonies',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'roses-romance',
    sizeLabel: '8 lush peony stems',
    fragrance: 'Sweet powdery rose',
    vaseLife: '5–7 days',
    tags: ['peonies', 'flowers', 'bestseller'],
    occasions: ['Anniversary', 'Birthday', 'Wedding', 'Engagement'],
    price: 1749,
    mrp: 2099,
    rating: 5.0,
    reviewCount: 34,
    image: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
    imageAlt: 'Ruffled blush pink and cloud white peonies with eucalyptus wrapped in crisp white pleated linen paper with soft blush satin bow',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Voluminous ruffled blush pink and cloud white peonies framed with fresh silver-dollar eucalyptus in crisp white pleated cotton-linen wrap.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    seasonalNote: 'Rare seasonal peony harvest — confirm daily availability.',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'sunflora-studio-mathura',
        sameDayEligible: false,
        stockNote: 'Chilled peony stems conditioned overnight for peak opening.',
      },
    },
  },
  {
    id: 'heirloom-rose-bunch',
    name: 'Heirloom Ruby Rose Bunch',
    flowerName: 'Ruby Garden Roses',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'roses-romance',
    sizeLabel: '9 garden stems',
    fragrance: 'Classic damask rose',
    vaseLife: '6–8 days',
    tags: ['roses', 'flowers', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Birthday', 'Wedding'],
    price: 899,
    mrp: 1099,
    rating: 4.9,
    reviewCount: 64,
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    imageAlt: 'Heirloom ruby garden roses with eucalyptus wrapped in linen',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Velvety ruby garden roses gathered with fresh silver-dollar eucalyptus and tied in a soft frayed rose-silk ribbon.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'classic-red-rose',
    name: 'Classic Crimson Rose Wrap',
    flowerName: 'Deep Crimson Roses (9 Stems)',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'roses-romance',
    sizeLabel: '9 long stems',
    fragrance: 'Velvet red rose',
    vaseLife: '6–7 days',
    tags: ['roses', 'flowers', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Birthday', 'Wedding'],
    price: 749,
    mrp: 899,
    rating: 4.8,
    reviewCount: 42,
    image: '/src/assets/images/real_bouquet_roses_1798097741790.jpg',
    imageAlt: 'Nine deep crimson red roses wrapped in warm kraft paper tied with a rose-red satin ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Nine fresh-cut deep crimson roses framed in crisp greenery, wrapped in warm kraft paper and finished with a rose-red satin bow.',
    sourceLabel: 'Braj Blossom Florist',
    blendMultiply: true,
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'pink-rose-arrangement',
    name: 'Blush Pink Garden Roses',
    flowerName: 'Blush Pink Garden Roses',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'roses-romance',
    sizeLabel: '8 soft roses',
    fragrance: 'Delicate tea rose',
    vaseLife: '6–8 days',
    tags: ['roses', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Anniversary', 'Thank You', 'Just Because'],
    price: 699,
    mrp: 849,
    rating: 4.8,
    reviewCount: 51,
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    imageAlt: 'Blush pink garden roses wrapped in ivory linen with forest-green ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Soft blush garden roses layered with delicate ferns, wrapped in breathable ivory linen with our signature silk ribbon.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },

  // ── 05. TULIPS, HYDRANGEAS & BLUEBELLS ─────────────────────────────────────
  {
    id: 'hydrangea-cloud-bouquet',
    name: 'Blush & Sky Hydrangea Cloud',
    flowerName: 'Pastel Pink & Sky Blue Hydrangeas',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: '5 jumbo cloud heads',
    fragrance: 'Crisp airy botanical',
    vaseLife: '7–10 days',
    tags: ['hydrangeas', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Anniversary', 'Housewarming', 'Thank You', 'Engagement'],
    price: 1499,
    mrp: 1799,
    rating: 4.9,
    reviewCount: 27,
    image: '/src/assets/images/hydrangea_cloud_bouquet_1798128227584.jpg',
    imageAlt: 'Fluffy pastel blush pink and sky blue hydrangea blooms with baby breath and eucalyptus wrapped in translucent pearl white organza',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Fluffy pastel blush pink and sky blue hydrangea heads nestled in clouds of baby’s breath and eucalyptus, draped in pearl white organza.',
    sourceLabel: 'Sunflora Studio Mathura',
    isSeasonal: true,
    seasonalNote: 'Fresh hydrangea heads hydrated before morning dispatch.',
    colors: ['red-pink', 'lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'parrot-tulip-wrap',
    name: 'Blush Parrot Tulip Wrap',
    flowerName: 'Pink Parrot Tulips (5 Stems)',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: '5 arching stems',
    fragrance: 'Fresh spring petal',
    vaseLife: '5–7 days',
    tags: ['tulips', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Anniversary', 'Thank You', 'Just Because'],
    price: 1099,
    mrp: 1299,
    rating: 4.9,
    reviewCount: 31,
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    imageAlt: 'Five pink parrot tulips in pale blush linen wrap',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Gracefully arching pink parrot tulips that gently open in morning light, finished with a matching blush bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Seasonal bloom — daily availability depends on seller stock.',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'soft-tulip-bouquet',
    name: 'Pink Spring Tulip Bouquet',
    flowerName: 'Pink Spring Tulips (5 Stems)',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: '5 crisp stems',
    fragrance: 'Light green spring',
    vaseLife: '5–6 days',
    tags: ['tulips', 'flowers'],
    occasions: ['Birthday', 'Anniversary', 'Just Because'],
    price: 949,
    mrp: 1149,
    rating: 4.8,
    reviewCount: 23,
    image: '/src/assets/images/real_bouquet_tulips_1798097742181.jpg',
    imageAlt: 'Five crisp pink spring tulips wrapped in dusty blush paper with a rose satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Five crisp pink spring tulips hand-tied in dusty blush wrap with a silk satin bow for minimalist gifting.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Seasonal spring bloom — subject to seller inventory.',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'bluebell-garden-wrap',
    name: 'Morning Bluebell Bouquet',
    flowerName: 'Woodland Bluebells',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: '8 drooping stems',
    fragrance: 'Honeyed woodland',
    vaseLife: '5–6 days',
    tags: ['bluebells', 'flowers'],
    occasions: ['Anniversary', 'Thank You', 'Just Because'],
    price: 799,
    mrp: 949,
    rating: 4.7,
    reviewCount: 19,
    image: '/src/assets/images/natural_bouquet_bluebells_1798103517687.jpg',
    imageAlt: 'Delicate drooping bluebells wrapped in pale blue linen',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Rare drooping bluebells with crisp morning dew stems wrapped in pale blue paper — prepared overnight for best freshness.',
    sourceLabel: 'Radha Floral & Gifts',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Rare seasonal bloom — prepared overnight subject to stock.',
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'radha-floral-gifts',
        sameDayEligible: false,
        stockNote: 'Specialty stem prepared overnight for next-day dispatch.',
      },
    },
  },
  {
    id: 'royal-bluebell-classic',
    name: 'Royal Bluebell Classic Wrap',
    flowerName: 'English Bluebells',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: 'Full bell-stem bunch',
    fragrance: 'Cool woodland sweet',
    vaseLife: '5–7 days',
    tags: ['bluebells', 'flowers'],
    occasions: ['Thank You', 'Birthday', 'Just Because', 'Get Well Soon'],
    price: 849,
    mrp: 999,
    rating: 4.8,
    reviewCount: 22,
    image: '/src/assets/images/real_bouquet_bluebells_1798097744060.jpg',
    imageAlt: 'Fresh blue-violet English bluebell stems wrapped in slate-blue crepe paper with royal blue satin ribbon',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Crisp blue-violet English bluebell spikes wrapped in slate-blue crepe paper and finished with a deep royal blue satin bow.',
    sourceLabel: 'Radha Floral & Gifts',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Specialty cool-climate stem prepared overnight.',
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'radha-floral-gifts', sameDayEligible: false },
    },
  },

  // ── 06. SUNFLOWERS, GERBERAS & DAISIES ─────────────────────────────────────
  {
    id: 'gerbera-coral-bouquet',
    name: 'Coral & Cream Gerbera Bouquet',
    flowerName: 'Coral, Blush & Cream Gerberas',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '12 vibrant stems',
    fragrance: 'Fresh clean petal',
    vaseLife: '7–9 days',
    tags: ['gerberas', 'daisies', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Congratulations', 'Friendship', 'Get Well Soon', 'Just Because'],
    price: 799,
    mrp: 949,
    rating: 4.9,
    reviewCount: 36,
    image: '/src/assets/images/gerbera_coral_bouquet_1798128231542.jpg',
    imageAlt: 'Vibrant coral pink, soft blush and warm cream gerbera daisies with eucalyptus wrapped in off-white linen paper with rose-pink satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Joyful coral pink, soft blush, and warm cream gerbera daisies layered with crisp eucalyptus foliage in breathable off-white linen wrap.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'trio-sunflower-kraft',
    name: 'Trio Sunflower Kraft Wrap',
    flowerName: 'Golden Sunflowers (3 Stems)',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '3 large golden blooms',
    fragrance: 'Fresh sunlit green',
    vaseLife: '7–9 days',
    tags: ['sunflowers', 'flowers', 'bestseller'],
    occasions: ['Friendship', 'Birthday', 'Congratulations', 'Just Because'],
    price: 549,
    mrp: 679,
    rating: 4.9,
    reviewCount: 44,
    image: '/src/assets/images/real_bouquet_sunflowers_1798097743229.jpg',
    imageAlt: 'Three bright golden sunflowers with lush green leaves wrapped in brown kraft paper tied with gold satin ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Three sunlit golden sunflowers with crisp green leaves, tied cleanly in classic brown kraft wrap with a warm gold satin bow.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    colors: ['yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'golden-sunflower-bunch',
    name: 'Golden Sunflower Bunch',
    flowerName: 'Golden Sunflowers & Greens',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '4 large blooms',
    fragrance: 'Warm sunlit green',
    vaseLife: '7–9 days',
    tags: ['sunflowers', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Congratulations', 'Friendship', 'Just Because'],
    price: 749,
    mrp: 899,
    rating: 4.9,
    reviewCount: 52,
    image: '/src/assets/images/natural_bouquet_sunflowers_1798103519326.jpg',
    imageAlt: 'Bright golden sunflowers tied in warm tan kraft wrap',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Bold farm-cut sunflowers balanced with fresh green foliage and tied with a golden silk ribbon.',
    sourceLabel: 'Sunflora Studio Mathura',
    blendMultiply: true,
    colors: ['yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'sunshine-sunflower',
    name: 'Sunflower & Chamomile Wrap',
    flowerName: 'Sunflowers, Chamomile & Eucalyptus',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '5 sunflowers + fillers',
    fragrance: 'Apple-chamomile',
    vaseLife: '6–8 days',
    tags: ['sunflowers', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Congratulations', 'Friendship', 'Get Well Soon', 'Just Because'],
    price: 799,
    mrp: 949,
    rating: 4.9,
    reviewCount: 38,
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    imageAlt: 'Fresh golden sunflower bouquet with chamomile and eucalyptus',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Bright farm-cut sunflowers paired with airy chamomile and silver-dollar eucalyptus in natural brown kraft linen.',
    sourceLabel: 'Sunflora Studio Mathura',
    colors: ['yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'wild-daisy-meadow',
    name: 'Wild Shasta Daisy Bouquet',
    flowerName: 'Shasta Daisies & Chamomile',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '7 meadow stems',
    fragrance: 'Crisp wild grass',
    vaseLife: '6–8 days',
    tags: ['daisies', 'flowers'],
    occasions: ['Friendship', 'Birthday', 'Get Well Soon', 'Just Because'],
    price: 599,
    mrp: 749,
    rating: 4.8,
    reviewCount: 47,
    image: '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
    imageAlt: 'Wild Shasta daisies and chamomile stems wrapped in pale sage paper',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Cheerful Shasta daisies mixed with delicate chamomile and wild meadow grasses for bright, unhurried mornings.',
    sourceLabel: 'Braj Blossom Florist',
    blendMultiply: true,
    colors: ['white', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'fresh-daisy-posie',
    name: 'Chamomile & Shasta Daisy Wrap',
    flowerName: 'White Shasta Daisies (5 Stems)',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '5 crisp white daisies',
    fragrance: 'Soft chamomile',
    vaseLife: '5–7 days',
    tags: ['daisies', 'flowers'],
    occasions: ['Friendship', 'Thank You', 'Just Because'],
    price: 499,
    mrp: 599,
    rating: 4.8,
    reviewCount: 27,
    image: '/src/assets/images/real_bouquet_daisies_1798097743761.jpg',
    imageAlt: 'Five crisp white Shasta daisies with golden centers wrapped in sage green paper with cream satin bow against charcoal studio backdrop',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Five luminous white Shasta daisies wrapped in sage paper with a cream satin ribbon — photographed cleanly against our dark studio slate.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['white', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },

  // ── 07. LILIES, ORCHIDS & LAVENDER ─────────────────────────────────────────
  {
    id: 'pastel-meadow-vase',
    name: 'Pastel Meadow Ceramic Vase',
    flowerName: 'White Tulips, Lavender & Bluebells',
    stemType: 'vase',
    category: 'plants',
    menuSection: 'lilies-orchids',
    sizeLabel: 'Includes cream stoneware vase',
    fragrance: 'Lavender & spring tulip',
    vaseLife: '7–10 days',
    tags: ['tulips', 'lavender', 'bluebells', 'daisies', 'plants', 'flowers'],
    occasions: ['Housewarming', 'Birthday', 'Thank You', 'Get Well Soon', 'Wedding'],
    price: 1599,
    mrp: 1899,
    rating: 4.9,
    reviewCount: 22,
    image: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
    imageAlt: 'Snow white parrot tulips, lavender spikes, bluebells, blush daisies and fern fronds in a matte cream stoneware ceramic vase',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Snow white parrot tulips, fragrant lavender spikes, woodland bluebells, blush daisies, and silk ferns styled ready to display in a reusable matte stoneware vase.',
    sourceLabel: 'Radha Floral & Gifts',
    colors: ['white', 'lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'radha-floral-gifts', sameDayEligible: true },
    },
  },
  {
    id: 'premium-flower-basket',
    name: 'Lilies & Orchid Ceramic Vase',
    flowerName: 'White Oriental Lilies & Purple Orchids',
    stemType: 'vase',
    category: 'plants',
    menuSection: 'lilies-orchids',
    sizeLabel: 'Includes stoneware vase',
    fragrance: 'Sweet oriental lily',
    vaseLife: '8–12 days',
    tags: ['lilies', 'orchids', 'flowers', 'plants', 'bestseller'],
    occasions: ['Wedding', 'Housewarming', 'Congratulations', 'Festivals', 'Thank You', 'Get Well Soon'],
    price: 1149,
    mrp: 1349,
    rating: 4.8,
    reviewCount: 21,
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    imageAlt: 'White oriental lilies and purple orchids in matte ivory ceramic vase',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Fragrant white oriental lilies and deep plum orchids arranged in a reusable matte stoneware vase with fresh foliage.',
    sourceLabel: 'Radha Floral & Gifts',
    colors: ['white', 'lavender-blue'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'radha-floral-gifts',
        sameDayEligible: false,
        stockNote: 'Custom stoneware vase prepared overnight for next-day dispatch.',
      },
    },
  },
  {
    id: 'french-lavender-bundle',
    name: 'Fragrant Lavender Bundle',
    flowerName: 'French Lavender Spikes',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'lilies-orchids',
    sizeLabel: 'Tall stem bunch',
    fragrance: 'Pure French lavender',
    vaseLife: '10+ days (dries nicely)',
    tags: ['lavender', 'flowers'],
    occasions: ['Thank You', 'Get Well Soon', 'Just Because', 'Festivals'],
    price: 649,
    mrp: 799,
    rating: 4.8,
    reviewCount: 28,
    image: '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
    imageAlt: 'Tall fragrant lavender stems tied with a muted violet ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Soothing lavender stems hand-wrapped in soft lilac linen — naturally fragrant fresh and lovely even when dried.',
    sourceLabel: 'Vrindavan Petal Studio',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Seasonal stem — check daily availability before ordering.',
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'lavender-serenity-bunch',
    name: 'Royal Violet Lavender Wrap',
    flowerName: 'English Lavender Bundle',
    stemType: 'bouquet',
    category: 'plants',
    menuSection: 'lilies-orchids',
    sizeLabel: 'Aromatic tall stems',
    fragrance: 'Herbal violet mist',
    vaseLife: '10+ days (dries nicely)',
    tags: ['lavender', 'flowers', 'plants'],
    occasions: ['Get Well Soon', 'Housewarming', 'Thank You', 'Just Because'],
    price: 599,
    mrp: 729,
    rating: 4.8,
    reviewCount: 16,
    image: '/src/assets/images/real_bouquet_lavender_1798097743666.jpg',
    imageAlt: 'Lush purple English lavender stems wrapped in lilac paper with royal violet satin bow',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Full bundle of aromatic violet English lavender tied neatly in lilac wrap with a rich satin bow — dries beautifully as room decor.',
    sourceLabel: 'Vrindavan Petal Studio',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Seasonal lavender bunch — availability varies weekly.',
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },

  // ── 08. LOTUS, MARIGOLD & CARNATIONS ───────────────────────────────────────
  {
    id: 'lotus-marigold-festive',
    name: 'Sacred Lotus, Marigold & Jasmine',
    flowerName: 'Pink Lotus, Marigold & Mogra Jasmine',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'festive-carnations',
    sizeLabel: 'Festive hand-tied bouquet',
    fragrance: 'Sweet mogra & lotus',
    vaseLife: '4–6 days',
    tags: ['lotus', 'marigold', 'jasmine', 'festive', 'flowers', 'bestseller'],
    occasions: ['Festivals', 'Housewarming', 'Wedding', 'Thank You', 'Congratulations'],
    price: 899,
    mrp: 1099,
    rating: 5.0,
    reviewCount: 39,
    image: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
    imageAlt: 'Modern Indian festive bouquet of pink sacred lotus buds, saffron and golden marigold blooms, white jasmine strands and green mango leaves wrapped in ivory cotton paper with champagne gold silk ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A serene Braj-inspired festive wrap featuring pink sacred lotus buds, saffron & golden marigold blooms, fragrant white jasmine strands, and fresh mango leaves.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['red-pink', 'yellow', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'carnation-pastel-bouquet',
    name: 'Pastel Ruffled Carnation Wrap',
    flowerName: 'Rose, Peach & Ivory Carnations',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'festive-carnations',
    sizeLabel: '14 ruffled stems',
    fragrance: 'Light clove-sweet',
    vaseLife: '10–14 days',
    tags: ['carnations', 'flowers', 'bestseller'],
    occasions: ['Birthday', 'Thank You', 'Friendship', 'Get Well Soon', 'Just Because'],
    price: 849,
    mrp: 1049,
    rating: 4.9,
    reviewCount: 32,
    image: '/src/assets/images/carnation_pastel_bouquet_1798128229755.jpg',
    imageAlt: 'Ruffled pastel rose-pink, peach cream and ivory carnations with baby breath and olive leaves in layered blush-white Korean paper tied with thin burgundy silk ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Long-lasting ruffled carnations in rose pink, peach cream, and ivory paired with airy baby’s breath and olive leaves in layered blush Korean paper.',
    sourceLabel: 'Braj Blossom Florist',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'braj-blossom-florist', sameDayEligible: true },
    },
  },
  {
    id: 'pink-lotus-bud-wrap',
    name: 'Pink Lotus Bud Bouquet',
    flowerName: 'Sacred Pink Lotus Buds',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'festive-carnations',
    sizeLabel: 'Hand-wrapped festive lotus bunch',
    fragrance: 'Subtle sweet lotus',
    vaseLife: '4–6 days',
    tags: ['lotus', 'festive', 'flowers', 'bestseller'],
    occasions: ['Festivals', 'Housewarming', 'Wedding', 'Thank You'],
    price: 749,
    mrp: 899,
    rating: 4.9,
    reviewCount: 26,
    image: '/src/assets/images/pink_lotus_bud_bouquet.jpg',
    imageAlt: 'Hand-wrapped bouquet of rich pink sacred lotus buds in warm tan and sage paper',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A striking Braj-inspired bundle of closed deep-pink sacred lotus buds wrapped cleanly in sage and kraft paper — crafted for prayers and serene celebrations.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },
  {
    id: 'white-lotus-serenity-bouquet',
    name: 'White Sacred Lotus & Baby’s Breath',
    flowerName: 'White Lotus Blooms & Baby’s Breath',
    stemType: 'bouquet',
    category: 'flowers',
    menuSection: 'festive-carnations',
    sizeLabel: 'White lotus & eucalyptus bunch',
    fragrance: 'Calm sacred floral',
    vaseLife: '4–6 days',
    tags: ['lotus', 'festive', 'flowers'],
    occasions: ['Festivals', 'Wedding', 'Housewarming', 'Get Well Soon'],
    price: 799,
    mrp: 949,
    rating: 5.0,
    reviewCount: 21,
    image: '/src/assets/images/white_lotus_bouquet.jpg',
    imageAlt: 'Pure white sacred lotus blooms paired with delicate baby breath and silver eucalyptus on soft ivory linen',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'Pure white folded lotus blooms paired with airy baby’s breath and silver eucalyptus — a peaceful tribute for temples, weddings, and quiet homes.',
    sourceLabel: 'Vrindavan Petal Studio',
    colors: ['white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: false },
    },
  },
  {
    id: 'ivory-rose-carnations-vase',
    name: 'Ivory & Dusty Rose Carnation Vase',
    flowerName: 'Ivory & Dusty Rose Carnations',
    stemType: 'vase',
    category: 'flowers',
    menuSection: 'festive-carnations',
    sizeLabel: 'Mixed ruffled stems in glass vase',
    fragrance: 'Light clove-sweet',
    vaseLife: '10–14 days',
    tags: ['carnations', 'vases', 'flowers'],
    occasions: ['Housewarming', 'Birthday', 'Thank You', 'Just Because'],
    price: 949,
    mrp: 1149,
    rating: 4.9,
    reviewCount: 19,
    image: '/src/assets/images/ivory_rose_carnations_vase.jpg',
    imageAlt: 'Warm ivory, champagne and dusty rose carnations arranged in a clear glass vase in morning sunlight',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A sunlit arrangement of creamy ivory, champagne, and dusty rose ruffled carnations styled ready-to-display in a clear glass vase.',
    sourceLabel: 'Radha Floral & Gifts',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'radha-floral-gifts', sameDayEligible: true },
    },
  },

  // ── 09. INDOOR PLANTS & PLANTERS ───────────────────────────────────────────
  {
    id: 'indoor-green-living-set',
    name: 'Green Living Ceramic Plant Set',
    flowerName: 'Pothos, Peace Lily, Fiddle Fig & Succulents',
    stemType: 'plant',
    category: 'plants',
    menuSection: 'plants-vases',
    sizeLabel: 'Set of potted living plants',
    fragrance: 'Fresh botanical air',
    vaseLife: 'Long-living indoor plants',
    tags: ['plants', 'vases', 'housewarming', 'bestseller'],
    occasions: ['Housewarming', 'Congratulations', 'Thank You', 'Festivals', 'Birthday'],
    price: 1699,
    mrp: 1999,
    rating: 4.9,
    reviewCount: 28,
    image: '/src/assets/images/sunflora_green_living_1798115308061.jpg',
    imageAlt: 'Indoor living plant collection featuring trailing pothos, fiddle-leaf fig, white peace lily and succulents in matte ceramic and terracotta planters',
    deliveryText: 'Scheduled next-day slot in Mathura',
    description:
      'A curated indoor greenery collection featuring trailing pothos, compact white peace lily, young fiddle-leaf fig, and sculptural succulents in terracotta & ceramic planters.',
    sourceLabel: 'Radha Floral & Gifts',
    colors: ['white'],
    cityAvailability: {
      mathura: {
        available: true,
        sellerId: 'radha-floral-gifts',
        sameDayEligible: false,
        stockNote: 'Potted carefully with moisture shield for safe delivery.',
      },
    },
  },

  // ── 10. CHOCOLATES, CANDLES & GIFTS ────────────────────────────────────────
  {
    id: 'chocolate-celebration-box',
    name: 'Dark Truffle Gift Box',
    flowerName: 'Eggless Dark Cocoa Truffles',
    stemType: 'gift',
    category: 'gifts',
    menuSection: 'gifts-hampers',
    sizeLabel: '16 truffles + 3 bars',
    fragrance: 'Single-origin dark cocoa',
    tags: ['gifts', 'chocolates', 'bestseller'],
    occasions: ['Birthday', 'Thank You', 'Festivals', 'Congratulations'],
    price: 499,
    mrp: 599,
    rating: 4.7,
    reviewCount: 29,
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    imageAlt: 'Luxury ivory chocolate hamper box with dark cocoa truffles and gold-foil bars',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Small-batch eggless dark cocoa truffles and gold-foil craft chocolate bars nestled in an heirloom ivory box.',
    sourceLabel: 'Yamuna Gift House',
    supportsPersonalisation: true,
    colors: ['white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'yamuna-gift-house', sameDayEligible: true },
    },
  },
  {
    id: 'gold-hazelnut-box',
    name: 'Gold Hazelnut Keepsake Box',
    flowerName: 'Gold-Foil Hazelnut Pralines',
    stemType: 'gift',
    category: 'gifts',
    menuSection: 'gifts-hampers',
    sizeLabel: 'Luxury gold-foil box',
    fragrance: 'Roasted hazelnut & cocoa',
    tags: ['gifts', 'chocolates', 'bestseller'],
    occasions: ['Festivals', 'Birthday', 'Anniversary', 'Congratulations'],
    price: 649,
    mrp: 799,
    rating: 4.9,
    reviewCount: 26,
    image: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg',
    imageAlt: 'Open ivory and gold keepsake box filled with gold-foil hazelnut chocolates tied with crimson velvet ribbon',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Crisp gold-foil hazelnut praline chocolates presented inside an ivory-and-gold keepsake box tied with a deep crimson velvet ribbon.',
    sourceLabel: 'Yamuna Gift House',
    supportsPersonalisation: true,
    colors: ['yellow', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'yamuna-gift-house', sameDayEligible: true },
    },
  },
  {
    id: 'damask-rose-soy-candle',
    name: 'Damask Rose Soy Candle',
    flowerName: 'Damask Rose Wax Vessel',
    stemType: 'gift',
    category: 'gifts',
    menuSection: 'gifts-hampers',
    sizeLabel: '220g ceramic jar · 45 hr burn',
    fragrance: 'Damask rose & vanilla musk',
    tags: ['gifts', 'candles', 'personalised'],
    occasions: ['Birthday', 'Housewarming', 'Thank You', 'Anniversary', 'Just Because'],
    price: 599,
    mrp: 749,
    rating: 4.9,
    reviewCount: 21,
    image: '/src/assets/images/rose_soy_candle_1798126042138.jpg',
    imageAlt: 'Hand-poured damask rose soy candle in a matte blush-white ceramic jar beside a fresh rosebud on travertine stone',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Hand-poured natural soy wax candle scented with pure damask rose petals and soft white musk, housed in a minimalist blush-white ceramic vessel.',
    sourceLabel: 'Sunflora Studio Mathura',
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },

  // ── 11. FLOWERS + GIFT COMBOS ──────────────────────────────────────────────
  {
    id: 'rose-chocolate-combo',
    name: 'Red Roses & Dark Truffle Combo',
    flowerName: '12 Ruby Roses + Dark Truffle Box',
    stemType: 'combo',
    category: 'combos',
    menuSection: 'combos',
    sizeLabel: '12 ruby roses + 16 truffles',
    fragrance: 'Damask rose & cocoa',
    vaseLife: '6–8 days',
    tags: ['combos', 'roses', 'chocolates', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Engagement', 'Birthday'],
    price: 1299,
    mrp: 1599,
    rating: 5.0,
    reviewCount: 53,
    image: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
    imageAlt: 'Fresh bouquet of 12 deep ruby red garden roses wrapped in white linen with burgundy bow placed right beside an open ivory box of dark cocoa truffles',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Twelve velvety deep ruby garden roses wrapped in crisp white linen paired side by side with our open ivory box of eggless dark cocoa truffles.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['red-pink', 'white'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'elegant-gift-hamper',
    name: 'Sunflora Signature Hamper',
    flowerName: 'Sunflowers, Blush Roses & Gift Box',
    stemType: 'combo',
    category: 'combos',
    menuSection: 'combos',
    sizeLabel: 'Bouquet + ivory gift box',
    fragrance: 'Garden rose & sunflower',
    vaseLife: '6–8 days',
    tags: ['combos', 'gifts', 'sunflowers', 'roses', 'personalised', 'bestseller'],
    occasions: ['Wedding', 'Engagement', 'Anniversary', 'Festivals', 'Congratulations', 'Birthday'],
    price: 1499,
    mrp: 1799,
    rating: 4.9,
    reviewCount: 33,
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    imageAlt: 'Sunflower and blush rose bouquet beside an ivory gold-ribboned gift hamper',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Our flagship pairing combining golden sunflowers, blush garden roses, artisan treats, and a wax-sealed greeting card.',
    sourceLabel: 'Sunflora Studio Mathura',
    supportsPersonalisation: true,
    colors: ['yellow', 'red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'sunflora-studio-mathura', sameDayEligible: true },
    },
  },
  {
    id: 'teddy-bear-gift',
    name: 'Red Roses, Teddy & Gift Box',
    flowerName: 'Crimson Roses + Plush Teddy & Box',
    stemType: 'combo',
    category: 'combos',
    menuSection: 'combos',
    sizeLabel: 'Rose bunch + 10-inch plush + box',
    fragrance: 'Fresh red rose',
    vaseLife: '6–7 days',
    tags: ['combos', 'roses', 'gifts', 'soft-toys', 'bestseller'],
    occasions: ['Birthday', "Valentine's Day", 'Engagement', 'Friendship', 'Get Well Soon'],
    price: 1399,
    mrp: 1699,
    rating: 4.8,
    reviewCount: 28,
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    imageAlt: 'Fresh red rose bouquet, soft cream plush teddy bear and gold-ribboned gift box combo',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'A classic celebration trio pairing crimson roses with a cuddly 10-inch cream plush keepsake teddy and a gold-ribboned gift box.',
    sourceLabel: 'Yamuna Gift House',
    colors: ['white', 'red-pink'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'yamuna-gift-house', sameDayEligible: true },
    },
  },
];

export const OCCASIONS_LIST = [
  { id: 'birthday', label: 'Birthday', note: 'Single stems, bouquets & hampers', starting: '₹149' },
  { id: 'anniversary', label: 'Anniversary', note: 'Rose duos, peonies & combos', starting: '₹349' },
  { id: 'valentines-day', label: "Valentine's Day", note: 'Crimson roses, duos & teddy', starting: '₹149' },
  { id: 'wedding', label: 'Wedding', note: 'Luxury cascades, domes & vases', starting: '₹1,149' },
  { id: 'engagement', label: 'Engagement', note: 'Pastel wraps, peonies & hampers', starting: '₹549' },
  { id: 'congratulations', label: 'Congratulations', note: 'Sunflowers & gift boxes', starting: '₹179' },
  { id: 'thank-you', label: 'Thank You', note: 'Single blooms, truffles & stems', starting: '₹149' },
  { id: 'friendship', label: 'Friendship', note: 'Cheerful sunny stems & daisies', starting: '₹179' },
  { id: 'get-well-soon', label: 'Get Well Soon', note: 'Gentle calm lilies & lavender', starting: '₹599' },
  { id: 'housewarming', label: 'Housewarming', note: 'Ceramic vases & indoor plants', starting: '₹599' },
  { id: 'festivals', label: 'Festivals', note: 'Lotus, marigold & hampers', starting: '₹199' },
  { id: 'just-because', label: 'Just Because', note: 'Single stems & little surprises', starting: '₹149' },
];

export const FAQS_LIST = [
  {
    q: 'How do I place an order on SUNFLORA?',
    a: 'Open the Flower Shop, pick single stems, double sets, full bouquets, plants, or gift combos, open your bag, and continue to our 4-step Checkout Slide to enter your delivery address, choose a time slot, and pay via UPI, Card, Netbanking, or Cash on Delivery.',
  },
  {
    q: 'Which payment methods are accepted?',
    a: 'SUNFLORA supports Cash on Delivery (zero extra fee) immediately across eligible Mathura zones, plus online payments via UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, Netbanking, and Wallets processed securely through Razorpay once live keys are configured.',
  },
  {
    q: 'Where does SUNFLORA deliver and is same-day guaranteed?',
    a: 'Our launch coverage includes Mathura, Uttar Pradesh zones 281001, 281003, 281004, 281121, 281006, and 281201. Same-day delivery is offered only where both the zone and product are eligible before daily cutoff; specialty vases and outskirt zones use next-day slots.',
  },
  {
    q: 'Can I customise bouquets or add a personal note?',
    a: 'Yes. Use Make a Bunch to choose flower stems, colours, quantity, bouquet size, wrapping paper, ribbon, and a handwritten cotton greeting card message.',
  },
  {
    q: 'What is your seasonal availability, cancellation, and refund policy?',
    a: 'Tulips, lavender, and bluebells are seasonal blooms subject to daily seller inventory. Unfulfilled or pre-preparation orders can be cancelled or modified directly from your account; prepaid orders trigger Razorpay refund tracking automatically.',
  },
];

export const ORDER_STAGES = [
  'Order Placed',
  'Payment Confirmed',
  'Order Accepted',
  'Preparing Your Flowers',
  'Ready for Dispatch',
  'Out for Delivery',
  'Delivered',
] as const;

export type PaymentMethod = 'cod' | 'upi' | 'card' | 'netbanking' | 'razorpay';
export type PaymentStatus = 'cod_pending' | 'pending' | 'paid' | 'failed' | 'refunded';

export interface ShippingAddressSnapshot {
  fullName: string;
  phone: string;
  email?: string;
  flat: string;
  street: string;
  landmark?: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  addressType?: 'Home' | 'Work' | 'Other';
}

export interface OrderRecord {
  orderId: string;
  placedAt: string;
  city: string;
  pincode: string;
  area: string;
  deliveryDate: string;
  deliverySlot: string;
  recipientName: string;
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: ShippingAddressSnapshot;
  items: CartItem[];
  couponCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod?: PaymentMethod;
  paymentProvider?: 'cod' | 'razorpay';
  paymentStatus?: PaymentStatus;
  orderStatus?:
    | 'placed'
    | 'confirmed'
    | 'preparing'
    | 'ready'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  stageIndex: number;
  cancelled?: boolean;
}

/** Alias kept for backward compatibility across existing imports */
export type DemoOrderRecord = OrderRecord;

export interface ComboShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  imageAlt: string;
  productId: string;
}

export const COMBO_ITEMS: ComboShowcaseItem[] = [
  {
    id: 'combo-rose-choc',
    title: 'Red Roses + Dark Truffles',
    subtitle: '12 ruby garden roses & open ivory truffle box',
    price: 1299,
    image: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
    imageAlt: 'Deep ruby red rose bouquet placed beside an open ivory box of dark cocoa truffles',
    productId: 'rose-chocolate-combo',
  },
  {
    id: 'combo-rose-teddy',
    title: 'Red Roses + Teddy Bear',
    subtitle: 'Crimson rose bunch, plush teddy & gold gift box',
    price: 1399,
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    imageAlt: 'Fresh red roses paired with a cream plush teddy bear and gold-ribboned gift box',
    productId: 'teddy-bear-gift',
  },
  {
    id: 'combo-flowers-card',
    title: 'Blush Roses + Note Card',
    subtitle: 'Handwritten cotton card included free with blooms',
    price: 699,
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    imageAlt: 'Pink garden roses with complimentary greeting card',
    productId: 'pink-rose-arrangement',
  },
  {
    id: 'combo-flowers-hamper',
    title: 'Sunflowers + Gift Hamper',
    subtitle: 'Sunflowers, blush roses & gold keepsake box',
    price: 1499,
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    imageAlt: 'Sunflower bouquet and wrapped ivory gift hamper',
    productId: 'elegant-gift-hamper',
  },
  {
    id: 'combo-hazelnut-candle',
    title: 'Gold Hazelnut Box',
    subtitle: 'Roasted praline chocolates in velvet-tied keepsake box',
    price: 649,
    image: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg',
    imageAlt: 'Open ivory and gold keepsake box filled with gold-foil hazelnut chocolates',
    productId: 'gold-hazelnut-box',
  },
];

export const PERSONALISED_ITEMS = [
  { id: 'mugs', name: 'Personalised Mugs', note: 'Custom name or short message printed cleanly', price: 349 },
  { id: 'frames', name: 'Photo Frames', note: 'Warm wooden & ivory frames for shared memories', price: 549 },
  { id: 'cushions', name: 'Custom Cushions', note: 'Soft cotton cushions with subtle custom text', price: 499 },
  { id: 'name-gifts', name: 'Name Gifts', note: 'Engraved keepsakes & ribbon tags', price: 599 },
  { id: 'greeting-cards', name: 'Greeting Cards', note: 'Handwritten textured cotton note cards', price: 99 },
  { id: 'custom-boxes', name: 'Custom Gift Boxes', note: 'Curate chocolates, cards & blooms together', price: 999 },
];

export const SEASONAL_COLLECTIONS = [
  {
    id: 'sunflower-collection',
    tab: 'Sunflower Collection',
    title: 'Golden Sunflowers for Bright Days',
    copy: 'Fresh-cut sunflowers gathered with chamomile and eucalyptus — our warmest seasonal edit for Mathura homes.',
    priceLine: 'Starting ₹799 · Hand-tied daily',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    filter: 'sunflowers',
  },
  {
    id: 'spring-blooms',
    tab: 'Fresh Spring Blooms',
    title: 'Pastel Tulips & Garden Roses',
    copy: 'Soft blush tones wrapped in breathable linen paper for unhurried weekend gifting.',
    priceLine: 'Starting ₹699 · Morning cut stems',
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    filter: 'roses',
  },
  {
    id: 'birthday-special',
    tab: 'Birthday Special',
    title: 'Surprises That Make the Day',
    copy: 'Pair fresh flowers with eggless truffle hampers and a personal handwritten card.',
    priceLine: 'Starting ₹499 · Same-day eligible',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    filter: 'combos',
  },
  {
    id: 'anniversary-collection',
    tab: 'Anniversary Collection',
    title: 'Timeless Roses & Keepsakes',
    copy: 'Refined arrangements crafted with crimson roses, white lilies, and silk ribbons.',
    priceLine: 'Starting ₹749 · Free greeting card',
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    filter: 'combos',
  },
  {
    id: 'festive-gifting',
    tab: 'Festive Gifting',
    title: 'Curated Boxes for Shared Moments',
    copy: 'Warm ivory keepsake hampers filled with craft chocolates and seasonal botanicals.',
    priceLine: 'Starting ₹499 · Bulk orders welcome',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    filter: 'gifts',
  },
];

export const HOW_IT_WORKS_STEPS = [
  { num: '01', title: 'Discover', desc: 'Explore fresh flowers, thoughtful gifts and curated combos across Mathura.' },
  { num: '02', title: 'Choose', desc: 'Select your favourite bouquet size, hamper pairing or seasonal arrangement.' },
  { num: '03', title: 'Personalise', desc: 'Add a personal card message, preferred wrapping or custom name detail.' },
  { num: '04', title: 'Deliver', desc: 'Send happiness carefully packed to your loved one’s doorstep.' },
];

export const WHY_CHOOSE_ITEMS = [
  { title: 'Fresh Flower Selection', desc: 'Morning-cut blooms sourced from Sunflora Studio Mathura and local Braj florists.' },
  { title: 'Thoughtfully Packed Gifts', desc: 'Breathable linen wraps, satin ribbons and protective upright delivery sleeves.' },
  { title: 'Secure Online Payments', desc: 'UPI, Credit/Debit Cards, Netbanking & Cash on Delivery with server-side signature verification.' },
  { title: 'Convenient Delivery Scheduling', desc: 'Same-day delivery only in operationally eligible Mathura zones plus next-day slots.' },
  { title: 'Personalised Gift Options', desc: 'Include handwritten cotton cards, custom wrapping and thoughtful add-ons.' },
  { title: 'Customer Support', desc: 'Responsive local support from 8 AM to 8 PM IST for orders and gifting advice.' },
];

export const SAMPLE_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Ananya',
    area: 'Krishna Nagar, Mathura',
    product: 'Sunshine Sunflower Bouquet',
    rating: 5,
    date: 'Mathura · Dec 2026',
    text: 'The sunflowers looked freshly picked and the linen wrapping felt far nicer than regular plastic bouquets.',
  },
  {
    id: 'rev-2',
    name: 'Rohan',
    area: 'Civil Lines, Mathura',
    product: 'Rose & Chocolate Combo',
    rating: 5,
    date: 'Mathura · Dec 2026',
    text: 'Simple ordering flow and the handwritten note card made my anniversary surprise feel genuinely personal.',
  },
  {
    id: 'rev-3',
    name: 'Priya',
    area: 'Dampier Nagar, Mathura',
    product: 'Pink Rose Arrangement',
    rating: 5,
    date: 'Mathura · Nov 2026',
    text: 'Delivered neatly on time. Every rose stayed crisp and fragrant for almost a full week on my desk.',
  },
];

export interface BlogArticle {
  id: string;
  title: string;
  subtitle?: string;
  readTime: string;
  category: string;
  excerpt: string;
  image: string;
  highlights?: Array<{ label: string; value: string }>;
  content: string[];
  steps?: Array<{ num: string; title: string; detail: string; tip?: string }>;
  flowerTips?: Array<{ name: string; life: string; tip: string }>;
  mistakes?: Array<{ avoid: string; instead: string }>;
  proRecipe?: { title: string; ingredients: string[]; note: string };
  closingQuote?: string;
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'flower-care',
    title: 'Flower Care: Keep Bouquets Fresh Longer',
    subtitle: 'Our Mathura studio’s complete day-by-day ritual to double the vase life of hand-tied blooms — even in warm Indian afternoons.',
    readTime: '4 min read',
    category: 'Flower Care Guide',
    excerpt: 'Diagonally trimmed stems, cool clean water, smart placement, and simple kitchen care that keeps bouquets crisp for 7–10 days.',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    highlights: [
      { label: 'Expected Vase Life', value: '7–10 Days' },
      { label: 'Water Refresh', value: 'Every 48 Hours' },
      { label: 'Ideal Room Temp', value: '18°C – 24°C' },
    ],
    content: [
      'Every SUNFLORA bouquet is conditioned at 5 AM before delivery — yet the first ten minutes after it reaches your hands decide whether your blooms fade in three days or stay crisp for over a week.',
      'Follow this simple five-step studio ritual once your arrangement arrives. No expensive florist tools required — just clean scissors, fresh water, and a calm shaded corner.',
    ],
    steps: [
      {
        num: '01',
        title: 'Clean the Vase Thoroughly',
        detail: 'Wash your vase with mild dish soap and rinse completely before filling it two-thirds full with cool, filtered water.',
        tip: 'Bacteria from an unwashed vase blocks stems within hours — if it isn’t clean enough to drink from, wash it again.',
      },
      {
        num: '02',
        title: 'Trim 1–2 cm Diagonally',
        detail: 'Using sharp, clean shears (or a knife, never blunt scissors that crush the stem), cut 1–2 cm off every stem at a 45° angle right before placing it in water.',
        tip: 'Re-trim 1 cm every 2 days whenever you change the water so stems keep drinking freely.',
      },
      {
        num: '03',
        title: 'Strip All Lower Leaves',
        detail: 'Gently remove any leaves, thorns, or stray petals that would sit below the waterline. Submerged foliage decays fast and turns water cloudy.',
        tip: 'For roses, leave the upper guard petals intact — they protect the inner bloom while it opens.',
      },
      {
        num: '04',
        title: 'Choose Cool, Indirect Light',
        detail: 'Place your vase in bright, indirect daylight — away from harsh midday sun, direct ceiling fan airflow, AC vents, and ripening fruit bowls.',
        tip: 'Bananas, apples, and tomatoes release ethylene gas, which silently ages petals twice as fast.',
      },
      {
        num: '05',
        title: 'Refresh Water & Prune Spent Blooms',
        detail: 'Dump old water every 48 hours, rinse the vase, add cool water, and lift out any wilted single bloom so the rest stay vibrant.',
        tip: 'If a rose droops slightly, wrap it loosely in damp newspaper and rest the freshly cut stem in deep cool water for 2 hours to revive.',
      },
    ],
    flowerTips: [
      {
        name: 'Garden & Crimson Roses',
        life: '6–8 days',
        tip: 'Keep water cool and remove outer papery guard petals only after buds begin opening.',
      },
      {
        name: 'Golden Sunflowers',
        life: '7–9 days',
        tip: 'Heavy drinkers — check water level daily and swap water every 24–48 hours.',
      },
      {
        name: 'Oriental & Asiatic Lilies',
        life: '8–12 days',
        tip: 'Gently pluck orange pollen anthers once open to prevent stains and extend bloom life.',
      },
      {
        name: 'Blush Peonies',
        life: '5–7 days',
        tip: 'Cool rooms slow opening for longer enjoyment; lukewarm water helps tight buds open faster.',
      },
      {
        name: 'Parrot & Spring Tulips',
        life: '5–7 days',
        tip: 'Use shallow cool water — tulips keep growing and gently curve toward morning light.',
      },
      {
        name: 'Sacred Pink Lotus',
        life: '4–5 days',
        tip: 'Trim stems under water and mist outer petals lightly in warm Braj afternoons.',
      },
    ],
    proRecipe: {
      title: 'Natural Kitchen Flower Food (1 Litre Vase)',
      ingredients: [
        '1 teaspoon sugar — feeds opening buds',
        '1 teaspoon white vinegar or fresh lemon juice — keeps water clear',
        '2 drops mild clear bleach (optional) — slows bacterial buildup',
      ],
      note: 'Stir into cool filtered water every time you refresh your vase. Never add coins or crushed aspirin — balanced sugar and gentle acidity work far better.',
    },
    mistakes: [
      {
        avoid: 'Direct midday sun or right beneath a ceiling fan',
        instead: 'Bright indirect corner with still, cool room air',
      },
      {
        avoid: 'Crushing woody stems with blunt kitchen scissors',
        instead: 'One crisp 45° diagonal cut with clean sharp shears',
      },
      {
        avoid: 'Topping up cloudy old water without rinsing',
        instead: 'Empty, rinse vase & refill fresh cool water every 48 hrs',
      },
      {
        avoid: 'Placing blooms next to apples, bananas or mangoes',
        instead: 'Keep arrangements at least 1–2 metres away from fruit bowls',
      },
    ],
    closingQuote: 'Treat fresh blooms like guests in your home — cool water, gentle light, and a quiet moment of attention every second morning.',
  },
  {
    id: 'rose-colour-guide',
    title: 'Rose Colour Guide for Every Gesture',
    subtitle: 'Decode ruby crimson, soft blush, pearl ivory, and champagne tones before you choose your next bunch.',
    readTime: '3 min read',
    category: 'Rose Colour Guide',
    excerpt: 'Choosing between ruby crimson, blush pink, and soft ivory garden roses.',
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    highlights: [
      { label: 'Most Romantic', value: 'Ruby Crimson' },
      { label: 'Most Versatile', value: 'Blush Garden' },
      { label: 'Ceremonial Calm', value: 'Pearl Ivory' },
    ],
    content: [
      'Deep crimson and heirloom ruby roses express timeless devotion — ideal for anniversaries, milestone evenings, and moments when you want the flowers to carry full emotion.',
      'Blush pink garden roses convey warmth, gratitude, and gentle affection — equally fitting for birthdays, thank-you gestures, and thoughtful surprise visits.',
      'Cream and ivory roses bring serene restraint to weddings, housewarmings, and minimalist interiors where texture and fragrance speak softly.',
    ],
    flowerTips: [
      { name: 'Crimson / Ruby', life: '6–8 days', tip: 'Pair with eucalyptus and dark burgundy ribbon for classic romance.' },
      { name: 'Blush Pink', life: '6–8 days', tip: 'Softens beautifully beside white peonies and cream linen wrap.' },
      { name: 'Pearl Ivory', life: '6–8 days', tip: 'Effortless in stoneware vases for weddings and calm workspaces.' },
    ],
    closingQuote: 'When in doubt, pair two contrasting roses — crimson beside ivory says both passion and peace.',
  },
  {
    id: 'choosing-right-bouquet',
    title: 'Choosing the Right Bouquet',
    subtitle: 'Match flower silhouette, stem count, wrap texture, and note card to the person receiving it.',
    readTime: '3 min read',
    category: 'Bouquet Guide',
    excerpt: 'Match silhouette, stem count, and wrapping paper to the moment.',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    highlights: [
      { label: 'Everyday Gesture', value: '1–2 Stems' },
      { label: 'Celebration Pick', value: '9–16 Stems' },
      { label: 'Grand Statement', value: '18–20+ Stems' },
    ],
    content: [
      'Start with the mood: bright golden sunflowers lift joyful milestones and congratulations, while lavender, chamomile, and Shasta daisies bring unhurried comfort.',
      'Choose hand-tied linen wraps for effortless personal gifting, and reusable stoneware vase arrangements when sending to offices or homes where a vase may not be handy.',
      'Even a single wrapped crimson rose or golden sunflower feels deeply intentional when paired with a concise handwritten cotton card.',
    ],
    steps: [
      { num: '01', title: 'Read the Occasion Mood', detail: 'Celebratory moments love warm gold and coral; intimate moments favour velvet wine, blush, and ivory.' },
      { num: '02', title: 'Match Format to Space', detail: 'Desk or hostel room? Pick a single stem or compact duo. Living room centerpiece? Choose a stoneware vase or velvet hatbox.' },
      { num: '03', title: 'Finish with Honest Words', detail: 'Two sincere sentences on our cotton note card outlast every loud wrapper or discount tag.' },
    ],
    closingQuote: 'Size never measures thoughtfulness — proportion, freshness, and your handwritten words do.',
  },
  {
    id: 'seasonal-flower-guide',
    title: 'Seasonal Flower Guide in India',
    subtitle: 'Understanding why tulips, peonies, lavender, and bluebells shift gently with North Indian seasons.',
    readTime: '3 min read',
    category: 'Seasonal Guide',
    excerpt: 'Why tulips, lavender, and bluebells shift with weather and daily supply.',
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    highlights: [
      { label: 'Winter Jewels', value: 'Tulips & Peonies' },
      { label: 'Year-Round Icons', value: 'Roses & Sunflowers' },
      { label: 'Braj Heritage', value: 'Sacred Lotus' },
    ],
    content: [
      'Cooler months in Uttar Pradesh bring the finest arching parrot tulips, cloud hydrangeas, and woodland bluebells, while hardy sunflowers and crimson roses shine across warmer seasons.',
      'Because fresh blooms follow real morning harvests and partner florist capacity, rare varieties are always labeled clearly as seasonal.',
      'When a requested stem is temporarily unavailable, equal-or-higher value blooms in a matching palette preserve the composition and quality.',
    ],
    closingQuote: 'Buying in season always rewards you with fuller petals, stronger fragrance, and longer vase life.',
  },
  {
    id: 'gifting-inspiration',
    title: 'Gifting Inspiration Beyond the Bouquet',
    subtitle: 'Pair morning-cut stems with eggless dark cocoa truffles, soy candles, and keepsakes they keep.',
    readTime: '2 min read',
    category: 'Gifting Ideas',
    excerpt: 'Thoughtful pairings combining fresh stems, truffles, and keepsakes.',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    highlights: [
      { label: 'Classic Duo', value: 'Roses + Truffles' },
      { label: 'Cozy Home Gift', value: 'Candle + Lilies' },
      { label: 'Extra Touch', value: 'Wax-Sealed Card' },
    ],
    content: [
      'Pair bright sunflowers or crimson roses with small-batch eggless dark cocoa truffles for a balanced birthday or anniversary gift.',
      'Adding a hand-poured damask rose soy candle or soft plush keepsake creates a layered surprise remembered long after the petals rest.',
    ],
    closingQuote: 'Flowers bring the first smile; the keepsake brings it back every evening after.',
  },
  {
    id: 'plant-care',
    title: 'Plant & Vase Arrangement Care',
    subtitle: 'Simple watering, light, and re-styling tips for living ceramic plants, orchids, and lilies.',
    readTime: '3 min read',
    category: 'Plant Care',
    excerpt: 'How to care for orchids, lilies, and reusable ceramic vases at home.',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    highlights: [
      { label: 'Sunlight', value: 'Bright Indirect' },
      { label: 'Water Check', value: 'Top Soil Dry' },
      { label: 'Reuse Vase', value: 'Wash & Restyle' },
    ],
    content: [
      'Place living pothos, peace lilies, and orchid arrangements in bright, indirect daylight and mist foliage lightly during dry afternoons.',
      'Water only when the top 2 cm of potting mix feels dry to the touch — overwatering is far more harmful than a missed day.',
      'Remove spent individual blossoms as new buds open sequentially over the week, and reuse the matte stoneware vase for fresh cut stems.',
    ],
    closingQuote: 'A living plant turns a single occasion into months of quiet green calm.',
  },
];

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  quantity: number;
  note?: string;
  variantId?: string;
  variantLabel?: string;
}
