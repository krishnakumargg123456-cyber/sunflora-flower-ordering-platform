import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Boxes,
  Check,
  ChevronDown,
  CreditCard,
  FileBarChart2,
  Flower2,
  FolderTree,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { APPROVED_LOGO_SRC, ORDER_STAGES, type CityConfig, type OrderRecord } from '../../data/storeData';
import { FloatingPetalsBackground } from '../editorial/FloatingPetalsBackground';
import { sunfloraApi, type CouponRecord, type InventoryItemRecord, type PaymentRecord, type StorageStatusInfo } from '../../lib/api';
import {
  adminApi,
  type ActivityLogDto,
  type AdminCategoryDto,
  type AdminProductDto,
  type BannerDto,
  type CustomOrderDto,
  type CustomerDto,
  type DashboardAnalyticsDto,
  type DeliveryRecordDto,
  type DeliveryStaffDto,
  type HomepageConfigDto,
  type ReviewDto,
  type StoreSettingsDto,
} from '../../lib/adminApi';
import { OverviewView, ProductsManagerView, fmtINR } from './AdminDashboardViews';
import {
  AnalyticsView,
  CategoriesView,
  CouponsView,
  CustomerSegmentsView,
  CustomersView,
  InventoryView,
  MarketingHomepageView,
  OrdersTableView,
  PaymentsLedgerView,
  ReportsSettingsLogsView,
  SupportReviewsView,
} from './AdminOperationsViews';

type NavTab =
  | 'overview'
  | 'analytics'
  | 'orders'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'customers'
  | 'segments'
  | 'marketing'
  | 'coupons'
  | 'payments'
  | 'reports'
  | 'settings'
  | 'support';

const NAV_ITEMS: Array<{ id: NavTab; label: string; section: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Dashboard Overview', section: 'Main', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', section: 'Main', icon: BarChart3 },
  { id: 'orders', label: 'Orders', section: 'Commerce', icon: ShoppingBag },
  { id: 'products', label: 'Products', section: 'Commerce', icon: Flower2 },
  { id: 'categories', label: 'Categories', section: 'Commerce', icon: FolderTree },
  { id: 'inventory', label: 'Inventory', section: 'Commerce', icon: Boxes },
  { id: 'customers', label: 'Customers', section: 'Audience', icon: Users },
  { id: 'segments', label: 'Customer Segments', section: 'Audience', icon: UserCircle2 },
  { id: 'marketing', label: 'Marketing', section: 'Growth', icon: Globe },
  { id: 'coupons', label: 'Coupons & Discounts', section: 'Growth', icon: Tag },
  { id: 'payments', label: 'Payments', section: 'Growth', icon: CreditCard },
  { id: 'reports', label: 'Reports', section: 'System', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', section: 'System', icon: Settings },
  { id: 'support', label: 'Help & Support', section: 'System', icon: HelpCircle },
];

type DrawerState =
  | { type: 'order'; item: OrderRecord }
  | { type: 'product'; item: AdminProductDto }
  | { type: 'customer'; item: CustomerDto }
  | null;

interface AdminCommandCenterProps {
  adminEmail: string;
  activeCity: CityConfig;
  onClose: () => void;
  onLogout: () => void;
  onUnauthorized: () => void;
  onStorefrontSync: () => Promise<void>;
}

