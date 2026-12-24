export interface FlowerColorSwatch {
  id: string;
  name: string;
  outer: string;
  mid: string;
  inner: string;
  center: string;
  swatchHex: string;
}

export type FlowerSpeciesId =
  | 'roses'
  | 'peonies'
  | 'sunflowers'
  | 'tulips'
  | 'lilies'
  | 'orchids'
  | 'daisies'
  | 'lavender'
  | 'bluebells';

export interface AtelierFlowerDef {
  id: FlowerSpeciesId;
  name: string;
  shortName: string;
  meaning: string;
  perStem: number;
  seasonal: boolean;
  defaultColorId: string;
  image: string;
  colors: FlowerColorSwatch[];
}

export type FillerId = 'eucalyptus' | 'babysbreath' | 'olive' | 'fern' | 'wheat';

export interface AtelierFillerDef {
  id: FillerId;
  name: string;
  note: string;
  extra: number;
  swatchHex: string;
}

export type BouquetStyleId = 'spiral' | 'korean' | 'dome' | 'cascade' | 'hatbox' | 'vase';

export interface AtelierStyleDef {
  id: BouquetStyleId;
  name: string;
  note: string;
  extra: number;
  baseFee: number;
  image: string;
}

export type WrapFinishId =
  | 'white-linen'
  | 'blush-tissue'
  | 'wine-velvet'
  | 'kraft-rustic'
  | 'champagne-organza'
  | 'botanical-sage';

export interface AtelierWrapDef {
  id: WrapFinishId;
  name: string;
  note: string;
  extra: number;
  backHex: string;
  frontHex: string;
  foldHex: string;
  strokeHex: string;
  textHex: string;
}

export interface AtelierRibbonDef {
  id: string;
  name: string;
  hex: string;
  shadeHex: string;
  highlightHex: string;
}

export type CardFinishId = 'none' | 'cotton-free' | 'rose-foil' | 'wax-sealed';

export interface AtelierCardDef {
  id: CardFinishId;
  name: string;
  note: string;
  extra: number;
  bgHex: string;
  borderHex: string;
  accentHex: string;
}

export type AddonId = 'truffles' | 'teddy' | 'candle' | 'ferrero';

export interface AtelierAddonDef {
  id: AddonId;
  name: string;
  note: string;
  extra: number;
  accentHex: string;
  image: string;
}

export interface SelectedStemEntry {
  flowerId: FlowerSpeciesId;
  colorId: string;
  count: number;
}

export interface AtelierTemplate {
  id: string;
  name: string;
  mood: string;
  styleId: BouquetStyleId;
  wrapId: WrapFinishId;
  ribbonId: string;
  cardId: CardFinishId;
  fillers: FillerId[];
  addons: AddonId[];
  stems: SelectedStemEntry[];
  sampleMessage: string;
  glowHex: string;
  image: string;
}

