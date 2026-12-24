import { useEffect, useRef } from 'react';
import { Heart, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface SearchOverlayProps {
  open: boolean;
  query: string;
  onChangeQuery: (value: string) => void;
  onSubmitSearch: (value: string) => void;
  onClose: () => void;
}

const SUGGESTED_TERMS = ['Sunflowers', 'Pink Roses', 'Chocolate', 'Teddy', 'Lilies', 'Birthday'];

export function SearchOverlay({
  open,
  query,
  onChangeQuery,
  onSubmitSearch,
  onClose,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search flowers and gifts"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A3320]/45 pt-16 backdrop-blur-[2px] sm:pt-24"
      onClick={onClose}
    >
      <div
        className="animate-sunflora-in mx-4 w-full max-w-2xl rounded-2xl bg-[#FFFDF7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch(query);
          }}
          className="flex items-center gap-3 border-b border-[#24452B]/20 pb-3"
        >
          <Search className="h-5 w-5 shrink-0 text-[#526355]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Search roses, sunflowers, chocolates, or occasions..."
            className="w-full bg-transparent text-base text-[#1A3320] placeholder:text-[#526355]/65 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onChangeQuery('')}
              className="text-xs font-medium text-[#526355] hover:text-[#1A3320]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#24452B] hover:bg-[#F4EEE0]"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-4">
          <p className="text-xs font-medium text-[#526355]">Popular searches</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SUGGESTED_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSubmitSearch(term)}
                className="rounded-full border border-[#24452B]/15 bg-[#FFF9EC] px-3.5 py-1.5 text-xs font-medium text-[#24452B] transition-colors hover:border-[#24452B] hover:bg-[#24452B] hover:text-[#FFFDF7]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToBag: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  onClose,
  onRemove,
  onMoveToBag,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      className="fixed inset-0 z-50 flex justify-end bg-[#1A3320]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="animate-sunflora-in flex h-full w-full max-w-md flex-col bg-[#FFFDF7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#24452B]/12 px-6 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-[#D99B48]" />
            <h2 className="font-serif text-xl font-medium text-[#1A3320]">
              Saved Wishlist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#24452B] hover:bg-[#F4EEE0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <Heart className="h-9 w-9 stroke-[1.4] text-[#D99B48]" />
            <p className="mt-4 font-serif text-xl text-[#1A3320]">
              No saved gifts yet
            </p>
            <p className="mt-1.5 text-sm text-[#526355]">
              Tap the heart on any bouquet or hamper to keep it handy for later.
            </p>
          </div>
        ) : (
          <div className="flex-1 divide-y divide-[#24452B]/10 overflow-y-auto px-6 py-2">
            {products.map((product) => (
              <div key={product.id} className="flex gap-4 py-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4EEE0]">
                  <SafeImage
                    src={product.image}
                    alt={product.imageAlt}
                    fallbackLabel={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1A3320]">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-1 text-[#526355] hover:text-[#1A3320]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#526355] tabular-nums">
                    ₹{product.price} · {product.sellerName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onMoveToBag(product)}
                    className="mt-3 inline-flex h-8 w-fit items-center gap-1.5 rounded-full bg-[#24452B] px-3.5 text-xs font-semibold text-[#FFFDF7] hover:bg-[#1A3320]"
                  >
                    <ShoppingBag className="h-3 w-3" />
                    <span>Move to Bag</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
