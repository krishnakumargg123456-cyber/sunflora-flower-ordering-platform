export type SlideId =
  | 'rose'
  | 'tulip'
  | 'daisy'
  | 'lavender'
  | 'sunflower'
  | 'bluebell';

export interface SlideConfig {
  id: SlideId;
  num: string;
  giantWord: string;
  label: string;
  headline: [string, string, string];
  copy: string;
  composition: string;
  bg: string;
  bgRgb: [number, number, number];
  dark: boolean;
  textColorRgb?: [number, number, number];
  ribbon: string;
  ribbonRgb: [number, number, number];
  petalCells: [number, number, number, number];
  bow: [number, number];
  image: string;
  backdrop: 'white' | 'charcoal';
  cleanInnerGaps?: boolean;
  bottomGapStartY?: number;
  strictGapLum?: number;
  strictGapChroma?: number;
}

export function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const COLOR_LIGHT_HEX = '#ffffff';
export const COLOR_DARK_HEX = '#4e0f24';
export const COLOR_PAGE_BG_HEX = '#fdf0f4';
export const COLOR_LIGHT_RGB = hexToRgb01(COLOR_LIGHT_HEX);
export const COLOR_DARK_RGB = hexToRgb01(COLOR_DARK_HEX);
export const COLOR_PAGE_BG_RGB = hexToRgb01(COLOR_PAGE_BG_HEX);

