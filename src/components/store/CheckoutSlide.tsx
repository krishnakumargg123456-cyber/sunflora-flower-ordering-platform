import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import type { AuthUser, SavedAddress } from '../../auth/types';
import {
  APPROVED_LOGO_SRC,
  type CartItem,
  type CityConfig,
  type OrderRecord,
  type PaymentMethod,
  type PinZoneInfo,
} from '../../data/storeData';
import {
  sunfloraApi,
  type CheckoutOrderPayload,
  type CouponRecord,
  type DeliverySlotRecord,
  type OrderQuoteResponse,
  type PaymentConfigResponse,
} from '../../lib/api';
import { loadRazorpayCheckout } from '../../lib/razorpay';

const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type StepId = 0 | 1 | 2 | 3;

const STEP_META: { id: StepId; num: string; label: string }[] = [
  { id: 0, num: '01', label: 'Address' },
  { id: 1, num: '02', label: 'Schedule' },
  { id: 2, num: '03', label: 'Payment' },
  { id: 3, num: '04', label: 'Receipt' },
];

const TIME_SLOTS = [
  { id: 'Morning (9 AM – 12 PM)', title: 'Morning', range: '9:00 AM – 12:00 PM' },
  { id: 'Afternoon (12 PM – 4 PM)', title: 'Afternoon', range: '12:00 PM – 4:00 PM' },
  { id: 'Evening (4 PM – 8 PM)', title: 'Evening', range: '4:00 PM – 8:00 PM' },
];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge: string;
  brands: string[];
  icon: typeof Smartphone;
  online: boolean;
}[] = [
  {
    id: 'upi',
    title: 'UPI Instant Pay',
    subtitle: 'Approve right in your UPI app or scan QR via Razorpay.',
    badge: 'Fastest',
    brands: ['GPay', 'PhonePe', 'Paytm', 'BHIM'],
    icon: Smartphone,
    online: true,
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'PCI-DSS encrypted checkout — card details never touch our server.',
    badge: 'Secured',
    brands: ['Visa', 'Mastercard', 'RuPay', 'Amex'],
    icon: CreditCard,
    online: true,
  },
  {
    id: 'netbanking',
    title: 'Netbanking & Wallets',
    subtitle: 'Pay securely from 50+ Indian banks and popular wallets.',
    badge: 'All Banks',
    brands: ['HDFC', 'ICICI', 'SBI', 'Axis'],
    icon: Building2,
    online: true,
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay by cash or doorstep UPI QR when your blooms arrive.',
    badge: '₹0 Extra Fee',
    brands: ['Cash', 'Doorstep QR'],
    icon: Banknote,
    online: false,
  },
];

interface CheckoutSlideProps {
  open: boolean;
  items: CartItem[];
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  authUser?: AuthUser | null;
  savedAddresses?: SavedAddress[];
  initialCoupon?: string;
  getApiToken?: () => Promise<string | null>;
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
  onOpenTracker: () => void;
  onBackToBag: () => void;
}

function getDateLabel(offsetDays: number): { value: string; label: string; sub: string } {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const sub = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  if (offsetDays === 0) return { value: 'Today', label: 'Today', sub: `${sub}` };
  if (offsetDays === 1) return { value: 'Tomorrow', label: 'Tomorrow', sub };
  return { value: sub, label: d.toLocaleDateString('en-IN', { weekday: 'long' }), sub };
}

function formatPaymentMethodLabel(method?: PaymentMethod): string {
  switch (method) {
    case 'upi':
      return 'UPI Instant Pay';
    case 'card':
      return 'Credit / Debit Card';
    case 'netbanking':
      return 'Netbanking & Wallets';
    case 'razorpay':
      return 'Online (Razorpay)';
    case 'cod':
    default:
      return 'Cash on Delivery';
  }
}

function ReceiptConfettiBurst() {
  const petals = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const dist = 54 + (i % 3) * 20;
        const colors = ['#F6D68B', '#8C1D40', '#E9CEB7', '#6EE7B7', '#F4AFC3'];
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 16,
          rot: (i % 2 === 0 ? 1 : -1) * (120 + i * 24),
          color: colors[i % colors.length],
        };
      }),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {petals.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.6, rotate: 0 }}
          animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rot }}
          transition={{ duration: 1.1, ease: SLIDE_EASE }}
          className="absolute h-2.5 w-3.5 rounded-[60%_10%_60%_10%]"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}

