export type ProductCategory = 'flowers' | 'gifts' | 'combos';

export type CategoryFilter = 'all' | 'flowers' | 'gifts' | 'combos' | 'same-day';

export interface PatnaZone {
  id: string;
  name: string;
  pincode: string;
  eta: string;
  cutoff: string;
  deliveryFee: number;
  freeAbove: number;
  sameDayAvailable: boolean;
}

export interface ProductSize {
  label: string;
  detail: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageAlt: string;
  shortDescription: string;
  description: string;
  sourceType: 'own' | 'seller';
  sellerName: string;
  sellerArea: string;
  rating: number;
  reviewCount: number;
  sameDay: boolean;
  isBestseller: boolean;
  tag?: string;
  occasions: string[];
  flowerCount?: string;
  careNote: string;
  sizes: ProductSize[];
  stock: number;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  quantity: number;
  deliveryDate: string;
  cardMessage?: string;
  isCustomBouquet?: boolean;
  customDetails?: string[];
}

export interface BouquetOption {
  id: string;
  label: string;
  price: number;
  detail?: string;
  swatch?: string;
  previewImage?: string;
}

export interface OccasionItem {
  id: string;
  title: string;
  subtitle: string;
  startingPrice: number;
  filterKey: CategoryFilter;
  queryTerm: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  area: string;
  orderTitle: string;
  rating: number;
  date: string;
  quote: string;
}