export const SLIDES: SlideConfig[] = [
  {
    id: 'rose',
    num: '01',
    giantWord: 'Roses',
    label: '01 · HEIRLOOM ROSES',
    headline: ['Velvet', 'Garden', 'roses.'],
    copy: 'Deep ruby garden roses with fresh eucalyptus & blush wrap.',
    composition: 'Heirloom roses & eucalyptus',
    bg: '#f9dfe7',
    bgRgb: hexToRgb01('#f9dfe7'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#8c1d40',
    ribbonRgb: hexToRgb01('#8c1d40'),
    petalCells: [0, 1, 2, 3],
    bow: [0.505, 0.67],
    image: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
    backdrop: 'white',
    cleanInnerGaps: true,
    strictGapLum: 242,
    strictGapChroma: 11,
  },
  {
    id: 'tulip',
    num: '02',
    giantWord: 'Tulips',
    label: '02 · PARROT TULIPS',
    headline: ['Soft', 'Spring', 'tulips.'],
    copy: 'Gracefully arching stems that open in morning light.',
    composition: 'Five pink parrot tulips',
    bg: '#fce6ec',
    bgRgb: hexToRgb01('#fce6ec'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#b42e57',
    ribbonRgb: hexToRgb01('#b42e57'),
    petalCells: [4, 5, 4, 2],
    bow: [0.515, 0.64],
    image: '/src/assets/images/natural_bouquet_tulips_1798103516174.jpg',
    backdrop: 'white',
    cleanInnerGaps: true,
    strictGapLum: 241,
    strictGapChroma: 12,
  },
  {
    id: 'daisy',
    num: '03',
    giantWord: 'Daisies',
    label: '03 · MEADOW DAISIES',
    headline: ['Quiet', 'Sunday', 'daisies.'],
    copy: 'Wild Shasta daisies and chamomile for bright mornings.',
    composition: 'Daisies & meadow grasses',
    bg: '#fdf2f5',
    bgRgb: hexToRgb01('#fdf2f5'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#a64d66',
    ribbonRgb: hexToRgb01('#a64d66'),
    petalCells: [6, 7, 6, 7],
    bow: [0.495, 0.665],
    image: '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
    backdrop: 'charcoal',
    cleanInnerGaps: true,
    strictGapLum: 72,
    strictGapChroma: 18,
  },
  {
    id: 'lavender',
    num: '04',
    giantWord: 'Lavender',
    label: '04 · FIELD LAVENDER',
    headline: ['Calm', 'English', 'lavender.'],
    copy: 'Fragrant violet spikes, gathered fresh by hand.',
    composition: 'English lavender & silver leaf',
    bg: '#f5e4ee',
    bgRgb: hexToRgb01('#f5e4ee'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#8f466e',
    ribbonRgb: hexToRgb01('#8f466e'),
    petalCells: [8, 9, 8, 9],
    bow: [0.495, 0.66],
    image: '/src/assets/images/natural_bouquet_lavender_1798103517792.jpg',
    backdrop: 'white',
    cleanInnerGaps: true,
    strictGapLum: 238,
    strictGapChroma: 14,
  },
  {
    id: 'sunflower',
    num: '05',
    giantWord: 'Sunflowers',
    label: '05 · GOLDEN SUNFLOWERS',
    headline: ['Light', 'All', 'season.'],
    copy: 'Three garden sunflowers with wild chamomile sprigs.',
    composition: 'Sunflowers & wild chamomile',
    bg: '#fce9e6',
    bgRgb: hexToRgb01('#fce9e6'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#b83f56',
    ribbonRgb: hexToRgb01('#b83f56'),
    petalCells: [10, 10, 10, 10],
    bow: [0.495, 0.655],
    image: '/src/assets/images/natural_bouquet_sunflowers_1798103519326.jpg',
    backdrop: 'white',
    cleanInnerGaps: true,
    strictGapLum: 242,
    strictGapChroma: 11,
  },
  {
    id: 'bluebell',
    num: '06',
    giantWord: 'Bluebells',
    label: '06 · GARDEN BLUEBELLS',
    headline: ['Soft', 'Woodland', 'bluebells.'],
    copy: 'Nodding woodland bells arranged with airy foliage.',
    composition: 'Eight fresh bluebell stems',
    bg: '#f2e7f0',
    bgRgb: hexToRgb01('#f2e7f0'),
    dark: false,
    textColorRgb: hexToRgb01('#4e0f24'),
    ribbon: '#8c3c68',
    ribbonRgb: hexToRgb01('#8c3c68'),
    petalCells: [11, 11, 11, 11],
    bow: [0.505, 0.67],
    image: '/src/assets/images/natural_bouquet_bluebells_1798103517687.jpg',
    backdrop: 'white',
    cleanInnerGaps: true,
    strictGapLum: 236,
    strictGapChroma: 15,
  },
];

export interface FinaleSlot {
  slideIdx: number;
  x: number;
  bottom: number;
  height: number;
  from: 'below' | 'left' | 'above' | 'right';
  qStart: number;
  qEnd: number;
}

export const FINALE_DESKTOP_SLOTS: FinaleSlot[] = [
  { slideIdx: 0, x: 792, bottom: 812, height: 541, from: 'below', qStart: -0.03, qEnd: 0.24 },
  { slideIdx: 1, x: 357, bottom: 793, height: 392, from: 'left', qStart: 0.13, qEnd: 0.38 },
  { slideIdx: 4, x: 152, bottom: 793, height: 408, from: 'left', qStart: 0.25, qEnd: 0.5 },
  { slideIdx: 3, x: 553, bottom: 793, height: 466, from: 'above', qStart: 0.37, qEnd: 0.62 },
  { slideIdx: 2, x: 1040, bottom: 795, height: 404, from: 'right', qStart: 0.49, qEnd: 0.74 },
  { slideIdx: 5, x: 1262, bottom: 795, height: 404, from: 'right', qStart: 0.61, qEnd: 0.86 },
];

export const FINALE_UPRIGHT_SLOTS: FinaleSlot[] = [
  { slideIdx: 3, x: 50, bottom: 62, height: 270, from: 'above', qStart: 0.37, qEnd: 0.62 },
  { slideIdx: 4, x: 17, bottom: 65.5, height: 250, from: 'left', qStart: 0.25, qEnd: 0.5 },
  { slideIdx: 5, x: 82, bottom: 65.5, height: 250, from: 'right', qStart: 0.61, qEnd: 0.86 },
  { slideIdx: 1, x: 20, bottom: 89, height: 250, from: 'left', qStart: 0.13, qEnd: 0.38 },
  { slideIdx: 2, x: 81, bottom: 89, height: 250, from: 'right', qStart: 0.49, qEnd: 0.74 },
  { slideIdx: 0, x: 50, bottom: 91, height: 330, from: 'below', qStart: -0.03, qEnd: 0.24 },
];

export const FINALE_DRAW_ORDER = [4, 5, 3, 1, 2, 0];

export const RESTING_PETAL_LAYOUT = [
  { x: 0.111, y: 0.222, size: 58 * 1.32 },
  { x: 0.247, y: 0.548, size: 62 * 1.32 },
  { x: 0.826, y: 0.522, size: 64 * 1.32 },
  { x: 0.702, y: 0.845, size: 60 * 1.32 },
  { x: 0.915, y: 0.735, size: 44 * 1.32 },
];

export const FINALE_STAY_PETALS: { x: number; y: number; slideIdx: number; cell: number; size: number }[] = [
  { x: 0.6, y: 0.055, slideIdx: 0, cell: 0, size: 56 },
  { x: 0.683, y: 0.19, slideIdx: 3, cell: 8, size: 50 },
  { x: 0.925, y: 0.325, slideIdx: 5, cell: 11, size: 52 },
  { x: 0.04, y: 0.395, slideIdx: 4, cell: 10, size: 54 },
  { x: 0.322, y: 0.925, slideIdx: 1, cell: 4, size: 52 },
  { x: 0.487, y: 0.275, slideIdx: 2, cell: 6, size: 48 },
  { x: 0.83, y: 0.12, slideIdx: 0, cell: 2, size: 50 },
];
