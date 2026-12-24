import type {
  BouquetOption,
  CustomerReview,
  OccasionItem,
  PatnaZone,
  Product,
} from '../types/store';

export const BRAND_LOGO_SRC =
  '/assets/aistudio/Sunflora_Flowers__Gifts___Happiness_Logo_15e067ae.png';

export const HERO_IMAGE_SRC =
  '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg';

export const PATNA_ZONES: PatnaZone[] = [
  {
    id: 'boring-road',
    name: 'Boring Road',
    pincode: '800001',
    eta: '90–120 mins',
    cutoff: '6:30 PM',
    deliveryFee: 49,
    freeAbove: 999,
    sameDayAvailable: true,
  },
  {
    id: 'kankarbagh',
    name: 'Kankarbagh',
    pincode: '800020',
    eta: '2–3 hrs',
    cutoff: '6:00 PM',
    deliveryFee: 49,
    freeAbove: 999,
    sameDayAvailable: true,
  },
  {
    id: 'bailey-road',
    name: 'Bailey Road',
    pincode: '800014',
    eta: '2–3 hrs',
    cutoff: '6:00 PM',
    deliveryFee: 59,
    freeAbove: 999,
    sameDayAvailable: true,
  },
  {
    id: 'patliputra',
    name: 'Patliputra Colony',
    pincode: '800013',
    eta: '90–120 mins',
    cutoff: '6:30 PM',
    deliveryFee: 49,
    freeAbove: 999,
    sameDayAvailable: true,
  },
  {
    id: 'rajendra-nagar',
    name: 'Rajendra Nagar',
    pincode: '800016',
    eta: '2–3 hrs',
    cutoff: '5:30 PM',
    deliveryFee: 59,
    freeAbove: 999,
    sameDayAvailable: true,
  },
  {
    id: 'danapur',
    name: 'Danapur Cantt',
    pincode: '801503',
    eta: '3–4 hrs',
    cutoff: '4:30 PM',
    deliveryFee: 79,
    freeAbove: 1199,
    sameDayAvailable: true,
  },
];

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: 'sf-sunflower-radiance',
    slug: 'sunflower-radiance-bouquet',
    name: 'Sunflower Radiance Bouquet',
    category: 'flowers',
    categoryLabel: 'Flowers',
    price: 799,
    originalPrice: 949,
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
    imageAlt:
      'Hand-tied golden sunflower bouquet with chamomile and eucalyptus wrapped in brown kraft paper with a sunflower ribbon',
    shortDescription: 'Golden sunflowers, chamomile daisies, and fresh eucalyptus in kraft linen.',
    description:
      'Bright farm-cut sunflowers paired with delicate white chamomile and silver-dollar eucalyptus, hand-tied in natural warm kraft paper and finished with a satin sunflower ribbon.',
    sourceType: 'own',
    sellerName: 'Sunflora Studio',
    sellerArea: 'Boring Road',
    rating: 4.9,
    reviewCount: 148,
    sameDay: true,
    isBestseller: true,
    tag: 'Signature',
    occasions: ['Birthday', 'Congratulations', 'Thank You'],
    flowerCount: '6 Sunflowers + Fillers',
    careNote: 'Trim stems diagonally and refresh cool water every two days.',
    sizes: [
      { label: 'Classic', detail: '6 sunflowers', priceDelta: 0 },
      { label: 'Generous', detail: '10 sunflowers', priceDelta: 380 },
      { label: 'Grand', detail: '14 sunflowers', priceDelta: 740 },
    ],
    stock: 18,
  },
  {
    id: 'sf-pink-rose-bouquet',
    slug: 'blush-pink-garden-rose-bouquet',
    name: 'Blush Garden Rose Bouquet',
    category: 'flowers',
    categoryLabel: 'Flowers',
    price: 699,
    originalPrice: 849,
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    imageAlt:
      'Fresh pink garden roses with green fern foliage in ivory linen wrap tied with a forest green satin ribbon',
    shortDescription: 'Soft pink garden roses wrapped in ivory linen with a forest-green bow.',
    description:
      'Layered garden roses in soft blush and petal pink, complemented by airy fern fronds and eucalyptus stems. Hand-wrapped in breathable cream linen with our signature forest-green ribbon.',
    sourceType: 'own',
    sellerName: 'Sunflora Studio',
    sellerArea: 'Patliputra Colony',
    rating: 4.9,
    reviewCount: 214,
    sameDay: true,
    isBestseller: true,
    tag: 'Bestseller',
    occasions: ['Birthday', 'Anniversary', 'Thank You'],
    flowerCount: '12 Garden Roses',
    careNote: 'Keep away from direct afternoon sun; lasts 5–7 days in fresh water.',
    sizes: [
      { label: 'Classic', detail: '12 roses', priceDelta: 0 },
      { label: 'Lush', detail: '20 roses', priceDelta: 450 },
      { label: 'Statement', detail: '30 roses', priceDelta: 920 },
    ],
    stock: 22,
  },
  {
    id: 'sf-chocolate-hamper',
    slug: 'artisan-chocolate-gift-hamper',
    name: 'Artisan Chocolate Hamper',
    category: 'gifts',
    categoryLabel: 'Gifts',
    price: 499,
    originalPrice: 599,
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    imageAlt:
      'Open ivory gift box tied with gold ribbon filled with cocoa truffles, gold-foil craft chocolate bars, dried baby breath, and a cotton greeting card',
    shortDescription: 'Hand-rolled dark truffles, craft bars, dried florals, and a cotton note card.',
    description:
      'An heirloom ivory keepsake box tied in honey-gold satin, curated with small-batch cocoa truffles, three gold-foil craft chocolate bars, a dried floral sprig, and a textured cotton greeting card.',
    sourceType: 'seller',
    sellerName: 'Cacao & Crate',
    sellerArea: 'Boring Road',
    rating: 4.8,
    reviewCount: 96,
    sameDay: true,
    isBestseller: true,
    occasions: ['Birthday', 'Thank You', 'Festivals', 'Congratulations'],
    careNote: 'Store in a cool dry place below 24°C. Eggless & vegetarian.',
    sizes: [
      { label: 'Petite', detail: '12 truffles + 2 bars', priceDelta: 0 },
      { label: 'Signature', detail: '18 truffles + 3 bars', priceDelta: 290 },
      { label: 'Celebration', detail: '24 truffles + 4 bars', priceDelta: 560 },
    ],
    stock: 15,
  },
  {
    id: 'sf-rose-teddy-combo',
    slug: 'crimson-rose-and-teddy-combo',
    name: 'Crimson Rose & Teddy Combo',
    category: 'combos',
    categoryLabel: 'Combos',
    price: 1299,
    originalPrice: 1599,
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    imageAlt:
      'Deep red rose bouquet in ivory wrap beside a soft cream plush teddy bear and a gold-ribboned gift box',
    shortDescription: 'Red rose bouquet paired with a cream plush teddy and gold keepsake box.',
    description:
      'Everything needed for an unforgettable surprise: a fresh bouquet of velvety red roses wrapped in ivory paper, a soft 10-inch cream teddy bear, and a ribboned gift box with your message card.',
    sourceType: 'seller',
    sellerName: 'Kankarbagh Bloom House',
    sellerArea: 'Kankarbagh',
    rating: 4.9,
    reviewCount: 162,
    sameDay: true,
    isBestseller: true,
    tag: 'Most Gifted',
    occasions: ['Anniversary', 'Birthday', 'Wedding'],
    flowerCount: '10 Roses + Teddy + Box',
    careNote: 'Hand-packed in protective sleeve for upright doorstep delivery.',
    sizes: [
      { label: 'Classic', detail: '10 roses + 10" teddy', priceDelta: 0 },
      { label: 'Deluxe', detail: '16 roses + 12" teddy + truffles', priceDelta: 520 },
    ],
    stock: 9,
  },
  {
    id: 'sf-lilies-orchid-vase',
    slug: 'white-lilies-and-orchid-ceramic-vase',
    name: 'White Lilies & Orchid Vase',
    category: 'flowers',
    categoryLabel: 'Flowers',
    price: 1149,
    originalPrice: 1349,
    image: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
    imageAlt:
      'White oriental lilies and purple phalaenopsis orchids arranged in a matte cream ceramic vase with an ivory silk ribbon',
    shortDescription: 'Fragrant white oriental lilies and purple orchids in a matte ceramic vase.',
    description:
      'A poised centerpiece combining crisp white oriental lilies (arriving with fresh buds ready to open) and deep plum phalaenopsis orchids in a reusable matte ivory stoneware cylinder.',
    sourceType: 'seller',
    sellerName: 'Patliputra Florals',
    sellerArea: 'Patliputra Colony',
    rating: 4.8,
    reviewCount: 74,
    sameDay: true,
    isBestseller: false,
    occasions: ['Wedding', 'Anniversary', 'Congratulations', 'Festivals'],
    flowerCount: '4 Lily Stems + 2 Orchid Sprays',
    careNote: 'Remove pollen anthers as buds open to extend vase life up to 10 days.',
    sizes: [
      { label: 'Tabletop', detail: 'Standard ceramic vase', priceDelta: 0 },
      { label: 'Grand', detail: 'Double orchid stems + tall vase', priceDelta: 650 },
    ],
    stock: 11,
  },
  {
    id: 'sf-sunflora-signature-combo',
    slug: 'sunflora-golden-moment-combo',
    name: 'Golden Moment Gift Combo',
    category: 'combos',
    categoryLabel: 'Combos',
    price: 1499,
    originalPrice: 1799,
    image: HERO_IMAGE_SRC,
    imageAlt:
      'Hand-tied bouquet of golden sunflowers and blush garden roses beside an ivory gold-ribboned gift box',
    shortDescription: 'Sunflowers, blush roses, and a gold-ribboned ivory celebration box.',
    description:
      'Our flagship Patna pairing: radiant sunflowers and blush garden roses hand-tied in textured cream linen, accompanied by a matching gold-ribboned keepsake gift box filled with artisan treats.',
    sourceType: 'own',
    sellerName: 'Sunflora Studio',
    sellerArea: 'Boring Road',
    rating: 5.0,
    reviewCount: 83,
    sameDay: true,
    isBestseller: true,
    tag: 'New Season',
    occasions: ['Birthday', 'Anniversary', 'Congratulations', 'Wedding'],
    flowerCount: '12 Mixed Stems + Gift Box',
    careNote: 'Includes flower food sachet and a wax-sealed greeting card.',
    sizes: [
      { label: 'Signature', detail: 'Mixed bouquet + classic box', priceDelta: 0 },
      { label: 'Heirloom', detail: 'Large bouquet + deluxe box', priceDelta: 690 },
    ],
    stock: 14,
  },
];

