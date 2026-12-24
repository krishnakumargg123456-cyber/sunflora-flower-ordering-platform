import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarHeart,
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuthContext } from '../../auth/AuthContext';
import type {
  AccountTab,
  AuthRoute,
  CommunicationPrefs,
  GiftReminder,
  SavedAddress,
  UserRole,
} from '../../auth/types';
import {
  addressSchema,
  maskEmail,
  passwordSchema,
  profileUpdateSchema,
  reminderSchema,
} from '../../auth/validation';
import { lookupPinAcrossCities } from '../../data/cities';
import {
  APPROVED_LOGO_SRC,
  ORDER_STAGES,
  type CityConfig,
  type DemoOrderRecord,
  type StoreProduct,
} from '../../data/storeData';
import { AuthPetalsCanvas, BotanicalRoseSprig } from './AuthLayout';
import {
  AuthButton,
  AuthInput,
  FormError,
  FormSuccess,
  PasswordInput,
  PasswordStrength,
} from './AuthPrimitives';

const ACCOUNT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Customer',
  seller: 'Partner Florist',
  delivery_partner: 'Delivery Partner',
  admin: 'Studio Admin',
};

const NAV_ITEMS: { id: AccountTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'track', label: 'Track Orders', icon: Truck },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'profile', label: 'My Profile', icon: UserIcon },
  { id: 'reminders', label: 'Gift Reminders', icon: CalendarHeart },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

