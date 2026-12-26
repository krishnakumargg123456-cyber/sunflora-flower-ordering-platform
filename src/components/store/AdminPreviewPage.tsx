import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Banknote,
  Boxes,
  Check,
  CreditCard,
  Database,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import { ORDER_STAGES, type CityConfig, type OrderRecord, type StoreProduct } from '../../data/storeData';
import {
  sunfloraApi,
  type CouponRecord,
  type DeliverySlotRecord,
  type InventoryItemRecord,
  type PaymentRecord,
  type StorageStatusInfo,
  type UserDirectoryRecord,
} from '../../lib/api';

const CONSOLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AdminPreviewPageProps {
  open: boolean;
  adminEmail?: string;
  activeCity: CityConfig;
  products: StoreProduct[];
  onClose: () => void;
  onLogout?: () => void;
  onUnauthorized?: () => void;
  onUpdateProduct: (
    id: string,
    patch: Partial<Pick<StoreProduct, 'price' | 'mrp' | 'isSeasonal'>> & {
      available?: boolean;
      sameDayEligible?: boolean;
    }
  ) => void;
  onToggleZoneSameDay: (pincode: string) => void;
  onUpdateAnnouncement: (text: string) => void;
  onResetDefaults: () => void;
}

export function AdminPreviewPage({
  open,
  adminEmail,
  activeCity,
  products,
  onClose,
  onLogout,
  onUnauthorized,
  onUpdateProduct,
  onToggleZoneSameDay,
  onUpdateAnnouncement,
  onResetDefaults,
}: AdminPreviewPageProps) {
  const [tab, setTab] = useState<
    'orders' | 'products' | 'inventory' | 'payments' | 'coupons' | 'zones' | 'users' | 'inquiries' | 'announcements'
  >('orders');
  const [announcementDraft, setAnnouncementDraft] = useState(
    activeCity.announcements[0] ?? ''
  );
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'cod' | 'paid' | 'cancelled'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | 'sameday' | 'seasonal' | 'hidden'>('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'flat'>('percent');
  const [couponValue, setCouponValue] = useState('10');
  const [couponMinOrder, setCouponMinOrder] = useState('499');
  const [couponDesc, setCouponDesc] = useState('');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryItemRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [deliverySlots, setDeliverySlots] = useState<DeliverySlotRecord[]>([]);
  const [users, setUsers] = useState<UserDirectoryRecord[]>([]);
  const [storage, setStorage] = useState<StorageStatusInfo | null>(null);
  const [healthFlags, setHealthFlags] = useState<{
    razorpayMode: 'live' | 'test' | 'unconfigured';
    clerkReady: boolean;
  }>({ razorpayMode: 'unconfigured', clerkReady: false });
  const [contacts, setContacts] = useState<
    Array<{
      ticketId: string;
      name: string;
      email: string;
      phone?: string;
      topic: string;
      message: string;
      createdAt: string;
      status: string;
    }>
  >([]);
  const [stats, setStats] = useState({
    productsCount: products.length,
    ordersCount: 0,
    activeOrdersCount: 0,
    codOrdersCount: 0,
    paidOnlineCount: 0,
    totalOrderValue: 0,
    newsletterCount: 0,
    contactsCount: 0,
    reviewsCount: 0,
  });

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice((c) => (c === msg ? null : c)), 2400);
  };

  const loadOverview = async () => {
    setLoading(true);
    setLoadError(null);
    const [res, healthRes] = await Promise.all([
      sunfloraApi.getAdminOverview(),
      sunfloraApi.health(),
    ]);
    setLoading(false);
    if (healthRes.ok && healthRes.data) {
      setHealthFlags({
        razorpayMode: healthRes.data.razorpayMode ?? 'unconfigured',
        clerkReady: Boolean(healthRes.data.clerkConfigured),
      });
      if (healthRes.data.storage) setStorage(healthRes.data.storage);
    }
    if (!res.ok || !res.data) {
      if (res.status === 401 || res.status === 503) {
        onUnauthorized?.();
        return;
      }
      setLoadError(res.error ?? 'Could not reach SUNFLORA backend server.');
      return;
    }
    setOrders(res.data.orders);
    setContacts(res.data.contacts);
    setStats(res.data.stats);
    setPayments(res.data.payments ?? []);
    setInventory(res.data.inventory ?? []);
    setCoupons(res.data.coupons ?? []);
    setDeliverySlots(res.data.deliverySlots ?? []);
    setUsers(res.data.users ?? []);
    if (res.data.storage) setStorage(res.data.storage);
    const ann = res.data.cities[0]?.announcements[0];
    if (ann) setAnnouncementDraft(ann);
  };

  const handleInventoryAdjust = async (productId: string, nextQty: number) => {
    const safeQty = Math.max(0, nextQty);
    const res = await sunfloraApi.adminUpdateInventory(productId, safeQty, 'studio_console_adjust');
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok && res.data?.item) {
      setInventory((prev) => prev.map((it) => (it.productId === productId ? res.data!.item : it)));
      flashNotice(`Stock updated → ${safeQty}`);
    }
  };

  const handleCouponSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (code.length < 3) return;
    const res = await sunfloraApi.adminUpsertCoupon({
      code,
      type: couponType,
      value: Math.max(1, Number(couponValue) || 10),
      minOrder: Math.max(0, Number(couponMinOrder) || 0),
      maxDiscount: couponType === 'percent' ? 500 : Math.max(1, Number(couponValue) || 100),
      active: true,
      description: couponDesc.trim() || `${code} studio promotion`,
    });
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok && res.data?.coupons) {
      setCoupons(res.data.coupons);
      setCouponCode('');
      setCouponDesc('');
      flashNotice(`Coupon ${code} saved`);
    }
  };

  const handleCouponToggle = async (c: CouponRecord) => {
    const res = await sunfloraApi.adminUpsertCoupon({
      code: c.code,
      type: c.type,
      value: c.value,
      minOrder: c.minOrder,
      maxDiscount: c.maxDiscount,
      active: !c.active,
      description: c.description,
    });
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok && res.data?.coupons) {
      setCoupons(res.data.coupons);
      flashNotice(`${c.code} ${!c.active ? 'activated' : 'paused'}`);
    }
  };

  useEffect(() => {
    if (open) {
      void loadOverview();
    }
  }, [open]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (orderFilter === 'active' && (ord.cancelled || ord.stageIndex >= 6)) return false;
      if (orderFilter === 'cod' && (ord.paymentMethod ?? 'cod') !== 'cod') return false;
      if (orderFilter === 'paid' && ord.paymentStatus !== 'paid') return false;
      if (orderFilter === 'cancelled' && !ord.cancelled) return false;
      if (!q) return true;
      return (
        ord.orderId.toLowerCase().includes(q) ||
        ord.recipientName.toLowerCase().includes(q) ||
        ord.pincode.includes(q) ||
        (ord.customerPhone ?? '').includes(q)
      );
    });
  }, [orders, orderSearch, orderFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const avail = p.cityAvailability[activeCity.id];
      if (productFilter === 'sameday' && !avail?.sameDayEligible) return false;
      if (productFilter === 'seasonal' && !p.isSeasonal) return false;
      if (productFilter === 'hidden' && avail?.available) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.flowerName.toLowerCase().includes(q) ||
        p.sourceLabel.toLowerCase().includes(q)
      );
    });
  }, [products, activeCity.id, productSearch, productFilter]);

  if (!open) return null;

  const handleStageUpdate = async (orderId: string, stageIndex: number) => {
    const res = await sunfloraApi.updateOrderStage(orderId, stageIndex);
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok && res.data?.order) {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? res.data!.order : o))
      );
      flashNotice(`Order ${orderId} → "${ORDER_STAGES[stageIndex]}"`);
    }
  };

  const handleProductPatch = async (
    id: string,
    patch: Partial<Pick<StoreProduct, 'price' | 'mrp' | 'isSeasonal'>> & {
      available?: boolean;
      sameDayEligible?: boolean;
    }
  ) => {
    const res = await sunfloraApi.adminUpdateProduct(id, {
      ...patch,
      mrp: 'mrp' in patch ? (patch.mrp ?? null) : undefined,
    });
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok) {
      onUpdateProduct(id, patch);
      flashNotice('Catalog saved to server');
    }
  };

  const handleZoneToggle = async (pincode: string, currentSameDay: boolean) => {
    const res = await sunfloraApi.adminToggleZone(pincode, !currentSameDay);
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok) {
      onToggleZoneSameDay(pincode);
      flashNotice(`PIN ${pincode} updated`);
    }
  };

  const handleAnnouncementSave = async () => {
    const trimmed = announcementDraft.trim();
    if (!trimmed) return;
    const res = await sunfloraApi.adminUpdateAnnouncement(trimmed);
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok) {
      onUpdateAnnouncement(trimmed);
      flashNotice('Announcement updated live');
    }
  };

  const handleReset = async () => {
    const res = await sunfloraApi.adminReset();
    if (res.status === 401 || res.status === 503) {
      onUnauthorized?.();
      return;
    }
    if (res.ok) {
      onResetDefaults();
      await loadOverview();
      flashNotice('Catalog defaults restored');
    }
  };

  const paidPct =
    stats.ordersCount > 0 ? Math.round((stats.paidOnlineCount / stats.ordersCount) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Admin Dashboard"
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#FBF6F3] text-[#2A1019]"
    >
      {/* Velvet Wine Command Bar */}
      <header className="shrink-0 border-b border-[#E9CEB7]/25 bg-gradient-to-r from-[#21040E] via-[#450D20] to-[#651530] text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="group inline-flex items-center gap-2 text-xs font-medium text-[#E9CEB7] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Storefront</span>
            </button>
            <span className="h-4 w-px bg-white/20" />
            <span className="font-editorial text-[22px] text-white">
              Admin <span className="italic text-[#F6D68B]">Dashboard</span>
            </span>
            {adminEmail && (
              <span className="hidden rounded-full border border-white/18 bg-white/8 px-3 py-1 text-[10.5px] font-medium text-[#E9CEB7] md:inline-flex">
                {adminEmail}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {savedNotice && (
                <motion.span
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="hidden items-center gap-1.5 rounded-full bg-[#2E6A4E] px-3.5 py-1 text-[10.5px] font-semibold text-white sm:inline-flex"
                >
                  <Check className="h-3 w-3" /> {savedNotice}
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/6 px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-white/14"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void handleReset()}
              className="hidden items-center gap-1.5 rounded-full border border-[#F6D68B]/40 px-3.5 py-1.5 text-[11px] font-medium text-[#F6D68B] hover:bg-white/10 lg:inline-flex"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Catalog</span>
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F6D68B]/45 bg-[#F6D68B]/15 px-3.5 py-1.5 text-[11px] font-semibold text-[#F6D68B] transition-colors hover:bg-[#F6D68B] hover:text-[#2A0511]"
              >
                <LogOut className="h-3 w-3" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="atelier-scroll flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#2E6A4E]" />
                <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                  Live Server Database · {activeCity.name}
                </p>
              </div>
              <h1 className="font-editorial mt-1.5 text-[34px] font-normal leading-tight text-[#2A1019] sm:text-[42px]">
                Orders, Catalogue &amp; Zones
              </h1>
            </div>

            {/* Live Infrastructure Health Pills */}
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
                  storage?.mode === 'mongodb-atlas'
                    ? 'border-[#2E6A4E]/35 bg-[#E6F4EC] text-[#22543D]'
                    : 'border-[#C89D7C]/50 bg-[#FFF3E0] text-[#8A4B08]'
                }`}
                title={storage?.error ?? undefined}
              >
                <Database className="h-3 w-3" />
                {storage?.mode === 'mongodb-atlas'
                  ? `Atlas · ${storage.dbName}`
                  : storage?.mode === 'json-fallback'
                    ? `Fallback · ${storage.dbName}`
                    : 'Local JSON'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
                  healthFlags.razorpayMode === 'live'
                    ? 'border-[#2E6A4E]/35 bg-[#E6F4EC] text-[#22543D]'
                    : healthFlags.razorpayMode === 'test'
                      ? 'border-[#6E1734]/30 bg-[#F6E9ED] text-[#6E1734]'
                      : 'border-[#E2D6CE] bg-white text-[#6B4350]'
                }`}
              >
                <CreditCard className="h-3 w-3" />
                Razorpay: {healthFlags.razorpayMode}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
                  healthFlags.clerkReady
                    ? 'border-[#2E6A4E]/35 bg-[#E6F4EC] text-[#22543D]'
                    : 'border-[#E2D6CE] bg-white text-[#6B4350]'
                }`}
              >
                <ShieldCheck className="h-3 w-3" />
                Clerk: {healthFlags.clerkReady ? 'Ready' : 'Off'}
              </span>
            </div>
          </div>

          {loadError && (
            <div className="mt-5 rounded-2xl border border-[#8C1D40]/35 bg-[#FCE4EA] px-4 py-3 text-xs font-medium text-[#4E0F24]">
              {loadError}
            </div>
          )}

          {/* Animated KPI Row */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Orders', value: stats.ordersCount, sub: `${stats.activeOrdersCount} active fulfillment`, icon: Package },
              { label: 'Order Value', value: `₹${stats.totalOrderValue.toLocaleString('en-IN')}`, sub: `${stats.paidOnlineCount} online · ${stats.codOrdersCount} COD`, icon: CreditCard },
              { label: 'Subscribers', value: stats.newsletterCount, sub: `${stats.reviewsCount} guest reviews`, icon: Store },
              { label: 'Inquiries', value: stats.contactsCount, sub: 'Support tickets logged', icon: Mail },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.05, ease: CONSOLE_EASE }}
                  className="rounded-2xl border border-[#C89D7C]/38 bg-white p-5 shadow-[0_14px_30px_-24px_rgba(42,16,25,0.28)]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                      {card.label}
                    </p>
                    <Icon className="h-3.5 w-3.5 text-[#8C1D40]/75" />
                  </div>
                  <p className="font-editorial mt-2 text-[30px] leading-none text-[#450D20] tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#6B4350]">{card.sub}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Payment Split Mini Bar */}
          {stats.ordersCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C89D7C]/30 bg-white/85 px-5 py-3 text-[11.5px]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#22543D]">
                  <CreditCard className="h-3.5 w-3.5" /> Online Paid ({stats.paidOnlineCount})
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#8A4B08]">
                  <Banknote className="h-3.5 w-3.5" /> Cash on Delivery ({stats.codOrdersCount})
                </span>
              </div>
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[#F3E3CA]">
                <div
                  className="h-full rounded-full bg-[#2E6A4E] transition-all duration-500"
                  style={{ width: `${paidPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Animated Tab Bar */}
          <div className="mt-7 flex gap-5 overflow-x-auto border-b border-[#C89D7C]/26 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
            {(
              [
                ['orders', `Orders (${orders.length})`],
                ['products', `Products (${products.length})`],
                ['inventory', `Inventory (${inventory.length})`],
                ['payments', `Payments (${payments.length})`],
                ['coupons', `Coupons (${coupons.length})`],
                ['zones', `Zones (${activeCity.deliveryZones.length})`],
                ['users', `Users (${users.length})`],
                ['inquiries', `Inquiries (${contacts.length})`],
                ['announcements', 'Announcement'],
              ] as const
            ).map(([k, label]) => {
              const active = tab === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTab(k)}
                  className={`relative shrink-0 pb-3 transition-colors ${
                    active ? 'text-[#450D20]' : 'text-[#6B4350] hover:text-[#450D20]'
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <motion.span
                      layoutId="console-tab-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#6E1734]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <motion.div
                key="tab-orders"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'active', 'cod', 'paid', 'cancelled'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setOrderFilter(f)}
                        className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                          orderFilter === f
                            ? 'bg-[#450D20] text-white'
                            : 'border border-[#C89D7C]/35 bg-white text-[#6B4350] hover:border-[#450D20]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full max-w-[260px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9E6B4F]" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order ID, name, PIN..."
                      className="h-9 w-full rounded-full border border-[#C89D7C]/40 bg-white pl-9 pr-4 text-xs focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-3xl border border-[#C89D7C]/30 bg-white py-16 text-center">
                    <Package className="mx-auto h-9 w-9 text-[#9E6B4F]" strokeWidth={1.4} />
                    <p className="font-editorial mt-3 text-2xl text-[#2A1019]">No matching orders</p>
                    <p className="mt-1 text-xs text-[#6B4350]">
                      Orders placed via Cash on Delivery or online checkout appear here in real time.
                    </p>
                  </div>
                ) : (
                  filteredOrders.map((ord) => (
                    <div
                      key={ord.orderId}
                      className="rounded-2xl border border-[#C89D7C]/35 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm tabular-nums text-[#450D20]">
                              {ord.orderId}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                ord.cancelled
                                  ? 'bg-[#FCE4EA] text-[#8C1D40]'
                                  : ord.paymentStatus === 'paid'
                                    ? 'bg-[#E6F4EC] text-[#22543D]'
                                    : 'bg-[#FFF3E0] text-[#8A4B08]'
                              }`}
                            >
                              {ord.cancelled
                                ? 'Cancelled'
                                : ord.paymentStatus === 'paid'
                                  ? `${(ord.paymentMethod ?? 'online').toUpperCase()} · Paid`
                                  : 'Cash on Delivery'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#6B4350]">
                            <strong className="font-medium text-[#2A1019]">{ord.recipientName}</strong>
                            {ord.customerPhone ? ` · +91 ${ord.customerPhone}` : ''} · {ord.area} ({ord.pincode})
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#8E7A70]">
                            {ord.deliveryDate} ({ord.deliverySlot}) · {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span className="font-editorial text-[26px] leading-none tabular-nums text-[#2A1019]">
                            ₹{ord.total.toLocaleString('en-IN')}
                          </span>
                          {!ord.cancelled && (
                            <div className="flex items-center gap-2">
                              <Truck className="h-3.5 w-3.5 text-[#9E6B4F]" />
                              <select
                                aria-label={`Update status for ${ord.orderId}`}
                                value={ord.stageIndex}
                                onChange={(e) =>
                                  void handleStageUpdate(ord.orderId, Number(e.target.value))
                                }
                                className="h-8 rounded-full border border-[#C89D7C]/50 bg-[#FBF6F3] px-3 text-[11px] font-medium text-[#450D20]"
                              >
                                {ORDER_STAGES.map((stage, idx) => (
                                  <option key={stage} value={idx}>
                                    {idx + 1}. {stage}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <motion.div
                key="tab-products"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'sameday', 'seasonal', 'hidden'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setProductFilter(f)}
                        className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] ${
                          productFilter === f
                            ? 'bg-[#450D20] text-white'
                            : 'border border-[#C89D7C]/35 bg-white text-[#6B4350]'
                        }`}
                      >
                        {f === 'sameday' ? 'Same-Day' : f}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full max-w-[260px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9E6B4F]" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Filter flower or studio..."
                      className="h-9 w-full rounded-full border border-[#C89D7C]/40 bg-white pl-9 pr-4 text-xs focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#C89D7C]/30 bg-white px-4">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E9DFD7] text-[10px] uppercase tracking-[0.12em] text-[#9E6B4F]">
                        <th className="py-3.5 pr-4">Arrangement</th>
                        <th className="py-3.5 px-3">Price (₹)</th>
                        <th className="py-3.5 px-3">MRP (₹)</th>
                        <th className="py-3.5 px-3">Status</th>
                        <th className="py-3.5 px-3">Same-Day</th>
                        <th className="py-3.5 pl-3">Season</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2EAE3]">
                      {filteredProducts.map((p) => {
                        const avail = p.cityAvailability[activeCity.id];
                        return (
                          <tr key={p.id}>
                            <td className="py-3 pr-4">
                              <p className="font-editorial text-base text-[#2A1019]">{p.name}</p>
                              <p className="text-[11px] text-[#6B4350]">{p.sourceLabel}</p>
                            </td>
                            <td className="py-3 px-3">
                              <input
                                type="number"
                                min={99}
                                value={p.price}
                                onChange={(e) =>
                                  void handleProductPatch(p.id, {
                                    price: Math.max(99, Number(e.target.value) || p.price),
                                  })
                                }
                                className="h-8 w-20 rounded-lg border border-[#E2D6CE] bg-[#FBF6F3] px-2 tabular-nums"
                              />
                            </td>
                            <td className="py-3 px-3">
                              <input
                                type="number"
                                min={0}
                                value={p.mrp ?? ''}
                                onChange={(e) =>
                                  void handleProductPatch(p.id, {
                                    mrp: Number(e.target.value) > 0 ? Number(e.target.value) : undefined,
                                  })
                                }
                                className="h-8 w-20 rounded-lg border border-[#E2D6CE] bg-[#FBF6F3] px-2 tabular-nums"
                              />
                            </td>
                            <td className="py-3 px-3">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleProductPatch(p.id, {
                                    available: !(avail?.available ?? false),
                                  })
                                }
                                className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
                                  avail?.available ? 'bg-[#450D20] text-white' : 'border border-[#E2D6CE] text-[#6B4350]'
                                }`}
                              >
                                {avail?.available ? 'Active' : 'Hidden'}
                              </button>
                            </td>
                            <td className="py-3 px-3">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleProductPatch(p.id, {
                                    sameDayEligible: !(avail?.sameDayEligible ?? false),
                                  })
                                }
                                className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
                                  avail?.sameDayEligible ? 'bg-[#E6F4EC] text-[#22543D]' : 'border border-[#E2D6CE] text-[#6B4350]'
                                }`}
                              >
                                {avail?.sameDayEligible ? 'Yes' : 'Next-Day'}
                              </button>
                            </td>
                            <td className="py-3 pl-3">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleProductPatch(p.id, { isSeasonal: !p.isSeasonal })
                                }
                                className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
                                  p.isSeasonal ? 'bg-[#8C1D40] text-white' : 'border border-[#E2D6CE] text-[#6B4350]'
                                }`}
                              >
                                {p.isSeasonal ? 'Seasonal' : 'Standard'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* INVENTORY TAB */}
            {tab === 'inventory' && (
              <motion.div
                key="tab-inventory"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                    <Boxes className="h-3.5 w-3.5" /> Live Stem Stock Control
                  </p>
                  <div className="relative w-full max-w-[260px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9E6B4F]" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder="Search SKU or flower..."
                      className="h-9 w-full rounded-full border border-[#C89D7C]/40 bg-white pl-9 pr-4 text-xs focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-[#C89D7C]/30 bg-white px-4">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E9DFD7] text-[10px] uppercase tracking-[0.12em] text-[#9E6B4F]">
                        <th className="py-3.5 pr-4">Arrangement</th>
                        <th className="py-3.5 px-3">SKU</th>
                        <th className="py-3.5 px-3">Stock Qty</th>
                        <th className="py-3.5 px-3">Status</th>
                        <th className="py-3.5 pl-3">Quick Restock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2EAE3]">
                      {inventory
                        .filter((it) => {
                          const q = inventorySearch.trim().toLowerCase();
                          if (!q) return true;
                          return it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q);
                        })
                        .map((it) => {
                          const low = it.stockQty <= it.lowStockThreshold;
                          return (
                            <tr key={it.productId}>
                              <td className="py-3 pr-4 font-editorial text-base text-[#2A1019]">{it.name}</td>
                              <td className="py-3 px-3 text-[10.5px] font-medium tabular-nums text-[#6B4350]">{it.sku}</td>
                              <td className="py-3 px-3 font-semibold tabular-nums text-[#450D20]">{it.stockQty}</td>
                              <td className="py-3 px-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                    it.stockQty === 0
                                      ? 'bg-[#FCE4EA] text-[#8C1D40]'
                                      : low
                                        ? 'bg-[#FFF3E0] text-[#8A4B08]'
                                        : 'bg-[#E6F4EC] text-[#22543D]'
                                  }`}
                                >
                                  {it.stockQty === 0 ? 'Out' : low ? 'Low Stock' : 'In Stock'}
                                </span>
                              </td>
                              <td className="py-3 pl-3">
                                <div className="flex items-center gap-1.5">
                                  {[-5, 5, 10].map((d) => (
                                    <button
                                      key={d}
                                      type="button"
                                      onClick={() => void handleInventoryAdjust(it.productId, it.stockQty + d)}
                                      className="rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-2.5 py-1 text-[10.5px] font-semibold tabular-nums text-[#450D20] hover:border-[#450D20] hover:bg-[#F6E9ED]"
                                    >
                                      {d > 0 ? `+${d}` : d}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* PAYMENTS LEDGER TAB */}
            {tab === 'payments' && (
              <motion.div
                key="tab-payments"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-3"
              >
                {payments.length === 0 ? (
                  <div className="rounded-2xl border border-[#C89D7C]/30 bg-white py-14 text-center">
                    <CreditCard className="mx-auto h-8 w-8 text-[#9E6B4F]" strokeWidth={1.4} />
                    <p className="font-editorial mt-3 text-xl text-[#2A1019]">No payment entries yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-[#C89D7C]/30 bg-white px-4">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E9DFD7] text-[10px] uppercase tracking-[0.12em] text-[#9E6B4F]">
                          <th className="py-3.5 pr-3">Payment ID</th>
                          <th className="py-3.5 px-3">Order</th>
                          <th className="py-3.5 px-3">Method</th>
                          <th className="py-3.5 px-3">Amount</th>
                          <th className="py-3.5 px-3">Status</th>
                          <th className="py-3.5 pl-3">Gateway Ref</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2EAE3]">
                        {payments.map((p) => (
                          <tr key={p.paymentId}>
                            <td className="py-3 pr-3 font-medium tabular-nums text-[#450D20]">{p.paymentId}</td>
                            <td className="py-3 px-3 tabular-nums text-[#2A1019]">{p.orderId}</td>
                            <td className="py-3 px-3 uppercase text-[#6B4350]">{p.method}</td>
                            <td className="py-3 px-3 font-semibold tabular-nums text-[#2A1019]">₹{p.amount.toLocaleString('en-IN')}</td>
                            <td className="py-3 px-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                  p.status === 'paid'
                                    ? 'bg-[#E6F4EC] text-[#22543D]'
                                    : p.status === 'failed'
                                      ? 'bg-[#FCE4EA] text-[#8C1D40]'
                                      : 'bg-[#FFF3E0] text-[#8A4B08]'
                                }`}
                              >
                                {p.status}
                                {p.webhookVerified ? ' · Verified' : ''}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-[11px] tabular-nums text-[#6B4350]">
                              {p.razorpayPaymentId || p.razorpayOrderId || 'Doorstep COD'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {/* COUPONS TAB */}
            {tab === 'coupons' && (
              <motion.div
                key="tab-coupons"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3"
              >
                <div className="space-y-3 lg:col-span-2">
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C89D7C]/35 bg-white p-5 text-xs shadow-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Tag className="h-3.5 w-3.5 text-[#8C1D40]" />
                          <span className="font-semibold tracking-[0.08em] text-[#450D20]">{c.code}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase ${
                              c.active ? 'bg-[#E6F4EC] text-[#22543D]' : 'bg-[#F2EAE3] text-[#6B4350]'
                            }`}
                          >
                            {c.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] text-[#6B4350]">{c.description}</p>
                        <p className="mt-0.5 text-[10.5px] tabular-nums text-[#8E7A70]">
                          {c.type === 'percent' ? `${c.value}% off (cap ₹${c.maxDiscount})` : `Flat ₹${c.value} off`} · Min ₹{c.minOrder} · Used {c.usedCount}×
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCouponToggle(c)}
                        className={`rounded-full px-4 py-1.5 text-[10.5px] font-semibold uppercase ${
                          c.active ? 'border border-[#C89D7C]/50 text-[#6B4350]' : 'bg-[#450D20] text-white'
                        }`}
                      >
                        {c.active ? 'Pause' : 'Activate'}
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => void handleCouponSave(e)}
                  className="space-y-3 rounded-2xl border border-[#C89D7C]/35 bg-white p-5 text-xs"
                >
                  <p className="font-editorial text-[20px] text-[#2A1019]">Create / Update Coupon</p>
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="CODE (e.g. FESTIVE15)"
                    className="h-9 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3 uppercase focus:border-[#450D20] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value as 'percent' | 'flat')}
                      className="h-9 rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-2.5 focus:border-[#450D20] focus:outline-none"
                    >
                      <option value="percent">Percent %</option>
                      <option value="flat">Flat ₹</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      required
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      placeholder="Value"
                      className="h-9 rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3 tabular-nums focus:border-[#450D20] focus:outline-none"
                    />
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={couponMinOrder}
                    onChange={(e) => setCouponMinOrder(e.target.value)}
                    placeholder="Min order ₹"
                    className="h-9 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3 tabular-nums focus:border-[#450D20] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="Short description"
                    className="h-9 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3 focus:border-[#450D20] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 w-full rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:brightness-110"
                  >
                    Save Promo Code
                  </button>
                </form>
              </motion.div>
            )}

            {/* ZONES & SLOTS TAB */}
            {tab === 'zones' && (
              <motion.div
                key="tab-zones"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-6"
              >
                <div className="divide-y divide-[#E9DFD7] rounded-2xl border border-[#C89D7C]/30 bg-white px-5">
                  {activeCity.deliveryZones.map((zone) => {
                    const zSlots = deliverySlots.filter((s) => s.pincode === zone.pincode);
                    return (
                      <div key={zone.pincode} className="space-y-2.5 py-4 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="font-semibold text-[#450D20] tabular-nums">
                              {zone.pincode} — {zone.area}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6B4350]">
                              Fee ₹{zone.deliveryFee} · Free above ₹{zone.freeAbove} · Cutoff {zone.cutoff}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleZoneToggle(zone.pincode, zone.sameDay)}
                            className={`rounded-full px-4 py-1.5 text-[10.5px] font-semibold uppercase ${
                              zone.sameDay ? 'bg-[#450D20] text-white' : 'border border-[#C89D7C]/50 text-[#6B4350]'
                            }`}
                          >
                            {zone.sameDay ? 'Same-Day On' : 'Next-Day Only'}
                          </button>
                        </div>
                        {zSlots.length > 0 && (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {zSlots.map((s) => {
                              const pct = Math.min(100, Math.round((s.bookedCount / Math.max(1, s.maxCapacity)) * 100));
                              return (
                                <div key={s.slotId} className="rounded-xl border border-[#F0E6DF] bg-[#FBF6F3] px-3 py-2">
                                  <div className="flex justify-between text-[10.5px]">
                                    <span className="font-semibold text-[#450D20]">{s.label}</span>
                                    <span className="tabular-nums text-[#6B4350]">{s.bookedCount}/{s.maxCapacity}</span>
                                  </div>
                                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E9DFD7]">
                                    <div className="h-full rounded-full bg-[#6E1734]" style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                    <Store className="h-3.5 w-3.5" /> Partner Florist Studios
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeCity.sellers.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-2xl border border-[#C89D7C]/30 bg-white p-4 text-xs"
                      >
                        <p className="font-editorial text-lg text-[#450D20]">{s.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#6B4350]">
                          {s.area} · {s.pincode} · {s.specialty}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* USERS TAB */}
            {tab === 'users' && (
              <motion.div
                key="tab-users"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-3"
              >
                {users.length === 0 ? (
                  <div className="rounded-2xl border border-[#C89D7C]/30 bg-white py-14 text-center">
                    <Users className="mx-auto h-8 w-8 text-[#9E6B4F]" strokeWidth={1.4} />
                    <p className="font-editorial mt-3 text-xl text-[#2A1019]">No signed-in profiles saved yet</p>
                    <p className="mt-1 text-xs text-[#6B4350]">
                      Customers who sign in via Clerk and open their account dashboard sync here automatically.
                    </p>
                  </div>
                ) : (
                  users.map((u) => (
                    <div
                      key={u.userId}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C89D7C]/35 bg-white p-5 text-xs"
                    >
                      <div>
                        <p className="font-editorial text-lg text-[#2A1019]">{u.fullName || 'Customer'}</p>
                        <p className="text-[11.5px] text-[#6B4350]">
                          {u.email || '—'} {u.phone ? `· ${u.phone}` : ''} {u.city ? `· ${u.city}` : ''}
                        </p>
                        <p className="mt-0.5 text-[10px] tabular-nums text-[#8E7A70]">
                          Clerk ID: {u.clerkId || u.userId}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F6E9ED] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6E1734]">
                        {u.role || 'customer'}
                      </span>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* INQUIRIES TAB */}
            {tab === 'inquiries' && (
              <motion.div
                key="tab-inquiries"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 space-y-3"
              >
                {contacts.length === 0 ? (
                  <div className="rounded-2xl border border-[#C89D7C]/30 bg-white py-14 text-center">
                    <Mail className="mx-auto h-8 w-8 text-[#9E6B4F]" strokeWidth={1.4} />
                    <p className="font-editorial mt-3 text-xl text-[#2A1019]">No support inquiries yet</p>
                  </div>
                ) : (
                  contacts.map((c) => (
                    <div
                      key={c.ticketId}
                      className="rounded-2xl border border-[#C89D7C]/30 bg-white p-5 text-xs shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#450D20]">
                          {c.name} · {c.topic}
                        </span>
                        <span className="rounded-full bg-[#F6E9ED] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#6E1734]">
                          {c.ticketId}
                        </span>
                      </div>
                      <p className="mt-1 text-[#6B4350]">
                        {c.email}
                        {c.phone ? ` · ${c.phone}` : ''}
                      </p>
                      <p className="mt-2 leading-relaxed text-[#2A1019]">{c.message}</p>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* ANNOUNCEMENT TAB */}
            {tab === 'announcements' && (
              <motion.div
                key="tab-ann"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-6 max-w-xl space-y-4 rounded-2xl border border-[#C89D7C]/30 bg-white p-6 text-xs"
              >
                <label htmlFor="admin-announcement" className="block font-semibold text-[#450D20]">
                  Live Storefront Announcement Strip
                </label>
                <input
                  id="admin-announcement"
                  type="text"
                  value={announcementDraft}
                  onChange={(e) => setAnnouncementDraft(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-4 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleAnnouncementSave()}
                  className="rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:brightness-110"
                >
                  Publish to Storefront
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </motion.div>
  );
}