export const CATEGORY_SHOWCASE = [
  {
    id: 'flowers',
    title: 'Fresh Flowers',
    subtitle: 'Sunflowers, roses, lilies, and orchids cut every morning.',
    itemCount: 3,
    startingPrice: 699,
    image: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
    imageAlt: 'Blush garden roses wrapped in ivory linen',
  },
  {
    id: 'gifts',
    title: 'Thoughtful Gifts',
    subtitle: 'Artisan chocolates, hampers, plush keepsakes, and cards.',
    itemCount: 1,
    startingPrice: 499,
    image: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
    imageAlt: 'Ivory chocolate hamper box with satin gold ribbon',
  },
  {
    id: 'combos',
    title: 'Signature Combos',
    subtitle: 'Curated flower and gift pairings ready to surprise.',
    itemCount: 2,
    startingPrice: 1299,
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
    imageAlt: 'Red roses paired with cream teddy and gold gift box',
  },
] as const;

export const OCCASIONS: OccasionItem[] = [
  {
    id: 'birthday',
    title: 'Birthday',
    subtitle: 'Sunflowers, cheerful roses & sweet hampers',
    startingPrice: 499,
    filterKey: 'all',
    queryTerm: 'Birthday',
  },
  {
    id: 'anniversary',
    title: 'Anniversary',
    subtitle: 'Garden roses, lilies & romantic combos',
    startingPrice: 699,
    filterKey: 'all',
    queryTerm: 'Anniversary',
  },
  {
    id: 'wedding',
    title: 'Wedding & Gifts',
    subtitle: 'Ivory orchid vases & keepsake boxes',
    startingPrice: 1149,
    filterKey: 'all',
    queryTerm: 'Wedding',
  },
  {
    id: 'congratulations',
    title: 'Congratulations',
    subtitle: 'Bright blooms to celebrate big milestones',
    startingPrice: 799,
    filterKey: 'all',
    queryTerm: 'Congratulations',
  },
  {
    id: 'thank-you',
    title: 'Thank You',
    subtitle: 'Small-batch chocolates & delicate stems',
    startingPrice: 499,
    filterKey: 'all',
    queryTerm: 'Thank You',
  },
  {
    id: 'festivals',
    title: 'Festivals',
    subtitle: 'Warm golden hampers & centerpiece florals',
    startingPrice: 499,
    filterKey: 'all',
    queryTerm: 'Festivals',
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Ananya Verma',
    area: 'Boring Road',
    orderTitle: 'Sunflower Radiance Bouquet',
    rating: 5,
    date: 'Ordered 4 days ago',
    quote:
      'Delivered to my sister within two hours of ordering. Every sunflower looked freshly cut from the farm and the handwritten card felt genuinely thoughtful.',
  },
  {
    id: 'rev-2',
    author: 'Rohan Sinha',
    area: 'Kankarbagh',
    orderTitle: 'Crimson Rose & Teddy Combo',
    rating: 5,
    date: 'Ordered last week',
    quote:
      'Finally a gifting store in Patna that packages things with real restraint instead of loud plastic wrap. My wife kept the ivory ribbon box on her dresser.',
  },
  {
    id: 'rev-3',
    author: 'Priya Kumari',
    area: 'Patliputra Colony',
    orderTitle: 'White Lilies & Orchid Vase',
    rating: 5,
    date: 'Ordered 2 weeks ago',
    quote:
      'Half the lilies arrived as crisp buds and opened over the next three days. The ceramic vase alone feels like something from a boutique home store.',
  },
];

