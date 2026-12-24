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
  | 'signature-bouquets'
  | 'roses-romance'
  | 'tulips-hydrangeas'
  | 'sunflowers-brights'
  | 'lilies-orchids'
  | 'festive-carnations'
  | 'gifts-hampers'
  | 'combos';

export interface FlowerMenuSection {
  id: MenuSectionId;
  label: string;
  shortLabel: string;
  note: string;
  previewImage: string;
}

export const FLOWER_MENU_SECTIONS: FlowerMenuSection[] = [
  {
    id: 'signature-bouquets',
    label: 'Signature Bouquets',
    shortLabel: 'Signature',
    note: 'Korean wraps, velvet hatboxes, cascades & domes',
    previewImage: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
  },
  {
    id: 'roses-romance',
    label: 'Roses & Peonies',
    shortLabel: 'Roses & Peonies',
    note: 'Ruby crimson, blush garden roses & ruffled peonies',
    previewImage: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
  },
  {
    id: 'tulips-hydrangeas',
    label: 'Tulips & Hydrangeas',
    shortLabel: 'Tulips & Hydrangeas',
    note: 'Cloud hydrangeas, arching parrot tulips & bluebells',
    previewImage: '/src/assets/images/hydrangea_cloud_bouquet_1798128227584.jpg',
  },
  {
    id: 'sunflowers-brights',
    label: 'Sunflowers, Gerberas & Daisies',
    shortLabel: 'Sunflowers & Brights',
    note: 'Golden sunflowers, coral gerberas & chamomile daisies',
    previewImage: '/src/assets/images/gerbera_coral_bouquet_1798128231542.jpg',
  },
  {
    id: 'lilies-orchids',
    label: 'Lilies, Orchids & Vases',
    shortLabel: 'Lilies & Vases',
    note: 'Ceramic vase pieces, oriental lilies & fragrant lavender',
    previewImage: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
  },
  {
    id: 'festive-carnations',
    label: 'Lotus, Marigold & Carnations',
    shortLabel: 'Festive & Carnations',
    note: 'Sacred lotus, golden marigold, jasmine & pastel carnations',
    previewImage: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
  },
  {
    id: 'gifts-hampers',
    label: 'Chocolates, Candles & Gifts',
    shortLabel: 'Gifts & Candles',
    note: 'Eggless truffles, hazelnut boxes & damask rose soy candles',
    previewImage: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg',
  },
  {
    id: 'combos',
    label: 'Combos & Pairings',
    shortLabel: 'Combos',
    note: 'Exact-matched bouquets paired with truffles, teddies & hampers',
    previewImage: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
  },
];

