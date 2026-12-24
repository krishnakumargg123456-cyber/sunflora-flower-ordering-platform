import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  getSellerById,
  lookupPinAcrossCities,
  resolveDeliveryLabel,
} from '../../data/cities';
import type {
  BlogArticle,
  CartItem,
  CityConfig,
  DemoOrderRecord,
  PinZoneInfo,
  StoreProduct,
} from '../../data/storeData';
import { BespokeBouquetAtelier } from '../atelier/BespokeBouquetAtelier';

interface SearchModalProps {
  open: boolean;
  query: string;
  onChange: (q: string) => void;
  onSubmit: (q: string) => void;
  onClose: () => void;
}

export function SearchModal({ open, query, onChange, onSubmit, onClose }: SearchModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search flowers and gifts"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#4E0F24]/40 pt-20 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="mx-4 w-full max-w-xl rounded-2xl bg-[#FFF5F7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(query);
          }}
          className="flex items-center gap-3 border-b border-[#4E0F24]/20 pb-3"
        >
          <Search className="h-5 w-5 text-[#6B4350]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search roses, sunflowers, chocolates, birthday..."
            className="w-full bg-transparent text-sm text-[#2D141C] placeholder:text-[#6B4350] focus:outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close search">
            <X className="h-4 w-4 text-[#4E0F24]" />
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Roses', 'Sunflowers', 'Chocolate', 'Teddy', 'Birthday', 'Anniversary'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onSubmit(term)}
              className="rounded-full border border-[#4E0F24]/15 bg-[#FCE4EA]/60 px-3.5 py-1 text-xs font-medium text-[#4E0F24] hover:bg-[#4E0F24] hover:text-[#FFFFFF]"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ProductModalProps {
  product: StoreProduct | null;
  allProducts?: StoreProduct[];
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  isWishlisted: boolean;
  onClose: () => void;
  onSelectProduct?: (product: StoreProduct) => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductDetailModal({
  product,
  allProducts = [],
  activeCity,
  selectedPinZone,
  isWishlisted,
  onClose,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
}: ProductModalProps) {
  const [note, setNote] = useState('');
  const [pinCheck, setPinCheck] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  useEffect(() => {
    setNote('');
    setPinStatus(null);
    setPinCheck(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  }, [product?.id, selectedPinZone?.pincode, activeCity.defaultPincode]);

  if (!product) return null;

  const cityAvail = product.cityAvailability[activeCity.id];
  const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
  const sellerLabel = seller
    ? `${seller.name} · ${seller.area}, ${activeCity.name}`
    : product.sourceLabel;
  const deliveryInfo = resolveDeliveryLabel(
    activeCity,
    selectedPinZone,
    cityAvail?.sameDayEligible ?? false
  );

  const related = allProducts
    .filter((p) => p.id !== product.id && p.menuSection === product.menuSection)
    .slice(0, 3);

  const handleCheckPin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pinCheck.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinStatus('Please enter a 6-digit PIN code.');
      return;
    }
    const found = lookupPinAcrossCities(cleaned);
    if (!found) {
      setPinStatus(`Not currently serviceable in ${cleaned} (demo Mathura zones only).`);
      return;
    }
    const res = resolveDeliveryLabel(
      found.city,
      found.zone,
      cityAvail?.sameDayEligible ?? false
    );
    setPinStatus(`${found.zone.pincode} — ${res.text} (preview check).`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-[60] flex h-screen w-screen flex-col overflow-y-auto bg-[#FFF5F7] text-[#2D141C]"
    >
      <header className="sticky top-0 z-20 border-b border-[#8C1D40]/12 bg-[#FFF5F7]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#8C1D40] hover:text-[#B42E57]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <span className="font-editorial text-xl text-[#8C1D40]">sunflora.</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="text-[#8C1D40]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="aspect-[4/4.4] bg-[#FCE4EA]/65 lg:col-span-6">
            <img
              src={product.image}
              alt={product.imageAlt}
              className={`h-full w-full ${
                product.blendMultiply
                  ? 'object-contain p-8 mix-blend-multiply'
                  : 'object-cover'
              }`}
            />
          </div>

          <div className="flex flex-col lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C1D40]/70">
              {sellerLabel}
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-normal leading-[1.06] text-[#8C1D40] sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#2D141C] tabular-nums">
                ₹{product.price}
              </span>
              {product.mrp && (
                <span className="text-sm text-[#2D141C]/45 line-through tabular-nums">
                  ₹{product.mrp}
                </span>
              )}
              <span className="text-[11px] text-[#2D141C]/55">Demo catalogue pricing</span>
            </div>

            {product.isSeasonal && (
              <p className="mt-3 border border-[#8C1D40]/20 bg-[#FCE4EA]/60 px-3 py-2 text-xs text-[#8C1D40]">
                {product.seasonalNote ??
                  'Seasonal bloom — availability depends on daily seller inventory.'}
              </p>
            )}

            <p className="mt-5 text-sm leading-relaxed text-[#2D141C]/75">
              {product.description}
            </p>

            {/* Per-product PIN Delivery Checker */}
            <div className="mt-6 border-y border-[#8C1D40]/14 py-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#8C1D40]">
                <MapPin className="h-3.5 w-3.5 text-[#B42E57]" />
                <span>{deliveryInfo.text}</span>
              </div>
              <form onSubmit={handleCheckPin} className="mt-3 flex max-w-sm gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCheck}
                  onChange={(e) => setPinCheck(e.target.value)}
                  placeholder="Check PIN e.g. 281001"
                  className="h-9 flex-1 border border-[#8C1D40]/22 bg-white/75 px-3 text-xs tabular-nums focus:border-[#8C1D40] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 border border-[#8C1D40] px-4 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C1D40] hover:bg-[#8C1D40] hover:text-[#FFF5F7]"
                >
                  Check
                </button>
              </form>
              {pinStatus && <p className="mt-2 text-[11px] text-[#8C1D40]/80">{pinStatus}</p>}
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.12em] text-[#2D141C]/55">
                  Size / Count
                </dt>
                <dd className="mt-0.5 font-medium text-[#8C1D40]">{product.sizeLabel}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.12em] text-[#2D141C]/55">
                  Care Guidance
                </dt>
                <dd className="mt-0.5 font-medium text-[#8C1D40]">
                  {product.category === 'gifts'
                    ? 'Store cool & dry'
                    : 'Trim stems diagonally, cool water'}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <label htmlFor="modal-note" className="block text-xs font-semibold text-[#8C1D40]">
                {product.supportsPersonalisation
                  ? 'Personalised Name / Greeting Card Message'
                  : 'Complimentary Greeting Card Message (Optional)'}
              </label>
              <input
                id="modal-note"
                type="text"
                maxLength={100}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a personal note..."
                className="mt-2 h-11 w-full border border-[#8C1D40]/22 bg-white/75 px-3.5 text-sm focus:border-[#8C1D40] focus:outline-none"
              />
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onAddToCart({
                    id: `${product.id}-${Date.now()}`,
                    productId: product.id,
                    name: product.name,
                    subtitle: product.sourceLabel,
                    image: product.image,
                    unitPrice: product.price,
                    quantity: 1,
                    note: note.trim() || undefined,
                  });
                  onClose();
                }}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-[#8C1D40] text-xs font-semibold tracking-[0.08em] text-[#FFF5F7] uppercase hover:bg-[#4E0F24]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Bag · ₹{product.price}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="flex h-12 w-12 items-center justify-center border border-[#8C1D40]/25 text-[#8C1D40]"
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-[#B42E57] text-[#B42E57]' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-[#8C1D40]/14 pt-10">
            <h2 className="font-editorial text-2xl font-normal text-[#8C1D40]">
              More from this collection
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct?.(item)}
                  className="group text-left"
                >
                  <div className="aspect-[4/4.2] bg-[#FCE4EA]/60 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                        item.blendMultiply
                          ? 'object-contain p-4 mix-blend-multiply'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                  <p className="font-editorial mt-2 text-lg text-[#8C1D40] group-hover:text-[#B42E57]">
                    {item.name}
                  </p>
                  <p className="text-xs font-semibold tabular-nums text-[#2D141C]">
                    ₹{item.price}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

interface CartDrawerProps {
  open: boolean;
  activeCity: CityConfig;
  items: CartItem[];
  selectedPinZone: PinZoneInfo | null;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onOrderPlaced?: (order: DemoOrderRecord) => void;
  onOpenTracker?: () => void;
}

export function StoreCartDrawer({
  open,
  activeCity,
  items,
  selectedPinZone,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onOrderPlaced,
  onOpenTracker,
}: CartDrawerProps) {
  const [coupon, setCoupon] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() =>
    selectedPinZone?.sameDay ? 'Today' : 'Tomorrow'
  );
  const [deliverySlot, setDeliverySlot] = useState('Evening (4 PM – 8 PM)');
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPinZone?.sameDay && deliveryDate === 'Today') {
      setDeliveryDate('Tomorrow');
    }
  }, [selectedPinZone?.sameDay, deliveryDate]);

  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const freeAbove = selectedPinZone?.freeAbove ?? 999;
  const delivery = items.length === 0 || subtotal >= freeAbove ? 0 : selectedPinZone?.deliveryFee ?? 49;
  const total = Math.max(0, subtotal - discount + delivery);

  const handlePlaceOrder = () => {
    const id = `SF-${String(Date.now()).slice(-6)}`;
    const record: DemoOrderRecord = {
      orderId: id,
      placedAt: new Date().toISOString(),
      city: activeCity.name,
      pincode: selectedPinZone?.pincode ?? activeCity.defaultPincode,
      area: selectedPinZone?.area.split('/')[0].trim() ?? activeCity.name,
      deliveryDate,
      deliverySlot,
      recipientName: recipientName.trim() || 'Self / Recipient',
      items: [...items],
      subtotal,
      discount,
      deliveryFee: delivery,
      total,
      stageIndex: 2,
    };
    onOrderPlaced?.(record);
    setOrderPlacedId(id);
    setRecipientName('');
    onClear();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#4E0F24]/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FFF5F7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#4E0F24]/10 px-6 py-4">
          <div>
            <h2 className="font-editorial text-xl text-[#4E0F24]">Your Bag</h2>
            <p className="text-[11px] text-[#6B4350]">
              {activeCity.name}
              {selectedPinZone ? ` · ${selectedPinZone.pincode}` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close bag">
            <X className="h-5 w-5 text-[#4E0F24]" />
          </button>
        </div>

        {orderPlacedId ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#4E0F24] text-[#FCE4EA]">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="font-editorial mt-4 text-2xl text-[#4E0F24]">Demo Order Saved</h3>
            <p className="mt-1 text-xs font-semibold tabular-nums text-[#8C1D40]">
              Order ID: {orderPlacedId}
            </p>
            <p className="mt-2 text-xs text-[#6B4350]">
              This is a preview checkout (no real payment charged). Razorpay
              verification &amp; live dispatch connect on backend launch.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {onOpenTracker && (
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlacedId(null);
                    onClose();
                    onOpenTracker();
                  }}
                  className="h-10 rounded-full bg-[#4E0F24] px-5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#8C1D40]"
                >
                  Track Demo Order
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOrderPlacedId(null);
                  onClose();
                }}
                className="h-10 rounded-full border border-[#4E0F24]/25 px-5 text-xs font-semibold text-[#4E0F24]"
              >
                Continue
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-9 w-9 stroke-[1.4] text-[#B42E57]" />
            <p className="font-editorial mt-3 text-xl text-[#4E0F24]">Your bag is empty</p>
            <p className="mt-1 text-xs text-[#6B4350]">
              Add fresh flowers, gifts or combos from the Flower Menu.
            </p>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-[#4E0F24]/10 overflow-y-auto px-6 py-2">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-lg bg-[#FCE4EA] object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#2D141C]">{item.name}</p>
                        <p className="text-[11px] text-[#6B4350]">{item.subtitle}</p>
                      </div>
                      <button type="button" onClick={() => onRemove(item.id)} aria-label="Remove item">
                        <Trash2 className="h-4 w-4 text-[#6B4350] hover:text-[#4E0F24]" />
                      </button>
                    </div>
                    {item.note && (
                      <p className="mt-1 font-editorial text-xs italic text-[#4E0F24]">
                        “{item.note}”
                      </p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#4E0F24]/20">
                        <button type="button" onClick={() => onUpdateQty(item.id, -1)} className="px-2 py-1">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button type="button" onClick={() => onUpdateQty(item.id, 1)} className="px-2 py-1">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#2D141C]">
                        ₹{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#4E0F24]/10 bg-[#FCE4EA]/65 px-6 py-4 space-y-2.5">
              {/* Surprise recipient + Delivery schedule */}
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Recipient name (optional — for surprise delivery)"
                className="h-9 w-full rounded-full border border-[#4E0F24]/20 bg-[#FFF5F7] px-3.5 text-xs focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Delivery date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="h-9 rounded-full border border-[#4E0F24]/20 bg-[#FFF5F7] px-3 text-[11px] text-[#4E0F24] focus:outline-none"
                >
                  {selectedPinZone?.sameDay && <option value="Today">Today (Same-day)</option>}
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="In 2 days">In 2 days</option>
                </select>
                <select
                  aria-label="Delivery slot"
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="h-9 rounded-full border border-[#4E0F24]/20 bg-[#FFF5F7] px-3 text-[11px] text-[#4E0F24] focus:outline-none"
                >
                  <option>Morning (9 AM – 12 PM)</option>
                  <option>Afternoon (12 PM – 4 PM)</option>
                  <option>Evening (4 PM – 8 PM)</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Coupon (SUNFLORA10)"
                  className="h-9 flex-1 rounded-full border border-[#4E0F24]/20 bg-[#FFF5F7] px-3 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (coupon.trim().toUpperCase() === 'SUNFLORA10') setDiscountApplied(true);
                  }}
                  className="h-9 rounded-full border border-[#4E0F24] px-4 text-xs font-semibold text-[#4E0F24] hover:border-[#8C1D40] hover:text-[#8C1D40]"
                >
                  Apply
                </button>
              </div>
              <dl className="space-y-1 pt-1 text-xs">
                <div className="flex justify-between text-[#6B4350]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums text-[#2D141C]">₹{subtotal}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#4E0F24]">
                    <dt>First-order discount (10%)</dt>
                    <dd className="tabular-nums">−₹{discount}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#6B4350]">
                  <dt>Delivery</dt>
                  <dd className="tabular-nums text-[#2D141C]">
                    {delivery === 0 ? 'Free' : `₹${delivery}`}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#4E0F24]/10 pt-2 text-sm font-semibold text-[#2D141C]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">₹{total}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="h-11 w-full rounded-full bg-[#4E0F24] text-sm font-semibold text-[#FFFFFF] hover:bg-[#8C1D40]"
              >
                Place Demo Order · ₹{total}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

interface BuilderModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

export function BouquetBuilderModal({ open, onClose, onAdd }: BuilderModalProps) {
  return <BespokeBouquetAtelier open={open} onClose={onClose} onAdd={onAdd} />;
}

interface AccountModalProps {
  open: boolean;
  activeCity: CityConfig;
  cities: CityConfig[];
  selectedPinZone: PinZoneInfo | null;
  wishlistCount: number;
  wishlistProducts?: StoreProduct[];
  onSelectCity: (cityId: string) => void;
  onSelectZone: (z: PinZoneInfo) => void;
  onSelectProduct?: (p: StoreProduct) => void;
  onToggleWishlist?: (id: string) => void;
  onClose: () => void;
}

export function AccountInfoModal({
  open,
  activeCity,
  cities,
  selectedPinZone,
  wishlistCount,
  wishlistProducts = [],
  onSelectCity,
  onSelectZone,
  onSelectProduct,
  onToggleWishlist,
  onClose,
}: AccountModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4E0F24]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#FFF5F7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[#4E0F24]">
            Delivery City &amp; Zones
          </h2>
          <button type="button" onClick={onClose} aria-label="Close modal">
            <X className="h-5 w-5 text-[#4E0F24]" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#6B4350]">
          Current launch city:{' '}
          <strong className="text-[#4E0F24]">
            {activeCity.name}, {activeCity.state}
          </strong>
          . Saved wishlist items:{' '}
          <strong className="tabular-nums text-[#4E0F24]">{wishlistCount}</strong>.
        </p>

        {/* Scalable City Selector */}
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B4350]">
            Select City
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cities.map((city) => {
              const selected = city.id === activeCity.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-[#4E0F24] text-[#FFFFFF]'
                      : 'border border-[#4E0F24]/20 text-[#4E0F24] hover:border-[#4E0F24]'
                  }`}
                >
                  {city.name}, {city.state}
                  {city.isDefault ? ' (Launch)' : ''}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-[#6B4350]">
            Additional cities across India can be enabled from the admin dashboard.
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B4350]">
            {activeCity.name} Delivery Zones
          </p>
          {activeCity.deliveryZones.map((zone) => {
            const active = selectedPinZone?.pincode === zone.pincode;
            return (
              <button
                key={zone.pincode}
                type="button"
                onClick={() => {
                  onSelectZone(zone);
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-xs ${
                  active
                    ? 'border-[#4E0F24] bg-[#4E0F24] text-[#FFFFFF]'
                    : 'border-[#4E0F24]/15 text-[#4E0F24] hover:bg-[#FCE4EA]/60'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{zone.area}</p>
                  <p className={`mt-0.5 text-[11px] ${active ? 'text-[#FFFFFF]/80' : 'text-[#6B4350]'}`}>
                    {zone.sameDay ? `Same-day · ${zone.eta.split('(')[0].trim()}` : 'Scheduled next-day only'}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block tabular-nums font-semibold">{zone.pincode}</span>
                  <span className={`block text-[10px] ${active ? 'text-[#FCE4EA]' : 'text-[#6B4350]'}`}>
                    {zone.zoneCode}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {wishlistProducts.length > 0 && (
          <div className="mt-5 border-t border-[#4E0F24]/10 pt-4">
            <p className="text-xs font-semibold text-[#4E0F24]">Saved Wishlist</p>
            <div className="mt-2 space-y-2">
              {wishlistProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#4E0F24]/10 bg-[#FCE4EA]/40 p-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct?.(item);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#2D141C]">{item.name}</p>
                      <p className="text-[11px] tabular-nums text-[#6B4350]">₹{item.price}</p>
                    </div>
                  </button>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="shrink-0 p-1.5 text-[#6B4350] hover:text-[#8C1D40]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-4 text-[11px] text-[#6B4350]">
          Customer login, live order tracking &amp; partner florist accounts are
          ready to connect in the next phase.
        </p>
      </div>
    </div>
  );
}

interface ArticleModalProps {
  article: BlogArticle | null;
  onClose: () => void;
}

export function ArticleReaderModal({ article, onClose }: ArticleModalProps) {
  if (!article) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4E0F24]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FFF5F7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full bg-[#FCE4EA]">
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF5F7]/90 text-[#4E0F24]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-xs text-[#6B4350]">
            {article.category} · {article.readTime}
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-normal text-[#4E0F24]">
            {article.title}
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#2D141C]">
            {article.content.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