export const BOUQUET_FLOWERS: BouquetOption[] = [
  {
    id: 'sunflowers',
    label: 'Golden Sunflowers',
    price: 45,
    detail: 'Bright & cheerful',
    swatch: '#F5B51B',
    previewImage: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
  },
  {
    id: 'pink-roses',
    label: 'Blush Garden Roses',
    price: 55,
    detail: 'Soft & romantic',
    swatch: '#E59AA8',
    previewImage: '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg',
  },
  {
    id: 'lilies-orchids',
    label: 'Lilies & Orchids',
    price: 75,
    detail: 'Fragrant & poised',
    swatch: '#8B4D8C',
    previewImage: '/src/assets/images/product_lilies_orchid_arrangement_1798097330625.jpg',
  },
  {
    id: 'mixed',
    label: 'Sunflora Mixed',
    price: 60,
    detail: 'Sunflowers + roses',
    swatch: '#D99B48',
    previewImage: HERO_IMAGE_SRC,
  },
];

export const BOUQUET_STEM_COUNTS: BouquetOption[] = [
  { id: '10', label: '10 Stems', price: 0, detail: 'Intimate hand-tied' },
  { id: '16', label: '16 Stems', price: 0, detail: 'Classic generous' },
  { id: '24', label: '24 Stems', price: 0, detail: 'Statement bouquet' },
];

export const BOUQUET_WRAPS: BouquetOption[] = [
  { id: 'ivory-linen', label: 'Ivory Linen', price: 90, swatch: '#F5EFE1' },
  { id: 'natural-kraft', label: 'Natural Kraft', price: 50, swatch: '#C8A882' },
  { id: 'forest-cotton', label: 'Forest Green', price: 110, swatch: '#24452B' },
];

export const BOUQUET_RIBBONS: BouquetOption[] = [
  { id: 'sunflower-gold', label: 'Sunflower Gold', price: 0, swatch: '#F5B51B' },
  { id: 'ivory-silk', label: 'Ivory Silk', price: 0, swatch: '#EAE3D5' },
  { id: 'forest-satin', label: 'Forest Satin', price: 0, swatch: '#24452B' },
];

export const BOUQUET_ADDONS: BouquetOption[] = [
  { id: 'card', label: 'Cotton Greeting Card', price: 0, detail: 'Included free' },
  { id: 'chocolates', label: 'Truffle Box (8 pcs)', price: 299, detail: 'Artisan dark cocoa' },
  { id: 'teddy', label: 'Cream Plush Teddy', price: 449, detail: '10-inch keepsake' },
];
