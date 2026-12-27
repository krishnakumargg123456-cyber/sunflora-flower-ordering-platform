import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Droplets,
  Feather,
  FileText,
  Flower2,
  Heart,
  Leaf,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Printer,
  Quote,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  X,
} from 'lucide-react';
import {
  APPROVED_LOGO_SRC,
  ORDER_STAGES,
  type CityConfig,
  type OrderRecord,
  type PaymentMethod,
  type StoreProduct,
} from '../../data/storeData';
import { sunfloraApi } from '../../lib/api';
import { GiftFinderModal } from './GiftFinderModal';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STAGE_META = [
  { icon: PackageCheck, note: 'Order received by SUNFLORA studio' },
  { icon: ShieldCheck, note: 'Verified & queued for morning prep' },
  { icon: CheckCircle2, note: 'Accepted by our Mathura florist' },
  { icon: Flower2, note: 'Stems trimmed, hydrated & hand-tied' },
  { icon: Sparkles, note: 'Wrapped in linen with handwritten card' },
  { icon: Truck, note: 'Out upright with local courier partner' },
  { icon: Heart, note: 'Delivered safely to recipient' },
] as const;

function resolvePaymentBadge(ord: Pick<OrderRecord, 'paymentMethod' | 'paymentProvider' | 'paymentStatus' | 'cancelled'>) {
  if (ord.cancelled) {
    return { label: 'Cancelled', tone: 'rose' as const };
  }
  const method: PaymentMethod =
    ord.paymentMethod ?? (ord.paymentProvider === 'razorpay' ? 'razorpay' : 'cod');

  if (ord.paymentStatus === 'paid') {
    const label =
      method === 'upi'
        ? 'UPI · Paid'
        : method === 'card'
          ? 'Card · Paid'
          : method === 'netbanking'
            ? 'Netbanking · Paid'
            : 'Online · Paid';
    return { label, tone: 'green' as const };
  }
  if (ord.paymentStatus === 'refunded') {
    return { label: 'Refunded', tone: 'neutral' as const };
  }
  if (ord.paymentStatus === 'failed') {
    return { label: 'Payment Failed', tone: 'rose' as const };
  }
  if (method === 'cod' || ord.paymentStatus === 'cod_pending' || !ord.paymentMethod) {
    return { label: 'Cash on Delivery', tone: 'amber' as const };
  }
  return { label: `${method.toUpperCase()} · Pending`, tone: 'amber' as const };
}

interface GiftAssistantModalProps {
  open: boolean;
  products: StoreProduct[];
  activeCity: CityConfig;
  onClose: () => void;
  onSelectProduct: (p: StoreProduct) => void;
  onQuickAdd: (p: StoreProduct) => void;
}

export function GiftAssistantModal(props: GiftAssistantModalProps) {
  return <GiftFinderModal {...props} />;
}

interface OrderTrackerModalProps {
  open: boolean;
  orders: OrderRecord[];
  activeCity: CityConfig;
  onClose: () => void;
  onOpenMenu: () => void;
}

