import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Mail,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { ImageUploadField } from './ImageUploadField';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ORDER_STAGES, type OrderRecord } from '../../data/storeData';
import { sunfloraApi, type CouponRecord, type InventoryItemRecord, type PaymentRecord } from '../../lib/api';
import {
  adminApi,
  type ActivityLogDto,
  type AdminCategoryDto,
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
import { fmtINR } from './AdminDashboardViews';

export function AnalyticsView({ data, days, onChangeDays }: { data: DashboardAnalyticsDto | null; days: number; onChangeDays: (d: number) => void }) {
  if (!data) return null;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[#192238]">Analytics</h1>
          <p className="text-[13px] text-[#858B98]">Revenue, order velocity &amp; customer growth from MongoDB records.</p>
        </div>
        <div className="flex rounded-xl border border-[#E9EAE7] bg-white p-1">
          {[7, 30, 90].map((d) => (
            <button key={d} type="button" onClick={() => onChangeDays(d)} className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium ${days === d ? 'bg-[#243B73] text-white' : 'text-[#858B98]'}`}>
              {d}D
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5">
          <h2 className="text-[15px] font-semibold text-[#192238]">Sales Performance (₹)</h2>
          <div className="mt-3 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAE7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} width={52} />
                <Tooltip formatter={(v) => [fmtINR(Number(v) || 0), 'Sales']} />
                <Line type="monotone" dataKey="revenue" stroke="#628DEB" strokeWidth={2.5} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5">
          <h2 className="text-[15px] font-semibold text-[#192238]">Orders Trend</h2>
          <div className="mt-3 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9EAE7" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#858B98' }} axisLine={false} tickLine={false} width={30} />
                <Tooltip />
                <Bar dataKey="orders" fill="#5C9D83" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategoriesView({ categories, onChanged, onToast }: { categories: AdminCategoryDto[]; onChanged: () => Promise<void>; onToast: (m: string) => void }) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [eyebrow, setEyebrow] = useState('Curated Collection');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div>
          <h1 className="text-[26px] font-semibold text-[#192238]">Categories ({categories.length})</h1>
          <p className="text-[13px] text-[#858B98]">Create unlimited custom categories synced with storefront filtering.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12.5px]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6479B8]">{c.eyebrow}</p>
                <p className="mt-0.5 text-[16px] font-semibold text-[#192238]">{c.title}</p>
                <p className="mt-1 text-[11.5px] text-[#858B98]">{c.subtitle}</p>
                <p className="mt-1.5 text-[11px] font-medium text-[#243B73]">{c.productCount} products</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={async () => { await adminApi.updateCategory(c.id, { active: !c.active }); onToast(`${c.title} updated`); await onChanged(); }}
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${c.active ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#F5F5F0] text-[#858B98]'}`}
                >
                  {c.active ? 'Active' : 'Hidden'}
                </button>
                {confirmDeleteId === c.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const r = await adminApi.deleteCategory(c.id);
                        setConfirmDeleteId(null);
                        if (r.ok) { onToast(`Deleted "${c.title}"`); await onChanged(); }
                        else onToast(r.error ?? 'Could not delete category');
                      }}
                      className="rounded-lg bg-[#B43E54] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#992F43]"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-[#E9EAE7] px-2 py-0.5 text-[10px] font-medium text-[#858B98]"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${c.title}`}
                    onClick={() => setConfirmDeleteId(c.id)}
                    className="rounded-lg p-1 text-[#B43E54] hover:bg-[#FCEBED]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (!title.trim()) return;
          await adminApi.createCategory({ title: title.trim(), subtitle: subtitle.trim(), eyebrow: eyebrow.trim(), active: true });
          setTitle(''); setSubtitle('');
          onToast('Category created & synced!');
          await onChanged();
        }}
        className="h-fit space-y-3 rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] lg:col-span-4"
      >
        <h2 className="text-[16px] font-semibold text-[#192238]">Add Category</h2>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name (e.g. Orchids)" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3" />
        <input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} placeholder="Eyebrow" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3" />
        <textarea rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Description" className="w-full rounded-xl border border-[#E9EAE7] p-3" />
        <button type="submit" className="h-10 w-full rounded-xl bg-[#243B73] font-medium text-white hover:bg-[#1b2e5a]">Create Category</button>
      </form>
    </div>
  );
}

export function OrdersTableView({
  orders,
  staff,
  deliveries,
  payments,
  onSelectOrder,
  onChanged,
  onToast,
}: {
  orders: OrderRecord[];
  staff: DeliveryStaffDto[];
  deliveries: DeliveryRecordDto[];
  payments: PaymentRecord[];
  onSelectOrder: (o: OrderRecord) => void;
  onChanged: () => Promise<void>;
  onToast: (m: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'active' | 'paid' | 'cod' | 'cancelled'>('all');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ orderId: string; type: 'cancel' | 'refund' } | null>(null);

  const filtered = orders.filter((o) => {
    if (filter === 'active') return !o.cancelled && o.stageIndex < 6;
    if (filter === 'paid') return o.paymentStatus === 'paid';
    if (filter === 'cod') return o.paymentMethod === 'cod';
    if (filter === 'cancelled') return Boolean(o.cancelled);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold text-[#192238]">Orders ({orders.length})</h1>
          <p className="text-[13px] text-[#858B98]">Update stages, assign delivery staff, cancel or issue refunds.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'active', 'paid', 'cod', 'cancelled'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-[11.5px] font-medium capitalize ${filter === f ? 'bg-[#243B73] text-white' : 'border border-[#E9EAE7] bg-white text-[#858B98]'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((ord) => {
          const deliv = deliveries.find((d) => d.orderId === ord.orderId);
          return (
            <div key={ord.orderId} className="rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] transition-colors hover:border-[#628DEB]/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <button type="button" onClick={() => onSelectOrder(ord)} className="text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold tabular-nums text-[#243B73]">{ord.orderId}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${ord.cancelled ? 'bg-[#FCEBED] text-[#B43E54]' : ord.paymentStatus === 'paid' ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#FEF5E9] text-[#A86512]'}`}>
                      {ord.cancelled ? 'Cancelled' : ord.paymentStatus === 'paid' ? 'Paid' : 'COD'}
                    </span>
                    {deliv && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF3FE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#243B73]">
                        <Truck className="h-3 w-3" /> {deliv.staffName}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-medium text-[#192238]">{ord.recipientName} · {ord.area} ({ord.pincode})</p>
                  <p className="text-[11.5px] text-[#858B98]">{ord.deliveryDate} ({ord.deliverySlot}) · {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</p>
                </button>

                <div className="flex flex-col items-end gap-2">
                  <span className="text-[20px] font-bold tabular-nums text-[#192238]">{fmtINR(ord.total)}</span>
                  {!ord.cancelled && (
                    <div className="flex flex-wrap justify-end gap-2">
                      <select value={ord.stageIndex} onChange={async (e) => { await sunfloraApi.updateOrderStage(ord.orderId, Number(e.target.value)); onToast(`Stage updated`); await onChanged(); }} className="h-8 rounded-lg border border-[#E9EAE7] bg-[#F5F5F0] px-2.5 text-[11px] font-medium">
                        {ORDER_STAGES.map((st, idx) => <option key={st} value={idx}>{idx + 1}. {st}</option>)}
                      </select>
                      <select value={deliv?.staffId || ''} onChange={async (e) => { if (!e.target.value) return; await adminApi.assignDelivery(ord.orderId, { staffId: e.target.value, status: 'assigned' }); onToast('Rider assigned'); await onChanged(); }} className="h-8 rounded-lg border border-[#E9EAE7] bg-white px-2.5 text-[11px]">
                        <option value="">Assign Rider</option>
                        {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      {confirmAction?.orderId === ord.orderId && confirmAction.type === 'cancel' ? (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-[#B43E54]/40 bg-[#FCEBED] px-2 py-0.5">
                          <span className="text-[10px] font-semibold text-[#B43E54]">Cancel?</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.cancelOrder(ord.orderId, 'Admin cancelled');
                              setConfirmAction(null);
                              onToast('Cancelled & stock restored');
                              await onChanged();
                            }}
                            className="rounded bg-[#B43E54] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#992F43]"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="px-1 text-[10px] font-medium text-[#858B98] hover:text-[#192238]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ orderId: ord.orderId, type: 'cancel' })}
                          className="rounded-lg border border-[#B43E54]/30 px-2.5 py-1 text-[11px] font-medium text-[#B43E54] hover:bg-[#FCEBED]"
                        >
                          Cancel
                        </button>
                      )}
                      {confirmAction?.orderId === ord.orderId && confirmAction.type === 'refund' ? (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-[#243B73]/30 bg-[#EEF3FE] px-2 py-0.5">
                          <span className="text-[10px] font-semibold text-[#243B73]">Refund?</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.refundOrder(ord.orderId, ord.total, 'Admin refund');
                              setConfirmAction(null);
                              onToast('Refund logged');
                              await onChanged();
                            }}
                            className="rounded bg-[#243B73] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#1b2e5a]"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="px-1 text-[10px] font-medium text-[#858B98] hover:text-[#192238]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ orderId: ord.orderId, type: 'refund' })}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E9EAE7] px-2.5 py-1 text-[11px] font-medium text-[#192238] hover:bg-[#F5F5F0]"
                        >
                          <RotateCcw className="h-3 w-3" /> Refund
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px]">
          <h2 className="text-[16px] font-semibold text-[#192238]">Delivery Staff ({staff.length})</h2>
          <div className="mt-3 space-y-2">
            {staff.map((s) => (
              <div key={s.id} className="flex justify-between rounded-xl bg-[#F5F5F0] px-3.5 py-2.5">
                <span className="font-medium text-[#192238]">{s.name}</span>
                <span className="tabular-nums text-[#858B98]">+91 {s.phone}</span>
              </div>
            ))}
          </div>
          <form onSubmit={async (e) => { e.preventDefault(); if (!newStaffName.trim()) return; await adminApi.addDeliveryStaff(newStaffName.trim(), newStaffPhone.trim()); setNewStaffName(''); setNewStaffPhone(''); onToast('Rider added'); await onChanged(); }} className="mt-3 flex gap-2">
            <input value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} placeholder="Rider name" className="h-9 flex-1 rounded-xl border border-[#E9EAE7] px-3" />
            <input value={newStaffPhone} onChange={(e) => setNewStaffPhone(e.target.value)} placeholder="10-digit phone" className="h-9 w-36 rounded-xl border border-[#E9EAE7] px-3" />
            <button type="submit" className="h-9 rounded-xl bg-[#243B73] px-3 text-white"><Plus className="h-4 w-4" /></button>
          </form>
        </div>

        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px]">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#192238]"><CreditCard className="h-4 w-4 text-[#628DEB]" /> Payments Ledger ({payments.length})</h2>
          <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
            {payments.map((p) => (
              <div key={p.paymentId} className="flex items-center justify-between rounded-xl bg-[#F5F5F0] px-3.5 py-2.5">
                <div>
                  <p className="font-semibold tabular-nums text-[#192238]">{p.orderId} · {p.method.toUpperCase()}</p>
                  <p className="text-[11px] text-[#858B98]">{p.razorpayPaymentId || 'Doorstep COD'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums">{fmtINR(p.amount)}</p>
                  <p className="text-[10.5px] font-semibold uppercase text-[#5C9D83]">{p.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InventoryView({ inventory, onChanged, onToast }: { inventory: InventoryItemRecord[]; onChanged: () => Promise<void>; onToast: (m: string) => void }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  const lowCount = inventory.filter((i) => i.stockQty > 0 && i.stockQty <= i.lowStockThreshold).length;
  const outCount = inventory.filter((i) => i.stockQty === 0).length;
  const filtered = inventory.filter((it) => {
    if (filter === 'low' && !(it.stockQty > 0 && it.stockQty <= it.lowStockThreshold)) return false;
    if (filter === 'out' && it.stockQty !== 0) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold text-[#192238]">Inventory ({inventory.length})</h1>
          <p className="text-[13px] text-[#858B98]">Atomic stock controls, freshness alerts &amp; wastage logging.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {([
            ['all', `All (${inventory.length})`],
            ['low', `Low Stock (${lowCount})`],
            ['out', `Out (${outCount})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-xl px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                filter === key ? 'bg-[#243B73] text-white' : 'border border-[#E9EAE7] bg-white text-[#858B98] hover:text-[#192238]'
              }`}
            >
              {label}
            </button>
          ))}
          <div className="relative w-52">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B98]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or flower..."
              className="h-8.5 w-full rounded-xl border border-[#E9EAE7] bg-white pl-8.5 pr-3 text-[12px] focus:border-[#243B73] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {lowCount > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#F2A34A]/45 bg-[#FEF5E9] px-4 py-3 text-[12px] text-[#7E4D0D]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#F2A34A]" />
          <span><strong>{lowCount} item{lowCount === 1 ? '' : 's'}</strong> are at or below the low-stock alert threshold.</span>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E9EAE7] bg-white px-4">
        <table className="w-full min-w-[680px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E9EAE7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#858B98]">
              <th className="py-3.5 pr-3">Product</th>
              <th className="py-3.5 px-3">SKU</th>
              <th className="py-3.5 px-3">Stock</th>
              <th className="py-3.5 px-3">Freshness</th>
              <th className="py-3.5 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9EAE7]">
            {filtered.map((it) => {
              const low = it.stockQty <= it.lowStockThreshold;
              return (
                <tr key={it.productId} className="hover:bg-[#F5F5F0]/55">
                  <td className="py-3 pr-3 font-medium text-[#192238]">{it.name}</td>
                  <td className="py-3 px-3 text-[11px] tabular-nums text-[#858B98]">{it.sku}</td>
                  <td className="py-3 px-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${it.stockQty === 0 ? 'bg-[#FCEBED] text-[#B43E54]' : low ? 'bg-[#FEF5E9] text-[#A86512]' : 'bg-[#EDF6F2] text-[#35725B]'}`}>
                      {it.stockQty} left
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <select defaultValue="fresh" onChange={async (e) => { await adminApi.updateInventory(it.productId, { freshnessStatus: e.target.value as 'fresh' | 'monitor' | 'expiring' }); onToast('Freshness updated'); }} className="h-7 rounded-lg border border-[#E9EAE7] px-2 text-[11px]">
                      <option value="fresh">Fresh</option>
                      <option value="monitor">Monitor</option>
                      <option value="expiring">Expiring</option>
                    </select>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {[5, 15].map((d) => (
                        <button key={d} type="button" onClick={async () => { await adminApi.updateInventory(it.productId, { stockQty: it.stockQty + d, reason: 'restock' }); onToast(`+${d} added`); await onChanged(); }} className="rounded-lg bg-[#EDF6F2] px-2.5 py-1 text-[11px] font-semibold text-[#35725B] hover:bg-[#d9ede4]">
                          +{d}
                        </button>
                      ))}
                      <button type="button" onClick={async () => { await adminApi.updateInventory(it.productId, { wastageDelta: 1, reason: 'wastage' }); onToast('Logged 1 wastage'); await onChanged(); }} className="rounded-lg border border-[#B43E54]/30 px-2.5 py-1 text-[11px] font-medium text-[#B43E54] hover:bg-[#FCEBED]">
                        -1 Waste
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaymentsLedgerView({
  payments,
  razorpayMode,
  codEnabled,
  codMaxAmount,
}: {
  payments: PaymentRecord[];
  razorpayMode: string;
  codEnabled: boolean;
  codMaxAmount: number;
}) {
  const [filter, setFilter] = useState<'all' | 'paid' | 'cod_pending' | 'failed' | 'refunded'>('all');
  const paidTotal = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const codTotal = payments.filter((p) => p.status === 'cod_pending').reduce((s, p) => s + p.amount, 0);
  const refundedTotal = payments.filter((p) => p.status === 'refunded').reduce((s, p) => s + p.amount, 0);
  const failedCount = payments.filter((p) => p.status === 'failed').length;

  const filtered = payments.filter((p) => (filter === 'all' ? true : p.status === filter));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold text-[#192238]">Payments &amp; Settlements</h1>
          <p className="text-[13px] text-[#858B98]">
            Verified Razorpay transactions, doorstep COD ledger &amp; refund tracking.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FE] px-3 py-1 text-[#243B73]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Razorpay: {razorpayMode.toUpperCase()}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${codEnabled ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#FCEBED] text-[#B43E54]'}`}>
            <Banknote className="h-3.5 w-3.5" /> COD: {codEnabled ? `On (≤ ${fmtINR(codMaxAmount)})` : 'Off'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Online Collected', value: fmtINR(paidTotal), accent: '#5C9D83', bg: '#EDF6F2' },
          { label: 'COD Pending', value: fmtINR(codTotal), accent: '#F2A34A', bg: '#FEF5E9' },
          { label: 'Refunded Amount', value: fmtINR(refundedTotal), accent: '#8274D8', bg: '#F2F0FC' },
          { label: 'Failed Attempts', value: failedCount, accent: '#B43E54', bg: '#FCEBED' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#E9EAE7] bg-white p-5">
            <p className="text-[11.5px] font-medium text-[#858B98]">{card.label}</p>
            <p className="mt-2 text-[26px] font-bold tabular-nums" style={{ color: card.accent }}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {([
          ['all', 'All'],
          ['paid', 'Paid'],
          ['cod_pending', 'COD Pending'],
          ['failed', 'Failed'],
          ['refunded', 'Refunded'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-lg px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
              filter === key ? 'bg-[#243B73] text-white' : 'border border-[#E9EAE7] bg-white text-[#858B98]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E9EAE7] bg-white px-4">
        <table className="w-full min-w-[740px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E9EAE7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#858B98]">
              <th className="py-3.5 pr-3">Payment ID</th>
              <th className="py-3.5 px-3">Order ID</th>
              <th className="py-3.5 px-3">Method</th>
              <th className="py-3.5 px-3">Gateway Ref</th>
              <th className="py-3.5 px-3">Amount</th>
              <th className="py-3.5 pl-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9EAE7]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#858B98]">
                  No transactions match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.paymentId} className="hover:bg-[#F5F5F0]/55">
                  <td className="py-3.5 pr-3 font-medium tabular-nums text-[#243B73]">{p.paymentId}</td>
                  <td className="py-3.5 px-3 font-semibold tabular-nums text-[#192238]">{p.orderId}</td>
                  <td className="py-3.5 px-3 uppercase text-[#858B98]">{p.method}</td>
                  <td className="py-3.5 px-3 text-[11.5px] tabular-nums text-[#858B98]">
                    {p.razorpayPaymentId || p.razorpayOrderId || 'Doorstep Cash / QR'}
                  </td>
                  <td className="py-3.5 px-3 font-bold tabular-nums text-[#192238]">{fmtINR(p.amount)}</td>
                  <td className="py-3.5 pl-3 text-right">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase ${
                      p.status === 'paid'
                        ? 'bg-[#EDF6F2] text-[#35725B]'
                        : p.status === 'failed'
                          ? 'bg-[#FCEBED] text-[#B43E54]'
                          : p.status === 'refunded'
                            ? 'bg-[#F2F0FC] text-[#6050BC]'
                            : 'bg-[#FEF5E9] text-[#A86512]'
                    }`}>
                      {p.status}{p.webhookVerified ? ' · Verified' : ''}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CustomerSegmentsView({ customers, onSelectCustomer }: { customers: CustomerDto[]; onSelectCustomer: (c: CustomerDto) => void }) {
  const vip = customers.filter((c) => c.totalSpent >= 2000);
  const repeat = customers.filter((c) => c.totalOrders >= 2 && c.totalSpent < 2000);
  const single = customers.filter((c) => c.totalOrders === 1);
  const leads = customers.filter((c) => c.totalOrders === 0);
  const total = Math.max(1, customers.length);

  const segments = [
    { name: 'VIP High-Value (₹2,000+)', desc: 'Top-spending loyal gifting patrons', list: vip, color: '#243B73', bg: '#EEF3FE' },
    { name: 'Repeat Buyers (2+ Orders)', desc: 'Returning shoppers ideal for reminders', list: repeat, color: '#5C9D83', bg: '#EDF6F2' },
    { name: 'First-Time Buyers', desc: 'Convert with SUNFLORA10 or seasonal drops', list: single, color: '#F2A34A', bg: '#FEF5E9' },
    { name: 'Registered Prospects', desc: 'Signed-up Clerk accounts awaiting first order', list: leads, color: '#8274D8', bg: '#F2F0FC' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[26px] font-semibold text-[#192238]">Customer Segments</h1>
        <p className="text-[13px] text-[#858B98]">Automated cohorts computed from live MongoDB order history.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {segments.map((seg) => {
          const pct = customers.length ? Math.round((seg.list.length / total) * 100) : 0;
          return (
            <div key={seg.name} className="rounded-2xl border border-[#E9EAE7] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#192238]">{seg.name}</h2>
                  <p className="mt-0.5 text-[12px] text-[#858B98]">{seg.desc}</p>
                </div>
                <span className="rounded-full px-3 py-1 text-[12px] font-bold tabular-nums" style={{ backgroundColor: seg.bg, color: seg.color }}>
                  {seg.list.length}
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#F5F5F0]">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: seg.color }} />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#858B98]">
                <span>{pct}% of customer base</span>
                <span>LTV {fmtINR(seg.list.reduce((s, c) => s + c.totalSpent, 0))}</span>
              </div>
              {seg.list.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E9EAE7] pt-3">
                  {seg.list.slice(0, 4).map((c) => (
                    <button
                      key={c.userId}
                      type="button"
                      onClick={() => onSelectCustomer(c)}
                      className="rounded-lg bg-[#F5F5F0] px-2.5 py-1 text-[11px] font-medium text-[#192238] hover:bg-[#EEF3FE] hover:text-[#243B73]"
                    >
                      {c.fullName || c.email}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CustomersView({ customers, onSelectCustomer }: { customers: CustomerDto[]; onSelectCustomer: (c: CustomerDto) => void }) {
  const totalLtv = customers.reduce((s, c) => s + c.totalSpent, 0);
  const returning = customers.filter((c) => c.totalOrders > 1).length;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[26px] font-semibold text-[#192238]">Customers &amp; Segments</h1>
        <p className="text-[13px] text-[#858B98]">Clerk-synced MongoDB profiles, lifetime value &amp; purchase history.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Customers', value: customers.length, color: '#243B73' },
          { label: 'Returning Buyers', value: returning, color: '#5C9D83' },
          { label: 'Total LTV', value: fmtINR(totalLtv), color: '#8274D8' },
          { label: 'Avg Order Value', value: fmtINR(customers.length ? totalLtv / Math.max(1, customers.reduce((s, c) => s + c.totalOrders, 0)) : 0), color: '#F2A34A' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#E9EAE7] bg-white p-4">
            <p className="text-[11.5px] text-[#858B98]">{s.label}</p>
            <p className="mt-1.5 text-[24px] font-bold tabular-nums" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {customers.length === 0 ? (
        <div className="rounded-2xl border border-[#E9EAE7] bg-white py-14 text-center text-[13px] text-[#858B98]">
          <Users className="mx-auto mb-2 h-8 w-8 text-[#6479B8]" />
          Signed-in Clerk customers automatically sync into MongoDB here.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E9EAE7] bg-white px-4">
          <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#E9EAE7] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#858B98]">
                <th className="py-3.5 pr-3">Customer</th>
                <th className="py-3.5 px-3">Email</th>
                <th className="py-3.5 px-3">Orders</th>
                <th className="py-3.5 pl-3 text-right">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EAE7]">
              {customers.map((c) => (
                <tr key={c.userId} onClick={() => onSelectCustomer(c)} className="cursor-pointer hover:bg-[#F5F5F0]/70">
                  <td className="py-3 pr-3 font-semibold text-[#192238]">{c.fullName || 'Customer'}</td>
                  <td className="py-3 px-3 text-[#858B98]">{c.email}</td>
                  <td className="py-3 px-3 tabular-nums">{c.totalOrders}</td>
                  <td className="py-3 pl-3 text-right font-bold tabular-nums text-[#243B73]">{fmtINR(c.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function MarketingHomepageView({ homepage, banners, onChanged, onToast }: { homepage: HomepageConfigDto | null; banners: BannerDto[]; onChanged: () => Promise<void>; onToast: (m: string) => void }) {
  const [draft, setDraft] = useState<HomepageConfigDto | null>(homepage);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSub, setBannerSub] = useState('');
  const [bannerImage, setBannerImage] = useState('/src/assets/images/velvet_rose_korean_1798126023498.jpg');
  if (!draft && homepage) setDraft(homepage);
  if (!draft) return null;

  const move = (idx: number, dir: -1 | 1) => {
    const sorted = [...draft.sections].sort((a, b) => a.order - b.order);
    const swap = idx + dir;
    if (swap < 0 || swap >= sorted.length) return;
    [sorted[idx], sorted[swap]] = [sorted[swap], sorted[idx]];
    setDraft({ ...draft, sections: sorted.map((s, i) => ({ ...s, order: i + 1 })) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold text-[#192238]">Marketing &amp; Homepage CMS</h1>
          <p className="text-[13px] text-[#858B98]">Changes publish directly to the live SUNFLORA storefront.</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            const r = await adminApi.updateHomepage({ announcementBar: draft.announcementBar, heroHeading: draft.heroHeading, heroSubtitle: draft.heroSubtitle, heroBadge: draft.heroBadge, heroCtaText: draft.heroCtaText, heroImage: draft.heroImage, sections: draft.sections });
            if (r.ok) { onToast('Published to live website!'); await onChanged(); }
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#243B73] px-4 text-[12px] font-medium text-white"
        >
          <Check className="h-4 w-4" /> Publish Changes
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3.5 rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] lg:col-span-7">
          <h2 className="text-[16px] font-semibold text-[#192238]">Hero &amp; Announcement</h2>
          <input value={draft.announcementBar} onChange={(e) => setDraft({ ...draft, announcementBar: e.target.value })} placeholder="Top announcement strip" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3" />
          <input value={draft.heroHeading} onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })} placeholder="Hero heading" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3" />
          <textarea rows={3} value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} placeholder="Hero subtitle" className="w-full rounded-xl border border-[#E9EAE7] p-3" />
          <div className="grid grid-cols-2 gap-3">
            <input value={draft.heroBadge} onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })} placeholder="Hero badge" className="h-9 rounded-xl border border-[#E9EAE7] px-3" />
            <input value={draft.heroCtaText} onChange={(e) => setDraft({ ...draft, heroCtaText: e.target.value })} placeholder="Button text" className="h-9 rounded-xl border border-[#E9EAE7] px-3" />
          </div>
          <ImageUploadField
            label="Hero Background Photo"
            value={draft.heroImage}
            folder="sunflora-banners"
            onChange={(url) => setDraft({ ...draft, heroImage: url })}
            onToast={onToast}
          />
        </div>
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] lg:col-span-5">
          <h2 className="text-[16px] font-semibold text-[#192238]">Section Order</h2>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
            {[...draft.sections].sort((a, b) => a.order - b.order).map((s, idx) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl bg-[#F5F5F0] px-3 py-2">
                <label className="flex items-center gap-2 font-medium text-[#192238]">
                  <input type="checkbox" checked={s.visible} onChange={(e) => setDraft({ ...draft, sections: draft.sections.map((x) => (x.id === s.id ? { ...x, visible: e.target.checked } : x)) })} className="accent-[#243B73]" />
                  {s.title}
                </label>
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(idx, -1)} className="rounded p-1 hover:bg-white"><ArrowUp className="h-3 w-3" /></button>
                  <button type="button" onClick={() => move(idx, 1)} className="rounded p-1 hover:bg-white"><ArrowDown className="h-3 w-3" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {banners.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12.5px]">
              <div>
                <p className="font-semibold text-[#192238]">{b.title}</p>
                <p className="text-[11.5px] text-[#858B98]">{b.subtitle}</p>
              </div>
              <button type="button" onClick={async () => { await adminApi.deleteBanner(b.id); onToast('Banner deleted'); await onChanged(); }} className="rounded-lg p-1.5 text-[#B43E54] hover:bg-[#FCEBED]"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <form onSubmit={async (e) => { e.preventDefault(); if (!bannerTitle.trim()) return; await adminApi.saveBanner({ title: bannerTitle.trim(), subtitle: bannerSub.trim(), image: bannerImage.trim(), active: true }); setBannerTitle(''); setBannerSub(''); onToast('Banner added'); await onChanged(); }} className="space-y-3 rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] lg:col-span-5">
          <h3 className="font-semibold text-[#192238]">New Promo Banner</h3>
          <input required value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} placeholder="Banner title" className="h-9 w-full rounded-xl border border-[#E9EAE7] px-3" />
          <input value={bannerSub} onChange={(e) => setBannerSub(e.target.value)} placeholder="Offer subtitle" className="h-9 w-full rounded-xl border border-[#E9EAE7] px-3" />
          <ImageUploadField
            label="Banner Photo"
            value={bannerImage}
            folder="sunflora-banners"
            onChange={setBannerImage}
            onToast={onToast}
          />
          <button type="submit" className="h-9 w-full rounded-xl bg-[#243B73] font-medium text-white">Save Banner</button>
        </form>
      </div>
    </div>
  );
}

export function CouponsView({ coupons, onChanged, onToast }: { coupons: CouponRecord[]; onChanged: () => Promise<void>; onToast: (m: string) => void }) {
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'flat'>('percent');
  const [value, setValue] = useState('15');
  const [minOrder, setMinOrder] = useState('599');
  const [desc, setDesc] = useState('');

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <h1 className="text-[26px] font-semibold text-[#192238]">Coupons &amp; Discounts</h1>
        {coupons.map((c) => (
          <div key={c.code} className="flex items-center justify-between rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12.5px]">
            <div>
              <p className="flex items-center gap-2 font-bold text-[#192238]"><Tag className="h-3.5 w-3.5 text-[#8274D8]" /> {c.code}</p>
              <p className="text-[11.5px] text-[#858B98]">{c.description} · Min {fmtINR(c.minOrder)} · Used {c.usedCount}×</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={async () => { await sunfloraApi.adminUpsertCoupon({ code: c.code, type: c.type, value: c.value, minOrder: c.minOrder, maxDiscount: c.maxDiscount, active: !c.active, description: c.description }); onToast('Coupon toggled'); await onChanged(); }} className={`rounded-full px-3 py-1 text-[10.5px] font-semibold ${c.active ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#F5F5F0] text-[#858B98]'}`}>
                {c.active ? 'Active' : 'Paused'}
              </button>
              <button type="button" onClick={async () => { await adminApi.deleteCoupon(c.code); onToast('Coupon deleted'); await onChanged(); }} className="rounded-lg p-1 text-[#B43E54] hover:bg-[#FCEBED]"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={async (e) => { e.preventDefault(); const up = code.trim().toUpperCase(); if (up.length < 3) return; await sunfloraApi.adminUpsertCoupon({ code: up, type, value: Number(value) || 10, minOrder: Number(minOrder) || 0, maxDiscount: 500, active: true, description: desc.trim() || `${up} promo` }); setCode(''); setDesc(''); onToast(`Saved ${up}`); await onChanged(); }} className="h-fit space-y-3 rounded-2xl border border-[#E9EAE7] bg-white p-5 text-[12.5px] lg:col-span-5">
        <h2 className="text-[16px] font-semibold text-[#192238]">Create Coupon</h2>
        <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. ROSE15)" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3 uppercase" />
        <div className="grid grid-cols-2 gap-2">
          <select value={type} onChange={(e) => setType(e.target.value as 'percent' | 'flat')} className="h-10 rounded-xl border border-[#E9EAE7] px-3"><option value="percent">Percent %</option><option value="flat">Flat ₹</option></select>
          <input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} className="h-10 rounded-xl border border-[#E9EAE7] px-3 tabular-nums" />
        </div>
        <input type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="Min order ₹" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3 tabular-nums" />
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description" className="h-10 w-full rounded-xl border border-[#E9EAE7] px-3" />
        <button type="submit" className="h-10 w-full rounded-xl bg-[#243B73] font-medium text-white">Save Coupon</button>
      </form>
    </div>
  );
}

export function SupportReviewsView({ reviews, tickets, customOrders, onChanged, onToast }: { reviews: ReviewDto[]; tickets: Array<{ ticketId: string; name: string; email: string; topic: string; message: string; status: string; adminReply?: string }>; customOrders: CustomOrderDto[]; onChanged: () => Promise<void>; onToast: (m: string) => void }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [quoteDrafts, setQuoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-semibold text-[#192238]">Help, Support, Reviews &amp; Events</h1>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#192238]"><Mail className="h-4 w-4 text-[#628DEB]" /> Support Tickets ({tickets.length})</h2>
          {tickets.length === 0 ? <div className="rounded-2xl border border-[#E9EAE7] bg-white py-10 text-center text-[12.5px] text-[#858B98]">No tickets yet.</div> : tickets.map((t) => (
            <div key={t.ticketId} className="space-y-2 rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#192238]">{t.name} · {t.topic}</span>
                  <p className="text-[11px] text-[#858B98]">{t.email}</p>
                </div>
                <span className={`h-fit rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${t.status === 'replied' ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#FEF5E9] text-[#A86512]'}`}>{t.status}</span>
              </div>
              <p className="text-[#858B98]">{t.message}</p>
              <div className="flex gap-2">
                <input value={drafts[t.ticketId] ?? t.adminReply ?? ''} onChange={(e) => setDrafts({ ...drafts, [t.ticketId]: e.target.value })} placeholder="Write studio reply..." className="h-8 flex-1 rounded-lg border border-[#E9EAE7] px-2.5 text-[12px]" />
                <button
                  type="button"
                  disabled={busyId === t.ticketId}
                  onClick={async () => {
                    setBusyId(t.ticketId);
                    await adminApi.updateInquiry(t.ticketId, { status: 'replied', adminReply: (drafts[t.ticketId] ?? '').trim() });
                    setBusyId(null);
                    onToast('Reply saved & email queued');
                    await onChanged();
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#243B73] px-3 text-[11px] font-medium text-white hover:bg-[#1b2e5a] disabled:opacity-60"
                >
                  <Send className="h-3 w-3" /> Send
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#192238]"><Star className="h-4 w-4 text-[#F2A34A]" /> Reviews &amp; Studio Replies ({reviews.length})</h2>
          {reviews.length === 0 ? <div className="rounded-2xl border border-[#E9EAE7] bg-white py-10 text-center text-[12.5px] text-[#858B98]">No reviews yet.</div> : reviews.map((r) => (
            <div key={r.id} className="space-y-2.5 rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12.5px]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#192238]">{r.name} · {r.rating}★</span>
                  <p className="text-[11px] text-[#858B98]">{r.area} · {r.product}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminApi.moderateReview(r.id, { status: r.status === 'hidden' ? 'published' : 'hidden' });
                    onToast(r.status === 'hidden' ? 'Review published live' : 'Review hidden from site');
                    await onChanged();
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase ${r.status === 'hidden' ? 'bg-[#FCEBED] text-[#B43E54]' : 'bg-[#EDF6F2] text-[#35725B]'}`}
                >
                  {r.status ?? 'published'}
                </button>
              </div>
              <p className="text-[#192238]/85">“{r.text}”</p>
              {r.adminReply && (
                <div className="rounded-xl border border-[#E9EAE7] bg-[#F5F5F0] px-3 py-2 text-[11.5px]">
                  <span className="font-semibold text-[#243B73]">Live Studio Reply: </span>
                  <span className="text-[#192238]/80">{r.adminReply}</span>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  value={reviewDrafts[r.id] ?? r.adminReply ?? ''}
                  onChange={(e) => setReviewDrafts({ ...reviewDrafts, [r.id]: e.target.value })}
                  placeholder="Write public reply shown under this review..."
                  className="h-8 flex-1 rounded-lg border border-[#E9EAE7] bg-[#F5F5F0]/50 px-2.5 text-[11.5px] focus:border-[#243B73] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={async () => {
                    setBusyId(r.id);
                    const replyText = (reviewDrafts[r.id] ?? r.adminReply ?? '').trim();
                    const res = await adminApi.moderateReview(r.id, { status: 'published', adminReply: replyText });
                    setBusyId(null);
                    if (res.ok) {
                      onToast(replyText ? 'Studio reply published on website!' : 'Reply cleared');
                      await onChanged();
                    }
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#243B73] px-3 text-[11px] font-medium text-white hover:bg-[#1b2e5a] disabled:opacity-60"
                >
                  <Send className="h-3 w-3" /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Event & Wedding Enquiries */}
      <div className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#192238]">
          <Sparkles className="h-4 w-4 text-[#8274D8]" /> Custom Events &amp; Wedding Enquiries ({customOrders.length})
        </h2>
        {customOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#E9EAE7] bg-white py-10 text-center text-[12.5px] text-[#858B98]">
            Customer enquiries submitted from the Bespoke Event &amp; Wedding modal appear here instantly.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {customOrders.map((c) => {
              const qVal = quoteDrafts[c.id] ?? String(c.quoteAmount ?? c.budget ?? '');
              return (
                <div key={c.id} className="space-y-2.5 rounded-2xl border border-[#E9EAE7] bg-white p-4 text-[12px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#192238]">{c.name} · {c.eventType}</p>
                      <p className="text-[11px] text-[#858B98]">
                        {c.phone}{c.email ? ` · ${c.email}` : ''} · Date: {c.eventDate || 'Flexible'}
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      c.status === 'converted'
                        ? 'bg-[#EDF6F2] text-[#35725B]'
                        : c.status === 'quoted'
                          ? 'bg-[#EEF3FE] text-[#243B73]'
                          : c.status === 'rejected'
                            ? 'bg-[#FCEBED] text-[#B43E54]'
                            : 'bg-[#FEF5E9] text-[#A86512]'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#192238]/80">
                    <strong>Palette:</strong> {c.palette} · <strong>Budget:</strong> {fmtINR(c.budget)}
                  </p>
                  <p className="rounded-xl bg-[#F5F5F0] px-3 py-2 text-[11.5px] text-[#192238]/85">{c.notes}</p>
                  {c.linkedOrderId && (
                    <p className="text-[11px] font-semibold text-[#35725B]">Linked Order: {c.linkedOrderId}</p>
                  )}
                  {c.status !== 'converted' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={199}
                        value={qVal}
                        onChange={(e) => setQuoteDrafts({ ...quoteDrafts, [c.id]: e.target.value })}
                        placeholder="Quote ₹"
                        className="h-8 w-28 rounded-lg border border-[#E9EAE7] px-2.5 text-[11.5px] tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.updateCustomOrder(c.id, { status: 'quoted', quoteAmount: Number(qVal) || c.budget });
                          onToast('Quote saved & synced');
                          await onChanged();
                        }}
                        className="h-8 rounded-lg border border-[#243B73]/30 bg-[#EEF3FE] px-3 text-[11px] font-semibold text-[#243B73]"
                      >
                        Send Quote
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApi.updateCustomOrder(c.id, { status: 'converted', quoteAmount: Number(qVal) || c.budget });
                          onToast('Converted to Order!');
                          await onChanged();
                        }}
                        className="h-8 rounded-lg bg-[#243B73] px-3 text-[11px] font-semibold text-white"
                      >
                        Convert
                      </button>
                      {c.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApi.updateCustomOrder(c.id, { status: 'rejected' });
                            onToast('Marked rejected');
                            await onChanged();
                          }}
                          className="h-8 rounded-lg border border-[#B43E54]/30 px-2.5 text-[11px] font-medium text-[#B43E54] hover:bg-[#FCEBED]"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ReportsSettingsLogsView({
  mode,
  orders,
  logs,
  settings,
  onChanged,
  onToast,
}: {
  mode: 'reports' | 'settings';
  orders: OrderRecord[];
  logs: ActivityLogDto[];
  settings: StoreSettingsDto | null;
  onChanged: () => Promise<void>;
  onToast: (m: string) => void;
}) {
  const [draft, setDraft] = useState<StoreSettingsDto | null>(settings);
  const [zones, setZones] = useState<Array<{ pincode: string; areaLabel: string; sameDay: boolean; deliveryFee: number; cutoff: string; freeAbove: number }>>([]);
  const [integrations, setIntegrations] = useState<{
    database: { mode: string; dbName: string; atlasConfigured: boolean };
    razorpay: { mode: 'live' | 'test' | 'unconfigured'; configured: boolean };
    razorpayWebhook: { configured: boolean };
    cloudinary: { configured: boolean; mode: 'cloudinary' | 'local-uploads' };
    email: { configured: boolean; provider: 'resend' | 'in-app-only' };
    clerkWebhook: { configured: boolean; mode: 'svix-verified' | 'manual-sync' };
  } | null>(null);
  const [savingZone, setSavingZone] = useState<string | null>(null);

  if (!draft && settings) setDraft(settings);

  useEffect(() => {
    if (mode !== 'settings') return;
    let active = true;
    void adminApi.getZones().then((r) => {
      if (active && r.ok && r.data?.zones) setZones(r.data.zones);
    });
    void adminApi.getIntegrationsStatus().then((r) => {
      if (active && r.ok && r.data?.integrations) setIntegrations(r.data.integrations);
    });
    return () => {
      active = false;
    };
  }, [mode]);

  const downloadCsv = () => {
    const header = 'OrderID,Customer,Date,Amount,Payment,Status\n';
    const rows = orders.map((o) => `${o.orderId},"${o.recipientName}",${o.placedAt},${o.total},${o.paymentStatus},${o.cancelled ? 'cancelled' : o.orderStatus}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunflora-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Downloaded CSV report');
  };

  if (mode === 'reports') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-semibold text-[#192238]">Reports &amp; Activity Logs</h1>
            <p className="text-[13px] text-[#858B98]">Export order CSVs and review immutable admin audit logs.</p>
          </div>
          <button type="button" onClick={downloadCsv} className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#243B73] px-4 text-[12px] font-medium text-white">
            <Download className="h-3.5 w-3.5" /> Export Orders CSV
          </button>
        </div>
        <div className="divide-y divide-[#E9EAE7] rounded-2xl border border-[#E9EAE7] bg-white px-5">
          {logs.length === 0 ? <p className="py-12 text-center text-[12.5px] text-[#858B98]">Admin activity logs will appear here automatically.</p> : logs.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-[12.5px]">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF3FE] px-2.5 py-0.5 text-[10px] font-semibold text-[#243B73]"><ShieldCheck className="h-3 w-3" /> {l.module}</span>
                <span className="ml-2 font-semibold text-[#192238]">{l.action}</span>
                <p className="mt-0.5 text-[#858B98]">{l.summary}</p>
              </div>
              <span className="text-[11px] tabular-nums text-[#858B98]">{new Date(l.timestamp).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!draft) return null;
  return (
    <div className="space-y-6">
      <form onSubmit={async (e) => { e.preventDefault(); await adminApi.updateSettings(draft); onToast('Store settings saved & synced!'); await onChanged(); }} className="space-y-4 rounded-2xl border border-[#E9EAE7] bg-white p-6 text-[12.5px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-[24px] font-semibold text-[#192238]">Store Settings</h1>
            <p className="text-[12.5px] text-[#858B98]">Syncs live to storefront footer, PIN checker, checkout &amp; COD rules.</p>
          </div>
          <button type="submit" className="rounded-xl bg-[#243B73] px-5 py-2.5 text-[12px] font-semibold text-white hover:bg-[#1b2e5a]">Save Settings</button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div><label className="font-medium text-[#192238]">Store Name</label><input value={draft.storeName} onChange={(e) => setDraft({ ...draft, storeName: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div className="sm:col-span-2"><label className="font-medium text-[#192238]">Tagline</label><input value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div><label className="font-medium text-[#192238]">Support Email</label><input value={draft.supportEmail} onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div><label className="font-medium text-[#192238]">Support Hours</label><input value={draft.supportHours} onChange={(e) => setDraft({ ...draft, supportHours: e.target.value })} placeholder="8 AM – 8 PM IST" className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div><label className="font-medium text-[#192238]">Default PIN Code</label><input value={draft.defaultPincode} onChange={(e) => setDraft({ ...draft, defaultPincode: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3 tabular-nums" /></div>
          <div><label className="font-medium text-[#192238]">City</label><input value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div><label className="font-medium text-[#192238]">State</label><input value={draft.state} onChange={(e) => setDraft({ ...draft, state: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3" /></div>
          <div><label className="font-medium text-[#192238]">Free Delivery Above (₹)</label><input type="number" min={0} value={draft.freeDeliveryAbove} onChange={(e) => setDraft({ ...draft, freeDeliveryAbove: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3 tabular-nums" /></div>
          <div><label className="font-medium text-[#192238]">COD Max Amount (₹)</label><input type="number" min={0} value={draft.codMaxAmount} onChange={(e) => setDraft({ ...draft, codMaxAmount: Number(e.target.value) })} className="mt-1 h-10 w-full rounded-xl border border-[#E9EAE7] px-3 tabular-nums" /></div>
        </div>
        <label className="inline-flex items-center gap-2 font-medium text-[#192238]">
          <input type="checkbox" checked={draft.codEnabled} onChange={(e) => setDraft({ ...draft, codEnabled: e.target.checked })} className="accent-[#243B73]" />
          Enable Cash on Delivery (COD)
        </label>
      </form>

      {/* Delivery Zones Editor */}
      <div className="rounded-2xl border border-[#E9EAE7] bg-white p-6 text-[12.5px]">
        <h2 className="flex items-center gap-2 text-[18px] font-semibold text-[#192238]">
          <MapPin className="h-4 w-4 text-[#628DEB]" /> Delivery Zones &amp; Fees ({zones.length})
        </h2>
        <p className="mt-0.5 text-[12px] text-[#858B98]">Toggle same-day eligibility, delivery fee &amp; cutoff per Mathura PIN code.</p>
        <div className="mt-4 space-y-2.5">
          {zones.map((z) => (
            <div key={z.pincode} className="grid grid-cols-1 items-center gap-3 rounded-xl border border-[#E9EAE7] bg-[#F5F5F0]/60 p-3.5 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="font-semibold tabular-nums text-[#192238]">{z.pincode} · {z.areaLabel}</p>
                <p className="text-[11px] text-[#858B98]">Free above {fmtINR(draft.freeDeliveryAbove)}</p>
              </div>
              <label className="flex items-center gap-2 text-[11.5px] font-medium md:col-span-2">
                <input
                  type="checkbox"
                  checked={z.sameDay}
                  onChange={(e) => setZones(zones.map((x) => (x.pincode === z.pincode ? { ...x, sameDay: e.target.checked } : x)))}
                  className="accent-[#5C9D83]"
                />
                Same-Day
              </label>
              <div className="flex items-center gap-1.5 md:col-span-2">
                <span className="text-[11px] text-[#858B98]">₹</span>
                <input
                  type="number"
                  min={0}
                  value={z.deliveryFee}
                  onChange={(e) => setZones(zones.map((x) => (x.pincode === z.pincode ? { ...x, deliveryFee: Number(e.target.value) } : x)))}
                  className="h-8 w-full rounded-lg border border-[#E9EAE7] bg-white px-2 text-[12px] tabular-nums"
                />
              </div>
              <input
                value={z.cutoff}
                onChange={(e) => setZones(zones.map((x) => (x.pincode === z.pincode ? { ...x, cutoff: e.target.value } : x)))}
                placeholder="6:30 PM"
                className="h-8 rounded-lg border border-[#E9EAE7] bg-white px-2.5 text-[12px] md:col-span-2"
              />
              <button
                type="button"
                disabled={savingZone === z.pincode}
                onClick={async () => {
                  setSavingZone(z.pincode);
                  const r = await adminApi.updateZone(z.pincode, { sameDay: z.sameDay, deliveryFee: z.deliveryFee, cutoff: z.cutoff });
                  setSavingZone(null);
                  if (r.ok) {
                    onToast(`Zone ${z.pincode} updated live!`);
                    await onChanged();
                  }
                }}
                className="h-8 rounded-lg bg-[#243B73] px-3 text-[11px] font-semibold text-white hover:bg-[#1b2e5a] disabled:opacity-60 md:col-span-2"
              >
                {savingZone === z.pincode ? 'Saving…' : 'Save Zone'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live Production Integrations Status */}
      {integrations && (
        <div className="rounded-2xl border border-[#E9EAE7] bg-white p-6 text-[12.5px]">
          <h2 className="flex items-center gap-2 text-[18px] font-semibold text-[#192238]">
            <ShieldCheck className="h-4 w-4 text-[#5C9D83]" /> Production Integrations Status
          </h2>
          <p className="mt-0.5 text-[12px] text-[#858B98]">Live configuration check from server environment (keys never exposed).</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                name: 'MongoDB Atlas',
                ok: integrations.database.mode === 'mongodb-atlas',
                detail: integrations.database.mode === 'mongodb-atlas' ? `Connected · ${integrations.database.dbName}` : `Fallback active (${integrations.database.mode})`,
                hint: 'Whitelist current IP in Atlas Network Access',
              },
              {
                name: 'Razorpay Payments',
                ok: integrations.razorpay.configured,
                detail: `Mode: ${integrations.razorpay.mode.toUpperCase()}`,
                hint: 'Switch to rzp_live_ keys for production',
              },
              {
                name: 'Razorpay Webhook',
                ok: integrations.razorpayWebhook.configured,
                detail: integrations.razorpayWebhook.configured ? 'HMAC-SHA256 Ready' : 'Not configured yet',
                hint: 'Set RAZORPAY_WEBHOOK_SECRET in .env',
              },
              {
                name: 'Media Uploads',
                ok: true,
                detail: integrations.cloudinary.configured ? 'Cloudinary CDN Active' : 'Local /public/uploads Active',
                hint: 'Add CLOUDINARY_* keys for CDN storage',
              },
              {
                name: 'Email Notifications',
                ok: integrations.email.configured,
                detail: integrations.email.configured ? 'Resend Email Active' : 'In-App Notifications Only',
                hint: 'Add RESEND_API_KEY in .env for emails',
              },
              {
                name: 'Clerk Webhook (Svix)',
                ok: integrations.clerkWebhook.configured,
                detail: integrations.clerkWebhook.configured ? 'Svix Verified' : 'Manual API Sync Active',
                hint: 'Add CLERK_WEBHOOK_SECRET in .env',
              },
            ].map((item) => (
              <div key={item.name} className="rounded-xl border border-[#E9EAE7] bg-[#F5F5F0]/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#192238]">{item.name}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.ok ? 'bg-[#EDF6F2] text-[#35725B]' : 'bg-[#FEF5E9] text-[#A86512]'}`}>
                    {item.ok ? 'Active' : 'Pending'}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] font-medium text-[#192238]/85">{item.detail}</p>
                <p className="mt-1 text-[10.5px] text-[#858B98]">{item.hint}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
