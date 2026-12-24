import { useEffect, useState } from 'react';
import { Calendar, Check, Heart, MapPin, ShoppingBag, Star, X } from 'lucide-react';
import type { CartItem, PatnaZone, Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductQuickViewProps {
  product: Product | null;
  selectedZone: PatnaZone;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductQuickView({
  product,
  selectedZone,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductQuickViewProps) {
  const [sizeIndex, setSizeIndex] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState('Today · Same-day');
  const [cardMessage, setCardMessage] = useState('');

  useEffect(() => {
    setSizeIndex(0);
    setDeliveryDate('Today · Same-day');
    setCardMessage('');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const selectedSize = product.sizes[sizeIndex] ?? product.sizes[0];
  const unitPrice = product.price + selectedSize.priceDelta;

  const handleAdd = () => {
    onAddToCart({
      id: `${product.id}-${selectedSize.label}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      subtitle: `${selectedSize.label} (${selectedSize.detail})`,
      image: product.image,
      unitPrice,
      quantity: 1,
      deliveryDate,
      cardMessage: cardMessage.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A3320]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-sunflora-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-[#FFFDF7] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFDF7]/90 text-[#1A3320] shadow-sm transition-colors hover:bg-[#F4EEE0]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image */}
          <div className="md:col-span-6">
            <div className="aspect-[4/3] h-full w-full bg-[#F4EEE0] md:aspect-auto md:min-h-[480px]">
              <SafeImage
                src={product.image}
                alt={product.imageAlt}
                fallbackLabel={product.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Purchase module */}
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#526355]">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {product.sellerName} ({product.sellerArea})
                </span>
              </div>

              <h2
                id="quickview-title"
                className="mt-2 font-serif text-3xl font-medium leading-tight text-[#1A3320]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-center gap-3">
                <span className="text-2xl font-semibold text-[#1A3320] tabular-nums">
                  ₹{unitPrice}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#526355]/75 line-through tabular-nums">
                    ₹{product.originalPrice + selectedSize.priceDelta}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-[#526355] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#F5B51B] text-[#F5B51B]" />
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#526355]">
                {product.description}
              </p>

              {/* Size selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#1A3320]">
                  Choose Size
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {product.sizes.map((size, idx) => {
                    const active = idx === sizeIndex;
                    return (
                      <button
                        key={size.label}
                        type="button"
                        onClick={() => setSizeIndex(idx)}
                        className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-[#24452B] bg-[#24452B] text-[#FFFDF7]'
                            : 'border-[#24452B]/20 text-[#1A3320] hover:border-[#24452B]/45'
                        }`}
                      >
                        <span className="block text-xs font-semibold">
                          {size.label}
                        </span>
                        <span
                          className={`block text-[11px] ${
                            active ? 'text-[#FFF9EC]/80' : 'text-[#526355]'
                          }`}
                        >
                          {size.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Slot & Locality check */}
              <div className="mt-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1A3320]">
                  <Calendar className="h-3.5 w-3.5 text-[#D99B48]" />
                  <span>Delivery Date</span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {['Today · Same-day', 'Tomorrow · Morning'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setDeliveryDate(slot)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                        deliveryDate === slot
                          ? 'border-[#24452B] bg-[#FFF9EC] text-[#1A3320]'
                          : 'border-[#24452B]/15 text-[#526355] hover:border-[#24452B]/35'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#24452B]">
                  <MapPin className="h-3.5 w-3.5 text-[#D99B48]" />
                  <span>
                    Deliverable to <strong>{selectedZone.name}</strong> ({selectedZone.eta})
                  </span>
                </p>
              </div>

              {/* Card message */}
              <div className="mt-5">
                <label
                  htmlFor="quickview-card-note"
                  className="block text-xs font-semibold text-[#1A3320]"
                >
                  Free Greeting Card Message
                </label>
                <input
                  id="quickview-card-note"
                  type="text"
                  maxLength={120}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Write a personal note for the recipient..."
                  className="mt-2 h-10 w-full rounded-xl border border-[#24452B]/20 bg-[#FFF9EC] px-3.5 text-sm text-[#1A3320] placeholder:text-[#526355]/60 focus:border-[#24452B] focus:outline-none focus:ring-1 focus:ring-[#24452B]"
                />
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs text-[#526355]">
                <Check className="h-3.5 w-3.5 text-[#24452B]" />
                <span>{product.careNote}</span>
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-[#24452B]/12 pt-5">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#24452B] px-6 text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="tabular-nums">Add to Bag · ₹{unitPrice}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#24452B]/20 text-[#24452B] transition-colors hover:bg-[#F4EEE0]"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? 'fill-[#D99B48] text-[#D99B48]' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
