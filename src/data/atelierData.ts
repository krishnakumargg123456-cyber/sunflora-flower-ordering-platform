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
  | 'hydrangeas'
  | 'carnations'
  | 'gerberas'
  | 'ranunculus'
  | 'lotus'
  | 'marigold'
  | 'jasmine'
  | 'daisies'
  | 'lavender'
  | 'bluebells';

export type FlowerGroup = 'focal' | 'luxe' | 'bright' | 'festive';

export interface AtelierFlowerDef {
  id: FlowerSpeciesId;
  name: string;
  shortName: string;
  meaning: string;
  fragrance: string;
  group: FlowerGroup;
  perStem: number;
  seasonal: boolean;
  defaultColorId: string;
  image: string;
  colors: FlowerColorSwatch[];
}

export type FillerId =
  | 'eucalyptus'
  | 'babysbreath'
  | 'olive'
  | 'fern'
  | 'wheat'
  | 'dustymiller'
  | 'ruscus'
  | 'pampas';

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
  | 'botanical-sage'
  | 'midnight-plum'
  | 'soft-lilac'
  | 'dusty-peach'
  | 'obsidian-couture';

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
  /** Inner lining paper color peeking around blooms */
  liningHex: string;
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

export type AddonId = 'truffles' | 'teddy' | 'candle' | 'ferrero' | 'polaroid' | 'fairy-lights';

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
    fragrance: 'Classic damask rose',
    group: 'focal',
    perStem: 55,
    seasonal: false,
    defaultColorId: 'ruby',
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    colors: [
      { id: 'ruby', name: 'Ruby Velvet', outer: '#6B122C', mid: '#A82148', inner: '#DC4E78', center: '#480D20', swatchHex: '#9E1B42' },
      { id: 'blush', name: 'Blush Rose', outer: '#D47591', mid: '#F2A9BE', inner: '#FFDAE5', center: '#BD5575', swatchHex: '#EEA2B8' },
      { id: 'ivory', name: 'Pearl Ivory', outer: '#E3D4CC', mid: '#F7EFEA', inner: '#FFFFFF', center: '#CEB099', swatchHex: '#F7EFEA' },
      { id: 'peach', name: 'Soft Peach', outer: '#DA8470', mid: '#F4B4A2', inner: '#FDE2DA', center: '#C46854', swatchHex: '#F1AE9C' },
      { id: 'butter', name: 'Warm Butter', outer: '#D9A732', mid: '#F4CF66', inner: '#FFF1B8', center: '#B07D16', swatchHex: '#F2CA5A' },
      { id: 'wine', name: 'Deep Noir Wine', outer: '#3D0919', mid: '#6E1430', inner: '#A82850', center: '#26040F', swatchHex: '#5E1129' },
    ],
  },
  {
    id: 'peonies',
    name: 'Ruffled Peonies',
    shortName: 'Peonies',
    meaning: 'Prosperity, grace & gentle joy',
    fragrance: 'Sweet powdery rose',
    group: 'luxe',
    perStem: 95,
    seasonal: true,
    defaultColorId: 'blush-peony',
    image: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
    colors: [
      { id: 'blush-peony', name: 'Silk Blush', outer: '#D67A97', mid: '#F2B0C4', inner: '#FFE6EE', center: '#F0C04E', swatchHex: '#F1ADC2' },
      { id: 'crimson-peony', name: 'Berry Wine', outer: '#580F29', mid: '#921E45', inner: '#CB5079', center: '#E7BA5A', swatchHex: '#8C1D40' },
      { id: 'cream-peony', name: 'Cloud White', outer: '#E5DCE0', mid: '#FAF5F7', inner: '#FFFFFF', center: '#F0CA65', swatchHex: '#FCF8FA' },
      { id: 'coral-peony', name: 'Coral Charm', outer: '#C95454', mid: '#ED8A80', inner: '#FFD4CC', center: '#F2C959', swatchHex: '#EA847A' },
    ],
  },
  {
    id: 'hydrangeas',
    name: 'Cloud Hydrangeas',
    shortName: 'Hydrangeas',
    meaning: 'Gratitude, abundance & poise',
    fragrance: 'Fresh airy botanical',
    group: 'luxe',
    perStem: 145,
    seasonal: true,
    defaultColorId: 'sky-hydrangea',
    image: '/src/assets/images/hydrangea_cloud_bouquet_1798128227584.jpg',
    colors: [
      { id: 'sky-hydrangea', name: 'Sky Blue', outer: '#5F84BE', mid: '#97B8E8', inner: '#DCEBFF', center: '#EBF4FF', swatchHex: '#8EB2E6' },
      { id: 'pink-hydrangea', name: 'Blush Cloud', outer: '#CE7E99', mid: '#F0B3C7', inner: '#FFE6EE', center: '#FFF4F7', swatchHex: '#EEAFC3' },
      { id: 'white-hydrangea', name: 'Snow Cloud', outer: '#D8DED9', mid: '#F2F5F2', inner: '#FFFFFF', center: '#E6ECE2', swatchHex: '#F4F7F4' },
      { id: 'lilac-hydrangea', name: 'Soft Lilac', outer: '#7F68AB', mid: '#B4A1D6', inner: '#EBE3FA', center: '#F6F2FF', swatchHex: '#AD99D1' },
    ],
  },
  {
    id: 'ranunculus',
    name: 'Silk Ranunculus',
    shortName: 'Ranunculus',
    meaning: 'Radiant charm & effortless allure',
    fragrance: 'Delicate sweet green',
    group: 'luxe',
    perStem: 85,
    seasonal: true,
    defaultColorId: 'rose-quartz',
    image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
    colors: [
      { id: 'rose-quartz', name: 'Rose Quartz', outer: '#C95A7E', mid: '#EB97B2', inner: '#FFDCE7', center: '#7C4530', swatchHex: '#E88FAA' },
      { id: 'apricot', name: 'Warm Apricot', outer: '#D17049', mid: '#F2A37B', inner: '#FFE0CC', center: '#804A2A', swatchHex: '#EE9B72' },
      { id: 'cream-ran', name: 'Ivory Silk', outer: '#DFD4C8', mid: '#F6EFE6', inner: '#FFFFFF', center: '#9C8F55', swatchHex: '#F5EDE4' },
      { id: 'burgundy-ran', name: 'Burgundy', outer: '#4D0C21', mid: '#801939', inner: '#BD3C65', center: '#2E0713', swatchHex: '#7A1636' },
    ],
  },
  {
    id: 'sunflowers',
    name: 'Golden Sunflowers',
    shortName: 'Sunflowers',
    meaning: 'Warmth, cheer & sunlit wishes',
    fragrance: 'Fresh sunlit green',
    group: 'bright',
    perStem: 65,
    seasonal: false,
    defaultColorId: 'golden',
    image: '/src/assets/images/single_sunflower_stem.jpg',
    colors: [
      { id: 'golden', name: 'Sunburst Gold', outer: '#D48200', mid: '#F5B51B', inner: '#FFD75C', center: '#452410', swatchHex: '#F5B51B' },
      { id: 'amber', name: 'Warm Honey', outer: '#B85418', mid: '#E38A2B', inner: '#F8BE58', center: '#3A1C0A', swatchHex: '#E08428' },
      { id: 'lemon-sun', name: 'Lemon Glow', outer: '#C9AD14', mid: '#F0DC4D', inner: '#FFF5A6', center: '#543A1C', swatchHex: '#EED646' },
    ],
  },
  {
    id: 'tulips',
    name: 'Parrot Tulips',
    shortName: 'Tulips',
    meaning: 'Spring elegance & quiet devotion',
    fragrance: 'Crisp spring petal',
    group: 'focal',
    perStem: 80,
    seasonal: true,
    defaultColorId: 'rose-tulip',
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    colors: [
      { id: 'rose-tulip', name: 'Rose Pink', outer: '#B5305C', mid: '#E06C92', inner: '#FCC6D8', center: '#F3D26B', swatchHex: '#DF658E' },
      { id: 'white-tulip', name: 'Snow White', outer: '#DCD4D0', mid: '#F4F0EE', inner: '#FFFFFF', center: '#EAD27B', swatchHex: '#F5F2F0' },
      { id: 'coral-tulip', name: 'Coral Sunset', outer: '#C54A4A', mid: '#EE8572', inner: '#FBC8BC', center: '#F2CC59', swatchHex: '#EA7F6E' },
      { id: 'yellow-tulip', name: 'Buttercup', outer: '#CE9B12', mid: '#F5CC3B', inner: '#FFF0A3', center: '#BA7E12', swatchHex: '#F2C732' },
      { id: 'lilac-tulip', name: 'Soft Lilac', outer: '#7650A0', mid: '#AE8FD0', inner: '#E5D6F5', center: '#F2D874', swatchHex: '#A787CB' },
    ],
  },
  {
    id: 'lilies',
    name: 'Oriental Lilies',
    shortName: 'Lilies',
    meaning: 'Purity, serenity & luxury scent',
    fragrance: 'Sweet oriental lily',
    group: 'focal',
    perStem: 90,
    seasonal: false,
    defaultColorId: 'white-lily',
    image: '/src/assets/images/double_lilies_pair.jpg',
    colors: [
      { id: 'white-lily', name: 'Pure White', outer: '#E0D6DA', mid: '#FAF7F8', inner: '#FFFFFF', center: '#D48A9E', swatchHex: '#FAF7F8' },
      { id: 'pink-lily', name: 'Stargazer Rose', outer: '#AE2B55', mid: '#E0799B', inner: '#FCE3EB', center: '#C95A2E', swatchHex: '#DC7296' },
      { id: 'apricot-lily', name: 'Golden Apricot', outer: '#CC6F3B', mid: '#F2AA72', inner: '#FFDFC4', center: '#A6411C', swatchHex: '#EDA268' },
    ],
  },
  {
    id: 'orchids',
    name: 'Velvet Orchids',
    shortName: 'Orchids',
    meaning: 'Rare beauty & lasting poise',
    fragrance: 'Soft exotic bloom',
    group: 'luxe',
    perStem: 110,
    seasonal: false,
    defaultColorId: 'plum-orchid',
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    colors: [
      { id: 'plum-orchid', name: 'Berry Orchid', outer: '#631D52', mid: '#A84888', inner: '#E6A8D2', center: '#F5B82E', swatchHex: '#9E3E7E' },
      { id: 'pearl-orchid', name: 'White Pearl', outer: '#E0D4DC', mid: '#F7F1F5', inner: '#FFFFFF', center: '#C84B78', swatchHex: '#F7F1F5' },
      { id: 'magenta-orchid', name: 'Royal Magenta', outer: '#85185A', mid: '#CC3F92', inner: '#F7A6D5', center: '#F5B82E', swatchHex: '#C23889' },
    ],
  },
  {
    id: 'carnations',
    name: 'Ruffled Carnations',
    shortName: 'Carnations',
    meaning: 'Warm admiration & long life',
    fragrance: 'Light clove-sweet',
    group: 'focal',
    perStem: 40,
    seasonal: false,
    defaultColorId: 'pink-carnation',
    image: '/src/assets/images/carnation_pastel_bouquet_1798128229755.jpg',
    colors: [
      { id: 'pink-carnation', name: 'Rose Pink', outer: '#C96584', mid: '#EE9BB4', inner: '#FFDCE7', center: '#B04668', swatchHex: '#EC93AE' },
      { id: 'peach-carnation', name: 'Peach Cream', outer: '#D68D73', mid: '#F4BBA4', inner: '#FFE6DA', center: '#C06D52', swatchHex: '#F1B39B' },
      { id: 'ivory-carnation', name: 'Ivory Cloud', outer: '#E2D9D4', mid: '#F7F2EF', inner: '#FFFFFF', center: '#CFC2B9', swatchHex: '#F6F1EE' },
      { id: 'ruby-carnation', name: 'Velvet Maroon', outer: '#591229', mid: '#912346', inner: '#CC557A', center: '#400B1C', swatchHex: '#881F40' },
    ],
  },
  {
    id: 'gerberas',
    name: 'Vibrant Gerberas',
    shortName: 'Gerberas',
    meaning: 'Pure happiness & bright energy',
    fragrance: 'Fresh clean petal',
    group: 'bright',
    perStem: 45,
    seasonal: false,
    defaultColorId: 'coral-gerbera',
    image: '/src/assets/images/gerbera_coral_bouquet_1798128231542.jpg',
    colors: [
      { id: 'coral-gerbera', name: 'Coral Joy', outer: '#D1545C', mid: '#F28B8C', inner: '#FFD0CC', center: '#593420', swatchHex: '#EE8285' },
      { id: 'sunny-gerbera', name: 'Sunny Yellow', outer: '#CC940F', mid: '#F5C632', inner: '#FFEE94', center: '#5E3818', swatchHex: '#F2C028' },
      { id: 'blush-gerbera', name: 'Soft Blush', outer: '#D68098', mid: '#F4B6C7', inner: '#FFE5EC', center: '#7C4B33', swatchHex: '#F1B0C2' },
      { id: 'red-gerbera', name: 'Scarlet', outer: '#8C152B', mid: '#CC2C49', inner: '#F2748A', center: '#3B1810', swatchHex: '#C22642' },
    ],
  },
  {
    id: 'lotus',
    name: 'Sacred Pink Lotus',
    shortName: 'Lotus',
    meaning: 'Devotion, purity & Braj heritage',
    fragrance: 'Sweet sacred lotus',
    group: 'festive',
    perStem: 75,
    seasonal: false,
    defaultColorId: 'sacred-pink',
    image: '/src/assets/images/single_pink_lotus_stem.jpg',
    colors: [
      { id: 'sacred-pink', name: 'Sacred Blush', outer: '#BE547B', mid: '#E893B1', inner: '#FFE6EE', center: '#F2C13A', swatchHex: '#E68CAE' },
      { id: 'pearl-lotus', name: 'White Pearl', outer: '#DDD2D6', mid: '#F7F1F3', inner: '#FFFFFF', center: '#EBB82D', swatchHex: '#F5EFF1' },
    ],
  },
  {
    id: 'marigold',
    name: 'Golden Marigold',
    shortName: 'Marigold',
    meaning: 'Celebration, blessings & warmth',
    fragrance: 'Warm festive genda',
    group: 'festive',
    perStem: 30,
    seasonal: false,
    defaultColorId: 'saffron',
    image: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
    colors: [
      { id: 'saffron', name: 'Saffron Orange', outer: '#B84408', mid: '#EB7412', inner: '#FFB238', center: '#8C3205', swatchHex: '#E86E0E' },
      { id: 'genda-gold', name: 'Marigold Gold', outer: '#C48108', mid: '#F2B41A', inner: '#FFE26A', center: '#A36606', swatchHex: '#F0B016' },
    ],
  },
  {
    id: 'jasmine',
    name: 'Mogra Jasmine',
    shortName: 'Jasmine',
    meaning: 'Sweet fragrance & serene love',
    fragrance: 'Pure Indian mogra',
    group: 'festive',
    perStem: 40,
    seasonal: false,
    defaultColorId: 'mogra-ivory',
    image: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
    colors: [
      { id: 'mogra-ivory', name: 'Pure Mogra', outer: '#DBD7CE', mid: '#F5F3EE', inner: '#FFFFFF', center: '#E3D396', swatchHex: '#FAF9F6' },
    ],
  },
  {
    id: 'daisies',
    name: 'Meadow Daisies',
    shortName: 'Daisies',
    meaning: 'Innocence & bright everyday joy',
    fragrance: 'Soft chamomile',
    group: 'bright',
    perStem: 35,
    seasonal: false,
    defaultColorId: 'white-daisy',
    image: '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
    colors: [
      { id: 'white-daisy', name: 'Chamomile White', outer: '#E0DCD6', mid: '#F9F7F5', inner: '#FFFFFF', center: '#F2B82E', swatchHex: '#FFFFFF' },
      { id: 'pink-daisy', name: 'Blush Daisy', outer: '#D98AA1', mid: '#F3C0CE', inner: '#FFEBF0', center: '#EFA92E', swatchHex: '#F1BACB' },
      { id: 'butter-daisy', name: 'Buttercup', outer: '#CFA824', mid: '#F5D860', inner: '#FFF6B8', center: '#C97B18', swatchHex: '#F2D254' },
    ],
  },
  {
    id: 'lavender',
    name: 'Field Lavender',
    shortName: 'Lavender',
    meaning: 'Calm, grace & sweet fragrance',
    fragrance: 'Pure French lavender',
    group: 'bright',
    perStem: 45,
    seasonal: true,
    defaultColorId: 'violet',
    image: '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
    colors: [
      { id: 'violet', name: 'French Violet', outer: '#5B458C', mid: '#8A70BD', inner: '#C7B8EA', center: '#48346F', swatchHex: '#8469BA' },
      { id: 'rose-lav', name: 'Lilac Blush', outer: '#8E5384', mid: '#BD84B3', inner: '#EACBE4', center: '#6D3B65', swatchHex: '#B87EAE' },
    ],
  },
  {
    id: 'bluebells',
    name: 'Woodland Bluebells',
    shortName: 'Bluebells',
    meaning: 'Everlasting kindness & wonder',
    fragrance: 'Honeyed woodland',
    group: 'bright',
    perStem: 60,
    seasonal: true,
    defaultColorId: 'indigo',
    image: '/src/assets/images/natural_bouquet_bluebells_1798103517687.jpg',
    colors: [
      { id: 'indigo', name: 'Periwinkle Blue', outer: '#3D56A6', mid: '#6B85D6', inner: '#BCCCF8', center: '#2B3E7D', swatchHex: '#637ED1' },
      { id: 'sky-bell', name: 'Soft Sky', outer: '#5C82BA', mid: '#8FB4E6', inner: '#CFE3FF', center: '#3F6091', swatchHex: '#88AEE3' },
    ],
  },
];

