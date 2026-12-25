import {
  ArrowRight,
  Check,
  Flower2,
  Heart,
  MapPin,
  PackageCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type {
  CityConfig,
  DemoOrderRecord,
  StoreProduct,
} from '../../data/storeData';
import { ORDER_STAGES } from '../../data/storeData';
import { GiftFinderModal } from './GiftFinderModal';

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
              Place a preview order from the Flower Shop to inspect the 7-stage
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
              <span>Browse Flower Shop</span>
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
          <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#4E0F24]/85">
            <div className="overflow-hidden rounded-2xl border border-[#C89D7C]/35 bg-white p-1.5 shadow-sm">
              <img
                src="/src/assets/images/sunflora_florist_arranging_1798115306155.jpg"
                alt="Florist hands arranging fresh garden roses and chamomile in SUNFLORA Mathura studio"
                className="aspect-[16/9] w-full rounded-xl object-cover"
              />
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                Our Story · {activeCity.name}, {activeCity.state}
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-normal text-[#3A0A1A]">
                Flowers, Gifts &amp; <span className="italic text-[#8C1D40]">Happiness.</span>
              </h2>
            </div>

            <p>
              SUNFLORA began with a quiet promise in{' '}
              <strong>
                {activeCity.name}, {activeCity.state}
              </strong>
              : flowers should never feel rushed, wrapped in loud plastic, or disconnected
              from the emotion behind them.
            </p>
            <p>
              Every morning at 5 AM, we condition fresh roses, sunflowers, peonies, sacred
              lotus, lilies, and seasonal stems from our studio and trusted Braj partner
              florists — tying each bunch in breathable cotton-linen paper, satin ribbon,
              and a complimentary handwritten note card.
            </p>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              {[
                { icon: Sun, title: '5 AM Cut', note: 'Morning fresh' },
                { icon: Flower2, title: 'Linen Wrap', note: 'No plastic' },
                { icon: Heart, title: 'Free Card', note: 'Handwritten' },
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.title}
                    className="rounded-xl border border-[#C89D7C]/30 bg-white p-3"
                  >
                    <Icon className="mx-auto h-4 w-4 text-[#8C1D40]" />
                    <p className="mt-1.5 text-xs font-semibold text-[#3A0A1A]">{p.title}</p>
                    <p className="text-[10px] text-[#6B4350]">{p.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#C89D7C]/30 bg-white/80 p-3.5 text-[11.5px] text-[#6B4350]">
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#9E6B4F]" />
              Our hybrid local studio architecture connects neighbourhood florists across{' '}
              {activeCity.name} today and scales thoughtfully to more cities across India.
            </div>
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