export function CheckoutSlide({
  open,
  items,
  activeCity,
  selectedPinZone,
  authUser,
  savedAddresses = [],
  initialCoupon = '',
  getApiToken,
  onClose,
  onOrderConfirmed,
  onOpenTracker,
  onBackToBag,
}: CheckoutSlideProps) {
  const [step, setStep] = useState<StepId>(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [flat, setFlat] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [cityName, setCityName] = useState(activeCity.name);
  const [stateName, setStateName] = useState(activeCity.state);
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [isSurprise, setIsSurprise] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [addressError, setAddressError] = useState<string | null>(null);

  const [deliveryDate, setDeliveryDate] = useState('Tomorrow');
  const [deliverySlot, setDeliverySlot] = useState(TIME_SLOTS[2].id);
  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState(initialCoupon);
  const [quote, setQuote] = useState<OrderQuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigResponse | null>(null);
  const [configLoading, setConfigLoading] = useState(false);
  const [liveCoupons, setLiveCoupons] = useState<CouponRecord[]>([]);
  const [liveSlots, setLiveSlots] = useState<DeliverySlotRecord[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setDirection(1);
    setAddressError(null);
    setPaymentError(null);
    setQuoteError(null);
    setConfirmedOrder(null);
    setInvoiceNumber(null);
    setCouponInput(initialCoupon);
    setAppliedCoupon(initialCoupon);

    const defAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
    if (defAddr) {
      setFullName(defAddr.fullName);
      setPhone(defAddr.mobile.replace(/\D/g, '').slice(-10));
      setFlat(defAddr.flat);
      setStreet(defAddr.street);
      setLandmark(defAddr.landmark ?? '');
      setPincode(defAddr.pincode);
      setCityName(defAddr.city || activeCity.name);
      setStateName(defAddr.state || activeCity.state);
      setAddressType(defAddr.type);
    } else {
      setFullName((prev) => prev || authUser?.fullName || '');
      setEmail((prev) => prev || authUser?.email || '');
      setPhone((prev) => prev || (authUser?.phone ?? '').replace(/\D/g, '').slice(-10));
      setPincode((prev) => prev || selectedPinZone?.pincode || activeCity.defaultPincode);
      setCityName(activeCity.name);
      setStateName(activeCity.state);
    }
    if (authUser?.email) setEmail(authUser.email);

    setConfigLoading(true);
    void sunfloraApi.getPaymentConfig().then((res) => {
      setConfigLoading(false);
      if (res.ok && res.data) {
        setPaymentConfig(res.data);
        setSelectedMethod(res.data.razorpayConfigured ? 'upi' : 'cod');
      }
    });
    void sunfloraApi.getCoupons().then((res) => {
      if (res.ok && res.data?.coupons) setLiveCoupons(res.data.coupons);
    });
  }, [
    open,
    activeCity.defaultPincode,
    activeCity.name,
    activeCity.state,
    authUser?.email,
    authUser?.fullName,
    authUser?.phone,
    initialCoupon,
    savedAddresses,
    selectedPinZone?.pincode,
  ]);

  useEffect(() => {
    const cleanPin = pincode.replace(/\D/g, '');
    if (!open || cleanPin.length !== 6) return;
    void sunfloraApi.getDeliverySlots(cleanPin).then((res) => {
      if (res.ok && res.data?.slots) setLiveSlots(res.data.slots);
    });
  }, [open, pincode]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, submitting]);

  const fetchServerQuote = useCallback(
    async (pinValue: string, couponVal: string) => {
      if (items.length === 0 || pinValue.replace(/\D/g, '').length !== 6) return;
      setQuoteLoading(true);
      setQuoteError(null);
      const res = await sunfloraApi.getOrderQuote({
        items,
        pincode: pinValue.replace(/\D/g, ''),
        couponCode: couponVal.trim(),
      });
      setQuoteLoading(false);
      if (!res.ok || !res.data) {
        setQuote(null);
        setQuoteError(res.error ?? 'Could not calculate verified total.');
        return;
      }
      setQuote(res.data);
      setCityName(res.data.city.name);
      setStateName(res.data.city.state);
      if (!res.data.zone.sameDay && deliveryDate === 'Today') {
        setDeliveryDate('Tomorrow');
      }
    },
    [deliveryDate, items]
  );

  const dateChoices = useMemo(() => {
    const canSameDay = Boolean(quote?.zone.sameDay ?? selectedPinZone?.sameDay);
    return canSameDay
      ? [getDateLabel(0), getDateLabel(1), getDateLabel(2)]
      : [getDateLabel(1), getDateLabel(2), getDateLabel(3)];
  }, [quote?.zone.sameDay, selectedPinZone?.sameDay]);

  const goToStep = (next: StepId) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const applySavedAddress = (addr: SavedAddress) => {
    setFullName(addr.fullName);
    setPhone(addr.mobile.replace(/\D/g, '').slice(-10));
    setFlat(addr.flat);
    setStreet(addr.street);
    setLandmark(addr.landmark ?? '');
    setPincode(addr.pincode);
    setCityName(addr.city || activeCity.name);
    setStateName(addr.state || activeCity.state);
    setAddressType(addr.type);
    setAddressError(null);
  };

  const loadOrderInvoice = async (orderId: string) => {
    const inv = await sunfloraApi.getOrderInvoice(orderId);
    if (inv.ok && inv.data?.invoice?.invoiceNumber) {
      setInvoiceNumber(inv.data.invoice.invoiceNumber);
    }
  };

  const handleContinueFromAddress = async () => {
    setAddressError(null);
    const cleanedPhone = phone.replace(/\D/g, '').slice(-10);
    const cleanedPin = pincode.replace(/\D/g, '');
    if (fullName.trim().length < 2) {
      setAddressError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setAddressError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAddressError('Enter a valid email address or leave it blank.');
      return;
    }
    if (flat.trim().length < 2 || street.trim().length < 2) {
      setAddressError('Enter your house/flat number and street locality.');
      return;
    }
    if (!/^\d{6}$/.test(cleanedPin)) {
      setAddressError('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    setQuoteLoading(true);
    const res = await sunfloraApi.getOrderQuote({
      items,
      pincode: cleanedPin,
      couponCode: appliedCoupon,
    });
    setQuoteLoading(false);
    if (!res.ok || !res.data) {
      setAddressError(res.error ?? `PIN ${cleanedPin} is not serviceable yet.`);
      return;
    }
    setQuote(res.data);
    setCityName(res.data.city.name);
    setStateName(res.data.city.state);
    setDeliveryDate(res.data.zone.sameDay ? 'Today' : 'Tomorrow');
    goToStep(1);
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    setAppliedCoupon(code);
    await fetchServerQuote(pincode, code);
  };

  const buildOrderPayload = (): CheckoutOrderPayload => ({
    items,
    shippingAddress: {
      fullName: fullName.trim(),
      phone: phone.replace(/\D/g, '').slice(-10),
      email: email.trim(),
      flat: flat.trim(),
      street: street.trim(),
      landmark: landmark.trim(),
      city: cityName,
      state: stateName,
      pincode: pincode.replace(/\D/g, ''),
      addressType,
    },
    recipientName: isSurprise && recipientName.trim() ? recipientName.trim() : fullName.trim(),
    deliveryDate,
    deliverySlot,
    couponCode: appliedCoupon,
    preferredMethod: selectedMethod,
  });

  const handleCompleteOrder = async () => {
    setPaymentError(null);
    setSubmitting(true);
    const token = getApiToken ? await getApiToken() : null;
    const payload = buildOrderPayload();

    if (selectedMethod === 'cod') {
      const res = await sunfloraApi.placeCodOrder(payload, token);
      setSubmitting(false);
      if (!res.ok || !res.data?.order) {
        setPaymentError(res.error ?? 'Unable to confirm Cash on Delivery order.');
        return;
      }
      setConfirmedOrder(res.data.order);
      onOrderConfirmed(res.data.order);
      void loadOrderInvoice(res.data.order.orderId);
      goToStep(3);
      return;
    }

    const orderRes = await sunfloraApi.createRazorpayOrder(payload, token);
    if (!orderRes.ok || !orderRes.data) {
      setSubmitting(false);
      setPaymentError(
        orderRes.error ??
          'Online payment gateway keys are not configured yet. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env or select Cash on Delivery.'
      );
      return;
    }

    const loaded = await loadRazorpayCheckout();
    if (!loaded || !window.Razorpay) {
      setSubmitting(false);
      setPaymentError('Unable to load Razorpay Checkout script. Check your connection or use COD.');
      return;
    }

    const { keyId, razorpayOrderId, amount, currency, orderId } = orderRes.data;
    const methodSequence =
      selectedMethod === 'upi'
        ? ['block.upi', 'block.card', 'block.netbanking']
        : selectedMethod === 'card'
          ? ['block.card', 'block.upi', 'block.netbanking']
          : ['block.netbanking', 'block.upi', 'block.card'];

    const rzp = new window.Razorpay({
      key: keyId,
      amount,
      currency,
      name: 'SUNFLORA',
      description: `Order ${orderId} · Fresh Flowers & Gifts`,
      order_id: razorpayOrderId,
      prefill: {
        name: fullName.trim(),
        email: email.trim() || undefined,
        contact: phone.replace(/\D/g, '').slice(-10),
      },
      notes: {
        orderId,
        city: cityName,
        pincode: pincode.replace(/\D/g, ''),
      },
      theme: { color: '#6E1734' },
      config: {
        display: {
          blocks: {
            upi: { name: 'UPI / QR (GPay, PhonePe, Paytm)', instruments: [{ method: 'upi' }] },
            card: { name: 'Credit / Debit Cards', instruments: [{ method: 'card' }] },
            netbanking: {
              name: 'Netbanking & Wallets',
              instruments: [{ method: 'netbanking' }, { method: 'wallet' }],
            },
          },
          sequence: methodSequence,
          preferences: { show_default_blocks: false },
        },
      },
      modal: {
        confirm_close: true,
        ondismiss: () => {
          setSubmitting(false);
          void sunfloraApi.markPaymentFailed(
            { orderId, reason: 'Customer closed Razorpay payment window.' },
            token
          );
          setPaymentError('Payment window closed before completion. No amount was charged.');
        },
      },
      handler: async (response) => {
        const verifyRes = await sunfloraApi.verifyRazorpayPayment(
          {
            orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          },
          token
        );
        setSubmitting(false);
        if (!verifyRes.ok || !verifyRes.data?.order) {
          setPaymentError(
            verifyRes.error ??
              `Payment received (${response.razorpay_payment_id}) but verification failed. Contact support with Order ID ${orderId}.`
          );
          return;
        }
        setConfirmedOrder(verifyRes.data.order);
        onOrderConfirmed(verifyRes.data.order);
        void loadOrderInvoice(verifyRes.data.order.orderId);
        goToStep(3);
      },
    });

    rzp.on('payment.failed', (resp) => {
      setSubmitting(false);
      const reason =
        resp.error?.description ?? 'Payment declined by bank/UPI app. Please try again.';
      void sunfloraApi.markPaymentFailed({ orderId, reason }, token);
      setPaymentError(reason);
    });

    rzp.open();
  };

  if (!open) return null;

  const fallbackSubtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const displaySubtotal = quote?.subtotal ?? fallbackSubtotal;
  const displayDiscount = quote?.discount ?? 0;
  const displayDelivery =
    quote?.deliveryFee ??
    (fallbackSubtotal >= (selectedPinZone?.freeAbove ?? 999) ? 0 : selectedPinZone?.deliveryFee ?? 49);
  const displayTotal = quote?.total ?? Math.max(0, displaySubtotal - displayDiscount + displayDelivery);
  const rzpReady = Boolean(paymentConfig?.razorpayConfigured);
  const codOverLimit = displayTotal > (paymentConfig?.codMaxAmount ?? 15000);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Secure Checkout"
      className="fixed inset-0 z-[70] flex justify-end bg-[#1D040C]/58 backdrop-blur-xs"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.34, ease: SLIDE_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[620px] flex-col bg-[#FBF6F3] text-[#2A1019] shadow-[-28px_0_80px_rgba(20,3,8,0.45)]"
      >
        {/* Velvet Wine & Champagne Gold Header */}
        <div className="shrink-0 border-b border-[#E9CEB7]/25 bg-gradient-to-r from-[#24050F] via-[#450D20] to-[#651530] px-6 py-5 text-white sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {step > 0 && step < 3 ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => goToStep((step - 1) as StepId)}
                  aria-label="Previous step"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white/15"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F6D68B]/45 bg-white/8 text-[#F6D68B]">
                  <Lock className="h-4 w-4" />
                </span>
              )}
              <div>
                <h2 className="font-editorial text-[24px] leading-tight text-white">
                  Secure <span className="italic text-[#F6D68B]">Checkout</span>
                </h2>
                <p className="mt-0.5 text-[11px] text-[#E9CEB7]">
                  Server-verified INR total · {cityName}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Close checkout"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-3">
            {STEP_META.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <div key={s.id} className="space-y-1.5">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/18">
                    <motion.div
                      initial={false}
                      animate={{ width: done || active ? '100%' : '0%' }}
                      transition={{ duration: 0.35, ease: SLIDE_EASE }}
                      className={`h-full rounded-full ${
                        done ? 'bg-[#6EE7B7]' : 'bg-[#F6D68B]'
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase">
                    <span className={done ? 'text-[#6EE7B7]' : active ? 'text-[#F6D68B]' : 'text-white/45'}>
                      {done ? '✓' : s.num}
                    </span>
                    <span className={`truncate ${active ? 'text-white' : done ? 'text-[#E9CEB7]' : 'text-white/45'}`}>
                      {s.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scrollable Sliding Step Body */}
        <div className="atelier-scroll relative flex-1 overflow-y-auto overflow-x-hidden px-6 py-7 sm:px-8">
          <AnimatePresence mode="wait" initial={false}>
            {/* 01 · ADDRESS */}
            {step === 0 && (
              <motion.div
                key="step-address"
                initial={{ opacity: 0, x: direction * 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 30 }}
                transition={{ duration: 0.26, ease: SLIDE_EASE }}
                className="space-y-6"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                      Step 01 · Delivery Details
                    </p>
                    <h3 className="font-editorial mt-1 text-[28px] leading-tight text-[#2A1019]">
                      Where should we deliver?
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onBackToBag}
                    className="shrink-0 text-[11.5px] font-semibold text-[#6E1734] underline underline-offset-4"
                  >
                    Edit Bag
                  </button>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {savedAddresses.slice(0, 4).map((addr) => {
                      const selected =
                        pincode === addr.pincode && flat.trim() === addr.flat.trim();
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => applySavedAddress(addr)}
                          className={`rounded-2xl border p-3.5 text-left transition-all ${
                            selected
                              ? 'border-[#450D20] bg-[#450D20] text-white'
                              : 'border-[#C89D7C]/40 bg-white text-[#2A1019] hover:border-[#6E1734]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">{addr.fullName}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase ${
                                selected ? 'bg-white/16 text-[#F6D68B]' : 'bg-[#F6E9ED] text-[#6E1734]'
                              }`}
                            >
                              {addr.type}
                            </span>
                          </div>
                          <p className={`mt-1 line-clamp-1 text-[11px] ${selected ? 'text-[#E9CEB7]' : 'text-[#6B4350]'}`}>
                            {addr.flat}, {addr.street}, {addr.pincode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-[#450D20]">Full Name *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Krishna Kumar"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#450D20]">Mobile (+91) *</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit number"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm tabular-nums focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#450D20]">Email (for receipt)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Optional"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-[#450D20]">
                      House / Flat / Floor *
                    </label>
                    <input
                      type="text"
                      value={flat}
                      onChange={(e) => setFlat(e.target.value)}
                      placeholder="House 42, Second Floor"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-[#450D20]">
                      Street / Colony / Locality *
                    </label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Krishna Nagar Main Road"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#450D20]">Landmark</label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near temple / park"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#450D20]">PIN Code *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="281001"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm tabular-nums focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E9DFD7] pt-5">
                  <div className="flex items-center gap-2">
                    {(['Home', 'Work', 'Other'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAddressType(t)}
                        className={`rounded-full px-4 py-1.5 text-[11px] font-semibold transition-colors ${
                          addressType === t
                            ? 'bg-[#450D20] text-white'
                            : 'border border-[#C89D7C]/40 bg-white text-[#450D20] hover:border-[#450D20]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#450D20]">
                    <input
                      type="checkbox"
                      checked={isSurprise}
                      onChange={(e) => setIsSurprise(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#6E1734]"
                    />
                    <span>Surprise gift delivery</span>
                  </label>
                </div>

                {isSurprise && (
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient name printed on the gift label"
                    className="h-11 w-full rounded-xl border border-[#C89D7C]/45 bg-white px-4 text-sm focus:border-[#450D20] focus:outline-none"
                  />
                )}

                {addressError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-[#8C1D40]/35 bg-[#FCE4EA] px-4 py-3 text-xs font-medium text-[#4E0F24]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                    <span>{addressError}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* 02 · SCHEDULE & BILL */}
            {step === 1 && (
              <motion.div
                key="step-slot"
                initial={{ opacity: 0, x: direction * 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 30 }}
                transition={{ duration: 0.26, ease: SLIDE_EASE }}
                className="space-y-6"
              >
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                    Step 02 · Slot &amp; Verified Bill
                  </p>
                  <h3 className="font-editorial mt-1 text-[28px] leading-tight text-[#2A1019]">
                    Choose your delivery window
                  </h3>
                </div>

                {quote && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#2E6A4E]/28 bg-[#F2F8F5] px-4 py-3 text-xs text-[#22543D]">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        {quote.zone.area.split('/')[0].trim()} · {quote.zone.pincode}
                      </p>
                      <p className="text-[11px] opacity-85">
                        {quote.zone.sameDay ? `Same-day before ${quote.zone.cutoff}` : 'Scheduled next-day slot'} · ETA {quote.zone.eta}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase">
                    <Calendar className="h-3.5 w-3.5 text-[#9E6B4F]" />
                    <span>Date</span>
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {dateChoices.map((d) => {
                      const active = deliveryDate === d.value;
                      return (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() => setDeliveryDate(d.value)}
                          className={`rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? 'border-[#450D20] bg-gradient-to-br from-[#2D0613] to-[#6E1734] text-white shadow-sm'
                              : 'border-[#C89D7C]/38 bg-white text-[#2A1019] hover:border-[#6E1734]'
                          }`}
                        >
                          <p className="font-editorial text-[20px] leading-none">{d.label}</p>
                          <p className={`mt-1.5 text-[10.5px] ${active ? 'text-[#E9CEB7]' : 'text-[#6B4350]'}`}>
                            {d.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase">
                    <Clock className="h-3.5 w-3.5 text-[#9E6B4F]" />
                    <span>Time Window</span>
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {TIME_SLOTS.map((slot) => {
                      const active = deliverySlot === slot.id;
                      const matched = liveSlots.find(
                        (s) =>
                          s.label.toLowerCase() === slot.title.toLowerCase() ||
                          slot.id.toLowerCase().includes(s.label.toLowerCase())
                      );
                      const remaining = matched ? Math.max(0, matched.maxCapacity - matched.bookedCount) : null;
                      const isFull = matched ? !matched.active || remaining === 0 : false;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={isFull}
                          onClick={() => setDeliverySlot(slot.id)}
                          className={`rounded-2xl border p-3.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                            active
                              ? 'border-[#450D20] bg-gradient-to-br from-[#2D0613] to-[#6E1734] text-white shadow-sm'
                              : 'border-[#C89D7C]/38 bg-white text-[#2A1019] hover:border-[#6E1734]'
                          }`}
                        >
                          <p className="text-xs font-semibold">{slot.title}</p>
                          <p className={`mt-0.5 text-[10.5px] tabular-nums ${active ? 'text-[#F6D68B]' : 'text-[#6B4350]'}`}>
                            {slot.range}
                          </p>
                          {remaining !== null && (
                            <p className={`mt-1 text-[9.5px] font-medium tabular-nums ${isFull ? 'text-[#8C1D40]' : active ? 'text-white/80' : 'text-[#22543D]'}`}>
                              {isFull ? 'Slot full' : `${remaining} left`}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#C89D7C]/35 bg-white p-5 space-y-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Promo code (e.g. SUNFLORA10)"
                      className="h-10 flex-1 rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-4 text-xs uppercase focus:border-[#450D20] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={quoteLoading}
                      onClick={() => void handleApplyCoupon()}
                      className="h-10 rounded-full border border-[#450D20] px-5 text-[11px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                    >
                      {quoteLoading ? '…' : 'Apply'}
                    </button>
                  </div>
                  {!quote?.appliedCoupon && (
                    <div className="flex flex-wrap items-center gap-2">
                      {(liveCoupons.length > 0
                        ? liveCoupons
                        : [
                            { code: 'SUNFLORA10', type: 'percent' as const, value: 10, minOrder: 0, maxDiscount: 500, active: true, description: '10% off first order', usedCount: 0 },
                            { code: 'BRAJ100', type: 'flat' as const, value: 100, minOrder: 1199, maxDiscount: 100, active: true, description: '₹100 off above ₹1,199', usedCount: 0 },
                          ]
                      ).map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCouponInput(c.code);
                            setAppliedCoupon(c.code);
                            void fetchServerQuote(pincode, c.code);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-3 py-1 text-[10.5px] font-medium text-[#6E1734] transition-colors hover:border-[#450D20] hover:bg-[#F6E9ED]"
                        >
                          <Sparkles className="h-3 w-3 text-[#C89D7C]" />
                          <strong>{c.code}</strong>
                          <span className="text-[#6B4350]">
                            · {c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`}
                            {c.minOrder > 0 ? ` (min ₹${c.minOrder})` : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {quote?.couponMessage && (
                    <p className={`text-[11px] font-medium ${quote.appliedCoupon ? 'text-[#22543D]' : 'text-[#8C1D40]'}`}>
                      {quote.couponMessage}
                    </p>
                  )}

                  <div className="divide-y divide-[#F2EAE3] border-t border-[#F2EAE3] pt-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 py-2.5 text-xs">
                        <img src={item.image} alt="" className="h-12 w-11 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#2A1019]">{item.name}</p>
                          <p className="text-[11px] text-[#6B4350]">Qty {item.quantity}</p>
                        </div>
                        <span className="font-semibold tabular-nums">
                          ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <dl className="space-y-1.5 border-t border-[#E9DFD7] pt-3 text-xs">
                    <div className="flex justify-between text-[#6B4350]">
                      <dt>Subtotal (server-verified)</dt>
                      <dd className="tabular-nums text-[#2A1019]">₹{displaySubtotal.toLocaleString('en-IN')}</dd>
                    </div>
                    {displayDiscount > 0 && (
                      <div className="flex justify-between text-[#22543D]">
                        <dt>Discount ({quote?.appliedCoupon ?? appliedCoupon})</dt>
                        <dd className="tabular-nums">−₹{displayDiscount.toLocaleString('en-IN')}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-[#6B4350]">
                      <dt>Delivery Fee</dt>
                      <dd className="tabular-nums text-[#2A1019]">
                        {displayDelivery === 0 ? <strong className="text-[#22543D]">FREE</strong> : `₹${displayDelivery}`}
                      </dd>
                    </div>
                  </dl>
                </div>

                {quoteError && <p className="text-xs font-medium text-[#8C1D40]">{quoteError}</p>}
              </motion.div>
            )}

            {/* 03 · REAL PAYMENT METHODS */}
            {step === 2 && (
              <motion.div
                key="step-payment"
                initial={{ opacity: 0, x: direction * 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -direction * 30 }}
                transition={{ duration: 0.26, ease: SLIDE_EASE }}
                className="space-y-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                      Step 03 · Encrypted Payment
                    </p>
                    <h3 className="font-editorial mt-1 text-[28px] leading-tight text-[#2A1019]">
                      Choose payment method
                    </h3>
                  </div>
                  <div className="rounded-2xl border border-[#C89D7C]/40 bg-white px-4 py-2 text-right">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#9E6B4F]">
                      Payable
                    </p>
                    <p className="font-editorial text-[22px] leading-tight tabular-nums text-[#450D20]">
                      ₹{displayTotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {configLoading ? (
                  <div className="flex items-center gap-2 rounded-2xl border border-[#C89D7C]/35 bg-white px-4 py-3 text-xs text-[#6B4350]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#6E1734]" />
                    <span>Checking live gateway status…</span>
                  </div>
                ) : rzpReady ? (
                  <div className="flex items-center gap-2.5 rounded-2xl border border-[#2E6A4E]/30 bg-[#F2F8F5] px-4 py-3 text-xs text-[#22543D]">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>
                      Razorpay <strong>{paymentConfig?.mode === 'live' ? 'Live' : 'Test Mode'}</strong> connected — HMAC-SHA256 verified server-side.
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[#C89D7C]/55 bg-[#FFF9F2] px-4 py-3.5 text-xs text-[#5A3622]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6B4F]" />
                    <div>
                      <p className="font-semibold text-[#450D20]">
                        Cash on Delivery is live right now
                      </p>
                      <p className="mt-0.5 leading-relaxed">
                        To activate live UPI, Card &amp; Netbanking charges, add <code className="rounded bg-[#F2E7E1] px-1">RAZORPAY_KEY_ID</code> and <code className="rounded bg-[#F2E7E1] px-1">RAZORPAY_KEY_SECRET</code> to <code className="rounded bg-[#F2E7E1] px-1">.env</code> and restart the API.
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = selectedMethod === opt.id;
                    const disabledCod = opt.id === 'cod' && codOverLimit;
                    const unavailableOnline = opt.online && !rzpReady;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabledCod || submitting}
                        onClick={() => {
                          setSelectedMethod(opt.id);
                          setPaymentError(null);
                        }}
                        className={`flex w-full items-start gap-4 rounded-2xl border p-4.5 text-left transition-all ${
                          active
                            ? 'border-[#450D20] bg-white shadow-[0_14px_30px_-18px_rgba(45,6,19,0.42)] ring-1 ring-[#450D20]'
                            : 'border-[#C89D7C]/35 bg-white/85 hover:border-[#6E1734]/60'
                        } ${disabledCod ? 'cursor-not-allowed opacity-50' : ''}`}
                      >
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? 'bg-gradient-to-br from-[#2D0613] to-[#6E1734] text-[#F6D68B]'
                              : 'bg-[#FBF6F3] text-[#6E1734]'
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[13.5px] font-semibold text-[#2A1019]">
                              {opt.title}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] ${
                                unavailableOnline
                                  ? 'bg-[#F5E8EC] text-[#8C1D40]'
                                  : opt.id === 'cod'
                                    ? 'bg-[#E6F4EC] text-[#22543D]'
                                    : 'bg-[#FBF6F3] text-[#6E1734]'
                              }`}
                            >
                              {unavailableOnline ? 'Add API Key' : opt.badge}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#6B4350]">
                            {disabledCod ? 'Available up to ₹15,000 per order.' : opt.subtitle}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {opt.brands.map((b) => (
                              <span
                                key={b}
                                className="rounded-md border border-[#E6DDD6] bg-[#FBF6F3] px-2 py-0.5 text-[10px] font-semibold text-[#450D20]"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active ? 'border-[#450D20] bg-[#450D20]' : 'border-[#C89D7C]/60'
                          }`}
                        >
                          {active && <Check className="h-3 w-3 text-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C89D7C]/28 bg-white/80 px-4 py-3 text-[11px] text-[#6B4350]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#450D20]">
                    <Lock className="h-3.5 w-3.5 text-[#9E6B4F]" />
                    <span>Zero card/CVV storage on our servers</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#2E6A4E]" />
                    <span>256-bit TLS · Verified HMAC</span>
                  </span>
                </div>

                {paymentError && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[#8C1D40]/38 bg-[#FCE4EA] px-4 py-3 text-xs font-medium text-[#4E0F24]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                    <div>
                      <p>{paymentError}</p>
                      {selectedMethod !== 'cod' && !codOverLimit && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMethod('cod');
                            setPaymentError(null);
                          }}
                          className="mt-1 font-semibold text-[#6E1734] underline underline-offset-2"
                        >
                          Switch to Cash on Delivery
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* 04 · VERIFIED RECEIPT */}
            {step === 3 && confirmedOrder && (
              <motion.div
                key="step-receipt"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: SLIDE_EASE }}
                className="space-y-5"
              >
                <div className="relative overflow-hidden rounded-3xl border border-[#2E6A4E]/28 bg-white p-7 text-center shadow-sm">
                  <ReceiptConfettiBurst />
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#1F513A] to-[#2E6A4E] text-white shadow-lg">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <p className="relative mt-4 text-[10.5px] font-semibold tracking-[0.22em] text-[#2E6A4E] uppercase">
                    {confirmedOrder.paymentStatus === 'paid'
                      ? 'Payment Verified & Confirmed'
                      : 'Order Confirmed · Cash on Delivery'}
                  </p>
                  <h3 className="font-editorial relative mt-1.5 text-[34px] leading-tight text-[#2A1019]">
                    Thank you, {confirmedOrder.shippingAddress?.fullName || confirmedOrder.recipientName}!
                  </h3>
                  <p className="relative mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#6B4350]">
                    Your order is saved on SUNFLORA’s server and scheduled for fresh stem preparation in {confirmedOrder.city}.
                  </p>

                  <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(confirmedOrder.orderId);
                        setCopiedId(true);
                        window.setTimeout(() => setCopiedId(false), 1800);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#C89D7C]/50 bg-[#FBF6F3] px-4 py-1.5 text-xs font-semibold tabular-nums text-[#450D20] hover:border-[#450D20]"
                    >
                      <span>{confirmedOrder.orderId}</span>
                      {copiedId ? <Check className="h-3.5 w-3.5 text-[#22543D]" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <span
                      className={`rounded-full px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] ${
                        confirmedOrder.paymentStatus === 'paid'
                          ? 'bg-[#E6F4EC] text-[#22543D]'
                          : 'bg-[#FFF3E0] text-[#8A4B08]'
                      }`}
                    >
                      {formatPaymentMethodLabel(confirmedOrder.paymentMethod)} ·{' '}
                      {confirmedOrder.paymentStatus === 'paid' ? 'Paid' : 'Pay at Doorstep'}
                    </span>
                  </div>
                  {invoiceNumber && (
                    <p className="relative mt-2 text-[11px] text-[#8E7A70] tabular-nums">
                      Invoice: {invoiceNumber}
                      {confirmedOrder.razorpayPaymentId ? ` · Ref: ${confirmedOrder.razorpayPaymentId}` : ''}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-[#C89D7C]/35 bg-white p-5">
                  <div className="mb-3 flex items-center justify-between border-b border-[#E9DFD7] pb-3">
                    <img
                      src={APPROVED_LOGO_SRC}
                      alt="SUNFLORA"
                      className="h-7 w-auto object-contain mix-blend-multiply"
                    />
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D7C]/45 px-3.5 py-1 text-[10.5px] font-semibold text-[#450D20] hover:bg-[#FBF6F3]"
                    >
                      <Printer className="h-3 w-3" />
                      <span>Print Receipt</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                        Delivering To
                      </p>
                      <p className="mt-1 font-semibold text-[#2A1019]">{confirmedOrder.recipientName}</p>
                      {confirmedOrder.shippingAddress && (
                        <p className="mt-0.5 text-[#6B4350]">
                          {confirmedOrder.shippingAddress.flat}, {confirmedOrder.shippingAddress.street}, {confirmedOrder.city} – {confirmedOrder.pincode}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                        Scheduled Window
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#2A1019]">
                        <Truck className="h-3.5 w-3.5 text-[#6E1734]" />
                        <span>{confirmedOrder.deliveryDate}</span>
                      </p>
                      <p className="mt-0.5 text-[#6B4350]">{confirmedOrder.deliverySlot}</p>
                    </div>
                  </div>

                  <dl className="mt-4 space-y-1.5 border-t border-[#E9DFD7] pt-3 text-xs">
                    <div className="flex justify-between text-[#6B4350]">
                      <dt>Subtotal</dt>
                      <dd className="tabular-nums text-[#2A1019]">₹{confirmedOrder.subtotal.toLocaleString('en-IN')}</dd>
                    </div>
                    {confirmedOrder.discount > 0 && (
                      <div className="flex justify-between text-[#22543D]">
                        <dt>Discount</dt>
                        <dd className="tabular-nums">−₹{confirmedOrder.discount.toLocaleString('en-IN')}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-[#6B4350]">
                      <dt>Delivery</dt>
                      <dd className="tabular-nums text-[#2A1019]">
                        {confirmedOrder.deliveryFee === 0 ? 'FREE' : `₹${confirmedOrder.deliveryFee}`}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#E9DFD7] pt-2 text-sm font-semibold">
                      <dt>Total {confirmedOrder.paymentStatus === 'paid' ? 'Paid' : 'Payable on Delivery'}</dt>
                      <dd className="font-editorial text-[22px] tabular-nums text-[#450D20]">
                        ₹{confirmedOrder.total.toLocaleString('en-IN')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTracker();
                    }}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-xs font-semibold tracking-[0.12em] text-white uppercase hover:brightness-110"
                  >
                    <span>Track Order</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-12 rounded-full border border-[#C89D7C]/50 bg-white px-6 text-xs font-semibold text-[#450D20] hover:border-[#450D20]"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Sticky Velvet Action Bar */}
        {step < 3 && (
          <div className="shrink-0 border-t border-[#C89D7C]/30 bg-white px-6 py-4.5 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.12em] text-[#9E6B4F] uppercase">
                  Total Payable
                </p>
                <p className="font-editorial text-[26px] leading-none tabular-nums text-[#2A1019]">
                  ₹{displayTotal.toLocaleString('en-IN')}
                </p>
              </div>

              {step === 0 && (
                <button
                  type="button"
                  disabled={quoteLoading}
                  onClick={() => void handleContinueFromAddress()}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-md transition-all hover:brightness-110 disabled:opacity-60"
                >
                  {quoteLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying PIN…</span>
                    </>
                  ) : (
                    <>
                      <span>Continue to Slot</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              )}

              {step === 1 && (
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-md transition-all hover:brightness-110"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  disabled={
                    submitting ||
                    (selectedMethod === 'cod' && codOverLimit) ||
                    (selectedMethod !== 'cod' && !rzpReady)
                  }
                  onClick={() => void handleCompleteOrder()}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-md transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{selectedMethod === 'cod' ? 'Placing Order…' : 'Opening Razorpay…'}</span>
                    </>
                  ) : selectedMethod === 'cod' ? (
                    <>
                      <Banknote className="h-4 w-4 text-[#F6D68B]" />
                      <span>Place COD Order · ₹{displayTotal.toLocaleString('en-IN')}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#F6D68B]" />
                      <span>
                        {rzpReady
                          ? `Pay ₹${displayTotal.toLocaleString('en-IN')} Securely`
                          : 'Configure Razorpay Keys'}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