export const ATELIER_FLOWERS: AtelierFlowerDef[] = [
  {
    id: 'roses',
    name: 'Garden Roses',
    shortName: 'Roses',
    meaning: 'Deep affection & timeless romance',
    perStem: 55,
    seasonal: false,
    defaultColorId: 'ruby',
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    colors: [
      { id: 'ruby', name: 'Ruby Velvet', outer: '#6E132E', mid: '#A62249', inner: '#D84B74', center: '#4E0F24', swatchHex: '#9E1B42' },
      { id: 'blush', name: 'Blush Rose', outer: '#D97B96', mid: '#F0A7BC', inner: '#FFD7E2', center: '#C45A7A', swatchHex: '#EEA2B8' },
      { id: 'ivory', name: 'Pearl Ivory', outer: '#E8D9D2', mid: '#F7EFEA', inner: '#FFFFFF', center: '#D4B7A0', swatchHex: '#F7EFEA' },
      { id: 'peach', name: 'Soft Peach', outer: '#E08C79', mid: '#F3B6A6', inner: '#FDE0D7', center: '#C96E5B', swatchHex: '#F1AE9C' },
    ],
  },
  {
    id: 'peonies',
    name: 'Ruffled Peonies',
    shortName: 'Peonies',
    meaning: 'Prosperity, grace & gentle joy',
    perStem: 95,
    seasonal: true,
    defaultColorId: 'blush-peony',
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    colors: [
      { id: 'blush-peony', name: 'Silk Blush', outer: '#DC7F9B', mid: '#F2B0C4', inner: '#FFE4EC', center: '#F2C14E', swatchHex: '#F1ADC2' },
      { id: 'crimson-peony', name: 'Berry Wine', outer: '#5B102A', mid: '#921E45', inner: '#C94E77', center: '#E7BA5A', swatchHex: '#8C1D40' },
      { id: 'cream-peony', name: 'Cloud White', outer: '#E9DFE2', mid: '#FAF5F7', inner: '#FFFFFF', center: '#F0CA65', swatchHex: '#FCF8FA' },
    ],
  },
  {
    id: 'sunflowers',
    name: 'Golden Sunflowers',
    shortName: 'Sunflowers',
    meaning: 'Warmth, cheer & sunlit wishes',
    perStem: 65,
    seasonal: false,
    defaultColorId: 'golden',
    image: '/src/assets/images/natural_bouquet_sunflowers_1798103519326.jpg',
    colors: [
      { id: 'golden', name: 'Sunburst Gold', outer: '#D98A00', mid: '#F5B51B', inner: '#FFD452', center: '#4B2A14', swatchHex: '#F5B51B' },
      { id: 'amber', name: 'Warm Honey', outer: '#C15A1B', mid: '#E38A2B', inner: '#F8BE58', center: '#3F200E', swatchHex: '#E08428' },
    ],
  },
  {
    id: 'tulips',
    name: 'Parrot Tulips',
    shortName: 'Tulips',
    meaning: 'Spring elegance & quiet devotion',
    perStem: 80,
    seasonal: true,
    defaultColorId: 'rose-tulip',
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    colors: [
      { id: 'rose-tulip', name: 'Rose Pink', outer: '#B83460', mid: '#E06C92', inner: '#FBC2D4', center: '#F3D26B', swatchHex: '#DF658E' },
      { id: 'white-tulip', name: 'Snow White', outer: '#DFD8D5', mid: '#F4F0EE', inner: '#FFFFFF', center: '#EAD27B', swatchHex: '#F5F2F0' },
      { id: 'coral-tulip', name: 'Coral Sunset', outer: '#C94D4D', mid: '#EE8572', inner: '#FBC4B7', center: '#F2CC59', swatchHex: '#EA7F6E' },
    ],
  },
  {
    id: 'lilies',
    name: 'Oriental Lilies',
    shortName: 'Lilies',
    meaning: 'Purity, serenity & luxury scent',
    perStem: 90,
    seasonal: false,
    defaultColorId: 'white-lily',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    colors: [
      { id: 'white-lily', name: 'Pure White', outer: '#E5DCE0', mid: '#FAF7F8', inner: '#FFFFFF', center: '#D48A9E', swatchHex: '#FAF7F8' },
      { id: 'pink-lily', name: 'Stargazer Rose', outer: '#B32D58', mid: '#E0799B', inner: '#FCE3EB', center: '#C95A2E', swatchHex: '#DC7296' },
    ],
  },
  {
    id: 'orchids',
    name: 'Velvet Orchids',
    shortName: 'Orchids',
    meaning: 'Rare beauty & lasting poise',
    perStem: 110,
    seasonal: false,
    defaultColorId: 'plum-orchid',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    colors: [
      { id: 'plum-orchid', name: 'Berry Orchid', outer: '#6B2158', mid: '#A84888', inner: '#E3A4CE', center: '#F5B82E', swatchHex: '#9E3E7E' },
      { id: 'pearl-orchid', name: 'White Pearl', outer: '#E4D8DF', mid: '#F7F1F5', inner: '#FFFFFF', center: '#C84B78', swatchHex: '#F7F1F5' },
    ],
  },
  {
    id: 'daisies',
    name: 'Meadow Daisies',
    shortName: 'Daisies',
    meaning: 'Innocence & bright everyday joy',
    perStem: 35,
    seasonal: false,
    defaultColorId: 'white-daisy',
    image: '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
    colors: [
      { id: 'white-daisy', name: 'Chamomile White', outer: '#E6E2DE', mid: '#F9F7F5', inner: '#FFFFFF', center: '#F2B82E', swatchHex: '#FFFFFF' },
      { id: 'pink-daisy', name: 'Blush Daisy', outer: '#D98AA1', mid: '#F3C0CE', inner: '#FFEBF0', center: '#EFA92E', swatchHex: '#F1BACB' },
    ],
  },
  {
    id: 'lavender',
    name: 'Field Lavender',
    shortName: 'Lavender',
    meaning: 'Calm, grace & sweet fragrance',
    perStem: 45,
    seasonal: true,
    defaultColorId: 'violet',
    image: '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
    colors: [
      { id: 'violet', name: 'French Violet', outer: '#5B458C', mid: '#8A70BD', inner: '#C3B2E5', center: '#48346F', swatchHex: '#8469BA' },
      { id: 'rose-lav', name: 'Lilac Blush', outer: '#8E5384', mid: '#BD84B3', inner: '#E8C6E2', center: '#6D3B65', swatchHex: '#B87EAE' },
    ],
  },
  {
    id: 'bluebells',
    name: 'Woodland Bluebells',
    shortName: 'Bluebells',
    meaning: 'Everlasting kindness & wonder',
    perStem: 60,
    seasonal: true,
    defaultColorId: 'indigo',
    image: '/src/assets/images/natural_bouquet_bluebells_1798103517687.jpg',
    colors: [
      { id: 'indigo', name: 'Periwinkle Blue', outer: '#3D56A6', mid: '#6B85D6', inner: '#B8C9F7', center: '#2B3E7D', swatchHex: '#637ED1' },
    ],
  },
];