export function OrderTrackerModal({
  open,
  orders,
  activeCity,
  onClose,
  onOpenMenu,
}: OrderTrackerModalProps) {
  const [lookupId, setLookupId] = useState('');
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [foundOrder, setFoundOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [invoiceLoadingId, setInvoiceLoadingId] = useState<string | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<{
    invoiceNumber: string;
    issuedAt: string;
    orderId: string;
    recipientName: string;
    area: string;
    city: string;
    pincode: string;
    deliveryDate: string;
    deliverySlot: string;
    paymentMethod?: PaymentMethod;
    paymentStatus?: string;
    razorpayPaymentId?: string | null;
    items: OrderRecord['items'];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeInvoice) setActiveInvoice(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, activeInvoice]);

  if (!open) return null;

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) return;
    setSearching(true);
    setLookupError(null);
    setFoundOrder(null);
    const res = await sunfloraApi.trackOrder(cleaned);
    setSearching(false);
    if (!res.ok || !res.data?.order) {
      setLookupError(res.error ?? `Order ${cleaned} not found on our server.`);
      return;
    }
    setFoundOrder(res.data.order);
  };

  const handleCopy = (id: string) => {
    void navigator.clipboard?.writeText(id);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1600);
  };

  const buildInvoiceHtml = (inv: NonNullable<typeof activeInvoice>) => {
    const rows = inv.items
      .map(
        (it) =>
          `<tr><td style="padding:10px 0;border-bottom:1px solid #ece3dc">${it.name}</td><td style="padding:10px 0;border-bottom:1px solid #ece3dc;text-align:center">${it.quantity}</td><td style="padding:10px 0;border-bottom:1px solid #ece3dc;text-align:right">₹${it.unitPrice.toLocaleString('en-IN')}</td><td style="padding:10px 0;border-bottom:1px solid #ece3dc;text-align:right;font-weight:600">₹${(it.unitPrice * it.quantity).toLocaleString('en-IN')}</td></tr>`
      )
      .join('');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SUNFLORA Invoice ${inv.invoiceNumber}</title></head><body style="font-family:Georgia,serif;background:#fbf6f3;color:#2a1019;margin:0;padding:32px"><div style="max-width:720px;margin:0 auto;background:#fff;border:1px solid #d9c3b2;border-radius:16px;padding:32px"><div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #450d20;padding-bottom:18px"><div><h1 style="margin:0;font-size:28px;color:#450d20;letter-spacing:0.06em">SUNFLORA</h1><p style="margin:4px 0 0;font-family:sans-serif;font-size:12px;color:#6b4350">Fresh Flowers &amp; Thoughtful Gifts · Mathura, Uttar Pradesh</p></div><div style="text-align:right;font-family:sans-serif;font-size:12px"><p style="margin:0;font-weight:700;color:#6e1734">${inv.invoiceNumber}</p><p style="margin:4px 0 0;color:#6b4350">Order: ${inv.orderId}</p><p style="margin:2px 0 0;color:#6b4350">Issued: ${new Date(inv.issuedAt).toLocaleDateString('en-IN')}</p></div></div><div style="display:flex;justify-content:space-between;gap:16px;padding:18px 0;font-family:sans-serif;font-size:12.5px"><div><p style="margin:0;color:#9e6b4f;text-transform:uppercase;font-size:10px;letter-spacing:.12em">Delivered To</p><p style="margin:4px 0 0;font-weight:600">${inv.recipientName}</p><p style="margin:2px 0 0;color:#6b4350">${inv.area}, ${inv.city} – ${inv.pincode}</p></div><div style="text-align:right"><p style="margin:0;color:#9e6b4f;text-transform:uppercase;font-size:10px;letter-spacing:.12em">Delivery &amp; Payment</p><p style="margin:4px 0 0;font-weight:600">${inv.deliveryDate} · ${inv.deliverySlot}</p><p style="margin:2px 0 0;color:#6b4350">${(inv.paymentMethod || 'cod').toUpperCase()} (${inv.paymentStatus || 'pending'})${inv.razorpayPaymentId ? ' · ' + inv.razorpayPaymentId : ''}</p></div></div><table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px"><thead><tr style="border-bottom:1.5px solid #c89d7c;color:#6e1734;font-size:11px;text-transform:uppercase;letter-spacing:.08em"><th style="padding:8px 0;text-align:left">Item</th><th style="padding:8px 0;text-align:center">Qty</th><th style="padding:8px 0;text-align:right">Rate</th><th style="padding:8px 0;text-align:right">Amount</th></tr></thead><tbody>${rows}</tbody></table><div style="margin-top:18px;margin-left:auto;max-width:260px;font-family:sans-serif;font-size:13px"><div style="display:flex;justify-content:space-between;padding:4px 0;color:#6b4350"><span>Subtotal</span><span>₹${inv.subtotal.toLocaleString('en-IN')}</span></div>${inv.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#22543d"><span>Discount</span><span>−₹${inv.discount.toLocaleString('en-IN')}</span></div>` : ''}<div style="display:flex;justify-content:space-between;padding:4px 0;color:#6b4350"><span>Delivery</span><span>${inv.deliveryFee === 0 ? 'FREE' : '₹' + inv.deliveryFee}</span></div><div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:1.5px solid #450d20;font-size:16px;font-weight:700;color:#450d20"><span>Total</span><span>₹${inv.total.toLocaleString('en-IN')}</span></div></div><p style="margin-top:28px;border-top:1px solid #ece3dc;padding-top:14px;font-family:sans-serif;font-size:11px;color:#6b4350;text-align:center">Thank you for choosing SUNFLORA · Support: ${activeCity.supportEmail} (${activeCity.supportHours})</p></div></body></html>`;
  };

  const handlePrintInvoice = (inv: NonNullable<typeof activeInvoice>) => {
    const html = buildInvoiceHtml(inv);
    const win = window.open('', '_blank', 'width=820,height=920');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      window.setTimeout(() => win.print(), 250);
    } else {
      window.print();
    }
  };

  const handleDownloadInvoice = (inv: NonNullable<typeof activeInvoice>) => {
    const html = buildInvoiceHtml(inv);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SUNFLORA-Invoice-${inv.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenInvoice = async (orderId: string) => {
    setInvoiceLoadingId(orderId);
    const res = await sunfloraApi.getOrderInvoice(orderId);
    setInvoiceLoadingId(null);
    if (res.ok && res.data?.invoice) {
      setActiveInvoice(res.data.invoice);
    }
  };

  const displayOrders = foundOrder
    ? [foundOrder, ...orders.filter((o) => o.orderId !== foundOrder.orderId)]
    : orders;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="Live Server Order Tracker"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E040C]/62 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: MODAL_EASE }}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3] text-[#2A1019] shadow-[0_34px_80px_-24px_rgba(20,3,8,0.68)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Velvet Wine Header */}
        <div className="shrink-0 border-b border-[#E9CEB7]/22 bg-gradient-to-r from-[#24050F] via-[#450D20] to-[#651530] px-6 py-5 text-white sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6EE7B7] animate-pulse" />
                <p className="text-[10px] font-semibold tracking-[0.24em] text-[#E9CEB7] uppercase">
                  Live Server Order Status
                </p>
              </div>
              <h2 className="font-editorial mt-1.5 text-[30px] font-normal leading-tight text-white">
                Track your <span className="italic text-[#F6D68B]">order.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Tracker"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white transition-colors hover:bg-white/18"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search Bar Inside Velvet Header */}
          <form onSubmit={(e) => void handleLookup(e)} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9E6B4F]" />
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value.toUpperCase())}
                placeholder="Enter Order ID (e.g. SF-550093-CAC0)"
                className="h-10 w-full rounded-full border border-white/30 bg-white pl-10 pr-4 text-xs uppercase tabular-nums text-[#2A1019] placeholder:text-[#6B4350]/65 focus:border-[#F6D68B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#FBF6F3] px-5 text-[11px] font-semibold tracking-[0.12em] text-[#3A0A1A] uppercase transition-colors hover:bg-[#F7E5B8] disabled:opacity-60"
            >
              {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Track</span>
            </button>
          </form>
        </div>

        {/* Scrollable Body */}
        <div className="atelier-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {lookupError && (
            <div className="mb-4 rounded-2xl border border-[#8C1D40]/35 bg-[#FCE4EA] px-4 py-3 text-xs font-medium text-[#4E0F24]">
              {lookupError}
            </div>
          )}

          {/* Invoice Preview Panel */}
          <AnimatePresence>
            {activeInvoice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-6 rounded-2xl border border-[#C89D7C]/50 bg-white p-5 shadow-md"
              >
                <div className="flex items-center justify-between border-b border-[#E9DFD7] pb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={APPROVED_LOGO_SRC}
                      alt="SUNFLORA"
                      className="h-6 w-auto object-contain mix-blend-multiply"
                    />
                    <span className="text-[11px] font-semibold tabular-nums text-[#6E1734]">
                      {activeInvoice.invoiceNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadInvoice(activeInvoice)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#450D20] px-3 py-1 text-[10.5px] font-semibold text-white hover:bg-[#6E1734]"
                    >
                      <Download className="h-3 w-3" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintInvoice(activeInvoice)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/45 px-3 py-1 text-[10.5px] font-semibold text-[#450D20] hover:bg-[#FBF6F3]"
                    >
                      <Printer className="h-3 w-3" /> Print / PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveInvoice(null)}
                      aria-label="Close invoice"
                      className="rounded-full p-1 text-[#6B4350] hover:bg-[#F6E9ED]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-[11.5px] text-[#6B4350]">
                  <div>
                    <p className="font-semibold text-[#2A1019]">{activeInvoice.recipientName}</p>
                    <p>{activeInvoice.area}, {activeInvoice.city} – {activeInvoice.pincode}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#2A1019]">{activeInvoice.deliveryDate}</p>
                    <p>{activeInvoice.deliverySlot}</p>
                  </div>
                </div>
                <div className="mt-3 divide-y divide-[#F2EAE3] border-y border-[#E9DFD7] text-xs">
                  {activeInvoice.items.map((it) => (
                    <div key={it.id} className="flex justify-between py-2">
                      <span>{it.name} × {it.quantity}</span>
                      <span className="tabular-nums font-medium">₹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <dl className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-[#6B4350]">
                    <dt>Subtotal</dt><dd className="tabular-nums">₹{activeInvoice.subtotal.toLocaleString('en-IN')}</dd>
                  </div>
                  {activeInvoice.discount > 0 && (
                    <div className="flex justify-between text-[#22543D]">
                      <dt>Discount</dt><dd className="tabular-nums">−₹{activeInvoice.discount.toLocaleString('en-IN')}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6B4350]">
                    <dt>Delivery</dt><dd className="tabular-nums">{activeInvoice.deliveryFee === 0 ? 'FREE' : `₹${activeInvoice.deliveryFee}`}</dd>
                  </div>
                  <div className="flex justify-between pt-1.5 text-sm font-semibold text-[#450D20]">
                    <dt>Total</dt><dd className="tabular-nums">₹{activeInvoice.total.toLocaleString('en-IN')}</dd>
                  </div>
                </dl>
              </motion.div>
            )}
          </AnimatePresence>

          {displayOrders.length === 0 ? (
            <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F6E9ED] text-[#8C1D40]">
                <PackageCheck className="h-7 w-7 stroke-[1.5]" />
              </div>
              <p className="font-editorial mt-4 text-[26px] text-[#2A1019]">
                No orders yet
              </p>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-[#6B4350]">
                Place an order via Cash on Delivery or online payment to follow every step from morning conditioning to doorstep delivery.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMenu();
                }}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-md hover:brightness-110"
              >
                <span>Browse Flower Shop</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {displayOrders.map((ord, ordIdx) => {
                const badge = resolvePaymentBadge(ord);
                const progressPct = ord.cancelled
                  ? 0
                  : Math.min(100, Math.round(((ord.stageIndex + 1) / ORDER_STAGES.length) * 100));
                const placedDate = ord.placedAt
                  ? new Date(ord.placedAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '';

                return (
                  <motion.article
                    key={ord.orderId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: ordIdx * 0.05, ease: MODAL_EASE }}
                    className="overflow-hidden rounded-3xl border border-[#C89D7C]/38 bg-white shadow-[0_18px_38px_-26px_rgba(42,16,25,0.28)]"
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE7E0] bg-[#FDF9F6] px-5 py-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(ord.orderId)}
                            className="inline-flex items-center gap-1.5 font-semibold text-sm tabular-nums text-[#450D20] hover:text-[#8C1D40]"
                          >
                            <span>{ord.orderId}</span>
                            {copiedId === ord.orderId ? (
                              <Check className="h-3.5 w-3.5 text-[#22543D]" />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" />
                            )}
                          </button>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] ${
                              badge.tone === 'green'
                                ? 'bg-[#E6F4EC] text-[#22543D]'
                                : badge.tone === 'rose'
                                  ? 'bg-[#FCE4EA] text-[#8C1D40]'
                                  : badge.tone === 'amber'
                                    ? 'bg-[#FFF3E0] text-[#8A4B08]'
                                    : 'bg-[#F2EAE3] text-[#450D20]'
                            }`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] text-[#6B4350]">
                          For <strong className="font-medium text-[#2A1019]">{ord.recipientName}</strong> · {ord.deliveryDate} ({ord.deliverySlot})
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#8E7A70]">
                          <MapPin className="h-3 w-3 text-[#9E6B4F]" />
                          {ord.area}, {ord.city} ({ord.pincode})
                          {placedDate ? ` · Ordered ${placedDate}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="font-editorial text-[26px] leading-none font-medium tabular-nums text-[#2A1019]">
                          ₹{ord.total.toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleOpenInvoice(ord.orderId)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/45 bg-white px-3 py-1 text-[10px] font-semibold text-[#450D20] hover:border-[#450D20]"
                        >
                          {invoiceLoadingId === ord.orderId ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <FileText className="h-3 w-3 text-[#9E6B4F]" />
                          )}
                          <span>Invoice</span>
                        </button>
                      </div>
                    </div>

                    {/* Items Thumbnail Strip */}
                    {ord.items && ord.items.length > 0 && (
                      <div className="flex flex-wrap gap-2 border-b border-[#F2EAE3] px-5 py-3">
                        {ord.items.map((it) => (
                          <div
                            key={it.id}
                            className="inline-flex items-center gap-2 rounded-full border border-[#EFE7E0] bg-[#FBF6F3] py-1 pl-1 pr-3 text-[11px]"
                          >
                            <img
                              src={it.image}
                              alt=""
                              className="h-6 w-6 rounded-full object-cover"
                            />
                            <span className="max-w-[160px] truncate font-medium text-[#2A1019]">
                              {it.name} ×{it.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Progress Line + Rich 7-Stage Botanical Timeline */}
                    <div className="px-5 py-5">
                      <div className="mb-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                        <span className="text-[#9E6B4F]">
                          {ord.cancelled
                            ? 'Order Cancelled'
                            : `Stage ${ord.stageIndex + 1} of ${ORDER_STAGES.length} · ${ORDER_STAGES[ord.stageIndex] ?? ORDER_STAGES[0]}`}
                        </span>
                        <span className="tabular-nums text-[#6E1734]">{progressPct}%</span>
                      </div>
                      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7E0]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPct}%` }}
                          transition={{ duration: 0.65, ease: MODAL_EASE }}
                          className={`h-full rounded-full ${
                            ord.cancelled
                              ? 'bg-[#8C1D40]/40'
                              : ord.stageIndex >= 6
                                ? 'bg-[#2E6A4E]'
                                : 'bg-gradient-to-r from-[#450D20] via-[#8C1D40] to-[#C89D7C]'
                          }`}
                        />
                      </div>

                      <ol className="space-y-3">
                        {ORDER_STAGES.map((stage, idx) => {
                          const meta = STAGE_META[idx] ?? STAGE_META[0];
                          const Icon = meta.icon;
                          const done = !ord.cancelled && idx < ord.stageIndex;
                          const current = !ord.cancelled && idx === ord.stageIndex;
                          return (
                            <li key={stage} className="flex items-start gap-3.5">
                              <span
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
                                  done
                                    ? 'border-[#2E6A4E] bg-[#2E6A4E] text-white'
                                    : current
                                      ? 'border-[#450D20] bg-gradient-to-br from-[#2D0613] to-[#6E1734] text-[#F6D68B] ring-4 ring-[#F6E9ED]'
                                      : 'border-[#E5D8D0] bg-[#FBF6F3] text-[#B8A69E]'
                                }`}
                              >
                                {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />}
                              </span>
                              <div className="min-w-0 flex-1 pt-0.5">
                                <p
                                  className={`text-xs ${
                                    current
                                      ? 'font-semibold text-[#450D20]'
                                      : done
                                        ? 'font-medium text-[#2A1019]'
                                        : 'text-[#9A857C]'
                                  }`}
                                >
                                  {stage}
                                </p>
                                <p className={`text-[11px] ${current || done ? 'text-[#6B4350]' : 'text-[#B8A69E]'}`}>
                                  {meta.note}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>

                      {ord.razorpayPaymentId && (
                        <p className="mt-4 border-t border-[#F2EAE3] pt-3 text-[11px] text-[#6B4350] tabular-nums">
                          Payment Reference: <strong className="text-[#450D20]">{ord.razorpayPaymentId}</strong>
                        </p>
                      )}
                    </div>
                  </motion.article>
                );
              })}

              <p className="text-center text-[11.5px] text-[#6B4350]">
                Need assistance? Email{' '}
                <strong className="text-[#450D20]">{activeCity.supportEmail}</strong> ({activeCity.supportHours}).
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export type InfoModalTab = 'about' | 'contact' | 'policies' | null;

interface InfoPoliciesModalProps {
  tab: InfoModalTab;
  activeCity: CityConfig;
  onChangeTab: (t: Exclude<InfoModalTab, null>) => void;
  onClose: () => void;
}

export function InfoPoliciesModal({
  tab,
  activeCity,
  onChangeTab,
  onClose,
}: InfoPoliciesModalProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactTopic, setContactTopic] = useState('Order & Delivery');
  const [contactMessage, setContactMessage] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactTicket, setContactTicket] = useState<string | null>(null);

  useEffect(() => {
    if (!tab) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [tab, onClose]);

  if (!tab) return null;

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactBusy(true);
    const res = await sunfloraApi.submitContact({
      name: contactName.trim(),
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
      topic: contactTopic,
      message: contactMessage.trim(),
    });
    setContactBusy(false);
    if (!res.ok || !res.data?.ticketId) {
      setContactError(res.error ?? 'Unable to send your message right now.');
      return;
    }
    setContactTicket(res.data.ticketId);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactMessage('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Studio Information"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E040C]/62 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: MODAL_EASE }}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3] text-[#2A1019] shadow-[0_34px_80px_-24px_rgba(20,3,8,0.68)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Velvet Header with Animated Tab Underline */}
        <div className="shrink-0 border-b border-[#E9CEB7]/22 bg-gradient-to-r from-[#24050F] via-[#450D20] to-[#651530] px-6 pt-5 text-white sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#E9CEB7] uppercase">
                SUNFLORA · {activeCity.name} Studio
              </p>
              <h2 className="font-editorial mt-1 text-[28px] font-normal text-white">
                {tab === 'about'
                  ? 'Our Story & Standards'
                  : tab === 'contact'
                    ? 'Customer Support'
                    : 'Delivery & Policies'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close info dialog"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white hover:bg-white/18"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 flex gap-6 text-[11px] font-semibold tracking-[0.14em] uppercase">
            {(
              [
                ['about', 'Our Story'],
                ['contact', 'Support'],
                ['policies', 'Policies'],
              ] as const
            ).map(([k, label]) => {
              const active = tab === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => onChangeTab(k)}
                  className={`relative pb-3 transition-colors ${
                    active ? 'text-[#F6D68B]' : 'text-white/65 hover:text-white'
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <motion.span
                      layoutId="info-modal-tab-line"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#F6D68B]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Content Body */}
        <div className="atelier-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-7 sm:py-7">
          <AnimatePresence mode="wait">
            {tab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: MODAL_EASE }}
                className="space-y-7 text-sm leading-relaxed text-[#4E2232]"
              >
                {/* Framed Atelier Hero Spread */}
                <div className="group relative overflow-hidden rounded-[22px] border border-[#C89D7C]/45 bg-white p-2 shadow-[0_18px_42px_-24px_rgba(42,16,25,0.45)]">
                  <div className="relative overflow-hidden rounded-[15px]">
                    <motion.img
                      initial={{ scale: 1.06 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.1, ease: MODAL_EASE }}
                      src="/src/assets/images/sunflora_florist_arranging_1798115306155.jpg"
                      alt="Florist hands arranging fresh garden roses and chamomile in SUNFLORA Mathura studio"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E040C]/82 via-[#1E040C]/16 to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                      <div>
                        <p className="inline-flex items-center gap-1.5 rounded-full border border-[#F6D68B]/40 bg-[#1E040C]/55 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F6D68B] uppercase backdrop-blur-xs">
                          <Sparkles className="h-3 w-3" />
                          Krishna Nagar Atelier · 5:00 AM
                        </p>
                        <p className="font-editorial mt-2 text-[20px] leading-tight text-white sm:text-[24px]">
                          Hand-tied with patience, never plastic.
                        </p>
                      </div>
                      <span className="rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[10.5px] font-medium tracking-[0.08em] text-white/95 backdrop-blur-xs">
                        {activeCity.name} · {activeCity.defaultPincode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Manifesto Pull Quote & Narrative */}
                <div className="relative rounded-[22px] border border-[#C89D7C]/30 bg-white px-6 py-6 shadow-xs sm:px-8 sm:py-7">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F6E9ED] text-[#6E1734]">
                      <Quote className="h-3.5 w-3.5" />
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-[#C89D7C]/60 to-transparent" />
                    <span className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                      Studio Manifesto
                    </span>
                  </div>

                  <p className="font-editorial mt-4 text-[26px] leading-[1.22] text-[#2A1019] sm:text-[31px]">
                    “Every bloom has a story. Every gift carries a feeling.”
                  </p>

                  <div className="mt-4 space-y-3 text-[13.5px] leading-[1.82] text-[#5C3A45] sm:text-[14px]">
                    <p>
                      <strong className="font-semibold text-[#3C0B1C]">SUNFLORA</strong> began in{' '}
                      <strong>
                        {activeCity.name}, {activeCity.state}
                      </strong>{' '}
                      as a quiet rebellion against rushed, cellophane-wrapped bouquets pulled from cold storage. We believe flowers deserve unhurried mornings, breathable linen, and the warmth of the exact words you wanted to say.
                    </p>
                    <p>
                      Each dawn at 5:00 AM, our florists work alongside local Braj growers to select crisp garden roses, golden sunflowers, sacred pink lotus, peonies, oriental lilies, and meadow chamomile. Every stem is trimmed diagonally, conditioned in cool water, draped in cotton-linen paper, tied with satin ribbon, and sent out with a complimentary handwritten card.
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#F0E6DF] pt-4 text-[11.5px] text-[#6B4350]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#450D20]">
                      <Feather className="h-3.5 w-3.5 text-[#8C1D40]" />
                      Born in Braj · Crafted to linger past the occasion
                    </span>
                  </div>
                </div>

                {/* 4 Signature Standards Strip */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { icon: Sun, metric: '5:00 AM', title: 'Dawn Cut', note: 'Conditioned before sunrise' },
                    { icon: Leaf, metric: '100%', title: 'Plastic-Free', note: 'Cotton-linen & kraft wraps' },
                    { icon: Heart, metric: '₹0', title: 'Cotton Card', note: 'Handwritten note included' },
                    { icon: Droplets, metric: '7–10 Days', title: 'Freshness', note: 'Hydrated upright dispatch' },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: 0.08 + idx * 0.05, ease: MODAL_EASE }}
                        whileHover={{ y: -3 }}
                        className="rounded-2xl border border-[#C89D7C]/35 bg-white p-4 text-center shadow-xs transition-colors hover:border-[#8C1D40]/45"
                      >
                        <span className="mx-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F6E9ED] text-[#6E1734]">
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <p className="font-editorial mt-2.5 text-[22px] leading-none text-[#2A1019] tabular-nums">
                          {item.metric}
                        </p>
                        <p className="mt-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#450D20] uppercase">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[10.5px] leading-snug text-[#7A5461]">
                          {item.note}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* 3-Chapter Visual Craft Journey */}
                <div>
                  <div className="mb-3.5 flex items-baseline justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        From Stem to Doorstep
                      </p>
                      <h3 className="font-editorial mt-0.5 text-[22px] text-[#2A1019]">
                        Three quiet chapters of every bouquet
                      </h3>
                    </div>
                    <span className="hidden text-[11px] text-[#7A5461] sm:inline">
                      Atelier Process
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                    {[
                      {
                        step: '01',
                        title: 'Dawn Harvest',
                        image: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
                        alt: 'Freshly harvested roses, sunflowers, lilies, and chamomile in natural linen',
                        desc: 'Crisp stems sourced each morning from trusted Braj partner growers and inspected petal by petal.',
                      },
                      {
                        step: '02',
                        title: 'Linen & Satin Craft',
                        image: '/src/assets/images/sunflora_tying_bouquet_1798115306927.jpg',
                        alt: 'Florist hands tying satin ribbon around a bespoke SUNFLORA bouquet',
                        desc: 'Spiralled by hand and draped in breathable cotton-linen or pleated Korean tissue with satin ribbon.',
                      },
                      {
                        step: '03',
                        title: 'Handwritten Dispatch',
                        image: '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg',
                        alt: 'SUNFLORA bouquet prepared beside ivory gift box and cotton note card',
                        desc: 'Finished with a textured cotton card in your own words and carried upright in hydration sleeves.',
                      },
                    ].map((chapter, idx) => (
                      <motion.figure
                        key={chapter.step}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.34, delay: 0.14 + idx * 0.06, ease: MODAL_EASE }}
                        className="group overflow-hidden rounded-2xl border border-[#C89D7C]/35 bg-white shadow-xs transition-all hover:border-[#8C1D40]/40 hover:shadow-md"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EAE3]">
                          <img
                            src={chapter.image}
                            alt={chapter.alt}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1E040C]/78 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#F6D68B] backdrop-blur-xs">
                            {chapter.step}
                          </span>
                        </div>
                        <figcaption className="p-3.5">
                          <h4 className="font-editorial text-[18px] leading-snug text-[#2A1019]">
                            {chapter.title}
                          </h4>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[#6B4350]">
                            {chapter.desc}
                          </p>
                        </figcaption>
                      </motion.figure>
                    ))}
                  </div>
                </div>

                {/* Velvet Wine Standards Contrast Card */}
                <div className="overflow-hidden rounded-[22px] border border-[#C89D7C]/40 bg-gradient-to-br from-[#24050F] via-[#450D20] to-[#5E142D] p-5 text-white shadow-[0_22px_50px_-28px_rgba(36,5,15,0.85)] sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3.5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.22em] text-[#E9CEB7] uppercase">
                        The Sunflora Standard
                      </p>
                      <h3 className="font-editorial mt-0.5 text-[22px] font-normal text-white">
                        Why our bouquets feel different
                      </h3>
                    </div>
                    <Flower2 className="h-5 w-5 text-[#F6D68B]/85" strokeWidth={1.6} />
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#E8A5B8] uppercase">
                        What We Refuse
                      </p>
                      <ul className="mt-2.5 space-y-2 text-[12px] text-white/75">
                        {[
                          'Loud crinkly cellophane & single-use plastic wraps',
                          'Stale leftover stems pulled from days-old coolers',
                          'Impersonal printed slips instead of real stationery',
                        ].map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] text-[#E8A5B8]">
                              ×
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-[#F6D68B]/30 bg-white/10 p-4">
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#F6D68B] uppercase">
                        What We Promise
                      </p>
                      <ul className="mt-2.5 space-y-2 text-[12px] text-white/95">
                        {[
                          'Breathable cotton-linen wraps & soft satin ribbons',
                          'Morning-cut blooms conditioned daily at 5:00 AM',
                          'Complimentary handwritten cotton card on every order',
                        ].map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F6D68B]/25 text-[#F6D68B]">
                              <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                            </span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Closing Studio Signature & Quick Actions */}
                <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C89D7C]/35 bg-white px-5 py-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-editorial text-[19px] text-[#2A1019]">
                      SUNFLORA Atelier · {activeCity.name}
                    </p>
                    <p className="text-[11.5px] text-[#6B4350]">
                      {activeCity.supportEmail} · {activeCity.supportHours}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onChangeTab('policies')}
                      className="rounded-full border border-[#C89D7C]/55 bg-[#FBF6F3] px-4 py-2 text-[11px] font-semibold tracking-[0.08em] text-[#450D20] uppercase transition-colors hover:border-[#450D20]"
                    >
                      View Policies
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTab('contact')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-4.5 py-2 text-[11px] font-semibold tracking-[0.08em] text-white uppercase shadow-sm transition-transform hover:-translate-y-0.5 hover:brightness-110"
                    >
                      <span>Talk to Our Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'contact' && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: MODAL_EASE }}
                className="space-y-5"
              >
                {/* Quick Channel Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { icon: Mail, label: 'Email', value: activeCity.supportEmail },
                    { icon: Clock, label: 'Studio Hours', value: activeCity.supportHours },
                    { icon: Phone, label: 'Launch Hub', value: `${activeCity.name} · ${activeCity.defaultPincode}` },
                  ].map((c) => {
                    const Icon = c.icon;
                    return (
                      <div
                        key={c.label}
                        className="rounded-2xl border border-[#C89D7C]/35 bg-white p-3.5"
                      >
                        <Icon className="h-4 w-4 text-[#8C1D40]" />
                        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                          {c.label}
                        </p>
                        <p className="mt-0.5 truncate text-xs font-semibold text-[#2A1019]">
                          {c.value}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {contactTicket ? (
                  <div className="rounded-3xl border border-[#2E6A4E]/30 bg-white p-7 text-center shadow-sm">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2E6A4E] text-white">
                      <Check className="h-6 w-6" />
                    </div>
                    <h3 className="font-editorial mt-3 text-[26px] text-[#2A1019]">
                      Message Logged Successfully
                    </h3>
                    <p className="mt-1 inline-flex rounded-full bg-[#E6F4EC] px-3.5 py-1 text-xs font-semibold tabular-nums text-[#22543D]">
                      Ticket ID: {contactTicket}
                    </p>
                    <p className="mx-auto mt-2 max-w-sm text-xs text-[#6B4350]">
                      Our {activeCity.name} studio team has saved your inquiry on the server and will respond during {activeCity.supportHours}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactTicket(null)}
                      className="mt-5 rounded-full border border-[#C89D7C]/50 bg-[#FBF6F3] px-5 py-2 text-xs font-semibold text-[#450D20] hover:border-[#450D20]"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => void handleContactSubmit(e)}
                    className="space-y-4 rounded-3xl border border-[#C89D7C]/35 bg-white p-5 sm:p-6"
                  >
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[11px] font-semibold text-[#450D20]">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your name"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#450D20]">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[11px] font-semibold text-[#450D20]">Phone (Optional)</label>
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+91"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#450D20]">Topic</label>
                        <select
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                        >
                          <option>Order &amp; Delivery</option>
                          <option>Custom Bouquet Inquiry</option>
                          <option>Wedding &amp; Event Flowers</option>
                          <option>Payment, Refund &amp; Cancellation</option>
                          <option>Florist Partnership</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#450D20]">How can we help? *</label>
                      <textarea
                        rows={3}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Share your Order ID, delivery date, or bespoke bouquet idea..."
                        className="mt-1 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] p-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                      />
                    </div>
                    {contactError && <p className="text-xs font-medium text-[#8C1D40]">{contactError}</p>}
                    <button
                      type="submit"
                      disabled={contactBusy}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white shadow-md hover:brightness-110 disabled:opacity-60"
                    >
                      {contactBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      <span>Send Message to Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </motion.div>
            )}

            {tab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: MODAL_EASE }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {[
                  {
                    icon: Truck,
                    title: 'Shipping & Same-Day Policy',
                    body: 'Same-day dispatch applies to eligible Mathura PIN zones before daily cut-off times (4:30 PM – 6:30 PM) depending on morning flower availability. Free delivery unlocks automatically above ₹999.',
                  },
                  {
                    icon: RefreshCw,
                    title: 'Seasonal Substitution',
                    body: 'Fresh flowers vary naturally by weather and daily harvest. When a rare bloom is unavailable, equal-or-higher value stems matching your exact colour mood preserve the bouquet silhouette.',
                  },
                  {
                    icon: CreditCard,
                    title: 'Online Payments & Security',
                    body: 'Online UPI, Credit/Debit Cards, and Netbanking process exclusively through Razorpay’s PCI-DSS hosted checkout with HMAC-SHA256 verification. Zero card numbers or CVVs are stored by SUNFLORA.',
                  },
                  {
                    icon: Banknote,
                    title: 'Cash on Delivery (COD)',
                    body: 'Available across active Mathura delivery zones up to ₹15,000 per order with ₹0 extra fee. Pay comfortably via cash or doorstep UPI QR when your arrangement arrives.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Cancellation & Refunds',
                    body: 'Orders may be modified or cancelled directly from your account prior to preparation. Cancelled prepaid orders trigger automatic refund status tracking back to the original payment method.',
                  },
                  {
                    icon: Sparkles,
                    title: 'Freshness Guarantee',
                    body: 'If your bouquet arrives damaged or visibly wilted, write to us within 4 hours of delivery with a quick photo and our studio team will arrange a fresh replacement.',
                  },
                ].map((pol, idx) => {
                  const Icon = pol.icon;
                  return (
                    <motion.div
                      key={pol.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.04, ease: MODAL_EASE }}
                      whileHover={{ y: -2 }}
                      className="rounded-2xl border border-[#C89D7C]/35 bg-white p-5 shadow-xs transition-colors hover:border-[#8C1D40]/40"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F6E9ED] text-[#6E1734]">
                        <Icon className="h-4 w-4" strokeWidth={1.7} />
                      </span>
                      <h3 className="font-editorial mt-3 text-[20px] text-[#2A1019]">
                        {pol.title}
                      </h3>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6B4350]">
                        {pol.body}
                      </p>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
