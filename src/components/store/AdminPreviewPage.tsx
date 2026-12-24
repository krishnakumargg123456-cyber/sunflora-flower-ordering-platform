import { useState } from 'react';
import { ArrowLeft, RotateCcw, Store } from 'lucide-react';
import type { CityConfig, StoreProduct } from '../../data/storeData';

interface AdminPreviewPageProps {
  open: boolean;
  activeCity: CityConfig;
  products: StoreProduct[];
  onClose: () => void;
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
  activeCity,
  products,
  onClose,
  onUpdateProduct,
  onToggleZoneSameDay,
  onUpdateAnnouncement,
  onResetDefaults,
}: AdminPreviewPageProps) {
  const [tab, setTab] = useState<'products' | 'zones' | 'announcements'>('products');
  const [announcementDraft, setAnnouncementDraft] = useState(
    activeCity.announcements[0] ?? ''
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Admin Preview"
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#FFF5F7] text-[#2D141C]"
    >
      <header className="border-b border-[#8C1D40]/14 bg-[#FCE4EA]/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#8C1D40] hover:text-[#B42E57]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Storefront</span>
            </button>
            <span className="h-4 w-px bg-[#8C1D40]/20" />
            <span className="font-editorial text-xl text-[#8C1D40]">
              Studio <span className="italic text-[#B42E57]">Admin</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 border border-[#8C1D40]/25 px-3 py-1.5 text-[11px] font-medium text-[#8C1D40] hover:border-[#8C1D40]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#B42E57] uppercase">
            Demo Preview Console · Local Storage Only (Ready for Database Backend)
          </p>
          <h1 className="font-editorial mt-1.5 text-3xl font-normal text-[#8C1D40]">
            Manage Catalogue &amp; {activeCity.name} Zones
          </h1>
          <p className="mt-1 text-xs text-[#2D141C]/65">
            Changes update the storefront and Flower Menu immediately inside this browser.
            Production auth, sellers, and MongoDB/SQL persistence connect on backend launch.
          </p>

          <div className="mt-6 flex gap-6 border-b border-[#8C1D40]/14 text-xs font-semibold uppercase tracking-[0.08em]">
            {(
              [
                ['products', `Products (${products.length})`],
                ['zones', `Delivery Zones (${activeCity.deliveryZones.length})`],
                ['announcements', 'Announcements'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`border-b-2 pb-2.5 transition-colors ${
                  tab === k
                    ? 'border-[#8C1D40] text-[#8C1D40]'
                    : 'border-transparent text-[#2D141C]/55 hover:text-[#8C1D40]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'products' && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#8C1D40]/18 text-[10px] uppercase tracking-[0.12em] text-[#8C1D40]/70">
                    <th className="py-2.5 pr-4">Item</th>
                    <th className="py-2.5 px-3">Price (₹)</th>
                    <th className="py-2.5 px-3">Original (₹)</th>
                    <th className="py-2.5 px-3">In Stock</th>
                    <th className="py-2.5 px-3">Same-Day</th>
                    <th className="py-2.5 pl-3">Seasonal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8C1D40]/10">
                  {products.map((p) => {
                    const avail = p.cityAvailability[activeCity.id];
                    return (
                      <tr key={p.id}>
                        <td className="py-3 pr-4">
                          <p className="font-editorial text-base text-[#8C1D40]">{p.name}</p>
                          <p className="text-[11px] text-[#2D141C]/55">{p.sourceLabel}</p>
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="number"
                            min={99}
                            value={p.price}
                            onChange={(e) =>
                              onUpdateProduct(p.id, {
                                price: Math.max(99, Number(e.target.value) || p.price),
                              })
                            }
                            className="h-8 w-20 border border-[#8C1D40]/20 bg-white/70 px-2 tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="number"
                            min={0}
                            value={p.mrp ?? ''}
                            onChange={(e) =>
                              onUpdateProduct(p.id, {
                                mrp: Number(e.target.value) > 0 ? Number(e.target.value) : undefined,
                              })
                            }
                            className="h-8 w-20 border border-[#8C1D40]/20 bg-white/70 px-2 tabular-nums"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProduct(p.id, {
                                available: !(avail?.available ?? false),
                              })
                            }
                            className={`px-2.5 py-1 text-[10px] font-semibold uppercase ${
                              avail?.available
                                ? 'bg-[#8C1D40] text-[#FFF5F7]'
                                : 'border border-[#8C1D40]/25 text-[#2D141C]/60'
                            }`}
                          >
                            {avail?.available ? 'Active' : 'Hidden'}
                          </button>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProduct(p.id, {
                                sameDayEligible: !(avail?.sameDayEligible ?? false),
                              })
                            }
                            className={`px-2.5 py-1 text-[10px] font-semibold uppercase ${
                              avail?.sameDayEligible
                                ? 'bg-[#8C1D40]/15 text-[#8C1D40]'
                                : 'border border-[#8C1D40]/20 text-[#2D141C]/55'
                            }`}
                          >
                            {avail?.sameDayEligible ? 'Yes' : 'Next-Day'}
                          </button>
                        </td>
                        <td className="py-3 pl-3">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProduct(p.id, { isSeasonal: !p.isSeasonal })
                            }
                            className={`px-2.5 py-1 text-[10px] font-semibold uppercase ${
                              p.isSeasonal
                                ? 'bg-[#B42E57] text-[#FFF5F7]'
                                : 'border border-[#8C1D40]/20 text-[#2D141C]/55'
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
          )}

          {tab === 'zones' && (
            <div className="mt-6 space-y-6">
              <div className="divide-y divide-[#8C1D40]/12 border-y border-[#8C1D40]/12">
                {activeCity.deliveryZones.map((zone) => (
                  <div
                    key={zone.pincode}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#8C1D40] tabular-nums">
                        {zone.pincode} — {zone.area}
                      </p>
                      <p className="text-[11px] text-[#2D141C]/60">{zone.operationalNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleZoneSameDay(zone.pincode)}
                      className={`px-3.5 py-1.5 text-[11px] font-semibold uppercase ${
                        zone.sameDay
                          ? 'bg-[#8C1D40] text-[#FFF5F7]'
                          : 'border border-[#8C1D40]/25 text-[#2D141C]/70'
                      }`}
                    >
                      {zone.sameDay ? 'Same-Day On' : 'Next-Day Only'}
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8C1D40]">
                  <Store className="h-3.5 w-3.5" /> Registered Local Partner Profiles (Demo)
                </p>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeCity.sellers.map((s) => (
                    <div
                      key={s.id}
                      className="border border-[#8C1D40]/12 bg-[#FCE4EA]/35 p-3 text-xs"
                    >
                      <p className="font-editorial text-lg text-[#8C1D40]">{s.name}</p>
                      <p className="text-[11px] text-[#2D141C]/65">
                        {s.area} · {s.pincode} · {s.specialty}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'announcements' && (
            <div className="mt-6 max-w-xl space-y-3 text-xs">
              <label htmlFor="admin-announcement" className="block font-semibold text-[#8C1D40]">
                Primary Announcement Text
              </label>
              <input
                id="admin-announcement"
                type="text"
                value={announcementDraft}
                onChange={(e) => setAnnouncementDraft(e.target.value)}
                className="h-10 w-full border border-[#8C1D40]/25 bg-white/75 px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => onUpdateAnnouncement(announcementDraft.trim())}
                className="bg-[#8C1D40] px-5 py-2 text-xs font-semibold text-[#FFF5F7] uppercase tracking-[0.06em]"
              >
                Save Announcement
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
