import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  PackageCheck,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CityConfig,
  DemoOrderRecord,
  StoreProduct,
} from '../../data/storeData';
import { ORDER_STAGES } from '../../data/storeData';

interface GiftAssistantModalProps {
  open: boolean;
  products: StoreProduct[];
  activeCity: CityConfig;
  onClose: () => void;
  onSelectProduct: (p: StoreProduct) => void;
  onQuickAdd: (p: StoreProduct) => void;
}

const RELATIONSHIPS = ['Partner', 'Friend', 'Parents', 'Colleague', 'Self'];
const ASSISTANT_OCCASIONS = [
  'Birthday',
  'Anniversary',
  'Thank You',
  'Congratulations',
  'Get Well Soon',
  'Just Because',
];
const BUDGETS = [
  { id: 'under-700', label: 'Under ₹700', max: 700 },
  { id: 'under-1100', label: 'Under ₹1,100', max: 1100 },
  { id: 'any', label: 'Any Budget', max: 99999 },
];
const COLOR_OPTIONS = [
  { id: 'any', label: 'Any Colour' },
  { id: 'red-pink', label: 'Red & Blush' },
  { id: 'yellow', label: 'Golden Yellow' },
  { id: 'white', label: 'White & Soft' },
  { id: 'lavender-blue', label: 'Lavender & Blue' },
];
const GIFT_TYPES = [
  { id: 'any', label: 'Any Gift' },
  { id: 'flowers', label: 'Bouquets' },
  { id: 'gifts', label: 'Chocolates & Plush' },
  { id: 'combos', label: 'Combos & Hampers' },
  { id: 'plants', label: 'Vases & Plants' },
];