export function AdminCommandCenter({
  adminEmail,
  activeCity,
  onClose,
  onLogout,
  onUnauthorized,
  onStorefrontSync,
}: AdminCommandCenterProps) {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [rzpMode, setRzpMode] = useState<'live' | 'test' | 'unconfigured'>('unconfigured');
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [drawerConfirm, setDrawerConfirm] = useState<'cancel' | 'refund' | null>(null);
  const [autoOpenAddProduct, setAutoOpenAddProduct] = useState(false);

  const [storage, setStorage] = useState<StorageStatusInfo | null>(null);
  const [dashboard, setDashboard] = useState<DashboardAnalyticsDto | null>(null);
  const [products, setProducts] = useState<AdminProductDto[]>([]);
  const [categories, setCategories] = useState<AdminCategoryDto[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryItemRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [staff, setStaff] = useState<DeliveryStaffDto[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecordDto[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrderDto[]>([]);
  const [homepage, setHomepage] = useState<HomepageConfigDto | null>(null);
  const [banners, setBanners] = useState<BannerDto[]>([]);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);
  const [tickets, setTickets] = useState<Array<{ ticketId: string; name: string; email: string; topic: string; message: string; status: string; adminReply?: string }>>([]);
  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [logs, setLogs] = useState<ActivityLogDto[]>([]);
  const [settings, setSettings] = useState<StoreSettingsDto | null>(null);
  const [notifications, setNotifications] = useState<Array<{ notificationId: string; title: string; message: string; read: boolean; createdAt: string }>>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? null : c)), 2600);
  }, []);

  const refreshAll = useCallback(async (syncStorefront = false) => {
    setLoading(true);
    const [healthRes, ovRes, dashRes, prodRes, catRes, delivRes, hpRes, revRes, custRes, coRes, logRes, setRes, ntfRes] =
      await Promise.all([
        sunfloraApi.health(),
        sunfloraApi.getAdminOverview(),
        adminApi.getDashboard(days),
        adminApi.getProducts(),
        adminApi.getCategories(),
        adminApi.getDeliveries(),
        adminApi.getHomepage(),
        adminApi.getReviews(),
        adminApi.getCustomers(),
        adminApi.getCustomOrders(),
        adminApi.getActivityLogs(),
        adminApi.getSettings(),
        adminApi.getNotifications(),
      ]);
    setLoading(false);

    if (ovRes.status === 401 || dashRes.status === 401 || ovRes.status === 503) {
      onUnauthorized();
      return;
    }
    if (healthRes.ok && healthRes.data) {
      if (healthRes.data.storage) setStorage(healthRes.data.storage);
      if (healthRes.data.razorpayMode) setRzpMode(healthRes.data.razorpayMode);
    }
    if (ovRes.ok && ovRes.data) {
      setOrders(ovRes.data.orders);
      setPayments(ovRes.data.payments ?? []);
      setInventory(ovRes.data.inventory ?? []);
      setCoupons(ovRes.data.coupons ?? []);
      setTickets(ovRes.data.contacts ?? []);
    }
    if (dashRes.ok && dashRes.data) setDashboard(dashRes.data);
    if (prodRes.ok && prodRes.data) setProducts(prodRes.data.products);
    if (catRes.ok && catRes.data) setCategories(catRes.data.categories);
    if (delivRes.ok && delivRes.data) { setStaff(delivRes.data.staff); setDeliveries(delivRes.data.deliveries); }
    if (hpRes.ok && hpRes.data) { setHomepage(hpRes.data.homepage); setBanners(hpRes.data.banners); }
    if (revRes.ok && revRes.data) setReviews(revRes.data.reviews);
    if (custRes.ok && custRes.data) setCustomers(custRes.data.customers);
    if (coRes.ok && coRes.data) setCustomOrders(coRes.data.customOrders);
    if (logRes.ok && logRes.data) setLogs(logRes.data.logs);
    if (setRes.ok && setRes.data) setSettings(setRes.data.settings);
    if (ntfRes.ok && ntfRes.data) setNotifications(ntfRes.data.notifications);

    if (syncStorefront) await onStorefrontSync();
  }, [days, onUnauthorized, onStorefrontSync]);

  useEffect(() => {
    void refreshAll(false);
    const id = window.setInterval(() => void refreshAll(false), 25000);
    return () => window.clearInterval(id);
  }, [refreshAll]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeMeta = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];
  const sections = ['Main', 'Commerce', 'Audience', 'Growth', 'System'];
  const q = globalSearch.trim().toLowerCase();
  const quickOrderHits = q
    ? orders.filter((o) => o.orderId.toLowerCase().includes(q) || o.recipientName.toLowerCase().includes(q) || o.pincode.includes(q)).slice(0, 3)
    : [];
  const quickProductHits = q
    ? products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 3)
    : [];
  const quickCustomerHits = q
    ? customers.filter((c) => (c.fullName || '').toLowerCase().includes(q) || c.email.toLowerCase().includes(q)).slice(0, 2)
    : [];

  const renderSidebar = () => (
    <div className="flex h-full flex-col bg-[#11182E] text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1">
            <img src={APPROVED_LOGO_SRC} alt="SUNFLORA" className="h-full w-full object-contain mix-blend-multiply" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-white">SUNFLORA</p>
              <p className="text-[10px] font-medium text-[#6479B8]">Admin Workspace</p>
            </div>
          )}
        </div>
        <button type="button" onClick={() => setCollapsed((c) => !c)} className="hidden rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:block" aria-label="Collapse sidebar">
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <nav className="atelier-scroll flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {sections.map((sec) => (
          <div key={sec}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-[0.14em] text-white/35 uppercase">
                {sec}
              </p>
            )}
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.section === sec).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenu(false);
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] transition-colors ${
                      active
                        ? 'font-semibold text-white'
                        : 'text-white/65 hover:bg-white/6 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#243B73] to-[#2E4B8E] shadow-[0_6px_18px_-8px_rgba(98,141,235,0.65)] ring-1 ring-[#628DEB]/35"
                      />
                    )}
                    {active && (
                      <motion.span
                        layoutId="admin-sidebar-active-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#F2A34A]"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" strokeWidth={active ? 2.2 : 1.7} />
                    {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2.5 border-t border-white/10 p-3">
        {!collapsed && (
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
            <img
              src="/src/assets/images/sunflora_florist_arranging_1798115306155.jpg"
              alt=""
              className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-white/20"
            />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-white">{activeCity.name} Atelier</p>
              <p className="flex items-center gap-1 text-[9.5px] text-[#8EC9B0]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5C9D83]" />
                Store Live · {activeCity.defaultPincode}
              </p>
            </div>
          </div>
        )}
        <button type="button" onClick={onClose} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2 text-[12px] font-medium text-white/85 transition-colors hover:bg-white/12">
          <ArrowLeft className="h-3.5 w-3.5" />
          {!collapsed && <span>Back to Website</span>}
        </button>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Admin Dashboard"
      className="fixed inset-0 z-50 flex h-screen w-screen overflow-hidden bg-[#F5F5F0] text-[#192238]"
    >
      {/* Desktop Fixed Navy Sidebar */}
      <aside className={`hidden shrink-0 transition-all duration-300 lg:block ${collapsed ? 'w-[72px]' : 'w-[252px]'}`}>
        {renderSidebar()}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileMenu && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex bg-black/50 lg:hidden" onClick={() => setMobileMenu(false)}>
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} onClick={(e) => e.stopPropagation()} className="h-full w-[256px]">
              {renderSidebar()}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Delicate Floating Flower Petals drifting gently behind crisp dashboard cards */}
        <FloatingPetalsBackground mode="modal" intensity={0.28} className="opacity-45" />

        {/* Top Navigation Bar */}
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E9EAE7] bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileMenu(true)} className="rounded-lg p-2 text-[#192238] hover:bg-[#F5F5F0] lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 text-[12.5px] sm:flex">
              <span className="text-[#858B98]">SUNFLORA</span>
              <span className="text-[#E9EAE7]">/</span>
              <span className="font-semibold text-[#192238]">{activeMeta.label}</span>
            </div>
            <div className="relative hidden max-w-[280px] md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B98]" />
              <input
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setGlobalSearch('');
                    setSearchFocused(false);
                  }
                }}
                placeholder="Search orders, flowers, buyers..."
                className="h-9 w-64 rounded-xl border border-[#E9EAE7] bg-[#F5F5F0] pl-9 pr-3 text-[12px] text-[#192238] transition-all focus:border-[#243B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#628DEB]/15"
              />
              {searchFocused && q && (
                <div className="absolute left-0 right-0 z-50 mt-2 rounded-2xl border border-[#E9EAE7] bg-white p-2 shadow-2xl">
                  {quickOrderHits.length === 0 && quickProductHits.length === 0 && quickCustomerHits.length === 0 ? (
                    <p className="px-3 py-4 text-center text-[11.5px] text-[#858B98]">No matches for &ldquo;{globalSearch}&rdquo;</p>
                  ) : (
                    <div className="space-y-2 text-[12px]">
                      {quickOrderHits.length > 0 && (
                        <div>
                          <p className="px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#858B98]">Orders</p>
                          {quickOrderHits.map((o) => (
                            <button key={o.orderId} type="button" onMouseDown={() => { setDrawer({ type: 'order', item: o }); setGlobalSearch(''); }} className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left hover:bg-[#F5F5F0]">
                              <span className="font-semibold text-[#243B73]">{o.orderId}</span>
                              <span className="text-[11px] text-[#858B98]">{o.recipientName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {quickProductHits.length > 0 && (
                        <div>
                          <p className="px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#858B98]">Products</p>
                          {quickProductHits.map((p) => (
                            <button key={p.id} type="button" onMouseDown={() => { setDrawer({ type: 'product', item: p }); setGlobalSearch(''); }} className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left hover:bg-[#F5F5F0]">
                              <img src={p.image} alt="" className="h-6 w-6 rounded-md object-cover" />
                              <span className="truncate font-medium text-[#192238]">{p.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {quickCustomerHits.length > 0 && (
                        <div>
                          <p className="px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#858B98]">Customers</p>
                          {quickCustomerHits.map((c) => (
                            <button key={c.userId} type="button" onMouseDown={() => { setDrawer({ type: 'customer', item: c }); setGlobalSearch(''); }} className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left hover:bg-[#F5F5F0]">
                              <span className="font-medium text-[#192238]">{c.fullName || 'Customer'}</span>
                              <span className="truncate text-[10.5px] text-[#858B98]">{c.email}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {toast && (
                <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="hidden items-center gap-1.5 rounded-full bg-[#11182E] px-3.5 py-1.5 text-[11px] font-medium text-white md:inline-flex">
                  <Check className="h-3 w-3 text-[#5C9D83]" /> {toast}
                </motion.span>
              )}
            </AnimatePresence>

            <div className="relative hidden xl:block">
              <button
                type="button"
                onClick={() => { setSyncOpen((s) => !s); setNotifOpen(false); setProfileOpen(false); }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition-colors ${
                  storage?.mode === 'mongodb-atlas'
                    ? 'bg-[#EDF6F2] text-[#35725B] hover:bg-[#dceddf]'
                    : 'bg-[#FEF5E9] text-[#A86512] hover:bg-[#fcebd2]'
                }`}
              >
                <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${storage?.mode === 'mongodb-atlas' ? 'bg-[#5C9D83]' : 'bg-[#F2A34A]'}`} />
                {storage?.mode === 'mongodb-atlas' ? 'Atlas Synced' : 'Sync Health'}
              </button>
              {syncOpen && (
                <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-[#E9EAE7] bg-white p-4 shadow-2xl text-[12px]">
                  <p className="font-semibold text-[#192238]">Website ↔ Admin Sync Check</p>
                  <div className="mt-3 space-y-2">
                    {[
                      { label: 'Database', val: `${storage?.mode ?? 'local'} (${storage?.dbName ?? 'sunflora_db'})`, ok: Boolean(storage) },
                      { label: 'Live Catalogue', val: `${products.length} products synced`, ok: products.length > 0 },
                      { label: 'Categories', val: `${categories.length} linked`, ok: categories.length > 0 },
                      { label: 'Orders', val: `${orders.length} records`, ok: true },
                      { label: 'Razorpay Gateway', val: rzpMode.toUpperCase(), ok: rzpMode !== 'unconfigured' },
                      { label: 'Homepage CMS', val: homepage ? 'Connected' : 'Pending', ok: Boolean(homepage) },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <span className="text-[#858B98]">{row.label}</span>
                        <span className={`font-semibold ${row.ok ? 'text-[#35725B]' : 'text-[#A86512]'}`}>{row.val}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await refreshAll(true);
                      setSyncOpen(false);
                      showToast('Website & Admin fully synced!');
                    }}
                    className="mt-3 w-full rounded-xl bg-[#243B73] py-2 text-[11.5px] font-semibold text-white hover:bg-[#1b2e5a]"
                  >
                    Verify &amp; Sync Storefront
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                setAutoOpenAddProduct(true);
              }}
              className="hidden h-9 items-center gap-1 rounded-xl bg-[#243B73] px-3 text-[11.5px] font-medium text-white hover:bg-[#1b2e5a] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Quick Add</span>
            </button>

            <button type="button" onClick={() => void refreshAll(true)} title="Refresh & Sync" className="rounded-xl border border-[#E9EAE7] p-2 text-[#858B98] hover:bg-[#F5F5F0] hover:text-[#192238]">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button type="button" onClick={() => setActiveTab('support')} title="Support Messages" className="relative rounded-xl border border-[#E9EAE7] p-2 text-[#858B98] hover:bg-[#F5F5F0] hover:text-[#192238]">
              <MessageSquare className="h-4 w-4" />
              {tickets.filter((t) => t.status === 'open').length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F2A34A] text-[9px] font-bold text-white">
                  {tickets.filter((t) => t.status === 'open').length}
                </span>
              )}
            </button>

            <div className="relative">
              <button type="button" aria-label="Notifications" onClick={() => { setNotifOpen((o) => !o); setProfileOpen(false); setSyncOpen(false); }} className="relative rounded-xl border border-[#E9EAE7] p-2 text-[#858B98] hover:bg-[#F5F5F0] hover:text-[#192238]">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8274D8] px-1 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-[#E9EAE7] bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E9EAE7] pb-2">
                    <span className="text-[12.5px] font-semibold text-[#192238]">Notifications</span>
                    <button type="button" onClick={async () => { await adminApi.markAllNotificationsRead(); setNotifications((n) => n.map((x) => ({ ...x, read: true }))); }} className="text-[11px] font-medium text-[#243B73]">Mark read</button>
                  </div>
                  <div className="mt-2 max-h-64 space-y-1.5 overflow-y-auto text-[11.5px]">
                    {notifications.length === 0 ? <p className="py-4 text-center text-[#858B98]">All caught up</p> : notifications.slice(0, 10).map((n) => (
                      <div key={n.notificationId} className={`rounded-xl p-2.5 ${n.read ? 'bg-[#F5F5F0]' : 'bg-[#EEF3FE]'}`}>
                        <p className="font-semibold text-[#192238]">{n.title}</p>
                        <p className="text-[#858B98]">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                aria-label="Admin profile menu"
                onClick={() => { setProfileOpen((o) => !o); setNotifOpen(false); setSyncOpen(false); }}
                className="flex items-center gap-2 rounded-xl border border-[#E9EAE7] py-1 pl-1.5 pr-2.5 hover:bg-[#F5F5F0]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#243B73] text-[11px] font-bold text-white uppercase">
                  {adminEmail.slice(0, 2)}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#858B98]" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-[#E9EAE7] bg-white p-2 shadow-xl">
                  <div className="border-b border-[#E9EAE7] px-3 py-2">
                    <p className="text-[12px] font-semibold text-[#192238]">Owner Admin</p>
                    <p className="truncate text-[11px] text-[#858B98]">{adminEmail}</p>
                  </div>
                  <button type="button" onClick={onClose} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12px] text-[#192238] hover:bg-[#F5F5F0]">
                    <ArrowLeft className="h-3.5 w-3.5" /> Return to Storefront
                  </button>
                  <button type="button" onClick={onLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-medium text-[#B43E54] hover:bg-[#FCEBED]">
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="atelier-scroll relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-[1320px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                {activeTab === 'overview' && (
                  <OverviewView
                    data={dashboard}
                    orders={orders}
                    days={days}
                    onChangeDays={setDays}
                    onNavigate={(t) => setActiveTab(t as NavTab)}
                    onSelectOrder={(item) => setDrawer({ type: 'order', item })}
                    onAddProduct={() => { setActiveTab('products'); setAutoOpenAddProduct(true); }}
                  />
                )}
                {activeTab === 'analytics' && <AnalyticsView data={dashboard} days={days} onChangeDays={setDays} />}
                {activeTab === 'orders' && (
                  <OrdersTableView
                    orders={orders}
                    staff={staff}
                    deliveries={deliveries}
                    payments={payments}
                    onSelectOrder={(item) => setDrawer({ type: 'order', item })}
                    onChanged={() => refreshAll(true)}
                    onToast={showToast}
                  />
                )}
                {activeTab === 'payments' && (
                  <PaymentsLedgerView
                    payments={payments}
                    razorpayMode={rzpMode}
                    codEnabled={settings?.codEnabled ?? true}
                    codMaxAmount={settings?.codMaxAmount ?? 15000}
                  />
                )}
                {activeTab === 'products' && (
                  <ProductsManagerView
                    products={products}
                    categories={categories}
                    autoOpenCreate={autoOpenAddProduct}
                    onClearAutoOpen={() => setAutoOpenAddProduct(false)}
                    onSelectProduct={(item) => setDrawer({ type: 'product', item })}
                    onChanged={() => refreshAll(true)}
                    onToast={showToast}
                    onUnauthorized={onUnauthorized}
                  />
                )}
                {activeTab === 'categories' && <CategoriesView categories={categories} onChanged={() => refreshAll(true)} onToast={showToast} />}
                {activeTab === 'inventory' && <InventoryView inventory={inventory} onChanged={() => refreshAll(true)} onToast={showToast} />}
                {activeTab === 'customers' && (
                  <CustomersView customers={customers} onSelectCustomer={(item) => setDrawer({ type: 'customer', item })} />
                )}
                {activeTab === 'segments' && (
                  <CustomerSegmentsView customers={customers} onSelectCustomer={(item) => setDrawer({ type: 'customer', item })} />
                )}
                {activeTab === 'marketing' && <MarketingHomepageView homepage={homepage} banners={banners} onChanged={() => refreshAll(true)} onToast={showToast} />}
                {activeTab === 'coupons' && <CouponsView coupons={coupons} onChanged={() => refreshAll(true)} onToast={showToast} />}
                {activeTab === 'support' && <SupportReviewsView reviews={reviews} tickets={tickets} customOrders={customOrders} onChanged={() => refreshAll(true)} onToast={showToast} />}
                {activeTab === 'reports' && <ReportsSettingsLogsView mode="reports" orders={orders} logs={logs} settings={settings} onChanged={() => refreshAll(false)} onToast={showToast} />}
                {activeTab === 'settings' && <ReportsSettingsLogsView mode="settings" orders={orders} logs={logs} settings={settings} onChanged={() => refreshAll(true)} onToast={showToast} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Right-Side Detail Drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[65] flex justify-end bg-[#11182E]/35 backdrop-blur-[1px]" onClick={() => { setDrawer(null); setDrawerConfirm(null); }}>
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col border-l border-[#E9EAE7] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E9EAE7] px-6 py-4">
                <h3 className="text-[16px] font-semibold text-[#192238]">
                  {drawer.type === 'order' ? `Order ${drawer.item.orderId}` : drawer.type === 'product' ? 'Product Details' : 'Customer Profile'}
                </h3>
                <button type="button" aria-label="Close detail drawer" onClick={() => { setDrawer(null); setDrawerConfirm(null); }} className="rounded-lg p-1.5 hover:bg-[#F5F5F0]"><X className="h-4 w-4" /></button>
              </div>
              <div className="atelier-scroll flex-1 space-y-4 overflow-y-auto p-6 text-[13px]">
                {drawer.type === 'order' && (
                  <>
                    <div className="rounded-xl bg-[#F5F5F0] p-4 space-y-1">
                      <p className="font-semibold text-[#192238]">{drawer.item.recipientName}</p>
                      <p className="text-[12px] text-[#858B98]">{drawer.item.area}, {drawer.item.city} ({drawer.item.pincode})</p>
                      <p className="text-[12px] text-[#858B98]">{drawer.item.deliveryDate} · {drawer.item.deliverySlot}</p>
                    </div>
                    <div className="space-y-2">
                      {drawer.item.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-3 rounded-xl border border-[#E9EAE7] p-2.5">
                          <img src={it.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-[#192238]">{it.name}</p>
                            <p className="text-[11px] text-[#858B98]">Qty {it.quantity}</p>
                          </div>
                          <span className="font-semibold tabular-nums">{fmtINR(it.unitPrice * it.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between border-t border-[#E9EAE7] pt-3 text-[15px] font-bold">
                      <span>Total</span>
                      <span className="tabular-nums text-[#243B73]">{fmtINR(drawer.item.total)}</span>
                    </div>
                    {!drawer.item.cancelled && (
                      <div className="space-y-2.5 rounded-xl border border-[#E9EAE7] bg-[#F5F5F0]/70 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#858B98]">Update Order Stage</p>
                        <select
                          value={drawer.item.stageIndex}
                          onChange={async (e) => {
                            const nextIdx = Number(e.target.value);
                            const r = await sunfloraApi.updateOrderStage(drawer.item.orderId, nextIdx);
                            if (r.ok && r.data?.order) {
                              setDrawer({ type: 'order', item: r.data.order });
                              showToast(`Order → ${ORDER_STAGES[nextIdx]}`);
                              await refreshAll(true);
                            }
                          }}
                          className="h-9 w-full rounded-xl border border-[#E9EAE7] bg-white px-3 text-[12px] font-medium text-[#192238]"
                        >
                          {ORDER_STAGES.map((st, idx) => (
                            <option key={st} value={idx}>{idx + 1}. {st}</option>
                          ))}
                        </select>
                        <div className="flex gap-2 pt-1">
                          {drawerConfirm === 'cancel' ? (
                            <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-[#B43E54]/40 bg-[#FCEBED] px-3 py-1.5">
                              <span className="text-[11px] font-semibold text-[#B43E54]">Cancel order?</span>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminApi.cancelOrder(drawer.item.orderId, 'Cancelled from detail drawer');
                                    showToast(`Cancelled ${drawer.item.orderId}`);
                                    setDrawerConfirm(null);
                                    setDrawer(null);
                                    await refreshAll(true);
                                  }}
                                  className="rounded-lg bg-[#B43E54] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#992F43]"
                                >
                                  Yes
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDrawerConfirm(null)}
                                  className="rounded-lg bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#858B98]"
                                >
                                  No
                                </button>
                              </div>
                            </div>
                          ) : drawerConfirm === 'refund' ? (
                            <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-[#243B73]/30 bg-[#EEF3FE] px-3 py-1.5">
                              <span className="text-[11px] font-semibold text-[#243B73]">Log {fmtINR(drawer.item.total)} refund?</span>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminApi.refundOrder(drawer.item.orderId, drawer.item.total, 'Refund from detail drawer');
                                    showToast('Refund logged');
                                    setDrawerConfirm(null);
                                    await refreshAll(true);
                                  }}
                                  className="rounded-lg bg-[#243B73] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#1b2e5a]"
                                >
                                  Yes
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDrawerConfirm(null)}
                                  className="rounded-lg bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#858B98]"
                                >
                                  No
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setDrawerConfirm('cancel')}
                                className="flex-1 rounded-xl border border-[#B43E54]/35 bg-white py-2 text-[11.5px] font-semibold text-[#B43E54] hover:bg-[#FCEBED]"
                              >
                                Cancel Order
                              </button>
                              <button
                                type="button"
                                onClick={() => setDrawerConfirm('refund')}
                                className="flex-1 rounded-xl bg-[#243B73] py-2 text-[11.5px] font-semibold text-white hover:bg-[#1b2e5a]"
                              >
                                Log Refund
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {drawer.type === 'product' && (
                  <>
                    <img src={drawer.item.image} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover border border-[#E9EAE7]" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6479B8]">{drawer.item.category}</p>
                      <h4 className="mt-1 text-[20px] font-semibold text-[#192238]">{drawer.item.name}</h4>
                      <p className="mt-1 text-[18px] font-bold tabular-nums text-[#243B73]">{fmtINR(drawer.item.price)}</p>
                    </div>
                    <p className="leading-relaxed text-[#858B98]">{drawer.item.description}</p>
                    <div className="rounded-xl bg-[#F5F5F0] p-4 space-y-1 text-[12px]">
                      <p><strong>Freshness:</strong> {drawer.item.freshnessInfo || 'Morning-cut daily'}</p>
                      <p><strong>Variants:</strong> {drawer.item.variants?.length ?? 0}</p>
                      <p><strong>Status:</strong> {drawer.item.status ?? 'published'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus = drawer.item.status === 'archived' ? 'published' : 'archived';
                          const r = await adminApi.updateProduct(drawer.item.id, { status: nextStatus, available: nextStatus === 'published' });
                          if (r.ok && r.data?.product) {
                            setDrawer({ type: 'product', item: r.data.product });
                            showToast(nextStatus === 'archived' ? 'Unpublished from site' : 'Published live!');
                            await refreshAll(true);
                          }
                        }}
                        className="flex-1 rounded-xl bg-[#243B73] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1b2e5a]"
                      >
                        {drawer.item.status === 'archived' ? 'Publish Live' : 'Unpublish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.open('/', '_blank')}
                        className="flex-1 rounded-xl border border-[#E9EAE7] bg-white py-2.5 text-[12px] font-semibold text-[#192238] hover:bg-[#F5F5F0]"
                      >
                        View Storefront
                      </button>
                    </div>
                  </>
                )}

                {drawer.type === 'customer' && (
                  <>
                    <div className="rounded-xl bg-[#F5F5F0] p-4">
                      <p className="text-[16px] font-semibold text-[#192238]">{drawer.item.fullName || 'Customer'}</p>
                      <p className="text-[12px] text-[#858B98]">{drawer.item.email}</p>
                      <p className="mt-2 text-[14px] font-bold text-[#243B73]">LTV: {fmtINR(drawer.item.totalSpent)} · {drawer.item.totalOrders} orders</p>
                    </div>
                    <div className="space-y-2">
                      {drawer.item.recentOrders.map((o) => (
                        <div key={o.orderId} className="flex justify-between rounded-xl border border-[#E9EAE7] p-3 text-[12px]">
                          <span className="font-semibold">{o.orderId}</span>
                          <span className="tabular-nums">{fmtINR(o.total)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
