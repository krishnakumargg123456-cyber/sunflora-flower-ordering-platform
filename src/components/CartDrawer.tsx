import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, PatnaZone } from '../types/store';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  selectedZone: PatnaZone;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  selectedZone,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState('SF-1048');

  useEffect(() => {
    if (!open) {
      if (step === 'confirmed') setStep('bag');
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, step]);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const discount =
    appliedCoupon === 'SUNFLORA10' ? Math.round(subtotal * 0.1) : 0;
  const qualifiesFreeDelivery = subtotal >= selectedZone.freeAbove;
  const deliveryFee =
    items.length === 0 || qualifiesFreeDelivery ? 0 : selectedZone.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFree = Math.max(0, selectedZone.freeAbove - subtotal);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'SUNFLORA10') {
      setAppliedCoupon(code);
      setCouponError(null);
    } else {
      setCouponError('Try code SUNFLORA10 for 10% off your order.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      return;
    }
    const orderNum = 1040 + Math.floor(Math.random() * 59);
    setConfirmedOrderId(`SF-${orderNum}`);
    setStep('confirmed');
    onClearCart();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#1A3320]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        className="animate-sunflora-in flex h-full w-full max-w-md flex-col bg-[#FFFDF7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#24452B]/12 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#24452B]" />
            <h2 className="font-serif text-xl font-medium text-[#1A3320]">
              {step === 'checkout'
                ? 'Patna Delivery Details'
                : step === 'confirmed'
                ? 'Order Confirmed'
                : 'Your Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#24452B] transition-colors hover:bg-[#F4EEE0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Confirmed state */}
        {step === 'confirmed' ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#24452B] text-[#F5B51B]">
              <Check className="h-7 w-7" />
            </div>
            <h3 className="mt-5 font-serif text-2xl font-medium text-[#1A3320]">
              Order #{confirmedOrderId} Confirmed
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#526355]">
              Thank you, {customerName}. Your fresh arrangement is queued for
              hand-tied preparation and same-day dispatch to{' '}
              <strong>{selectedZone.name}, Patna</strong> ({selectedZone.eta}).
            </p>
            <p className="mt-4 rounded-xl bg-[#FFF9EC] px-4 py-3 text-xs text-[#24452B]">
              This is a homepage preview order confirmation — online Razorpay
              checkout &amp; live tracking will connect in the next phase.
            </p>
            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
              className="mt-7 inline-flex h-11 items-center rounded-full bg-[#24452B] px-7 text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
            >
              Continue Browsing
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#1A3320]"
                >
                  Recipient / Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter full name"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#24452B]/20 bg-[#FFF9EC] px-3.5 text-sm text-[#1A3320] focus:border-[#24452B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-[#1A3320]"
                >
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#24452B]/20 bg-[#FFF9EC] px-3.5 text-sm text-[#1A3320] tabular-nums focus:border-[#24452B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#1A3320]"
                >
                  Delivery Address ({selectedZone.name}, {selectedZone.pincode})
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="House / Flat number, street, nearby landmark"
                  className="mt-1.5 w-full rounded-xl border border-[#24452B]/20 bg-[#FFF9EC] px-3.5 py-2.5 text-sm text-[#1A3320] focus:border-[#24452B] focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-[#24452B]/12 bg-[#FFF9EC] p-4 text-xs">
                <div className="flex justify-between font-medium text-[#1A3320]">
                  <span>Payment Mode</span>
                  <span>Cash on Delivery / UPI on Confirm</span>
                </div>
                <div className="mt-2 flex justify-between text-[#526355]">
                  <span>Total payable</span>
                  <span className="font-semibold text-[#1A3320] tabular-nums">
                    ₹{total}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto space-y-2.5 pt-6">
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#24452B] text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
              >
                Confirm Order · ₹{total}
              </button>
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="inline-flex h-10 w-full items-center justify-center text-xs font-semibold text-[#526355] hover:text-[#1A3320]"
              >
                ← Back to Bag
              </button>
            </div>
          </form>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-10 w-10 stroke-[1.4] text-[#D99B48]" />
            <h3 className="mt-4 font-serif text-xl font-medium text-[#1A3320]">
              Your bag is empty
            </h3>
            <p className="mt-1.5 text-sm text-[#526355]">
              Add fresh blooms, a thoughtful hamper, or build a custom bouquet
              for same-day delivery across Patna.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex h-11 items-center rounded-full bg-[#24452B] px-6 text-sm font-semibold text-[#FFFDF7] hover:bg-[#1A3320]"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <>
            {/* Free delivery threshold indicator */}
            <div className="border-b border-[#24452B]/10 bg-[#FFF9EC] px-6 py-3">
              <p className="text-xs text-[#24452B]">
                {qualifiesFreeDelivery ? (
                  <span className="font-medium">
                    Unlocked free same-day delivery to {selectedZone.name}.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">₹{remainingForFree}</strong> more
                    for free delivery to {selectedZone.name}.
                  </span>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#24452B]/12">
                <div
                  className="h-full rounded-full bg-[#24452B] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (subtotal / selectedZone.freeAbove) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 divide-y divide-[#24452B]/10 overflow-y-auto px-6 py-2">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4EEE0]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1A3320] leading-snug">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#526355]">
                          {item.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#526355]/70 transition-colors hover:text-[#1A3320]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {item.customDetails && (
                      <p className="mt-1 text-[11px] text-[#526355]">
                        {item.customDetails.join(' · ')}
                      </p>
                    )}

                    {item.cardMessage && (
                      <p className="mt-1 font-serif text-xs italic text-[#24452B]">
                        Note: “{item.cardMessage}”
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#24452B]/20">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center text-[#24452B] hover:bg-[#F4EEE0] rounded-l-full"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#1A3320]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center text-[#24452B] hover:bg-[#F4EEE0] rounded-r-full"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-[#1A3320]">
                        ₹{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer totals */}
            <div className="border-t border-[#24452B]/12 bg-[#FFF9EC] px-6 py-5">
              {/* Coupon row */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (SUNFLORA10)"
                  className="h-9 flex-1 rounded-full border border-[#24452B]/20 bg-[#FFFDF7] px-3.5 text-xs text-[#1A3320] placeholder:text-[#526355]/60 focus:border-[#24452B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="h-9 shrink-0 rounded-full border border-[#24452B] px-4 text-xs font-semibold text-[#24452B] transition-colors hover:bg-[#24452B] hover:text-[#FFFDF7]"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="mt-1.5 text-[11px] text-[#8B4D2B]">{couponError}</p>
              )}
              {appliedCoupon && (
                <p className="mt-1.5 text-[11px] font-medium text-[#24452B]">
                  {appliedCoupon} applied — saved ₹{discount}
                </p>
              )}

              <dl className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#526355]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums text-[#1A3320]">₹{subtotal}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#24452B]">
                    <dt>Discount (10%)</dt>
                    <dd className="tabular-nums">−₹{discount}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#526355]">
                  <dt>Delivery ({selectedZone.name})</dt>
                  <dd className="tabular-nums text-[#1A3320]">
                    {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#24452B]/12 pt-2.5 text-sm font-semibold text-[#1A3320]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">₹{total}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#24452B] text-sm font-semibold text-[#FFFDF7] transition-colors hover:bg-[#1A3320]"
              >
                Proceed to Checkout · ₹{total}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