export function GiftAssistantModal({
  open,
  products,
  activeCity,
  onClose,
  onSelectProduct,
  onQuickAdd,
}: GiftAssistantModalProps) {
  const [occasion, setOccasion] = useState('Birthday');
  const [relation, setRelation] = useState('Partner');
  const [budgetId, setBudgetId] = useState('any');
  const [colorId, setColorId] = useState('any');
  const [giftType, setGiftType] = useState('any');

  const recommendations = useMemo(() => {
    const budget = BUDGETS.find((b) => b.id === budgetId)?.max ?? 99999;
    const strict = products.filter((p) => {
      const okBudget = p.price <= budget;
      const okOcc =
        p.occasions.includes(occasion) ||
        (occasion === 'Just Because' && p.category === 'flowers');
      const okColor =
        colorId === 'any' || (p.colors?.includes(colorId as 'red-pink' | 'yellow' | 'white' | 'lavender-blue') ?? false);
      const okType = giftType === 'any' || p.category === giftType;
      return okBudget && okOcc && okColor && okType;
    });
    if (strict.length > 0) return strict.slice(0, 4);
    const relaxed = products.filter(
      (p) => p.price <= budget && (giftType === 'any' || p.category === giftType)
    );
    return (relaxed.length > 0 ? relaxed : products.filter((p) => p.price <= budget)).slice(
      0,
      4
    );
  }, [products, occasion, budgetId, colorId, giftType]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Smart Gift Finder"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#8C1D40]/45 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto bg-[#FFF5F7] p-6 text-[#2D141C] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#8C1D40]/14 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#B42E57] uppercase">
              <Sparkles className="h-3.5 w-3.5" /> Gift Finder · {activeCity.name}
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal text-[#8C1D40]">
              Find the right <span className="italic text-[#B42E57]">surprise.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Gift Finder"
            className="flex h-9 w-9 items-center justify-center border border-[#8C1D40]/20 text-[#8C1D40]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C1D40]/70 uppercase">
              1. Occasion
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ASSISTANT_OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-3.5 py-1.5 text-xs transition-colors ${
                    occasion === occ
                      ? 'bg-[#8C1D40] font-medium text-[#FFF5F7]'
                      : 'border border-[#8C1D40]/18 text-[#2D141C] hover:border-[#8C1D40]'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C1D40]/70 uppercase">
                2. Recipient
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RELATIONSHIPS.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setRelation(rel)}
                    className={`px-3 py-1 text-xs transition-colors ${
                      relation === rel
                        ? 'bg-[#8C1D40] font-medium text-[#FFF5F7]'
                        : 'border border-[#8C1D40]/18 text-[#2D141C] hover:border-[#8C1D40]'
                    }`}
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C1D40]/70 uppercase">
                3. Budget
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BUDGETS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudgetId(b.id)}
                    className={`px-3 py-1 text-xs transition-colors ${
                      budgetId === b.id
                        ? 'bg-[#8C1D40] font-medium text-[#FFF5F7]'
                        : 'border border-[#8C1D40]/18 text-[#2D141C] hover:border-[#8C1D40]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C1D40]/70 uppercase">
                4. Preferred Colours
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    className={`px-3 py-1 text-xs transition-colors ${
                      colorId === c.id
                        ? 'bg-[#B42E57] font-medium text-[#FFF5F7]'
                        : 'border border-[#8C1D40]/18 text-[#2D141C] hover:border-[#8C1D40]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C1D40]/70 uppercase">
                5. Gift Type
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GIFT_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGiftType(t.id)}
                    className={`px-3 py-1 text-xs transition-colors ${
                      giftType === t.id
                        ? 'bg-[#8C1D40] font-medium text-[#FFF5F7]'
                        : 'border border-[#8C1D40]/18 text-[#2D141C] hover:border-[#8C1D40]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-[#8C1D40]/12 pt-5">
          <p className="text-xs text-[#2D141C]/70">
            Matching catalogue suggestions for{' '}
            <strong className="text-[#8C1D40]">{relation}</strong> ·{' '}
            <strong className="text-[#8C1D40]">{occasion}</strong>
          </p>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {recommendations.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 border border-[#8C1D40]/12 bg-[#FCE4EA]/35 p-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(item);
                  }}
                  className="h-20 w-20 shrink-0 overflow-hidden bg-[#FCE4EA]/70"
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className={`h-full w-full ${
                      item.blendMultiply
                        ? 'object-contain p-1 mix-blend-multiply'
                        : 'object-cover'
                    }`}
                  />
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(item);
                    }}
                    className="font-editorial truncate text-left text-base text-[#8C1D40] hover:text-[#B42E57]"
                  >
                    {item.name}
                  </button>
                  <p className="text-[11px] text-[#2D141C]/60">{item.sizeLabel}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-xs font-semibold tabular-nums">₹{item.price}</span>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(item)}
                      className="inline-flex h-7 items-center gap-1 bg-[#8C1D40] px-3 text-[10px] font-semibold text-[#FFF5F7] uppercase hover:bg-[#4E0F24]"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface OrderTrackerModalProps {
  open: boolean;
  orders: DemoOrderRecord[];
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
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Track Order"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4E0F24]/50 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#FFF5F7] p-6 text-[#4E0F24] shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#4E0F24]/12 pb-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8C1D40] uppercase">
              Preview Tracking · Local Demo Orders
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-normal text-[#4E0F24]">
              Track your <span className="italic text-[#8C1D40]">order.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tracker"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4E0F24]/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="py-12 text-center">
            <PackageCheck className="mx-auto h-9 w-9 stroke-[1.4] text-[#8C1D40]" />
            <p className="font-editorial mt-3 text-xl text-[#4E0F24]">
              No demo orders placed yet
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs text-[#4E0F24]/65">
              Place a preview order from the Flower Menu to inspect the 7-stage
              delivery timeline. Real backend tracking activates at launch.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMenu();
              }}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#4E0F24] px-6 text-xs font-semibold text-[#FFFFFF] hover:bg-[#8C1D40]"
            >
              <span>Browse Flower Menu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                className="rounded-xl border border-[#4E0F24]/12 bg-[#FFFFFF] p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold tabular-nums text-[#4E0F24]">
                      {ord.orderId}
                    </p>
                    <p className="text-[11px] text-[#4E0F24]/65">
                      For {ord.recipientName} · {ord.deliveryDate} ({ord.deliverySlot})
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#8C1D40]">
                    ₹{ord.total}
                  </span>
                </div>

                <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#4E0F24]/70">
                  <MapPin className="h-3 w-3 text-[#8C1D40]" />
                  {ord.area}, {ord.city} ({ord.pincode})
                </p>

                <ol className="mt-4 space-y-2 border-l border-[#4E0F24]/15 pl-4">
                  {ORDER_STAGES.map((stage, idx) => {
                    const done = idx <= ord.stageIndex;
                    return (
                      <li
                        key={stage}
                        className={`relative flex items-center gap-2 text-xs ${
                          done ? 'font-medium text-[#4E0F24]' : 'text-[#4E0F24]/40'
                        }`}
                      >
                        <span
                          className={`absolute -left-[21px] flex h-2.5 w-2.5 items-center justify-center rounded-full ${
                            done ? 'bg-[#8C1D40]' : 'bg-[#4E0F24]/20'
                          }`}
                        >
                          {done && <Check className="h-2 w-2 text-[#FFFFFF]" />}
                        </span>
                        {stage}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
            <p className="text-[11px] text-[#4E0F24]/55">
              Demo preview only — live courier updates and {activeCity.supportEmail} notifications
              connect with backend APIs.
            </p>
          </div>
        )}
      </div>
    </div>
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
  if (!tab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4E0F24]/50 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#FFF5F7] p-6 text-[#4E0F24] shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#4E0F24]/12 pb-3">
          <div className="flex gap-4 text-xs">
            {(
              [
                ['about', 'About'],
                ['contact', 'Contact'],
                ['policies', 'Policies'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => onChangeTab(k)}
                className={`pb-1 transition-colors ${
                  tab === k
                    ? 'border-b border-[#8C1D40] font-semibold text-[#8C1D40]'
                    : 'text-[#4E0F24]/65 hover:text-[#4E0F24]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close info dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {tab === 'about' && (
          <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#4E0F24]/80">
            <h2 className="font-editorial text-2xl font-normal text-[#4E0F24]">
              Flowers, Gifts &amp; <span className="italic text-[#8C1D40]">Happiness.</span>
            </h2>
            <p>
              SUNFLORA brings fresh blooms, curated keepsake gifts and local
              florist craftsmanship together — launching initially in{' '}
              <strong>
                {activeCity.name}, {activeCity.state}
              </strong>
              .
            </p>
            <p>
              Our hybrid model combines SUNFLORA Studio signatures with
              trusted neighbourhood florists and gift shops, with a scalable
              city architecture ready for expansion across India.
            </p>
          </div>
        )}

        {tab === 'contact' && (
          <div className="mt-5 space-y-3 text-sm text-[#4E0F24]/80">
            <h2 className="font-editorial text-2xl font-normal text-[#4E0F24]">
              Customer <span className="italic text-[#8C1D40]">Support</span>
            </h2>
            <p className="text-xs">
              Email: <strong className="text-[#4E0F24]">{activeCity.supportEmail}</strong>
            </p>
            <p className="text-xs">
              Hours: <strong className="text-[#4E0F24]">{activeCity.supportHours}</strong>
            </p>
            <p className="text-xs">
              Launch Hub: {activeCity.name}, {activeCity.state}, {activeCity.country}
            </p>
            <p className="pt-2 text-[11px] text-[#4E0F24]/60">
              Interested in becoming a local florist or gift partner in{' '}
              {activeCity.name}? Partner onboarding connects through the seller
              dashboard in the next backend phase.
            </p>
          </div>
        )}

        {tab === 'policies' && (
          <div className="mt-5 space-y-4 text-xs leading-relaxed text-[#4E0F24]/80">
            <div>
              <h3 className="font-semibold text-[#4E0F24]">Shipping &amp; Same-Day Policy</h3>
              <p className="mt-1">
                Same-day dispatch applies only to eligible PIN zones before
                daily cut-off times and depends on daily flower stock.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#4E0F24]">Seasonal Substitution</h3>
              <p className="mt-1">
                Fresh stems vary by season. Unavailable blooms may be paired
                with equal or higher value stems matching your chosen colour mood.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#4E0F24]">Privacy, Cancellation &amp; Refunds</h3>
              <p className="mt-1">
                Orders can be modified prior to preparation. Full privacy,
                terms, and verified Razorpay refund workflows apply once live
                checkout is connected.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