export interface StoreProduct {
  id: string;
  name: string;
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
  // 1. Signature Bouquets (Real high-resolution luxury wraps, boxes & domes)
  {
    id: 'velvet-rose-korean-bouquet',
    name: 'Velvet Rose Korean Pleated Bouquet',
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

  // 2. Roses & Peonies
  {
    id: 'blush-white-peony-bouquet',
    name: 'Blush & Cloud White Peony Bouquet',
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
    category: 'flowers',
    menuSection: 'roses-romance',
    sizeLabel: '10 long stems',
    fragrance: 'Velvet red rose',
    vaseLife: '6–7 days',
    tags: ['roses', 'flowers', 'bestseller'],
    occasions: ['Anniversary', "Valentine's Day", 'Birthday', 'Wedding'],
    price: 749,
    mrp: 899,
    rating: 4.8,
    reviewCount: 42,
    image: '/src/assets/images/real_bouquet_roses_1798097741790.jpg',
    imageAlt: 'Classic red rose bouquet tied with a rose-red satin ribbon in kraft wrap',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Ten fresh-cut deep crimson roses framed in crisp greenery, wrapped in warm kraft paper and finished with a satin ribbon.',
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

  // 3. Tulips, Hydrangeas & Bluebells
  {
    id: 'hydrangea-cloud-bouquet',
    name: 'Blush & Sky Hydrangea Cloud',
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
    category: 'flowers',
    menuSection: 'tulips-hydrangeas',
    sizeLabel: '6 crisp stems',
    fragrance: 'Light green spring',
    vaseLife: '5–6 days',
    tags: ['tulips', 'flowers'],
    occasions: ['Birthday', 'Anniversary', 'Just Because'],
    price: 949,
    mrp: 1149,
    rating: 4.8,
    reviewCount: 23,
    image: '/src/assets/images/real_bouquet_tulips_1798097742181.jpg',
    imageAlt: 'Pink tulip bouquet wrapped cleanly in soft blush paper',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Crisp pink spring tulips hand-tied for minimalist gifting and effortless vase styling.',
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

  // 4. Sunflowers, Gerberas & Daisies
  {
    id: 'gerbera-coral-bouquet',
    name: 'Coral & Cream Gerbera Bouquet',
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
    id: 'golden-sunflower-bunch',
    name: 'Golden Sunflower Bunch',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: '3–4 large blooms',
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
    name: 'Chamomile & Daisy Posy',
    category: 'flowers',
    menuSection: 'sunflowers-brights',
    sizeLabel: 'Petite hand bunch',
    fragrance: 'Soft chamomile',
    vaseLife: '5–7 days',
    tags: ['daisies', 'flowers'],
    occasions: ['Friendship', 'Thank You', 'Just Because'],
    price: 499,
    mrp: 599,
    rating: 4.7,
    reviewCount: 27,
    image: '/src/assets/images/real_bouquet_daisies_1798097743761.jpg',
    imageAlt: 'White daisies tied in pale sage linen wrap',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'An airy everyday posy of white daisies and soft greenery for desks, bedside jars, and thoughtful hello gifts.',
    sourceLabel: 'Vrindavan Petal Studio',
    blendMultiply: true,
    colors: ['white', 'yellow'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },

  // 5. Lilies, Orchids & Vases
  {
    id: 'pastel-meadow-vase',
    name: 'Pastel Meadow Ceramic Vase',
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
    name: 'Calming Lavender Stems',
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
    imageAlt: 'Tall lavender stems tied neatly in lilac wrap',
    deliveryText: 'Same-day eligible in selected Mathura zones',
    description:
      'Delicate aromatic lavender stems ideal for calm rooms, home offices, and gentle well-wish gifting.',
    sourceLabel: 'Vrindavan Petal Studio',
    blendMultiply: true,
    isSeasonal: true,
    seasonalNote: 'Seasonal lavender bunch — availability varies weekly.',
    colors: ['lavender-blue'],
    cityAvailability: {
      mathura: { available: true, sellerId: 'vrindavan-petal-studio', sameDayEligible: true },
    },
  },

  // 6. Lotus, Marigold & Carnations (Festive Indian & Soft Pastel Edit)
  {
    id: 'lotus-marigold-festive',
    name: 'Sacred Lotus, Marigold & Jasmine',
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

  // 7. Chocolates, Candles & Gifts
  {
    id: 'chocolate-celebration-box',
    name: 'Dark Truffle Gift Box',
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

  // 8. Combos & Pairings (100% Exact Photo-Matched!)
  {
    id: 'rose-chocolate-combo',
    name: 'Red Roses & Dark Truffle Combo',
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
  { id: 'birthday', label: 'Birthday', note: 'Bright blooms & hampers', starting: '₹499' },
  { id: 'anniversary', label: 'Anniversary', note: 'Roses, lilies & combos', starting: '₹699' },
  { id: 'valentines-day', label: "Valentine's Day", note: 'Classic red roses & teddy', starting: '₹749' },
  { id: 'wedding', label: 'Wedding', note: 'Orchid vases & keepsakes', starting: '₹1,149' },
  { id: 'engagement', label: 'Engagement', note: 'Pastel wraps & hampers', starting: '₹899' },
  { id: 'congratulations', label: 'Congratulations', note: 'Sunflowers & gift boxes', starting: '₹749' },
  { id: 'thank-you', label: 'Thank You', note: 'Truffles & soft stems', starting: '₹499' },
  { id: 'friendship', label: 'Friendship', note: 'Cheerful sunny picks', starting: '₹599' },
  { id: 'get-well-soon', label: 'Get Well Soon', note: 'Gentle calm arrangements', starting: '₹599' },
  { id: 'housewarming', label: 'Housewarming', note: 'Ceramic vases & greens', starting: '₹599' },
  { id: 'festivals', label: 'Festivals', note: 'Warm festive hampers', starting: '₹499' },
  { id: 'just-because', label: 'Just Because', note: 'Little thoughtful surprises', starting: '₹499' },
];

export const FAQS_LIST = [
  {
    q: 'How do I place an order on SUNFLORA?',
    a: 'Open the Flower Menu, choose a bouquet, gift box, or build a custom bunch, select your Mathura delivery PIN and slot in the bag, and confirm your order. In this preview build, orders are saved locally as demo orders.',
  },
  {
    q: 'Are live online payments active yet?',
    a: 'No — this preview runs in Demo Mode with no real payments charged. Verified Razorpay / UPI / card checkout and server-side order confirmation activate during production launch.',
  },
  {
    q: 'Where does SUNFLORA deliver and is same-day guaranteed?',
    a: 'Our launch preview covers Mathura, Uttar Pradesh zones 281001, 281003, 281004, 281121, 281006, and 281201. Same-day delivery is offered only where both the zone and product are eligible before daily cutoff; specialty vases and outskirt zones use next-day slots.',
  },
  {
    q: 'Can I customise bouquets or add a personal note?',
    a: 'Yes. Use Make a Bunch to choose flower stems, colours, quantity, bouquet size, wrapping paper, ribbon, and a handwritten cotton greeting card message.',
  },
  {
    q: 'What is your seasonal availability, cancellation, and refund policy?',
    a: 'Tulips, lavender, and bluebells are seasonal blooms subject to daily seller inventory. Unfulfilled or pre-preparation orders can be cancelled or modified; full payment refund workflows connect with live gateway launch.',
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

export interface DemoOrderRecord {
  orderId: string;
  placedAt: string;
  city: string;
  pincode: string;
  area: string;
  deliveryDate: string;
  deliverySlot: string;
  recipientName: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  stageIndex: number;
}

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
  { title: 'Secure Online Payments', desc: 'Safe checkout support planned via UPI, cards and verified payment gateways.' },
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
    date: 'Sample review · Dec 2026',
    text: 'The sunflowers looked freshly picked and the linen wrapping felt far nicer than regular plastic bouquets.',
  },
  {
    id: 'rev-2',
    name: 'Rohan',
    area: 'Civil Lines, Mathura',
    product: 'Rose & Chocolate Combo',
    rating: 5,
    date: 'Sample review · Dec 2026',
    text: 'Simple ordering flow and the handwritten note card made my anniversary surprise feel genuinely personal.',
  },
  {
    id: 'rev-3',
    name: 'Priya',
    area: 'Dampier Nagar, Mathura',
    product: 'Pink Rose Arrangement',
    rating: 5,
    date: 'Sample review · Nov 2026',
    text: 'Delivered neatly on time. Every rose stayed crisp and fragrant for almost a full week on my desk.',
  },
];

export interface BlogArticle {
  id: string;
  title: string;
  readTime: string;
  category: string;
  excerpt: string;
  image: string;
  content: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'flower-care',
    title: 'Flower Care: Keep Bouquets Fresh Longer',
    readTime: '3 min read',
    category: 'Flower Care',
    excerpt: 'Simple stem trimming, cool water, and sunlight habits for longer-lasting blooms.',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    content: [
      'Trim 1–2 cm off every stem diagonally with clean shears before placing them into fresh, cool water.',
      'Remove leaves that sit below the waterline and refresh the vase water every 48 hours to keep stems crisp and clear.',
      'Keep cut arrangements away from harsh midday sun, ceiling fans, and ripening fruit bowls.',
    ],
  },
  {
    id: 'rose-colour-guide',
    title: 'Rose Colour Guide for Every Gesture',
    readTime: '2 min read',
    category: 'Rose Colour Guide',
    excerpt: 'Choosing between ruby crimson, blush pink, and soft ivory garden roses.',
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    content: [
      'Deep crimson and heirloom ruby roses express timeless devotion for anniversaries and milestone celebrations.',
      'Blush pink garden roses convey warmth, gratitude, and gentle affection — equally suited for birthdays or thank-you notes.',
      'Cream and ivory blooms bring serene restraint to weddings, housewarmings, and calm minimalist spaces.',
    ],
  },
  {
    id: 'choosing-right-bouquet',
    title: 'Choosing the Right Bouquet',
    readTime: '3 min read',
    category: 'Choosing the Right Bouquet',
    excerpt: 'Match silhouette, stem count, and wrapping paper to the moment.',
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
    content: [
      'Start with the mood: bright sunflowers suit joyful milestones, while lavender and daisies create unhurried comfort.',
      'Choose hand-tied linen wraps for effortless gifting and stoneware vase arrangements when sending to offices or homes without vases.',
      'A concise handwritten cotton card elevates even a petite five-stem posy into a lasting memory.',
    ],
  },
  {
    id: 'seasonal-flower-guide',
    title: 'Seasonal Flower Guide in India',
    readTime: '3 min read',
    category: 'Seasonal Flower Guide',
    excerpt: 'Why tulips, lavender, and bluebells shift with weather and daily supply.',
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    content: [
      'Cooler months bring the finest parrot tulips and delicate woodland bluebells, while hardy sunflowers shine through warmer seasons.',
      'Because fresh blooms depend on morning harvests and partner florist capacity, rare varieties are always labeled as seasonal.',
      'When a requested stem is temporarily unavailable, equal-or-higher value blooms in a matching palette preserve the composition.',
    ],
  },
  {
    id: 'gifting-inspiration',
    title: 'Gifting Inspiration Beyond the Bouquet',
    readTime: '2 min read',
    category: 'Gifting Inspiration',
    excerpt: 'Thoughtful pairings combining fresh stems, truffles, and keepsakes.',
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    content: [
      'Pair bright sunflowers with small-batch eggless dark cocoa truffles for a balanced birthday or congratulations gift.',
      'Adding a soft cream plush keepsake or wax-sealed personal card creates a surprise remembered long after petals fade.',
    ],
  },
  {
    id: 'plant-care',
    title: 'Plant & Vase Arrangement Care',
    readTime: '2 min read',
    category: 'Plant Care',
    excerpt: 'How to care for orchids, lilies, and reusable ceramic vases at home.',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    content: [
      'Place lily and orchid arrangements in bright, indirect daylight and mist gently during dry afternoons.',
      'Remove spent individual blossoms as new buds open sequentially over the week — and reuse the matte ceramic vase for future stems.',
    ],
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
}
