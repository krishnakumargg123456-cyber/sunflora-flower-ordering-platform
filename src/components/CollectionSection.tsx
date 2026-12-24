import { Check, Heart, Plus, Star, X } from 'lucide-react';
import { CATEGORY_SHOWCASE } from '../data/catalog';
import type { CategoryFilter, Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface CollectionSectionProps {
  products: Product[];
  activeFilter: CategoryFilter;
  searchQuery: string;
  activeOccasion: string | null;
  wishlistIds: string[];
  recentlyAddedId: string | null;
  onFilterChange: (filter: CategoryFilter) => void;
  onClearSearch: () => void;
  onClearOccasion: () => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const FILTER_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'flowers', label: 'Flowers' },
  { key: 'gifts', label: 'Gifts' },
  { key: 'combos', label: 'Combos' },
  { key: 'same-day', label: 'Same-Day' },
];

export function CollectionSection({
  products,
  activeFilter,
  searchQuery,
  activeOccasion,
  wishlistIds,
  recentlyAddedId,
  onFilterChange,
  onClearSearch,
  onClearOccasion,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
}: CollectionSectionProps) {
  const scrollToGrid = () => {
    const el = document.getElementById('product-grid-anchor');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="collection" className="bg-[#FFFDF7] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Shop by Category — 3 Architectural Editorial Cards */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#526355]">
              Curated Departments
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] text-[#1A3320]">
              Shop by Category
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#526355]">
            Explore stems from Sunflora Studio alongside handcrafted gifts from
            partnered Patna makers.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORY_SHOWCASE.map((cat) => {
            const isSelected = activeFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onClearOccasion();
                  onFilterChange(cat.id as CategoryFilter);
                  scrollToGrid();
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] ${
                  isSelected
                    ? 'border-[#24452B] bg-[#FFF9EC]'
                    : 'border-[#24452B]/12 bg-[#FFF9EC]/50 hover:border-[#24452B]/30 hover:bg-[#FFF9EC]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4EEE0]">
                  <SafeImage
                    src={cat.image}
                    alt={cat.imageAlt}
                    fallbackLabel={cat.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-xl font-medium text-[#1A3320]">
                      {cat.title}
                    </h3>
                    <span className="shrink-0 text-xs font-medium text-[#526355] tabular-nums">
                      From ₹{cat.startingPrice}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#526355]">
                    {cat.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#24452B] group-hover:text-[#1A3320]">
                    <span>Browse {cat.title.toLowerCase()}</span>
                    <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bestselling & Filterable Product Grid */}
        <div
          id="product-grid-anchor"
          className="mt-16 scroll-mt-24 border-t border-[#24452B]/12 pt-14 sm:mt-20"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#526355]">
                Bestsellers in Patna
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] text-[#1A3320]">
                {activeOccasion
                  ? `Curated for ${activeOccasion}`
                  : 'Freshly Crafted Favorites'}
              </h2>
            </div>

            {/* Interactive Segmented Filter Control */}
            <div
              role="tablist"
              aria-label="Filter collection"
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F4EEE0] p-1"
            >
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => onFilterChange(tab.key)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] ${
                      active
                        ? 'bg-[#24452B] text-[#FFFDF7] shadow-sm'
                        : 'text-[#24452B]/80 hover:text-[#1A3320]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Search / Occasion Filter Line */}
          {(searchQuery || activeOccasion) && (
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#526355]">
              <span>
                Showing <strong className="tabular-nums text-[#1A3320]">{products.length}</strong>{' '}
                {products.length === 1 ? 'result' : 'results'}
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="inline-flex items-center gap-1.5 border-b border-[#24452B]/30 pb-0.5 font-medium text-[#24452B] hover:border-[#24452B]"
                >
                  <span>Search: “{searchQuery}”</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {activeOccasion && (
                <button
                  type="button"
                  onClick={onClearOccasion}
                  className="inline-flex items-center gap-1.5 border-b border-[#24452B]/30 pb-0.5 font-medium text-[#24452B] hover:border-[#24452B]"
                >
                  <span>Occasion: {activeOccasion}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {/* Product Grid */}
          {products.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#24452B]/12 bg-[#FFF9EC] px-6 py-14 text-center">
              <p className="font-serif text-xl text-[#1A3320]">
                No matching arrangements found
              </p>
              <p className="mt-2 text-sm text-[#526355]">
                Try clearing your filter or explore our complete Patna collection.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  onClearOccasion();
                  onFilterChange('all');
                }}
                className="mt-5 inline-flex h-10 items-center rounded-full bg-[#24452B] px-6 text-xs font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-9 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const wishlisted = wishlistIds.includes(product.id);
                const justAdded = recentlyAddedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="group flex h-full flex-col"
                  >
                    {/* Product Media */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F4EEE0]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`View details for ${product.name}`}
                        className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.imageAlt}
                          fallbackLabel={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </button>

                      {/* Wishlist toggle */}
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={
                          wishlisted
                            ? `Remove ${product.name} from wishlist`
                            : `Save ${product.name} to wishlist`
                        }
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF7]/90 text-[#24452B] backdrop-blur-sm transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            wishlisted
                              ? 'fill-[#D99B48] text-[#D99B48]'
                              : 'stroke-[1.8]'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Clean Unboxed Metadata */}
                    <div className="mt-4 flex flex-1 flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#526355]">
                        <span className="truncate">
                          {product.categoryLabel} · {product.sellerName}
                        </span>
                        {product.tag && (
                          <span className="shrink-0 font-medium text-[#9A6A19]">
                            {product.tag}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1.5 text-[17px] font-semibold leading-snug text-[#1A3320]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left transition-colors hover:text-[#24452B] focus-visible:outline-none focus-visible:underline"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="mt-1 mb-4 text-sm leading-relaxed text-[#526355]">
                        {product.shortDescription}
                      </p>

                      {/* Rating + Price + Action baseline row */}
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#24452B]/10 pt-4">
                        <div className="flex flex-col">
                          <div className="flex items-baseline gap-2">
                            <span className="text-[16px] font-semibold text-[#1A3320] tabular-nums">
                              ₹{product.price}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-[#526355]/75 line-through tabular-nums">
                                ₹{product.originalPrice}
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#526355] tabular-nums">
                            <Star className="h-3 w-3 fill-[#F5B51B] text-[#F5B51B]" />
                            <span>
                              {product.rating.toFixed(1)} ({product.reviewCount})
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] ${
                            justAdded
                              ? 'bg-[#F5B51B] text-[#1A3320]'
                              : 'border border-[#24452B]/25 bg-transparent text-[#24452B] hover:border-[#24452B] hover:bg-[#24452B] hover:text-[#FFFDF7]'
                          }`}
                        >
                          {justAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