export const ATELIER_FILLERS: AtelierFillerDef[] = [
  { id: 'eucalyptus', name: 'Silver Eucalyptus', note: 'Fragrant dusty-green oval leaves', extra: 49, swatchHex: '#7A9A84' },
  { id: 'babysbreath', name: "Baby's Breath", note: 'Airy cloud of tiny white florets', extra: 59, swatchHex: '#FBF7F8' },
  { id: 'olive', name: 'Olive Foliage', note: 'Editorial Mediterranean sprigs', extra: 45, swatchHex: '#6E825E' },
  { id: 'fern', name: 'Silk Fern Fronds', note: 'Arching feathery green backdrop', extra: 39, swatchHex: '#4E7354' },
  { id: 'wheat', name: 'Golden Wheat', note: 'Warm rustic dried golden stalks', extra: 49, swatchHex: '#D8B56C' },
  { id: 'dustymiller', name: 'Dusty Miller', note: 'Velvety frosted silver-sage leaf', extra: 55, swatchHex: '#B6C4BC' },
  { id: 'ruscus', name: 'Italian Ruscus', note: 'Glossy sculptural dark stems', extra: 49, swatchHex: '#3D6344' },
  { id: 'pampas', name: 'Dried Pampas Plumes', note: 'Soft neutral feathered height', extra: 69, swatchHex: '#E5D3BE' },
];

