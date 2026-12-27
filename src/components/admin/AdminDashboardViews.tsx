import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  ArrowUpRight,
  Copy,
  Download,
  Edit3,
  Eye,
  History,
  IndianRupee,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { ImageUploadField } from './ImageUploadField';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ORDER_STAGES, type OrderRecord } from '../../data/storeData';
import {
  adminApi,
  type AdminCategoryDto,
  type AdminProductDto,
  type DashboardAnalyticsDto,
  type PriceHistoryDto,
  type ProductVariantDto,
} from '../../lib/adminApi';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PAYMENT_COLORS = ['#5C9D83', '#F2A34A', '#8274D8'];

export function fmtINR(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

function CountUpValue({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 550;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning, Admin';
  if (h < 17) return 'Good afternoon, Admin';
  return 'Good evening, Admin';
}

export function OverviewView({
  data,
  orders,
  days,
  onChangeDays,
  onNavigate,
  onSelectOrder,
  onAddProduct,
}: {
  data: DashboardAnalyticsDto | null;
  orders: OrderRecord[];
  days: number;
  onChangeDays: (d: number) => void;
  onNavigate: (tab: string) => void;
  onSelectOrder: (o: OrderRecord) => void;
  onAddProduct: () => void;
}) {
  const [orderSearch, setOrderSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 5;

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (!q) return true;
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.recipientName.toLowerCase().includes(q) ||
        o.pincode.includes(q)
      );
    });
  }, [orders, orderSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / perPage));
  const pagedOrders = filteredOrders.slice((page - 1) * perPage, page * perPage);

  if (!data) {
    return (
      <div className="space-y-5">
        <div className="h-14 w-72 animate-pulse rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-[#E9EAE7] bg-white" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-[#E9EAE7] bg-white" />
      </div>
    );
  }

  const { kpis } = data;
  const conversionRate =
    kpis.totalCustomers > 0
      ? Math.min(99, Math.round((kpis.totalOrders / Math.max(1, kpis.totalCustomers)) * 100))
      : kpis.totalOrders > 0
        ? 4
        : 0;

  const sparkBase = data.revenueSeries.length > 0 ? data.revenueSeries : [{ label: '1', revenue: 0, orders: 0 }];
  const paymentSlices = data.paymentSplit.map((p, idx) => ({
    ...p,
    color: PAYMENT_COLORS[idx % PAYMENT_COLORS.length],
  }));
  const nonEmptySlices = paymentSlices.filter((x) => x.count > 0);
  const kpiCards = [
    {
      label: 'Total Revenue',
      value: kpis.totalRevenue,
      prefix: '₹',
      suffix: '',
      delta: kpis.todayRevenue > 0 ? `Today ${fmtINR(kpis.todayRevenue)}` : 'Live',
      sub: `Monthly ${fmtINR(kpis.monthlyRevenue)}`,
      icon: IndianRupee,
      color: '#628DEB',
      bg: '#EEF3FE',
      gradId: 'sfSparkBlue',
      seriesKey: 'revenue' as const,
    },
    {
      label: 'Total Orders',
      value: kpis.totalOrders,
      prefix: '',
      suffix: '',
      delta: `${kpis.pendingOrders} active`,
      sub: `${kpis.completedOrders} completed`,
      icon: ShoppingBag,
      color: '#8274D8',
      bg: '#F2F0FC',
      gradId: 'sfSparkPurple',
      seriesKey: 'orders' as const,
    },
    {
      label: 'Total Customers',
      value: kpis.totalCustomers,
      prefix: '',
      suffix: '',
      delta: `+${kpis.newCustomers} new`,
      sub: `${kpis.activeProducts} live flowers`,
      icon: Users,
      color: '#F2A34A',
      bg: '#FEF5E9',
      gradId: 'sfSparkAmber',
      seriesKey: 'orders' as const,
    },
    {
      label: 'Conversion Rate',
      value: conversionRate,
      prefix: '',
      suffix: '%',
      delta: kpis.lowStockProducts > 0 ? `${kpis.lowStockProducts} low stock` : 'Healthy',
      sub: `${kpis.cancelledOrders} cancelled`,
      icon: Percent,
      color: '#5C9D83',
      bg: '#EDF6F2',
      gradId: 'sfSparkGreen',
      seriesKey: 'revenue' as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Luxury Botanical Hero Greeting Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="relative overflow-hidden rounded-3xl border border-[#243B73]/18 bg-[#11182E] px-6 py-6 text-white shadow-[0_22px_50px_-26px_rgba(17,24,46,0.58)] sm:px-8 sm:py-7"
      >
        <img
          src="/src/assets/images/sunflora_editorial_hero_1798115308305.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-26"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C1327]/96 via-[#142040]/88 to-[#243B73]/62" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#F2A34A]/22 blur-3xl" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/16 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F6D68B] uppercase backdrop-blur-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5C9D83]" />
              <span>SUNFLORA Control Center · Mathura</span>
            </div>
            <h1 className="font-editorial mt-2.5 text-[30px] font-normal leading-tight text-white sm:text-[36px]">
              {getGreeting()}
            </h1>
            <p className="mt-1 text-[13px] text-white/75">
              Here&apos;s what&apos;s blooming across your store today — live orders, revenue &amp; freshness.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-xs">
              {([
                [7, 'Weekly'],
                [30, 'Monthly'],
                [90, 'Yearly'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChangeDays(val)}
                  className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium transition-all ${
                    days === val
                      ? 'bg-white text-[#11182E] shadow-xs'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onAddProduct}
              className="admin-shimmer inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#F2A34A] px-4.5 text-[12px] font-semibold text-[#11182E] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[#f7b160]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* 4 Signature KPI Cards with Accent Hairlines & Mini Sparklines */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: i * 0.05, ease: EASE }}
              whileHover={{ y: -3 }}
              className="group relative overflow-hidden rounded-2xl border border-[#E9EAE7] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(25,34,56,0.22)] transition-shadow hover:shadow-[0_18px_36px_-18px_rgba(25,34,56,0.28)]"
            >
              <span
                className="absolute inset-x-0 top-0 h-[3px] opacity-85 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: card.color }}
              />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-[#858B98]">{card.label}</p>
                  <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.02em] text-[#192238]">
                    <CountUpValue value={card.value} prefix={card.prefix} suffix={card.suffix} />
                  </p>
                </div>
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: card.bg, color: card.color }}
                >
                  <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                    style={{ backgroundColor: card.bg, color: card.color }}
                  >
                    <TrendingUp className="h-2.5 w-2.5" />
                    {card.delta}
                  </span>
                  <p className="mt-1.5 text-[11px] text-[#858B98]">{card.sub}</p>
                </div>
                <div className="h-11 w-24 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparkBase}>
                      <defs>
                        <linearGradient id={card.gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={card.color} stopOpacity={0.32} />
                          <stop offset="95%" stopColor={card.color} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey={card.seriesKey}
                        stroke={card.color}
                        strokeWidth={2}
                        fill={`url(#${card.gradId})`}
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row: Revenue Overview + Payment Mix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 shadow-[0_6px_20px_-14px_rgba(25,34,56,0.14)] lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#192238]">Revenue Overview</h2>
              <p className="text-[12px] text-[#858B98]">Sales performance across the last {days} days (INR)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#243B73] hover:underline"
            >
              Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueSeries} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="navyRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#628DEB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#628DEB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAE7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} width={52} />
                <Tooltip
                  formatter={(v) => [fmtINR(Number(v) || 0), 'Revenue']}
                  contentStyle={{ borderRadius: 12, borderColor: '#E9EAE7', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#243B73" strokeWidth={2.4} fill="url(#navyRevGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 shadow-[0_6px_20px_-14px_rgba(25,34,56,0.14)] lg:col-span-4">
          <h2 className="text-[16px] font-semibold text-[#192238]">Payment Status</h2>
          <p className="text-[12px] text-[#858B98]">Order settlement split</p>
          <div className="mt-2 h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonEmptySlices.length ? nonEmptySlices : [{ name: 'No Data', count: 1, color: '#E9EAE7' }]}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={78}
                  paddingAngle={4}
                  cornerRadius={6}
                >
                  {(nonEmptySlices.length ? nonEmptySlices : [{ name: 'No Data', count: 1, color: '#E9EAE7' }]).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E9EAE7', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 space-y-2 text-[12px]">
            {paymentSlices.map((p) => (
              <div key={p.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#192238]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </span>
                <span className="font-semibold tabular-nums text-[#192238]">{p.count} orders</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Chart + Top Flowers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 lg:col-span-5">
          <h2 className="text-[16px] font-semibold text-[#192238]">Orders Analytics</h2>
          <p className="text-[12px] text-[#858B98]">Daily order count</p>
          <div className="mt-3 h-[215px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAE7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#858B98' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#858B98' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E9EAE7', fontSize: 12 }} />
                <Bar dataKey="orders" fill="#8274D8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#192238]">Bestselling Flowers</h2>
              <p className="text-[12px] text-[#858B98]">Top performers by live revenue</p>
            </div>
            <button type="button" onClick={() => onNavigate('products')} className="text-[12px] font-medium text-[#243B73] hover:underline">
              All Products
            </button>
          </div>
          {data.topProducts.length === 0 ? (
            <p className="py-14 text-center text-[13px] text-[#858B98]">Confirmed orders will populate bestsellers automatically.</p>
          ) : (
            <div className="space-y-2.5">
              {data.topProducts.slice(0, 4).map((tp) => (
                <div key={tp.productId} className="flex items-center gap-3 rounded-xl border border-[#E9EAE7] bg-[#FAFBF9] p-2.5">
                  <img src={tp.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[#192238]">{tp.name}</p>
                    <p className="text-[11px] text-[#858B98]">{tp.qty} units sold</p>
                  </div>
                  <span className="text-[13px] font-bold tabular-nums text-[#243B73]">{fmtINR(tp.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Data Table (click row → Right-Side Drawer!) */}
      <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#192238]">Recent Orders</h2>
            <p className="text-[12px] text-[#858B98]">Click any order to open the detail drawer</p>
          </div>
          <div className="relative w-full max-w-[260px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B98]" />
            <input
              value={orderSearch}
              onChange={(e) => {
                setOrderSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search order ID, customer..."
              className="h-9 w-full rounded-xl border border-[#E9EAE7] bg-[#F5F5F0] pl-9 pr-3 text-[12px] text-[#192238] focus:border-[#243B73] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#E9EAE7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#858B98]">
                <th className="py-3 pr-3">Order ID</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 pl-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EAE7]">
              {pagedOrders.map((ord) => (
                <tr
                  key={ord.orderId}
                  onClick={() => onSelectOrder(ord)}
                  className="cursor-pointer transition-colors hover:bg-[#F5F5F0]/70"
                >
                  <td className="py-3.5 pr-3 font-semibold tabular-nums text-[#243B73]">{ord.orderId}</td>
                  <td className="py-3.5 px-3 font-medium text-[#192238]">{ord.recipientName}</td>
                  <td className="py-3.5 px-3 text-[#858B98]">
                    {ord.items[0]?.name ?? 'Bouquet'}
                    {ord.items.length > 1 ? ` +${ord.items.length - 1}` : ''}
                  </td>
                  <td className="py-3.5 px-3 tabular-nums text-[#858B98]">
                    {new Date(ord.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </td>
                  <td className="py-3.5 px-3 font-semibold tabular-nums text-[#192238]">{fmtINR(ord.total)}</td>
                  <td className="py-3.5 px-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      ord.paymentStatus === 'paid'
                        ? 'bg-[#EDF6F2] text-[#35725B]'
                        : ord.paymentStatus === 'failed'
                          ? 'bg-[#FCEBED] text-[#B43E54]'
                          : 'bg-[#FEF5E9] text-[#A86512]'
                    }`}>
                      {ord.paymentStatus === 'paid' ? 'Paid' : ord.paymentStatus === 'refunded' ? 'Refunded' : 'COD'}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      ord.cancelled ? 'bg-[#FCEBED] text-[#B43E54]' : 'bg-[#EEF3FE] text-[#243B73]'
                    }`}>
                      {ord.cancelled ? 'Cancelled' : ORDER_STAGES[ord.stageIndex] ?? 'Confirmed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E9EAE7] pt-3 text-[12px] text-[#858B98]">
          <span>
            Showing {pagedOrders.length} of {filteredOrders.length} orders
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#E9EAE7] px-3 py-1 font-medium text-[#192238] disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E9EAE7] px-3 py-1 font-medium text-[#192238] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'Roses',
  menuSection: 'signature-bouquets',
  flowerType: 'Garden Rose',
  flowerColor: 'Ruby Red',
  stemCount: '12 stems',
  bouquetSize: 'Standard',
  price: '799',
  mrp: '999',
  stockQty: '25',
  lowStockThreshold: '5',
  image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
  galleryText: '',
  shortDescription: '',
  description: '',
  freshnessInfo: 'Morning-cut at 5 AM, lasts 6–8 days in cool water',
  status: 'published' as 'published' | 'draft' | 'archived',
  isFeatured: false,
  isBestseller: false,
  isNewArrival: true,
  isSeasonal: false,
  available: true,
  sameDayEligible: true,
  occasionsText: 'Birthday, Anniversary',
  tagsText: 'roses, fresh, mathura',
  seoTitle: '',
  seoDescription: '',
  priceReason: '',
};

export function ProductsManagerView({
  products,
  categories,
  autoOpenCreate,
  onClearAutoOpen,
  onSelectProduct,
  onChanged,
  onToast,
  onUnauthorized,
}: {
  products: AdminProductDto[];
  categories: AdminCategoryDto[];
  autoOpenCreate?: boolean;
  onClearAutoOpen?: () => void;
  onSelectProduct: (p: AdminProductDto) => void;
  onChanged: () => Promise<void>;
  onToast: (msg: string) => void;
  onUnauthorized: () => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProductDto | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [variants, setVariants] = useState<ProductVariantDto[]>([]);
  const [saving, setSaving] = useState(false);
  const [historyOpen, setHistoryOpen] = useState<{ name: string; items: PriceHistoryDto[] } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminProductDto | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvBusy, setCsvBusy] = useState(false);
  const [csvResult, setCsvResult] = useState<{ created: number; updated: number; skipped: number; errors: string[] } | null>(null);

  useEffect(() => {
    if (autoOpenCreate) {
      openCreate();
      onClearAutoOpen?.();
    }
  }, [autoOpenCreate, onClearAutoOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const st = p.status ?? 'published';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.flowerColor ?? '').toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setVariants([
      { id: 'v-6', label: '6 Stems', price: 399, mrp: 499, stock: 15 },
      { id: 'v-12', label: '12 Stems', price: 799, mrp: 999, stock: 12 },
    ]);
    setModalOpen(true);
  }

  function openEdit(p: AdminProductDto) {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug || p.id,
      category: p.category,
      menuSection: p.menuSection,
      flowerType: p.flowerType || p.category,
      flowerColor: p.flowerColor || '',
      stemCount: p.stemCount || '',
      bouquetSize: p.bouquetSize || 'Standard',
      price: String(p.price),
      mrp: p.mrp ? String(p.mrp) : '',
      stockQty: '25',
      lowStockThreshold: '5',
      image: p.image,
      galleryText: (p.galleryImages ?? []).join('\n'),
      shortDescription: p.shortDescription || '',
      description: p.description,
      freshnessInfo: p.freshnessInfo || '',
      status: p.status ?? 'published',
      isFeatured: Boolean(p.isFeatured),
      isBestseller: Boolean(p.isBestseller),
      isNewArrival: Boolean(p.isNewArrival),
      isSeasonal: Boolean(p.isSeasonal),
      available: Boolean(p.available),
      sameDayEligible: Boolean(p.sameDayEligible),
      occasionsText: (p.occasions ?? []).join(', '),
      tagsText: (p.tags ?? []).join(', '),
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      priceReason: '',
    });
    setVariants(p.variants ?? []);
    setModalOpen(true);
  }

  const discountPct = useMemo(() => {
    const p = Number(form.price);
    const m = Number(form.mrp);
    if (!m || m <= p || !p) return 0;
    return Math.round(((m - p) / m) * 100);
  }, [form.price, form.mrp]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      category: form.category.trim() || 'Custom Flowers',
      menuSection: form.menuSection,
      flowerType: form.flowerType.trim(),
      flowerColor: form.flowerColor.trim(),
      stemCount: form.stemCount.trim(),
      bouquetSize: form.bouquetSize.trim(),
      price: Math.max(1, Number(form.price) || 199),
      mrp: form.mrp ? Math.max(0, Number(form.mrp)) : null,
      image: form.image.trim(),
      galleryImages: form.galleryText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim() || 'Hand-tied fresh flower arrangement from SUNFLORA Mathura.',
      freshnessInfo: form.freshnessInfo.trim(),
      status: form.status,
      isFeatured: form.isFeatured,
      isBestseller: form.isBestseller,
      isNewArrival: form.isNewArrival,
      isSeasonal: form.isSeasonal,
      available: form.available,
      sameDayEligible: form.sameDayEligible,
      occasions: form.occasionsText.split(',').map((s) => s.trim()).filter(Boolean),
      tags: form.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      variants: variants.filter((v) => v.label.trim() && v.price > 0),
      ...(editing
        ? { priceReason: form.priceReason.trim() || 'Updated via Admin Panel' }
        : { stockQty: Math.max(0, Number(form.stockQty) || 0), lowStockThreshold: Math.max(0, Number(form.lowStockThreshold) || 5) }),
    };

    const res = editing
      ? await adminApi.updateProduct(editing.id, payload)
      : await adminApi.createProduct(payload);
    setSaving(false);

    if (res.status === 401 || res.status === 503) return onUnauthorized();
    if (!res.ok) return onToast(res.error ?? 'Could not save product');

    setModalOpen(false);
    onToast(editing ? `Updated "${payload.name}"` : `Published "${payload.name}" live!`);
    await onChanged();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[#192238]">
            Products ({products.length})
          </h1>
          <p className="text-[13px] text-[#858B98]">Manage unlimited flowers, variants, pricing &amp; live availability.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setCsvResult(null);
              setCsvOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E9EAE7] bg-white px-3.5 text-[12px] font-medium text-[#192238] hover:bg-[#F5F5F0]"
          >
            <Upload className="h-3.5 w-3.5 text-[#243B73]" />
            <span>Bulk CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#243B73] px-4 text-[12px] font-medium text-white hover:bg-[#1b2e5a]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium capitalize transition-colors ${
                statusFilter === st ? 'bg-[#243B73] text-white' : 'border border-[#E9EAE7] bg-white text-[#858B98] hover:text-[#192238]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B98]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search flower, category..."
            className="h-9 w-full rounded-xl border border-[#E9EAE7] bg-white pl-9 pr-3 text-[12px] focus:border-[#243B73] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E9EAE7] bg-white px-4">
        <table className="w-full min-w-[780px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E9EAE7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#858B98]">
              <th className="py-3.5 pr-3">Product</th>
              <th className="py-3.5 px-3">SKU</th>
              <th className="py-3.5 px-3">Category</th>
              <th className="py-3.5 px-3">Price</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9EAE7]">
            {filtered.map((p) => {
              const disc = p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
              return (
                <tr key={p.id} className="hover:bg-[#F5F5F0]/60">
                  <td className="py-3 pr-3">
                    <button type="button" onClick={() => onSelectProduct(p)} className="flex items-center gap-3 text-left">
                      <img src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-[#E9EAE7] object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#192238] hover:text-[#243B73]">{p.name}</p>
                        <p className="truncate text-[11px] text-[#858B98]">
                          {p.variants?.length ? `${p.variants.length} variants · ` : ''}{p.stemCount || p.bouquetSize || 'Standard'}
                        </p>
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-3 text-[11px] tabular-nums text-[#858B98]">SF-{p.id.slice(0, 7).toUpperCase()}</td>
                  <td className="py-3 px-3 text-[#192238]">{p.category}</td>
                  <td className="py-3 px-3 tabular-nums">
                    <span className="font-semibold text-[#192238]">{fmtINR(p.price)}</span>
                    {p.mrp ? <span className="ml-1.5 text-[11px] text-[#858B98] line-through">{fmtINR(p.mrp)}</span> : null}
                    {disc > 0 && <span className="ml-1.5 rounded-full bg-[#FEF5E9] px-2 py-0.5 text-[10px] font-semibold text-[#B9721B]">{disc}%</span>}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      (p.status ?? 'published') === 'published' && p.available
                        ? 'bg-[#EDF6F2] text-[#35725B]'
                        : 'bg-[#FEF5E9] text-[#A86512]'
                    }`}>
                      {p.status ?? 'published'}
                    </span>
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Price History"
                        aria-label={`Price history for ${p.name}`}
                        onClick={async () => {
                          const res = await adminApi.getPriceHistory(p.id);
                          if (res.ok && res.data) setHistoryOpen({ name: p.name, items: res.data.history });
                        }}
                        className="rounded-lg p-1.5 text-[#858B98] hover:bg-[#F5F5F0] hover:text-[#192238]"
                      >
                        <History className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" title="Quick View" aria-label={`Quick view ${p.name}`} onClick={() => onSelectProduct(p)} className="rounded-lg p-1.5 text-[#858B98] hover:bg-[#F5F5F0] hover:text-[#243B73]">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" title="Edit" aria-label={`Edit ${p.name}`} onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-[#243B73] hover:bg-[#EEF3FE]">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Duplicate"
                        aria-label={`Duplicate ${p.name}`}
                        onClick={async () => {
                          const r = await adminApi.duplicateProduct(p.id);
                          if (r.ok) { onToast('Duplicated as draft'); await onChanged(); }
                        }}
                        className="rounded-lg p-1.5 text-[#858B98] hover:bg-[#F5F5F0]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Archive / Publish"
                        aria-label={p.status === 'archived' ? `Publish ${p.name}` : `Archive ${p.name}`}
                        onClick={async () => {
                          const next = p.status === 'archived' ? 'published' : 'archived';
                          const r = await adminApi.updateProduct(p.id, { status: next, available: next === 'published' });
                          if (r.ok) { onToast(next === 'archived' ? 'Archived' : 'Published live'); await onChanged(); }
                        }}
                        className="rounded-lg p-1.5 text-[#B9721B] hover:bg-[#FEF5E9]"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => setConfirmDelete(p)}
                        className="rounded-lg p-1.5 text-[#B43E54] hover:bg-[#FCEBED]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#11182E]/55 p-4 backdrop-blur-xs" onClick={() => setModalOpen(false)}>
            <motion.form
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => void handleSave(e)}
              className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E9EAE7] bg-[#F5F5F0] text-[#192238] shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#11182E] px-6 py-4 text-white">
                <div>
                  <h3 className="text-[18px] font-semibold">{editing ? 'Edit Product' : 'Add New Flower Product'}</h3>
                  <p className="text-[11.5px] text-white/65">Saves to MongoDB &amp; syncs live to SUNFLORA website</p>
                </div>
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10"><X className="h-5 w-5" /></button>
              </div>

              <div className="atelier-scroll flex-1 space-y-4 overflow-y-auto p-6 text-[12.5px]">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="font-medium text-[#192238]">Product Name *</label>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Premium Red Rose Bouquet" className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] bg-white px-3" />
                  </div>
                  <div>
                    <label className="font-medium text-[#192238]">Slug (auto if blank)</label>
                    <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="premium-red-rose-bouquet" className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] bg-white px-3" />
                  </div>
                  <div>
                    <label className="font-medium text-[#192238]">Category Section</label>
                    <select value={form.menuSection} onChange={(e) => setForm({ ...form, menuSection: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] bg-white px-3">
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-medium text-[#192238]">Custom Category Label</label>
                    <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] bg-white px-3" />
                  </div>
                </div>

                <div className="rounded-xl border border-[#E9EAE7] bg-white p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-[#192238]">Pricing &amp; Discount (₹)</span>
                    {discountPct > 0 && <span className="rounded-full bg-[#FEF5E9] px-2.5 py-0.5 text-[11px] font-semibold text-[#B9721B]">{discountPct}% OFF</span>}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="text-[11px] text-[#858B98]">Selling Price *</label>
                      <input type="number" min={1} required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#858B98]">Regular / MRP</label>
                      <input type="number" min={0} value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                    </div>
                    {!editing ? (
                      <>
                        <div>
                          <label className="text-[11px] text-[#858B98]">Opening Stock</label>
                          <input type="number" min={0} value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#858B98]">Low Stock Alert</label>
                          <input type="number" min={0} value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} className="mt-1 h-9 w-full rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                        </div>
                      </>
                    ) : (
                      <div className="col-span-2">
                        <label className="text-[11px] text-[#858B98]">Price Change Reason</label>
                        <input value={form.priceReason} onChange={(e) => setForm({ ...form, priceReason: e.target.value })} placeholder="Festive offer, seasonal harvest..." className="mt-1 h-9 w-full rounded-lg border border-[#E9EAE7] px-2.5" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E9EAE7] bg-white p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#192238]">Variants (6 / 12 / 24 Roses)</span>
                    <button type="button" onClick={() => setVariants([...variants, { id: `v-${Date.now()}`, label: '', price: Number(form.price) || 499, stock: 10 }])} className="rounded-lg border border-[#E9EAE7] px-3 py-1 text-[11px] font-medium text-[#243B73] hover:bg-[#EEF3FE]">
                      + Add Variant
                    </button>
                  </div>
                  {variants.map((v, i) => (
                    <div key={v.id} className="grid grid-cols-12 gap-2">
                      <input placeholder="Label (12 Roses)" value={v.label} onChange={(e) => setVariants(variants.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))} className="col-span-5 h-8 rounded-lg border border-[#E9EAE7] px-2.5" />
                      <input type="number" placeholder="Price" value={v.price} onChange={(e) => setVariants(variants.map((x, idx) => (idx === i ? { ...x, price: Number(e.target.value) } : x)))} className="col-span-3 h-8 rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                      <input type="number" placeholder="Stock" value={v.stock ?? 0} onChange={(e) => setVariants(variants.map((x, idx) => (idx === i ? { ...x, stock: Number(e.target.value) } : x)))} className="col-span-3 h-8 rounded-lg border border-[#E9EAE7] px-2.5 tabular-nums" />
                      <button type="button" onClick={() => setVariants(variants.filter((_, idx) => idx !== i))} className="col-span-1 flex items-center justify-center text-[#B43E54]"><X className="h-4 w-4" /></button>
                    </div>
                  ))}
                </div>

                <div className="space-y-3.5">
                  <ImageUploadField
                    label="Main Product Image"
                    required
                    value={form.image}
                    folder="sunflora-products"
                    onChange={(url) => setForm({ ...form, image: url })}
                    onToast={onToast}
                  />
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="font-medium text-[#192238]">Status</label>
                      <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'published' | 'draft' | 'archived' })} className="mt-1 h-9 w-full rounded-xl border border-[#E9EAE7] bg-white px-3">
                        <option value="published">Published (Live)</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-medium text-[#192238]">Freshness Note</label>
                      <input value={form.freshnessInfo} onChange={(e) => setForm({ ...form, freshnessInfo: e.target.value })} className="mt-1 h-9 w-full rounded-xl border border-[#E9EAE7] bg-white px-3" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="font-medium text-[#192238]">Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-xl border border-[#E9EAE7] bg-white p-3" />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#E9EAE7] bg-white px-6 py-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#E9EAE7] px-4 py-2 text-[12px] font-medium text-[#858B98]">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-[#243B73] px-5 py-2 text-[12px] font-medium text-white hover:bg-[#1b2e5a] disabled:opacity-60">
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Publish Live'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#11182E]/55 p-4 backdrop-blur-xs"
            onClick={() => !deleteBusy && setConfirmDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#E9EAE7] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={confirmDelete.image}
                  alt={confirmDelete.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-[#E9EAE7] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold text-[#192238]">Delete Product?</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#858B98]">
                    <span className="font-semibold text-[#192238]">{confirmDelete.name}</span> ({confirmDelete.category}) will be removed from MongoDB and the live storefront. Past order snapshots remain safe.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  disabled={deleteBusy}
                  onClick={() => setConfirmDelete(null)}
                  className="rounded-xl border border-[#E9EAE7] px-4 py-2 text-[12px] font-medium text-[#858B98] hover:bg-[#F5F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteBusy}
                  onClick={async () => {
                    setDeleteBusy(true);
                    const r = await adminApi.deleteProduct(confirmDelete.id);
                    setDeleteBusy(false);
                    if (r.status === 401 || r.status === 503) return onUnauthorized();
                    if (r.ok) {
                      onToast(`Deleted "${confirmDelete.name}"`);
                      setConfirmDelete(null);
                      await onChanged();
                    } else {
                      onToast(r.error ?? 'Could not delete product');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#B43E54] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#992F43] disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{deleteBusy ? 'Deleting…' : 'Delete Product'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk CSV Import / Export Modal */}
      <AnimatePresence>
        {csvOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-[#11182E]/55 p-4 backdrop-blur-xs"
            onClick={() => !csvBusy && setCsvOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.22, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E9EAE7] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#11182E] px-6 py-4 text-white">
                <div>
                  <h3 className="text-[17px] font-semibold">Products Bulk CSV Import &amp; Export</h3>
                  <p className="text-[11.5px] text-white/65">Create or update flowers, prices &amp; stock in one upload</p>
                </div>
                <button type="button" aria-label="Close CSV modal" onClick={() => setCsvOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-6 text-[12.5px]">
                <div className="flex flex-wrap gap-2">
                  <a
                    href={adminApi.exportProductsCsvUrl()}
                    download
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#243B73]/25 bg-[#EEF3FE] px-3.5 text-[11.5px] font-semibold text-[#243B73] hover:bg-[#dfe9fd]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Live CSV ({products.length})</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const sample = [
                        'id,name,category,menuSection,price,mrp,stockQty,lowStockThreshold,status,sameDayEligible,isSeasonal,isFeatured,image,description',
                        ',Velvet Peach Rose Trio,Roses,roses-romance,449,549,25,5,published,true,false,false,/src/assets/images/velvet_rose_korean_1798126023498.jpg,Hand-tied peach garden roses wrapped in ivory linen.',
                      ].join('\n');
                      const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'sunflora-products-template.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E9EAE7] bg-[#F5F5F0] px-3.5 text-[11.5px] font-medium text-[#192238] hover:bg-[#eaeae3]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Template</span>
                  </button>
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#243B73] px-3.5 text-[11.5px] font-medium text-white hover:bg-[#1b2e5a]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Choose .CSV File</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        setCsvText(text);
                        setCsvResult(null);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[11.5px] font-medium text-[#858B98]">
                    Paste or review CSV rows ({Math.max(0, csvText.trim().split(/\r?\n/).filter(Boolean).length - 1)} data rows detected)
                  </label>
                  <textarea
                    rows={7}
                    value={csvText}
                    onChange={(e) => {
                      setCsvText(e.target.value);
                      setCsvResult(null);
                    }}
                    placeholder="id,name,category,menuSection,price,mrp,stockQty,status,description"
                    className="mt-1.5 w-full rounded-xl border border-[#E9EAE7] bg-[#F5F5F0]/60 p-3 font-mono text-[11px] text-[#192238] focus:border-[#243B73] focus:bg-white focus:outline-none"
                  />
                </div>

                {csvResult && (
                  <div className="rounded-xl border border-[#5C9D83]/35 bg-[#EDF6F2] p-3.5 text-[12px] text-[#1f513e]">
                    <p className="font-semibold">
                      Import complete — {csvResult.created} created, {csvResult.updated} updated, {csvResult.skipped} skipped.
                    </p>
                    {csvResult.errors.length > 0 && (
                      <ul className="mt-1.5 list-disc pl-4 text-[11px] text-[#8C1D40]">
                        {csvResult.errors.slice(0, 5).map((err) => (
                          <li key={err}>{err}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2.5 border-t border-[#E9EAE7] pt-3">
                  <button
                    type="button"
                    disabled={csvBusy}
                    onClick={() => setCsvOpen(false)}
                    className="rounded-xl border border-[#E9EAE7] px-4 py-2 text-[12px] font-medium text-[#858B98]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={csvBusy || !csvText.trim()}
                    onClick={async () => {
                      setCsvBusy(true);
                      const res = await adminApi.bulkImportProductsCsv(csvText);
                      setCsvBusy(false);
                      if (res.status === 401 || res.status === 503) return onUnauthorized();
                      if (res.ok && res.data) {
                        setCsvResult({
                          created: res.data.created,
                          updated: res.data.updated,
                          skipped: res.data.skipped,
                          errors: res.data.errors,
                        });
                        onToast(`CSV synced: ${res.data.created} added, ${res.data.updated} updated`);
                        await onChanged();
                      } else {
                        onToast(res.error ?? 'CSV import failed');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#243B73] px-5 py-2 text-[12px] font-semibold text-white hover:bg-[#1b2e5a] disabled:opacity-55"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{csvBusy ? 'Importing…' : 'Import & Sync Live'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Price History Modal */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#11182E]/50 p-4" onClick={() => setHistoryOpen(null)}>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-[#E9EAE7] bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E9EAE7] pb-3">
                <h3 className="text-[15px] font-semibold text-[#192238]">Price History · {historyOpen.name}</h3>
                <button type="button" onClick={() => setHistoryOpen(null)}><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-[12px]">
                {historyOpen.items.length === 0 ? (
                  <p className="py-6 text-center text-[#858B98]">No price changes logged yet.</p>
                ) : (
                  historyOpen.items.map((h) => (
                    <div key={h.id} className="rounded-xl border border-[#E9EAE7] bg-[#F5F5F0] p-3">
                      <p className="font-semibold tabular-nums text-[#192238]">{fmtINR(h.oldPrice)} → {fmtINR(h.newPrice)}</p>
                      <p className="text-[11px] text-[#858B98]">{h.reason} · {new Date(h.changedAt).toLocaleString('en-IN')}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