type OrderFilter = 'all' | 'processing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export function AccountSidebar({
  activeTab,
  onChangeTab,
  onSignOut,
  orderCount,
  wishlistCount,
  addressCount,
  reminderCount,
}: {
  activeTab: AccountTab;
  onChangeTab: (tab: AccountTab) => void;
  onSignOut: () => void;
  orderCount: number;
  wishlistCount: number;
  addressCount: number;
  reminderCount: number;
}) {
  const badgeFor = (id: AccountTab): number | null => {
    if (id === 'orders' && orderCount > 0) return orderCount;
    if (id === 'wishlist' && wishlistCount > 0) return wishlistCount;
    if (id === 'addresses' && addressCount > 0) return addressCount;
    if (id === 'reminders' && reminderCount > 0) return reminderCount;
    return null;
  };

  return (
    <nav aria-label="Account navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        const badge = badgeFor(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeTab(item.id)}
            className={`group flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[13px] font-medium transition-all ${
              active
                ? 'bg-[#8C1D40] text-white shadow-[0_10px_24px_-16px_rgba(140,29,64,0.8)]'
                : 'text-[#2D141C] hover:bg-[#FCE4EA]/65 hover:text-[#8C1D40]'
            }`}
          >
            <span className="flex items-center gap-3 whitespace-nowrap">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-[#FCE4EA]' : 'text-[#8C1D40]/75 group-hover:text-[#8C1D40]'
                }`}
                strokeWidth={1.75}
              />
              <span>{item.label}</span>
            </span>
            {badge !== null && (
              <span
                className={`tabular-nums text-[11px] font-semibold ${
                  active ? 'text-[#FCE4EA]' : 'text-[#8C1D40]'
                }`}
              >
                {badge}
              </span>
            )}
          </button>
        );
      })}

      <div className="mt-4 border-t border-[#8C1D40]/14 pt-4">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] font-medium text-[#6B4350] transition-colors hover:bg-[#FCE4EA]/65 hover:text-[#8C1D40]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  );
}

export function AccountOverviewCard({
  label,
  value,
  hint,
  icon,
  onClick,
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: ReactNode;
  onClick?: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={onClick ? { y: -2 } : undefined}
      transition={{ duration: 0.2 }}
      className="group flex w-full flex-col justify-between border border-[#8C1D40]/16 bg-white p-5 text-left transition-colors hover:border-[#8C1D40]/45"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#6B4350] uppercase">
          {label}
        </p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#FFF5F7] text-[#8C1D40] transition-colors group-hover:bg-[#FCE4EA]">
          {icon}
        </span>
      </div>
      <div className="mt-4">
        <p className="font-editorial tabular-nums text-[34px] leading-none text-[#2D141C]">
          {value}
        </p>
        <p className="mt-1.5 text-[12px] text-[#6B4350]">{hint}</p>
      </div>
    </motion.button>
  );
}

export function AddressForm({
  initialValue,
  defaultCityName,
  defaultStateName,
  cities,
  onSave,
  onCancel,
}: {
  initialValue?: SavedAddress | null;
  defaultCityName: string;
  defaultStateName: string;
  cities: CityConfig[];
  onSave: (addr: Omit<SavedAddress, 'id'>) => void;
  onCancel: () => void;
}) {
  const [fullName, setFullName] = useState(initialValue?.fullName ?? '');
  const [mobile, setMobile] = useState(initialValue?.mobile.replace(/^\+?91\s*/, '') ?? '');
  const [pincode, setPincode] = useState(initialValue?.pincode ?? '');
  const [flat, setFlat] = useState(initialValue?.flat ?? '');
  const [street, setStreet] = useState(initialValue?.street ?? '');
  const [landmark, setLandmark] = useState(initialValue?.landmark ?? '');
  const [city, setCity] = useState(initialValue?.city ?? defaultCityName);
  const [state, setState] = useState(initialValue?.state ?? defaultStateName);
  const [type, setType] = useState<SavedAddress['type']>(initialValue?.type ?? 'Home');
  const [isDefault, setIsDefault] = useState(initialValue?.isDefault ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pinLookup = useMemo(() => {
    if (!/^\d{6}$/.test(pincode.trim())) return null;
    return lookupPinAcrossCities(pincode.trim(), cities);
  }, [pincode, cities]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = addressSchema.safeParse({
      fullName,
      mobile,
      pincode,
      flat,
      street,
      landmark,
      city,
      state,
      type,
      isDefault,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSave({
      fullName: parsed.data.fullName,
      mobile: `+91 ${parsed.data.mobile}`,
      pincode: parsed.data.pincode,
      flat: parsed.data.flat,
      street: parsed.data.street,
      landmark: parsed.data.landmark ?? '',
      city: parsed.data.city,
      state: parsed.data.state,
      type: parsed.data.type,
      isDefault: Boolean(parsed.data.isDefault),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 border border-[#8C1D40]/18 bg-[#FFF5F7]/70 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-[#8C1D40]/12 pb-3">
        <h3 className="font-editorial text-[22px] text-[#2D141C]">
          {initialValue ? 'Edit Delivery Address' : 'Add New Address'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel address form"
          className="inline-flex h-8 w-8 items-center justify-center text-[#6B4350] hover:text-[#8C1D40]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthInput
          id="addr-name"
          label="Recipient Full Name"
          placeholder="Ananya Sharma"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
          required
        />
        <AuthInput
          id="addr-mobile"
          label="Mobile Number"
          prefixText="+91"
          inputMode="numeric"
          placeholder="98765 43210"
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))}
          error={errors.mobile}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <AuthInput
            id="addr-pin"
            label="PIN Code"
            inputMode="numeric"
            placeholder="281001"
            value={pincode}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 6);
              setPincode(cleaned);
              const match = lookupPinAcrossCities(cleaned, cities);
              if (match) {
                setCity(match.city.name);
                setState(match.city.state);
              }
            }}
            error={errors.pincode}
            required
          />
          {/^\d{6}$/.test(pincode) && (
            <p
              className={`text-[11px] font-medium ${
                pinLookup?.zone.sameDay
                  ? 'text-[#8C1D40]'
                  : pinLookup
                    ? 'text-[#6B4350]'
                    : 'text-[#B42E57]'
              }`}
            >
              {pinLookup
                ? pinLookup.zone.sameDay
                  ? `Same-day zone: ${pinLookup.zone.area.split('/')[0].trim()}`
                  : `Next-day slot: ${pinLookup.zone.area.split('/')[0].trim()}`
                : 'Not yet in active delivery zones — delivery confirmed at launch.'}
            </p>
          )}
        </div>
        <AuthInput
          id="addr-city"
          label="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          error={errors.city}
          required
        />
        <AuthInput
          id="addr-state"
          label="State"
          value={state}
          onChange={(e) => setState(e.target.value)}
          error={errors.state}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthInput
          id="addr-flat"
          label="House / Flat / Building"
          placeholder="Flat 2B, Rose Enclave"
          value={flat}
          onChange={(e) => setFlat(e.target.value)}
          error={errors.flat}
          required
        />
        <AuthInput
          id="addr-street"
          label="Street / Area / Locality"
          placeholder="Krishna Nagar"
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          error={errors.street}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthInput
          id="addr-landmark"
          label="Landmark"
          hint="Optional"
          placeholder="Near Dampier Nagar Park"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
        />
        <div className="space-y-1.5">
          <span className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]">
            Address Type
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['Home', 'Work', 'Other'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setType(opt)}
                className={`h-12 border text-[12.5px] font-medium transition-colors ${
                  type === opt
                    ? 'border-[#8C1D40] bg-[#8C1D40] text-white'
                    : 'border-[#8C1D40]/20 bg-white text-[#2D141C] hover:border-[#8C1D40]/50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#2D141C]">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
          className="h-4 w-4 accent-[#8C1D40]"
        />
        <span>Set as my default delivery address</span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#4E0F24]"
        >
          <Check className="h-4 w-4" />
          <span>{initialValue ? 'Save Changes' : 'Save Address'}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center border border-[#8C1D40]/22 bg-white px-5 text-[12px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase transition-colors hover:border-[#8C1D40] hover:text-[#8C1D40]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function OrderHistoryCard({
  order,
  cancelled,
  onTrack,
  onReorder,
  onCancelRequest,
  onContactSupport,
}: {
  order: DemoOrderRecord;
  cancelled: boolean;
  onTrack: () => void;
  onReorder: () => void;
  onCancelRequest: () => void;
  onContactSupport: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const firstItem = order.items[0];
  const stageLabel = cancelled
    ? 'Cancelled (Demo)'
    : ORDER_STAGES[Math.min(order.stageIndex, ORDER_STAGES.length - 1)] ?? 'Order Placed';
  const eligibleToCancel = !cancelled && order.stageIndex < 3;

  return (
    <article className="border border-[#8C1D40]/16 bg-white transition-colors hover:border-[#8C1D40]/32">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8C1D40]/12 bg-[#FFF5F7]/75 px-5 py-3 text-[12px]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-semibold tabular-nums text-[#8C1D40]">#{order.orderId}</span>
          <span className="text-[#6B4350]">{order.placedAt}</span>
          <span className="text-[#6B4350]">Payment: Demo Mode</span>
        </div>
        <span
          className={`px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] uppercase ${
            cancelled
              ? 'bg-[#FCE4EA] text-[#6B4350]'
              : order.stageIndex >= ORDER_STAGES.length - 1
                ? 'bg-[#8C1D40] text-white'
                : 'bg-[#FCE4EA] text-[#8C1D40]'
          }`}
        >
          {stageLabel}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {firstItem && (
            <img
              src={firstItem.image}
              alt={firstItem.name}
              className="h-20 w-20 shrink-0 border border-[#8C1D40]/14 object-cover"
            />
          )}
          <div>
            <h4 className="font-editorial text-[20px] leading-snug text-[#2D141C]">
              {firstItem ? firstItem.name : 'SUNFLORA Bouquet Order'}
              {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
            </h4>
            <p className="mt-1 text-[12.5px] text-[#6B4350]">
              For {order.recipientName} · {order.area}, {order.city} ({order.pincode})
            </p>
            <p className="mt-0.5 text-[12px] text-[#6B4350]">
              Slot: {order.deliveryDate} · {order.deliverySlot}
            </p>
          </div>
        </div>

        <div className="flex flex-row items-center justify-between gap-4 border-t border-[#8C1D40]/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-[11px] tracking-[0.12em] text-[#6B4350] uppercase">Order Total</p>
            <p className="font-editorial tabular-nums text-[24px] text-[#8C1D40]">
              ₹{order.total.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-[12px] font-semibold text-[#8C1D40] underline underline-offset-4 hover:text-[#4E0F24]"
          >
            {expanded ? 'Hide Details' : 'View Details'}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#8C1D40]/12 bg-[#FFF5F7]/50"
          >
            <div className="space-y-2 px-5 py-4 text-[12.5px] text-[#2D141C]">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <span>
                    {item.name} × {item.quantity}
                    {item.note ? ` — “${item.note}”` : ''}
                  </span>
                  <span className="tabular-nums font-medium">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              <div className="mt-2 flex items-center justify-between border-t border-[#8C1D40]/12 pt-2 text-[#6B4350]">
                <span>Subtotal ₹{order.subtotal} · Delivery ₹{order.deliveryFee}</span>
                {order.discount > 0 && <span>Saved ₹{order.discount}</span>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-2 border-t border-[#8C1D40]/12 px-5 py-3">
        <button
          type="button"
          onClick={onTrack}
          className="inline-flex h-9 items-center gap-1.5 border border-[#8C1D40]/25 bg-white px-3.5 text-[11.5px] font-semibold text-[#8C1D40] transition-colors hover:bg-[#FCE4EA]"
        >
          <Truck className="h-3.5 w-3.5" />
          <span>Track Order</span>
        </button>
        <button
          type="button"
          onClick={onReorder}
          className="inline-flex h-9 items-center gap-1.5 border border-[#8C1D40]/25 bg-white px-3.5 text-[11.5px] font-semibold text-[#2D141C] transition-colors hover:border-[#8C1D40] hover:text-[#8C1D40]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reorder</span>
        </button>
        <button
          type="button"
          onClick={onContactSupport}
          className="inline-flex h-9 items-center gap-1.5 px-3 text-[11.5px] font-medium text-[#6B4350] hover:text-[#8C1D40]"
        >
          Contact Support
        </button>
        {eligibleToCancel && (
          <button
            type="button"
            onClick={onCancelRequest}
            className="ml-auto inline-flex h-9 items-center gap-1.5 px-3 text-[11.5px] font-medium text-[#B42E57] hover:underline"
          >
            Request Cancellation
          </button>
        )}
      </div>
    </article>
  );
}

interface AccountDashboardProps {
  activeTab: AccountTab;
  onChangeTab: (tab: AccountTab) => void;
  onNavigateAuth: (route: AuthRoute) => void;
  onClose: () => void;
  orders: DemoOrderRecord[];
  wishlistProducts: StoreProduct[];
  activeCity: CityConfig;
  cities: CityConfig[];
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onReorderItems: (items: DemoOrderRecord['items']) => void;
  onOpenBag: () => void;
  onOpenMenu: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
}

export function AccountDashboard({
  activeTab,
  onChangeTab,
  onNavigateAuth,
  onClose,
  orders,
  wishlistProducts,
  activeCity,
  cities,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onReorderItems,
  onOpenBag,
  onOpenMenu,
  onOpenInfo,
}: AccountDashboardProps) {
  const {
    isSignedIn,
    user,
    addresses,
    reminders,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addReminder,
    updateReminder,
    deleteReminder,
    updateProfile,
    updatePassword,
    signOut,
  } = useAuthContext();

  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [cancelledIds, setCancelledIds] = useState<string[]>([]);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Address CRUD UI state
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null | 'new'>(null);

  // Profile form state
  const [profileName, setProfileName] = useState(user?.fullName ?? '');
  const [profileMobile, setProfileMobile] = useState(user?.phone.replace(/^\+?91\s*/, '') ?? '');
  const [profileDob, setProfileDob] = useState(user?.dateOfBirth ?? '');
  const [prefs, setPrefs] = useState<CommunicationPrefs>(
    user?.prefs ?? { orderUpdates: true, seasonalOffers: true, giftReminders: false }
  );
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileStatus, setProfileStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  // Reminder CRUD UI state
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [remTitle, setRemTitle] = useState('');
  const [remOccasion, setRemOccasion] = useState<GiftReminder['occasion']>('Birthday');
  const [remDate, setRemDate] = useState('');
  const [remRecipient, setRemRecipient] = useState('');
  const [remNotes, setRemNotes] = useState('');
  const [remChannel, setRemChannel] = useState<GiftReminder['channel']>('Email');
  const [remErrors, setRemErrors] = useState<Record<string, string>>({});

  // Security password change state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passStatus, setPassStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [passSaving, setPassSaving] = useState(false);

  const flashBanner = (msg: string) => {
    setActionBanner(msg);
    window.setTimeout(() => setActionBanner(null), 3200);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const isCancelled = cancelledIds.includes(ord.orderId);
      if (orderFilter === 'all') return true;
      if (orderFilter === 'cancelled') return isCancelled;
      if (isCancelled) return false;
      if (orderFilter === 'delivered') return ord.stageIndex >= ORDER_STAGES.length - 1;
      if (orderFilter === 'out_for_delivery') return ord.stageIndex === ORDER_STAGES.length - 2;
      return ord.stageIndex < ORDER_STAGES.length - 2;
    });
  }, [orders, orderFilter, cancelledIds]);

  const activeOrderCount = useMemo(
    () =>
      orders.filter(
        (o) => !cancelledIds.includes(o.orderId) && o.stageIndex < ORDER_STAGES.length - 1
      ).length,
    [orders, cancelledIds]
  );

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileStatus(null);
    const parsed = profileUpdateSchema.safeParse({
      fullName: profileName,
      mobile: profileMobile,
      dateOfBirth: profileDob,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !next[key]) next[key] = issue.message;
      }
      setProfileErrors(next);
      return;
    }
    setProfileErrors({});
    setProfileSaving(true);
    const res = await updateProfile({
      fullName: parsed.data.fullName,
      mobile: parsed.data.mobile,
      dateOfBirth: parsed.data.dateOfBirth,
      prefs,
    });
    setProfileSaving(false);
    setProfileStatus({
      ok: res.ok,
      msg: res.message ?? (res.ok ? 'Profile saved.' : 'Could not save profile.'),
    });
  };

  const handleSaveReminder = (e: FormEvent) => {
    e.preventDefault();
    const parsed = reminderSchema.safeParse({
      title: remTitle,
      occasion: remOccasion,
      date: remDate,
      recipientName: remRecipient,
      notes: remNotes,
      channel: remChannel,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !next[key]) next[key] = issue.message;
      }
      setRemErrors(next);
      return;
    }
    setRemErrors({});
    const payload = {
      title: parsed.data.title,
      occasion: parsed.data.occasion,
      date: parsed.data.date,
      recipientName: parsed.data.recipientName,
      notes: parsed.data.notes,
      channel: parsed.data.channel,
    };
    if (editingReminderId) {
      updateReminder(editingReminderId, payload);
      flashBanner('Gift reminder updated.');
    } else {
      addReminder(payload);
      flashBanner('Gift reminder saved to your account.');
    }
    setEditingReminderId(null);
    setShowReminderForm(false);
    setRemTitle('');
    setRemDate('');
    setRemRecipient('');
    setRemNotes('');
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassStatus(null);
    if (!currPass) {
      setPassStatus({ ok: false, msg: 'Please enter your current password.' });
      return;
    }
    const check = passwordSchema.safeParse(newPass);
    if (!check.success) {
      setPassStatus({ ok: false, msg: check.error.issues[0]?.message ?? 'Invalid new password.' });
      return;
    }
    if (newPass !== confirmPass) {
      setPassStatus({ ok: false, msg: 'New passwords do not match.' });
      return;
    }
    setPassSaving(true);
    const res = await updatePassword(currPass, newPass);
    setPassSaving(false);
    setPassStatus({ ok: res.ok, msg: res.message ?? 'Password update complete.' });
    if (res.ok) {
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  // Unauthenticated / unconfigured gate — never fake a signed-in dashboard
  if (!isSignedIn || !user) {
    return (
      <div className="fixed inset-0 z-[70] flex h-screen w-screen items-center justify-center overflow-y-auto bg-gradient-to-br from-[#FFF5F7] via-white to-[#FCE4EA] px-5 py-10">
        <AuthPetalsCanvas density={20} />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: ACCOUNT_EASE }}
          className="relative z-10 w-full max-w-lg border border-[#8C1D40]/18 bg-white/95 p-8 text-center shadow-[0_28px_64px_-32px_rgba(140,29,64,0.3)] backdrop-blur-sm sm:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            className="mx-auto mb-5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B4350] hover:text-[#8C1D40]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Store</span>
          </button>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center bg-[#FCE4EA] text-[#8C1D40]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-editorial text-[32px] leading-tight text-[#2D141C]">
            Your SUNFLORA <span className="italic text-[#8C1D40]">Account</span>
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#6B4350]">
            Sign in to view your orders, wishlist, saved addresses, and gift reminders.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#8C1D40] px-7 text-[12px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#4E0F24]"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('register')}
              className="inline-flex h-12 items-center justify-center whitespace-nowrap border border-[#8C1D40]/25 bg-white px-6 text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase hover:bg-[#FFF5F7]"
            >
              Create Account
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const upcomingReminders = [...reminders].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="fixed inset-0 z-[70] flex h-screen w-screen flex-col overflow-y-auto bg-[#FFF5F7] text-[#2D141C]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#8C1D40]/14 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 whitespace-nowrap text-[12.5px] font-medium text-[#8C1D40] hover:text-[#4E0F24]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Store</span>
          </button>

          <img
            src={APPROVED_LOGO_SRC}
            alt="SUNFLORA"
            className="h-8 w-auto object-contain mix-blend-multiply sm:h-9"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap bg-[#8C1D40] px-3.5 text-[11.5px] font-semibold tracking-[0.08em] text-white uppercase hover:bg-[#4E0F24]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Bag</span>
            </button>
          </div>
        </div>
      </header>

      {/* Greeting Banner with Subtle Drifting Rose Petals */}
      <section className="relative overflow-hidden border-b border-[#8C1D40]/14 bg-gradient-to-r from-[#4E0F24] via-[#6E1633] to-[#8C1D40] text-white">
        <div className="absolute inset-0 opacity-65">
          <AuthPetalsCanvas density={18} />
        </div>
        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-9 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-11">
          <div className="flex items-center gap-4">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.fullName}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-[#FCE4EA]/80 object-cover sm:h-16 sm:w-16"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#FCE4EA]/80 bg-white/15 font-editorial text-[24px] text-white sm:h-16 sm:w-16">
                {user.firstName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#FCE4EA] uppercase">
                My Account · {ROLE_LABELS[user.role]}
              </p>
              <h1 className="font-editorial mt-1 text-[28px] leading-tight sm:text-[36px]">
                Welcome back, <span className="italic text-[#FCE4EA]">{user.firstName}.</span>
              </h1>
              <p className="mt-1 text-[13.5px] text-white/85">
                Here’s a little space for all your SUNFLORA moments.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 border border-white/25 bg-white/10 px-3 py-1.5 text-[11.5px] text-[#FCE4EA]">
              {user.emailVerified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Verified Email</span>
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('verify-email')}
                    className="underline underline-offset-2"
                  >
                    Verify Email
                  </button>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex items-center gap-1.5 bg-white px-4 py-1.5 text-[11.5px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase hover:bg-[#FCE4EA]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Shop Blooms</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Tab Strip */}
      <div className="sticky top-16 z-20 overflow-x-auto border-b border-[#8C1D40]/14 bg-white lg:hidden">
        <div className="flex min-w-max gap-1 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-[12px] font-medium transition-colors ${
                  active ? 'bg-[#8C1D40] text-white' : 'text-[#2D141C] hover:bg-[#FFF5F7]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-[12px] font-medium text-[#6B4350]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-8 lg:grid-cols-12 lg:py-10">
        <BotanicalRoseSprig className="pointer-events-none absolute -right-12 top-0 hidden h-56 w-56 opacity-40 lg:block" />

        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 border border-[#8C1D40]/16 bg-white p-4 shadow-[0_18px_40px_-30px_rgba(140,29,64,0.3)]">
            <AccountSidebar
              activeTab={activeTab}
              onChangeTab={onChangeTab}
              onSignOut={handleSignOut}
              orderCount={orders.length}
              wishlistCount={wishlistProducts.length}
              addressCount={addresses.length}
              reminderCount={reminders.length}
            />
          </div>
        </aside>

        {/* Active Panel */}
        <main className="relative z-10 min-w-0 lg:col-span-9">
          <AnimatePresence>
            {actionBanner && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5"
              >
                <FormSuccess message={actionBanner} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: ACCOUNT_EASE }}
              className="space-y-6"
            >
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    <AccountOverviewCard
                      label="Total Orders"
                      value={orders.length}
                      hint="Demo preview orders"
                      icon={<Package className="h-4 w-4" />}
                      onClick={() => onChangeTab('orders')}
                    />
                    <AccountOverviewCard
                      label="Active Orders"
                      value={activeOrderCount}
                      hint="In progress right now"
                      icon={<Truck className="h-4 w-4" />}
                      onClick={() => onChangeTab('track')}
                    />
                    <AccountOverviewCard
                      label="Wishlist Items"
                      value={wishlistProducts.length}
                      hint="Saved blooms & gifts"
                      icon={<Heart className="h-4 w-4" />}
                      onClick={() => onChangeTab('wishlist')}
                    />
                    <AccountOverviewCard
                      label="Saved Addresses"
                      value={addresses.length}
                      hint="Ready for quick delivery"
                      icon={<MapPin className="h-4 w-4" />}
                      onClick={() => onChangeTab('addresses')}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="border border-[#8C1D40]/16 bg-white p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="font-editorial text-[24px] text-[#2D141C]">Quick Actions</h2>
                        <span className="text-[11px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase">
                          Role: {ROLE_LABELS[user.role]}
                        </span>
                      </div>
                      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                          { label: 'View My Orders', tab: 'orders' as AccountTab, icon: Package },
                          { label: 'Manage Addresses', tab: 'addresses' as AccountTab, icon: Home },
                          { label: 'Edit Profile', tab: 'profile' as AccountTab, icon: UserIcon },
                          { label: 'Add Gift Reminder', tab: 'reminders' as AccountTab, icon: CalendarHeart },
                        ].map((q) => {
                          const Icon = q.icon;
                          return (
                            <button
                              key={q.label}
                              type="button"
                              onClick={() => onChangeTab(q.tab)}
                              className="flex items-center justify-between border border-[#8C1D40]/16 bg-[#FFF5F7]/70 px-4 py-3.5 text-left text-[13px] font-medium text-[#2D141C] transition-colors hover:border-[#8C1D40] hover:bg-[#FCE4EA]/70 hover:text-[#8C1D40]"
                            >
                              <span className="inline-flex items-center gap-2.5">
                                <Icon className="h-4 w-4 text-[#8C1D40]" />
                                <span>{q.label}</span>
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#8C1D40]/60" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border border-[#8C1D40]/16 bg-white p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="font-editorial text-[24px] text-[#2D141C]">
                          Upcoming Reminders
                        </h2>
                        <button
                          type="button"
                          onClick={() => onChangeTab('reminders')}
                          className="text-[12px] font-semibold text-[#8C1D40] underline underline-offset-4"
                        >
                          Manage All
                        </button>
                      </div>
                      {upcomingReminders.length === 0 ? (
                        <p className="mt-4 text-[13.5px] leading-relaxed text-[#6B4350]">
                          Never miss a birthday or anniversary. Save dates for thoughtful floral
                          reminders in your private space.
                        </p>
                      ) : (
                        <ul className="mt-4 space-y-3">
                          {upcomingReminders.slice(0, 3).map((r) => (
                            <li
                              key={r.id}
                              className="flex items-center justify-between border-b border-[#8C1D40]/10 pb-2.5 text-[13px]"
                            >
                              <div>
                                <p className="font-medium text-[#2D141C]">{r.title}</p>
                                <p className="text-[11.5px] text-[#6B4350]">
                                  {r.occasion} · {r.channel}
                                </p>
                              </div>
                              <span className="tabular-nums text-[12px] font-semibold text-[#8C1D40]">
                                {r.date}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ORDERS */}
              {activeTab === 'orders' && (
                <div className="space-y-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="font-editorial text-[30px] text-[#2D141C]">My Orders</h2>
                      <p className="text-[13.5px] text-[#6B4350]">
                        Demo preview orders placed on this device. No real charges occur.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'all', label: 'All Orders' },
                        { id: 'processing', label: 'Processing' },
                        { id: 'out_for_delivery', label: 'Out for Delivery' },
                        { id: 'delivered', label: 'Delivered' },
                        { id: 'cancelled', label: 'Cancelled' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setOrderFilter(t.id)}
                        className={`px-4 py-2 text-[12px] font-medium transition-colors ${
                          orderFilter === t.id
                            ? 'bg-[#8C1D40] text-white'
                            : 'border border-[#8C1D40]/18 bg-white text-[#2D141C] hover:border-[#8C1D40] hover:text-[#8C1D40]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="border border-[#8C1D40]/16 bg-white px-6 py-14 text-center">
                      <Package className="mx-auto h-9 w-9 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[24px] text-[#2D141C]">
                        No orders in this view yet
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Explore our rose bouquets and thoughtful gift hampers to place your first
                        order.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenMenu}
                        className="mt-5 inline-flex h-11 items-center gap-2 bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#4E0F24]"
                      >
                        <span>Explore Flowers</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((ord) => (
                        <OrderHistoryCard
                          key={ord.orderId}
                          order={ord}
                          cancelled={cancelledIds.includes(ord.orderId)}
                          onTrack={() => onChangeTab('track')}
                          onReorder={() => {
                            onReorderItems(ord.items);
                            onOpenBag();
                          }}
                          onCancelRequest={() => {
                            setCancelledIds((prev) =>
                              prev.includes(ord.orderId) ? prev : [...prev, ord.orderId]
                            );
                            flashBanner(`Cancellation requested for demo order #${ord.orderId}.`);
                          }}
                          onContactSupport={() => onOpenInfo('contact')}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TRACK */}
              {activeTab === 'track' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[30px] text-[#2D141C]">Track Orders</h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Follow every stage from studio hand-tying to doorstep delivery.
                    </p>
                  </div>

                  {orders.length === 0 ? (
                    <div className="border border-[#8C1D40]/16 bg-white px-6 py-14 text-center">
                      <Truck className="mx-auto h-9 w-9 text-[#8C1D40]/45" />
                      <p className="font-editorial mt-4 text-[24px] text-[#2D141C]">
                        Nothing to track right now
                      </p>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Once you place an order, your live 7-stage delivery timeline appears here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {orders.map((ord) => {
                        const cancelled = cancelledIds.includes(ord.orderId);
                        return (
                          <div
                            key={ord.orderId}
                            className="border border-[#8C1D40]/16 bg-white p-6"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8C1D40]/12 pb-4">
                              <div>
                                <p className="font-semibold tabular-nums text-[#8C1D40]">
                                  Order #{ord.orderId}
                                </p>
                                <p className="text-[12.5px] text-[#6B4350]">
                                  {ord.area}, {ord.city} · {ord.deliveryDate} ({ord.deliverySlot})
                                </p>
                              </div>
                              <span className="text-[12px] font-semibold text-[#8C1D40]">
                                {cancelled
                                  ? 'Cancelled (Demo)'
                                  : ORDER_STAGES[ord.stageIndex] ?? ORDER_STAGES[0]}
                              </span>
                            </div>

                            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-7">
                              {ORDER_STAGES.map((stage, idx) => {
                                const done = !cancelled && idx <= ord.stageIndex;
                                return (
                                  <div key={stage} className="flex items-center gap-2 sm:flex-col sm:text-center">
                                    <div
                                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                        done
                                          ? 'bg-[#8C1D40] text-white'
                                          : 'border border-[#8C1D40]/25 bg-[#FFF5F7] text-[#6B4350]'
                                      }`}
                                    >
                                      {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                                    </div>
                                    <span
                                      className={`text-[11px] leading-tight ${
                                        done ? 'font-semibold text-[#2D141C]' : 'text-[#6B4350]'
                                      }`}
                                    >
                                      {stage}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* WISHLIST */}
              {activeTab === 'wishlist' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[30px] text-[#2D141C]">My Wishlist</h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Your saved flowers, hampers, and keepsakes in {activeCity.name}.
                    </p>
                  </div>

                  {wishlistProducts.length === 0 ? (
                    <div className="border border-[#8C1D40]/16 bg-white px-6 py-14 text-center">
                      <Heart className="mx-auto h-9 w-9 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[24px] text-[#2D141C]">
                        Your wishlist is waiting for blooms
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Tap the heart on any arrangement to keep it close for your next occasion.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenMenu}
                        className="mt-5 inline-flex h-11 items-center gap-2 bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#4E0F24]"
                      >
                        <span>Browse Collection</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {wishlistProducts.map((product) => (
                        <article
                          key={product.id}
                          className="flex flex-col border border-[#8C1D40]/16 bg-white"
                        >
                          <div className="relative aspect-[4/3] overflow-hidden bg-[#FCE4EA]">
                            <img
                              src={product.image}
                              alt={product.imageAlt}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`Remove ${product.name} from wishlist`}
                              onClick={() => onToggleWishlist(product.id)}
                              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center bg-white/95 text-[#8C1D40] shadow-sm hover:bg-[#8C1D40] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex flex-1 flex-col p-4">
                            <p className="text-[11px] font-semibold tracking-[0.1em] text-[#8C1D40] uppercase">
                              {product.sizeLabel}
                            </p>
                            <h3 className="font-editorial mt-1 text-[20px] text-[#2D141C]">
                              {product.name}
                            </h3>
                            <p className="mt-1 tabular-nums text-[15px] font-semibold text-[#8C1D40]">
                              ₹{product.price.toLocaleString('en-IN')}
                            </p>
                            <div className="mt-auto flex items-center gap-2 pt-4">
                              <button
                                type="button"
                                onClick={() => {
                                  onQuickAdd(product);
                                  onOpenBag();
                                }}
                                className="flex-1 bg-[#8C1D40] py-2.5 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E0F24]"
                              >
                                Move to Bag
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectProduct(product);
                                  onClose();
                                }}
                                className="border border-[#8C1D40]/22 px-3 py-2.5 text-[11.5px] font-semibold text-[#8C1D40] hover:bg-[#FFF5F7]"
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SAVED ADDRESSES */}
              {activeTab === 'addresses' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-[30px] text-[#2D141C]">Saved Addresses</h2>
                      <p className="text-[13.5px] text-[#6B4350]">
                        Manage home, work, and gifting addresses across {activeCity.name} &amp; India.
                      </p>
                    </div>
                    {editingAddress === null && (
                      <button
                        type="button"
                        onClick={() => setEditingAddress('new')}
                        className="inline-flex h-10 items-center gap-2 bg-[#8C1D40] px-5 text-[12px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E0F24]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add New Address</span>
                      </button>
                    )}
                  </div>

                  {editingAddress !== null && (
                    <AddressForm
                      initialValue={editingAddress === 'new' ? null : editingAddress}
                      defaultCityName={activeCity.name}
                      defaultStateName={activeCity.state}
                      cities={cities}
                      onCancel={() => setEditingAddress(null)}
                      onSave={(payload) => {
                        if (editingAddress === 'new') {
                          addAddress(payload);
                          flashBanner('Address saved to your account.');
                        } else {
                          updateAddress(editingAddress.id, payload);
                          flashBanner('Address updated.');
                        }
                        setEditingAddress(null);
                      }}
                    />
                  )}

                  {addresses.length === 0 && editingAddress === null ? (
                    <div className="border border-[#8C1D40]/16 bg-white px-6 py-14 text-center">
                      <MapPin className="mx-auto h-9 w-9 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[24px] text-[#2D141C]">
                        No saved addresses yet
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Save your Mathura or gifting addresses for faster checkout next time.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {addresses.map((addr) => (
                        <article
                          key={addr.id}
                          className="flex flex-col justify-between border border-[#8C1D40]/16 bg-white p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 bg-[#FCE4EA] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase">
                                {addr.type}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[11px] font-semibold text-[#8C1D40]">
                                  Default Address
                                </span>
                              )}
                            </div>
                            <h4 className="mt-3 font-editorial text-[21px] text-[#2D141C]">
                              {addr.fullName}
                            </h4>
                            <p className="mt-1 text-[13px] leading-relaxed text-[#6B4350]">
                              {addr.flat}, {addr.street}
                              {addr.landmark ? `, Near ${addr.landmark}` : ''}
                              <br />
                              {addr.city}, {addr.state} —{' '}
                              <span className="tabular-nums font-medium text-[#2D141C]">
                                {addr.pincode}
                              </span>
                            </p>
                            <p className="mt-1.5 tabular-nums text-[12.5px] text-[#2D141C]">
                              {addr.mobile}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#8C1D40]/12 pt-3 text-[12px]">
                            <button
                              type="button"
                              onClick={() => setEditingAddress(addr)}
                              className="inline-flex items-center gap-1 font-semibold text-[#8C1D40] hover:text-[#4E0F24]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDefaultAddress(addr.id);
                                  flashBanner('Default address updated.');
                                }}
                                className="font-medium text-[#6B4350] hover:text-[#8C1D40]"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                deleteAddress(addr.id);
                                flashBanner('Address removed.');
                              }}
                              className="ml-auto inline-flex items-center gap-1 text-[#B42E57] hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PROFILE */}
              {activeTab === 'profile' && (
                <div className="border border-[#8C1D40]/16 bg-white p-6 sm:p-8">
                  <h2 className="font-editorial text-[30px] text-[#2D141C]">My Profile</h2>
                  <p className="mt-1 text-[13.5px] text-[#6B4350]">
                    Update your contact details and communication preferences.
                  </p>

                  <form onSubmit={handleSaveProfile} noValidate className="mt-6 space-y-5 max-w-2xl">
                    {profileStatus &&
                      (profileStatus.ok ? (
                        <FormSuccess message={profileStatus.msg} />
                      ) : (
                        <FormError message={profileStatus.msg} />
                      ))}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AuthInput
                        id="prof-name"
                        label="Full Name"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        error={profileErrors.fullName}
                        required
                      />
                      <AuthInput
                        id="prof-mobile"
                        label="Mobile Number"
                        prefixText="+91"
                        inputMode="numeric"
                        value={profileMobile}
                        onChange={(e) =>
                          setProfileMobile(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))
                        }
                        error={profileErrors.mobile}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AuthInput
                        id="prof-email"
                        label="Email Address"
                        hint="Verified via Clerk"
                        value={user.email}
                        readOnly
                        disabled
                        className="cursor-not-allowed opacity-75"
                      />
                      <AuthInput
                        id="prof-dob"
                        type="date"
                        label="Date of Birth"
                        hint="Optional"
                        value={profileDob}
                        onChange={(e) => setProfileDob(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2.5 border-t border-[#8C1D40]/12 pt-5">
                      <p className="text-[12px] font-semibold tracking-[0.1em] text-[#8C1D40] uppercase">
                        Communication Preferences
                      </p>
                      {(
                        [
                          {
                            key: 'orderUpdates',
                            title: 'Order & Delivery Updates',
                            desc: 'Receive dispatch notices and slot confirmations.',
                          },
                          {
                            key: 'seasonalOffers',
                            title: 'Seasonal Bloom Notes',
                            desc: 'Occasional previews of fresh roses, hampers, and festive edits.',
                          },
                          {
                            key: 'giftReminders',
                            title: 'Gift Date Reminders',
                            desc: 'Gentle reminders before birthdays and anniversaries you save.',
                          },
                        ] as const
                      ).map((item) => (
                        <label
                          key={item.key}
                          className="flex cursor-pointer items-start gap-3 border border-[#8C1D40]/12 bg-[#FFF5F7]/60 p-3.5"
                        >
                          <input
                            type="checkbox"
                            checked={prefs[item.key]}
                            onChange={(e) =>
                              setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                            }
                            className="mt-0.5 h-4 w-4 accent-[#8C1D40]"
                          />
                          <div>
                            <p className="text-[13px] font-medium text-[#2D141C]">{item.title}</p>
                            <p className="text-[12px] text-[#6B4350]">{item.desc}</p>
                          </div>
                        </label>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <AuthButton
                        type="submit"
                        loading={profileSaving}
                        loadingText="Saving..."
                        showArrow={false}
                        className="w-auto px-8"
                      >
                        Save Profile
                      </AuthButton>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileName(user.fullName);
                          setProfileMobile(user.phone.replace(/^\+?91\s*/, ''));
                          setProfileDob(user.dateOfBirth ?? '');
                          setPrefs(user.prefs);
                          setProfileErrors({});
                          setProfileStatus(null);
                        }}
                        className="h-12 border border-[#8C1D40]/22 bg-white px-6 text-[12px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase hover:border-[#8C1D40] hover:text-[#8C1D40]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* GIFT REMINDERS */}
              {activeTab === 'reminders' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-[30px] text-[#2D141C]">Gift Reminders</h2>
                      <p className="text-[13.5px] text-[#6B4350]">
                        Save birthdays, anniversaries, and special dates so you never miss a gesture.
                      </p>
                    </div>
                    {!showReminderForm && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReminderId(null);
                          setRemTitle('');
                          setRemOccasion('Birthday');
                          setRemDate('');
                          setRemRecipient('');
                          setRemNotes('');
                          setRemChannel('Email');
                          setShowReminderForm(true);
                        }}
                        className="inline-flex h-10 items-center gap-2 bg-[#8C1D40] px-5 text-[12px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#4E0F24]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Reminder</span>
                      </button>
                    )}
                  </div>

                  {showReminderForm && (
                    <form
                      onSubmit={handleSaveReminder}
                      noValidate
                      className="space-y-4 border border-[#8C1D40]/18 bg-[#FFF5F7]/75 p-6"
                    >
                      <h3 className="font-editorial text-[22px] text-[#2D141C]">
                        {editingReminderId ? 'Edit Gift Reminder' : 'New Gift Reminder'}
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <AuthInput
                          id="rem-title"
                          label="Reminder Title"
                          placeholder="Mom’s Birthday Roses"
                          value={remTitle}
                          onChange={(e) => setRemTitle(e.target.value)}
                          error={remErrors.title}
                          required
                        />
                        <AuthInput
                          id="rem-date"
                          type="date"
                          label="Occasion Date"
                          value={remDate}
                          onChange={(e) => setRemDate(e.target.value)}
                          error={remErrors.date}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="rem-occasion"
                            className="block text-[12px] font-medium text-[#2D141C]"
                          >
                            Occasion
                          </label>
                          <select
                            id="rem-occasion"
                            value={remOccasion}
                            onChange={(e) =>
                              setRemOccasion(e.target.value as GiftReminder['occasion'])
                            }
                            className="h-12 w-full border border-[#8C1D40]/20 bg-white px-3 text-[13.5px] text-[#2D141C] focus:border-[#8C1D40] focus:outline-none"
                          >
                            <option value="Birthday">Birthday</option>
                            <option value="Anniversary">Anniversary</option>
                            <option value="Wedding">Wedding</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <AuthInput
                          id="rem-recipient"
                          label="Recipient Name"
                          hint="Optional"
                          placeholder="Priya"
                          value={remRecipient}
                          onChange={(e) => setRemRecipient(e.target.value)}
                        />
                        <div className="space-y-1.5">
                          <label
                            htmlFor="rem-channel"
                            className="block text-[12px] font-medium text-[#2D141C]"
                          >
                            Preferred Channel
                          </label>
                          <select
                            id="rem-channel"
                            value={remChannel}
                            onChange={(e) =>
                              setRemChannel(e.target.value as GiftReminder['channel'])
                            }
                            className="h-12 w-full border border-[#8C1D40]/20 bg-white px-3 text-[13.5px] text-[#2D141C] focus:border-[#8C1D40] focus:outline-none"
                          >
                            <option value="Email">Email</option>
                            <option value="SMS">SMS</option>
                            <option value="In-app">In-app</option>
                          </select>
                        </div>
                      </div>
                      <AuthInput
                        id="rem-notes"
                        label="Notes"
                        hint="Optional"
                        placeholder="Loves blush garden roses & dark truffles"
                        value={remNotes}
                        onChange={(e) => setRemNotes(e.target.value)}
                      />
                      <p className="text-[11.5px] text-[#6B4350]">
                        Consent note: reminders are stored privately for your account; Email/SMS
                        alerts only send once notification delivery is enabled.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          className="inline-flex h-11 items-center gap-2 bg-[#8C1D40] px-6 text-[12px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#4E0F24]"
                        >
                          <Check className="h-4 w-4" />
                          <span>Save Reminder</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowReminderForm(false)}
                          className="h-11 border border-[#8C1D40]/22 bg-white px-5 text-[12px] font-semibold uppercase text-[#6B4350] hover:text-[#8C1D40]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {upcomingReminders.length === 0 ? (
                    <div className="border border-[#8C1D40]/16 bg-white px-6 py-14 text-center">
                      <CalendarHeart className="mx-auto h-9 w-9 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[24px] text-[#2D141C]">
                        No reminders saved yet
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Add your loved ones’ special days and we’ll keep them right here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {upcomingReminders.map((rem) => (
                        <article
                          key={rem.id}
                          className="border border-[#8C1D40]/16 bg-white p-5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="bg-[#FCE4EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#8C1D40] uppercase">
                              {rem.occasion}
                            </span>
                            <span className="tabular-nums text-[12.5px] font-semibold text-[#8C1D40]">
                              {rem.date}
                            </span>
                          </div>
                          <h4 className="font-editorial mt-3 text-[21px] text-[#2D141C]">
                            {rem.title}
                          </h4>
                          {rem.recipientName && (
                            <p className="mt-0.5 text-[12.5px] text-[#6B4350]">
                              For {rem.recipientName} · via {rem.channel}
                            </p>
                          )}
                          {rem.notes && (
                            <p className="mt-2 text-[12.5px] italic text-[#6B4350]">
                              “{rem.notes}”
                            </p>
                          )}
                          <div className="mt-4 flex items-center gap-4 border-t border-[#8C1D40]/10 pt-3 text-[12px]">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReminderId(rem.id);
                                setRemTitle(rem.title);
                                setRemOccasion(rem.occasion);
                                setRemDate(rem.date);
                                setRemRecipient(rem.recipientName ?? '');
                                setRemNotes(rem.notes ?? '');
                                setRemChannel(rem.channel);
                                setShowReminderForm(true);
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-[#8C1D40]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteReminder(rem.id);
                                flashBanner('Reminder deleted.');
                              }}
                              className="ml-auto inline-flex items-center gap-1 text-[#B42E57] hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="border border-[#8C1D40]/16 bg-white p-6 sm:p-8">
                  <h2 className="font-editorial text-[30px] text-[#2D141C]">Notifications</h2>
                  <p className="mt-1 text-[13.5px] text-[#6B4350]">
                    Recent activity and delivery updates for your SUNFLORA account.
                  </p>

                  <div className="mt-6 space-y-3">
                    {orders.slice(0, 3).map((ord) => (
                      <div
                        key={ord.orderId}
                        className="flex items-start gap-3 border border-[#8C1D40]/12 bg-[#FFF5F7]/70 p-4"
                      >
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                        <div className="text-[13px]">
                          <p className="font-medium text-[#2D141C]">
                            Demo order #{ord.orderId} —{' '}
                            {ORDER_STAGES[ord.stageIndex] ?? ORDER_STAGES[0]}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#6B4350]">
                            Scheduled for {ord.deliveryDate} ({ord.deliverySlot}) in {ord.city}.
                          </p>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-start gap-3 border border-[#8C1D40]/12 bg-white p-4">
                      <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                      <div className="text-[13px]">
                        <p className="font-medium text-[#2D141C]">
                          Welcome to SUNFLORA, {user.firstName}!
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6B4350]">
                          Your notification channels are respectful and consent-based. Adjust them
                          anytime under My Profile.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECURITY */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="border border-[#8C1D40]/16 bg-white p-6 sm:p-8">
                    <h2 className="font-editorial text-[30px] text-[#2D141C]">Security Settings</h2>
                    <p className="mt-1 text-[13.5px] text-[#6B4350]">
                      Manage your password, verification status, and active session.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="border border-[#8C1D40]/14 bg-[#FFF5F7]/70 p-4">
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase">
                          Account Role
                        </p>
                        <p className="mt-1 font-medium text-[#2D141C]">{ROLE_LABELS[user.role]}</p>
                        <p className="mt-0.5 text-[11px] text-[#6B4350]">Read-only &amp; protected</p>
                      </div>
                      <div className="border border-[#8C1D40]/14 bg-[#FFF5F7]/70 p-4">
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase">
                          Email Status
                        </p>
                        <p className="mt-1 font-medium text-[#2D141C]">
                          {user.emailVerified ? 'Verified' : 'Pending Verification'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigateAuth('verify-status')}
                          className="mt-0.5 text-[11.5px] font-semibold text-[#8C1D40] underline underline-offset-2"
                        >
                          View details
                        </button>
                      </div>
                      <div className="border border-[#8C1D40]/14 bg-[#FFF5F7]/70 p-4">
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase">
                          Primary Email
                        </p>
                        <p className="mt-1 truncate text-[13px] font-medium text-[#2D141C]">
                          {maskEmail(user.email)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B4350]">
                          Managed securely by Clerk
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#8C1D40]/16 bg-white p-6 sm:p-8">
                    <h3 className="font-editorial text-[24px] text-[#2D141C]">Change Password</h3>
                    <p className="mt-1 text-[13px] text-[#6B4350]">
                      Updating your password signs you out of other devices for added protection.
                    </p>

                    <form onSubmit={handleChangePassword} className="mt-5 max-w-md space-y-4">
                      {passStatus &&
                        (passStatus.ok ? (
                          <FormSuccess message={passStatus.msg} />
                        ) : (
                          <FormError message={passStatus.msg} />
                        ))}

                      <PasswordInput
                        id="sec-current-pass"
                        label="Current Password"
                        autoComplete="current-password"
                        value={currPass}
                        onChange={(e) => setCurrPass(e.target.value)}
                        required
                      />
                      <div className="space-y-2">
                        <PasswordInput
                          id="sec-new-pass"
                          label="New Password"
                          autoComplete="new-password"
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          required
                        />
                        <PasswordStrength password={newPass} />
                      </div>
                      <PasswordInput
                        id="sec-confirm-pass"
                        label="Confirm New Password"
                        autoComplete="new-password"
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        required
                      />

                      <AuthButton
                        type="submit"
                        loading={passSaving}
                        loadingText="Updating..."
                        showArrow={false}
                      >
                        Update Password
                      </AuthButton>
                    </form>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border border-[#8C1D40]/20 bg-white p-6">
                    <div>
                      <h3 className="font-editorial text-[22px] text-[#2D141C]">
                        Sign Out of SUNFLORA
                      </h3>
                      <p className="text-[13px] text-[#6B4350]">
                        Your cart, wishlist, and saved addresses stay ready for your return.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex h-11 items-center gap-2 border border-[#8C1D40] bg-white px-6 text-[12px] font-semibold tracking-[0.12em] text-[#8C1D40] uppercase transition-colors hover:bg-[#8C1D40] hover:text-white"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