export const ATELIER_FILLERS: AtelierFillerDef[] = [
  { id: 'eucalyptus', name: 'Silver Eucalyptus', note: 'Soft fragrant green leaves', extra: 49, swatchHex: '#7A9A84' },
  { id: 'babysbreath', name: "Baby's Breath", note: 'Airy cloud of tiny white blooms', extra: 59, swatchHex: '#FBF7F8' },
  { id: 'olive', name: 'Olive Foliage', note: 'Editorial Mediterranean sprigs', extra: 45, swatchHex: '#6E825E' },
  { id: 'fern', name: 'Silk Fern Fronds', note: 'Arching feathery backdrop', extra: 39, swatchHex: '#4E7354' },
  { id: 'wheat', name: 'Golden Wheat', note: 'Warm rustic dried stalks', extra: 49, swatchHex: '#D8B56C' },
];

export const ATELIER_STYLES: AtelierStyleDef[] = [
  { id: 'spiral', name: 'Hand-Tied Spiral', note: 'Classic florist silhouette wrapped cleanly', extra: 0, baseFee: 199, image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg' },
  { id: 'korean', name: 'Korean Pleated Wrap', note: 'Layered billowing tissue & crisp framing', extra: 90, baseFee: 249, image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg' },
  { id: 'dome', name: 'Classic Round Dome', note: 'Lush full symmetrical rose shape', extra: 70, baseFee: 229, image: '/src/assets/images/pure_white_dome_1798126025813.jpg' },
  { id: 'cascade', name: 'Editorial Cascade', note: 'Tall sweeping stems with dramatic drape', extra: 120, baseFee: 269, image: '/src/assets/images/royal_wine_cascade_1798126024856.jpg' },
  { id: 'hatbox', name: 'Luxury Velvet Hatbox', note: 'Round keepsake box with gold ribbon', extra: 199, baseFee: 299, image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg' },
  { id: 'vase', name: 'Matte Ceramic Vase', note: 'Ready-to-display sculptural stoneware', extra: 249, baseFee: 329, image: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg' },
];

export const ATELIER_WRAPS: AtelierWrapDef[] = [
  {
    id: 'white-linen',
    name: 'Pure White Linen',
    note: 'Crisp boutique cotton-linen',
    extra: 0,
    backHex: '#F5ECEF',
    frontHex: '#FFFFFF',
    foldHex: '#EFE2E6',
    strokeHex: '#D4B8C2',
    textHex: '#2D141C',
  },
  {
    id: 'blush-tissue',
    name: 'Rose Blush Tissue',
    note: 'Soft translucent petal pink',
    extra: 40,
    backHex: '#F2C1CF',
    frontHex: '#FCE4EA',
    foldHex: '#EFAEC2',
    strokeHex: '#CF849C',
    textHex: '#4E0F24',
  },
  {
    id: 'wine-velvet',
    name: 'Deep Wine Velvet',
    note: 'Signature crimson drama',
    extra: 80,
    backHex: '#4E0F24',
    frontHex: '#7D1938',
    foldHex: '#3B0A1A',
    strokeHex: '#B42E57',
    textHex: '#FFFFFF',
  },
  {
    id: 'kraft-rustic',
    name: 'Natural Craft Kraft',
    note: 'Warm unbleached studio paper',
    extra: 30,
    backHex: '#B99878',
    frontHex: '#D9BC9D',
    foldHex: '#A68362',
    strokeHex: '#8C694A',
    textHex: '#3C2716',
  },
  {
    id: 'champagne-organza',
    name: 'Champagne Organza',
    note: 'Sheer pearlescent shimmer wrap',
    extra: 70,
    backHex: '#E6D6BE',
    frontHex: '#FAF3E7',
    foldHex: '#DDD0BA',
    strokeHex: '#BFA782',
    textHex: '#3B2B17',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    note: 'Calm eucalyptus matte paper',
    extra: 50,
    backHex: '#92A898',
    frontHex: '#CFE0D3',
    foldHex: '#7F9685',
    strokeHex: '#5D7463',
    textHex: '#1D3324',
  },
];

export const ATELIER_RIBBONS: AtelierRibbonDef[] = [
  { id: 'velvet-rose', name: 'Velvet Rose', hex: '#8C1D40', shadeHex: '#5B1028', highlightHex: '#C23C66' },
  { id: 'blush-silk', name: 'Blush Silk', hex: '#E38FA8', shadeHex: '#BF6782', highlightHex: '#F9C5D4' },
  { id: 'pearl-ivory', name: 'Pearl Ivory', hex: '#F4EAE6', shadeHex: '#D1BFC0', highlightHex: '#FFFFFF' },
  { id: 'champagne-gold', name: 'Champagne Gold', hex: '#CFA55B', shadeHex: '#9C7430', highlightHex: '#EDD092' },
  { id: 'forest-green', name: 'Forest Green', hex: '#2B5338', shadeHex: '#1A3623', highlightHex: '#487A59' },
  { id: 'muted-lavender', name: 'Muted Lavender', hex: '#8B73B5', shadeHex: '#634C8A', highlightHex: '#BCA8DC' },
];

export const ATELIER_CARDS: AtelierCardDef[] = [
  { id: 'none', name: 'No card', note: 'Bouquet only', extra: 0, bgHex: '#FFFFFF', borderHex: '#E5D5DA', accentHex: '#8C1D40' },
  { id: 'cotton-free', name: 'Cotton Note Card', note: 'Handwritten · Included free', extra: 0, bgHex: '#FFFDFB', borderHex: '#D8BFC7', accentHex: '#8C1D40' },
  { id: 'rose-foil', name: 'Rose-Gold Foil Card', note: 'Textured blush border & script', extra: 49, bgHex: '#FFF3F6', borderHex: '#D48AA0', accentHex: '#8C1D40' },
  { id: 'wax-sealed', name: 'Wax-Sealed Keepsake', note: 'Crimson wax emblem envelope', extra: 79, bgHex: '#FFF9F4', borderHex: '#CFA55B', accentHex: '#7A1634' },
];

export const ATELIER_ADDONS: AtelierAddonDef[] = [
  { id: 'truffles', name: 'Dark Cocoa Truffles', note: 'Eggless artisan box of 9', extra: 349, accentHex: '#5A3122', image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg' },
  { id: 'teddy', name: 'Cream Plush Teddy', note: 'Soft 9-inch keepsake bear', extra: 299, accentHex: '#C8A582', image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg' },
  { id: 'candle', name: 'Rose Soy Candle', note: 'Hand-poured damask rose jar', extra: 399, accentHex: '#A63A5B', image: '/src/assets/images/rose_soy_candle_1798126042138.jpg' },
  { id: 'ferrero', name: 'Gold Hazelnut Box', note: 'Classic celebration trio box', extra: 449, accentHex: '#C89B3C', image: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg' },
];

export const ATELIER_TEMPLATES: AtelierTemplate[] = [
  {
    id: 'crimson-romance',
    name: 'Velvet Rose Romance',
    mood: 'Signature Rose & White',
    styleId: 'korean',
    wrapId: 'white-linen',
    ribbonId: 'velvet-rose',
    cardId: 'wax-sealed',
    fillers: ['eucalyptus', 'babysbreath'],
    addons: [],
    stems: [
      { flowerId: 'roses', colorId: 'ruby', count: 6 },
      { flowerId: 'peonies', colorId: 'blush-peony', count: 3 },
      { flowerId: 'lilies', colorId: 'white-lily', count: 2 },
    ],
    sampleMessage: 'Every petal holds a quiet thank you for being my favourite story.',
    glowHex: '#FCE4EA',
    image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
  },
  {
    id: 'blush-dream',
    name: 'Blush Garden Dream',
    mood: 'Soft & Romantic',
    styleId: 'hatbox',
    wrapId: 'blush-tissue',
    ribbonId: 'pearl-ivory',
    cardId: 'rose-foil',
    fillers: ['babysbreath', 'eucalyptus'],
    addons: ['truffles'],
    stems: [
      { flowerId: 'roses', colorId: 'blush', count: 5 },
      { flowerId: 'peonies', colorId: 'cream-peony', count: 3 },
      { flowerId: 'tulips', colorId: 'rose-tulip', count: 3 },
    ],
    sampleMessage: 'Wishing you a day filled with softness, laughter, and fresh blooms.',
    glowHex: '#FFDCE6',
    image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
  },
  {
    id: 'golden-sunshine',
    name: 'Golden Sunshine Joy',
    mood: 'Bright & Cheerful',
    styleId: 'spiral',
    wrapId: 'kraft-rustic',
    ribbonId: 'champagne-gold',
    cardId: 'cotton-free',
    fillers: ['wheat', 'eucalyptus'],
    addons: [],
    stems: [
      { flowerId: 'sunflowers', colorId: 'golden', count: 5 },
      { flowerId: 'daisies', colorId: 'white-daisy', count: 4 },
      { flowerId: 'roses', colorId: 'ivory', count: 2 },
    ],
    sampleMessage: 'Sending a little Mathura morning sunshine straight to your door.',
    glowHex: '#FFF0C2',
    image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg',
  },
  {
    id: 'royal-velvet',
    name: 'Royal Wine Atelier',
    mood: 'Dramatic Luxury',
    styleId: 'cascade',
    wrapId: 'wine-velvet',
    ribbonId: 'champagne-gold',
    cardId: 'wax-sealed',
    fillers: ['olive', 'babysbreath'],
    addons: ['candle'],
    stems: [
      { flowerId: 'roses', colorId: 'ruby', count: 7 },
      { flowerId: 'orchids', colorId: 'plum-orchid', count: 3 },
      { flowerId: 'peonies', colorId: 'crimson-peony', count: 2 },
    ],
    sampleMessage: 'Here is to milestones worth remembering in deep crimson & gold.',
    glowHex: '#F3D0DC',
    image: '/src/assets/images/royal_wine_cascade_1798126024856.jpg',
  },
  {
    id: 'pastel-spring',
    name: 'Pastel Meadow Whisper',
    mood: 'Airy & Gentle',
    styleId: 'vase',
    wrapId: 'champagne-organza',
    ribbonId: 'muted-lavender',
    cardId: 'cotton-free',
    fillers: ['fern', 'babysbreath'],
    addons: [],
    stems: [
      { flowerId: 'tulips', colorId: 'white-tulip', count: 4 },
      { flowerId: 'lavender', colorId: 'violet', count: 3 },
      { flowerId: 'bluebells', colorId: 'indigo', count: 3 },
      { flowerId: 'daisies', colorId: 'pink-daisy', count: 2 },
    ],
    sampleMessage: 'A quiet meadow gathered just to brighten your table.',
    glowHex: '#ECE4F7',
    image: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
  },
  {
    id: 'pure-white',
    name: 'Pure White Serenity',
    mood: 'Minimal & Timeless',
    styleId: 'dome',
    wrapId: 'white-linen',
    ribbonId: 'blush-silk',
    cardId: 'rose-foil',
    fillers: ['eucalyptus', 'olive'],
    addons: [],
    stems: [
      { flowerId: 'roses', colorId: 'ivory', count: 6 },
      { flowerId: 'lilies', colorId: 'white-lily', count: 3 },
      { flowerId: 'orchids', colorId: 'pearl-orchid', count: 2 },
    ],
    sampleMessage: 'Peace, warmth, and timeless beauty for your new chapter.',
    glowHex: '#F7EEF1',
    image: '/src/assets/images/pure_white_dome_1798126025813.jpg',
  },
];

export function getFlowerDef(id: FlowerSpeciesId): AtelierFlowerDef {
  return ATELIER_FLOWERS.find((f) => f.id === id) ?? ATELIER_FLOWERS[0];
}

export function getColorSwatch(flowerId: FlowerSpeciesId, colorId: string): FlowerColorSwatch {
  const flower = getFlowerDef(flowerId);
  return flower.colors.find((c) => c.id === colorId) ?? flower.colors[0];
}