export const ATELIER_STYLES: AtelierStyleDef[] = [
  { id: 'spiral', name: 'Hand-Tied Spiral', note: 'Classic florist fan wrapped cleanly', extra: 0, baseFee: 179, image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg' },
  { id: 'korean', name: 'Korean Pleated Wrap', note: 'Layered billowing couture tissue', extra: 90, baseFee: 239, image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg' },
  { id: 'dome', name: 'Classic Round Dome', note: 'Lush full symmetrical bridal dome', extra: 70, baseFee: 219, image: '/src/assets/images/pure_white_dome_1798126025813.jpg' },
  { id: 'cascade', name: 'Editorial Cascade', note: 'Tall sweeping stems & airy drape', extra: 120, baseFee: 259, image: '/src/assets/images/royal_wine_cascade_1798126024856.jpg' },
  { id: 'hatbox', name: 'Luxury Velvet Hatbox', note: 'Cylindrical keepsake velvet box', extra: 199, baseFee: 299, image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg' },
  { id: 'vase', name: 'Matte Ceramic Vase', note: 'Sculptural stoneware vessel', extra: 249, baseFee: 329, image: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg' },
];

export const ATELIER_WRAPS: AtelierWrapDef[] = [
  {
    id: 'white-linen',
    name: 'Pure White Linen',
    note: 'Crisp boutique cotton-linen',
    extra: 0,
    backHex: '#F3ECE9',
    frontHex: '#FFFFFF',
    foldHex: '#ECE1DD',
    strokeHex: '#D0B9B2',
    textHex: '#2D141C',
    liningHex: '#FFFDFB',
  },
  {
    id: 'blush-tissue',
    name: 'Rose Blush Tissue',
    note: 'Soft translucent petal pink',
    extra: 40,
    backHex: '#EFC0CE',
    frontHex: '#FBE1E8',
    foldHex: '#E8AEC0',
    strokeHex: '#CC849C',
    textHex: '#4E0F24',
    liningHex: '#FFF4F7',
  },
  {
    id: 'wine-velvet',
    name: 'Deep Wine Velvet',
    note: 'Signature crimson couture',
    extra: 80,
    backHex: '#4A0E22',
    frontHex: '#7A1937',
    foldHex: '#380919',
    strokeHex: '#B42E57',
    textHex: '#FFFFFF',
    liningHex: '#F6E6EA',
  },
  {
    id: 'kraft-rustic',
    name: 'Natural Craft Kraft',
    note: 'Warm unbleached studio paper',
    extra: 30,
    backHex: '#B59372',
    frontHex: '#D8BA9A',
    foldHex: '#A27F5E',
    strokeHex: '#876546',
    textHex: '#3C2716',
    liningHex: '#FAF3EA',
  },
  {
    id: 'champagne-organza',
    name: 'Champagne Organza',
    note: 'Sheer pearlescent gold shimmer',
    extra: 70,
    backHex: '#E2D0B6',
    frontHex: '#F8F0E3',
    foldHex: '#D5C0A3',
    strokeHex: '#B99E76',
    textHex: '#3B2B17',
    liningHex: '#FFFBF5',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    note: 'Calm eucalyptus matte paper',
    extra: 50,
    backHex: '#8DA494',
    frontHex: '#CBE0D0',
    foldHex: '#7B9382',
    strokeHex: '#5B7261',
    textHex: '#1D3324',
    liningHex: '#F4F8F4',
  },
  {
    id: 'midnight-plum',
    name: 'Midnight Plum',
    note: 'Rich royal evening violet',
    extra: 75,
    backHex: '#3D223C',
    frontHex: '#5E365C',
    foldHex: '#2E182D',
    strokeHex: '#8C5C8A',
    textHex: '#FFFFFF',
    liningHex: '#F3EAF2',
  },
  {
    id: 'soft-lilac',
    name: 'Soft French Lilac',
    note: 'Dreamy lavender pastel sheet',
    extra: 45,
    backHex: '#C5B8DC',
    frontHex: '#E8E0F4',
    foldHex: '#B4A5CF',
    strokeHex: '#8E7AB5',
    textHex: '#32224A',
    liningHex: '#F8F5FC',
  },
  {
    id: 'dusty-peach',
    name: 'Warm Peach Silk',
    note: 'Sunset apricot linen tissue',
    extra: 45,
    backHex: '#E0B49F',
    frontHex: '#F7DDD0',
    foldHex: '#D4A18B',
    strokeHex: '#B88068',
    textHex: '#4A281A',
    liningHex: '#FFF6F1',
  },
  {
    id: 'obsidian-couture',
    name: 'Obsidian Couture',
    note: 'Editorial matte black Korean wrap',
    extra: 90,
    backHex: '#1E1A1D',
    frontHex: '#302A2E',
    foldHex: '#151214',
    strokeHex: '#6E625B',
    textHex: '#FFFFFF',
    liningHex: '#F5EDE8',
  },
];

export const ATELIER_RIBBONS: AtelierRibbonDef[] = [
  { id: 'velvet-rose', name: 'Velvet Rose', hex: '#8C1D40', shadeHex: '#5B1028', highlightHex: '#C23C66' },
  { id: 'blush-silk', name: 'Blush Silk', hex: '#E38FA8', shadeHex: '#BF6782', highlightHex: '#F9C5D4' },
  { id: 'pearl-ivory', name: 'Pearl Ivory', hex: '#F4EAE6', shadeHex: '#D1BFC0', highlightHex: '#FFFFFF' },
  { id: 'champagne-gold', name: 'Champagne Gold', hex: '#CFA55B', shadeHex: '#9C7430', highlightHex: '#EDD092' },
  { id: 'forest-green', name: 'Forest Green', hex: '#2B5338', shadeHex: '#1A3623', highlightHex: '#487A59' },
  { id: 'muted-lavender', name: 'Muted Lavender', hex: '#8B73B5', shadeHex: '#634C8A', highlightHex: '#BCA8DC' },
  { id: 'crimson-wine', name: 'Crimson Wine', hex: '#641028', shadeHex: '#3F0718', highlightHex: '#9E294A' },
  { id: 'dusty-blue', name: 'Dusty Slate Blue', hex: '#6A84A8', shadeHex: '#475E80', highlightHex: '#9DB4D4' },
  { id: 'terracotta', name: 'Warm Terracotta', hex: '#BA654C', shadeHex: '#87422F', highlightHex: '#E0927B' },
  { id: 'midnight-noir', name: 'Midnight Noir', hex: '#211C1E', shadeHex: '#0F0C0D', highlightHex: '#544A4E' },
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
  { id: 'ferrero', name: 'Gold Hazelnut Box', note: 'Classic celebration box', extra: 449, accentHex: '#C89B3C', image: '/src/assets/images/gold_hazelnut_box_1798126043655.jpg' },
  { id: 'polaroid', name: 'Mini Polaroid Prints', note: 'Set of 2 keepsake photo cards', extra: 149, accentHex: '#8C1D40', image: '/src/assets/images/sunflora_muse_hero.jpg' },
  { id: 'fairy-lights', name: 'Warm Fairy LED Wrap', note: 'Subtle golden micro-light strand', extra: 129, accentHex: '#E0A830', image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg' },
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
      { flowerId: 'roses', colorId: 'ruby', count: 5 },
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
      { flowerId: 'roses', colorId: 'blush', count: 4 },
      { flowerId: 'peonies', colorId: 'cream-peony', count: 3 },
      { flowerId: 'ranunculus', colorId: 'rose-quartz', count: 3 },
      { flowerId: 'tulips', colorId: 'rose-tulip', count: 2 },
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
      { flowerId: 'sunflowers', colorId: 'golden', count: 4 },
      { flowerId: 'daisies', colorId: 'white-daisy', count: 4 },
      { flowerId: 'roses', colorId: 'ivory', count: 2 },
      { flowerId: 'gerberas', colorId: 'sunny-gerbera', count: 2 },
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
      { flowerId: 'roses', colorId: 'wine', count: 5 },
      { flowerId: 'orchids', colorId: 'plum-orchid', count: 3 },
      { flowerId: 'peonies', colorId: 'crimson-peony', count: 2 },
      { flowerId: 'ranunculus', colorId: 'burgundy-ran', count: 2 },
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
      { flowerId: 'hydrangeas', colorId: 'sky-hydrangea', count: 2 },
      { flowerId: 'tulips', colorId: 'white-tulip', count: 3 },
      { flowerId: 'lavender', colorId: 'violet', count: 3 },
      { flowerId: 'bluebells', colorId: 'indigo', count: 2 },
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
    fillers: ['dustymiller', 'olive'],
    addons: [],
    stems: [
      { flowerId: 'roses', colorId: 'ivory', count: 5 },
      { flowerId: 'lilies', colorId: 'white-lily', count: 3 },
      { flowerId: 'orchids', colorId: 'pearl-orchid', count: 2 },
      { flowerId: 'carnations', colorId: 'ivory-carnation', count: 2 },
    ],
    sampleMessage: 'Peace, warmth, and timeless beauty for your new chapter.',
    glowHex: '#F7EEF1',
    image: '/src/assets/images/pure_white_dome_1798126025813.jpg',
  },
  {
    id: 'braj-festive',
    name: 'Sacred Braj Festive',
    mood: 'Lotus, Marigold & Mogra',
    styleId: 'korean',
    wrapId: 'champagne-organza',
    ribbonId: 'champagne-gold',
    cardId: 'wax-sealed',
    fillers: ['ruscus', 'babysbreath'],
    addons: ['ferrero'],
    stems: [
      { flowerId: 'lotus', colorId: 'sacred-pink', count: 4 },
      { flowerId: 'marigold', colorId: 'saffron', count: 4 },
      { flowerId: 'jasmine', colorId: 'mogra-ivory', count: 3 },
      { flowerId: 'roses', colorId: 'ivory', count: 2 },
    ],
    sampleMessage: 'Warm festive blessings wrapped in lotus, marigold, and sweet mogra.',
    glowHex: '#FFEED4',
    image: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
  },
  {
    id: 'couture-noir',
    name: 'Obsidian Blush Couture',
    mood: 'High-Fashion Editorial',
    styleId: 'korean',
    wrapId: 'obsidian-couture',
    ribbonId: 'champagne-gold',
    cardId: 'wax-sealed',
    fillers: ['pampas', 'eucalyptus'],
    addons: ['fairy-lights'],
    stems: [
      { flowerId: 'peonies', colorId: 'coral-peony', count: 3 },
      { flowerId: 'hydrangeas', colorId: 'pink-hydrangea', count: 2 },
      { flowerId: 'roses', colorId: 'blush', count: 4 },
      { flowerId: 'carnations', colorId: 'peach-carnation', count: 3 },
    ],
    sampleMessage: 'Bold, romantic, and unforgettable — crafted strictly for you.',
    glowHex: '#F0D5DC',
    image: '/src/assets/images/carnation_pastel_bouquet_1798128229755.jpg',
  },
];

export function getFlowerDef(id: FlowerSpeciesId): AtelierFlowerDef {
  return ATELIER_FLOWERS.find((f) => f.id === id) ?? ATELIER_FLOWERS[0];
}

export function getColorSwatch(flowerId: FlowerSpeciesId, colorId: string): FlowerColorSwatch {
  const flower = getFlowerDef(flowerId);
  return flower.colors.find((c) => c.id === colorId) ?? flower.colors[0];
}
