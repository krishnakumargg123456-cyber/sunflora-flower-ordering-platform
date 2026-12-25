import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpenText,
  CalendarHeart,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Flower2,
  Heart,
  Home,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Server,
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
  customer: 'Member',
  seller: 'Partner Florist',
  delivery_partner: 'Delivery Partner',
  admin: 'Studio Admin',
};

const FAVORITE_FLOWERS = [
  'Garden Roses',
  'Golden Sunflowers',
  'Blush Peonies',
  'Parrot Tulips',
  'Oriental Lilies',
  'Sacred Lotus',
  'French Lavender',
  'Shasta Daisies',
  'Cloud Hydrangeas',
  'Orchids',
];

const NAV_ITEMS: { id: AccountTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Settings', icon: UserIcon },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'track', label: 'Track Orders', icon: Truck },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'reminders', label: 'Gift Reminders', icon: CalendarHeart },
  { id: 'diary', label: 'Florist Diary', icon: BookOpenText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

type OrderFilter = 'all' | 'processing' | 'out_for_delivery' | 'delivered' | 'cancelled';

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
      whileHover={onClick ? { y: -3 } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      transition={{ duration: 0.2, ease: ACCOUNT_EASE }}
      className="group flex w-full flex-col justify-between rounded-3xl border border-[#C89D7C]/30 bg-white p-5 text-left shadow-[0_14px_34px_-24px_rgba(48,14,24,0.28)] transition-all hover:border-[#8C1D40]/45 hover:shadow-[0_20px_40px_-24px_rgba(140,29,64,0.34)]"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
          {label}
        </p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FBF6F3] text-[#8C1D40] ring-1 ring-[#C89D7C]/25 transition-colors group-hover:bg-[#450D20] group-hover:text-[#F6D68B]">
          {icon}
        </span>
      </div>
      <div className="mt-4">
        <p className="font-editorial tabular-nums text-[36px] leading-none text-[#2A1019]">
          {value}
        </p>
        <p className="mt-1.5 text-[11.5px] text-[#6B4350]">{hint}</p>
      </div>
    </motion.button>
  );
}

function AddressForm({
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
      className="space-y-4 rounded-3xl border border-[#C89D7C]/40 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#C89D7C]/25 pb-3">
        <h3 className="font-editorial text-[24px] text-[#2A1019]">
          {initialValue ? 'Edit Delivery Address' : 'Add New Address'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel address form"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C89D7C]/35 text-[#6B4350] hover:border-[#8C1D40] hover:text-[#8C1D40]"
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
                pinLookup?.zone.sameDay ? 'text-[#8C1D40]' : 'text-[#6B4350]'
              }`}
            >
              {pinLookup
                ? pinLookup.zone.sameDay
                  ? `Same-day: ${pinLookup.zone.area.split('/')[0].trim()}`
                  : `Next-day slot: ${pinLookup.zone.area.split('/')[0].trim()}`
                : 'Delivery slot confirmed on launch.'}
            </p>
          )}
        </div>
        <AuthInput id="addr-city" label="City" value={city} onChange={(e) => setCity(e.target.value)} error={errors.city} required />
        <AuthInput id="addr-state" label="State" value={state} onChange={(e) => setState(e.target.value)} error={errors.state} required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthInput id="addr-flat" label="House / Flat / Building" placeholder="Flat 2B, Rose Enclave" value={flat} onChange={(e) => setFlat(e.target.value)} error={errors.flat} required />
        <AuthInput id="addr-street" label="Street / Area / Locality" placeholder="Krishna Nagar" value={street} onChange={(e) => setStreet(e.target.value)} error={errors.street} required />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AuthInput id="addr-landmark" label="Landmark" hint="Optional" placeholder="Near Dampier Nagar Park" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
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
                className={`h-12 rounded-xl border text-[12.5px] font-semibold transition-colors ${
                  type === opt
                    ? 'border-[#450D20] bg-[#450D20] text-white'
                    : 'border-[#C89D7C]/35 bg-[#FBF6F3] text-[#2D141C] hover:border-[#8C1D40]/50'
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
          className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] px-7 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase shadow-md hover:brightness-110"
        >
          <Check className="h-4 w-4" />
          <span>{initialValue ? 'Save Changes' : 'Save Address'}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center rounded-full border border-[#C89D7C]/45 bg-white px-6 text-[11.5px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase hover:border-[#8C1D40] hover:text-[#8C1D40]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

interface AccountDashboardProps {
  activeTab: AccountTab;
  onChangeTab: (tab: AccountTab) => void;
  onNavigateAuth: (route: AuthRoute) => void;
  onClose: () => void;
  onResumePendingFeature?: () => void;
  orders: DemoOrderRecord[];
  wishlistProducts: StoreProduct[];
  activeCity: CityConfig;
  cities: CityConfig[];
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onReorderItems: (items: DemoOrderRecord['items']) => void;
  onCancelOrder: (orderId: string) => void;
  onOpenBag: () => void;
  onOpenMenu: () => void;
  onOpenBuilder: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
}

export function AccountDashboard({
  activeTab,
  onChangeTab,
  onNavigateAuth,
  onClose,
  onResumePendingFeature,
  orders,
  wishlistProducts,
  activeCity,
  cities,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onReorderItems,
  onCancelOrder,
  onOpenBag,
  onOpenMenu,
  onOpenBuilder,
  onOpenInfo,
}: AccountDashboardProps) {
  const {
    isSignedIn,
    user,
    backendConnected,
    pendingFeatureLabel,
    setPendingFeatureLabel,
    addresses,
    reminders,
    diaryNotes,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    addReminder,
    updateReminder,
    deleteReminder,
    addDiaryNote,
    deleteDiaryNote,
    updateProfile,
    updateProfilePhoto,
    updatePassword,
    signOut,
  } = useAuthContext();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [cancelledIds, setCancelledIds] = useState<string[]>([]);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  // Welcome banner after Google / Email login
  useEffect(() => {
    try {
      const note = sessionStorage.getItem('sunflora_just_signed_in');
      if (note && isSignedIn) {
        setActionBanner(note);
        sessionStorage.removeItem('sunflora_just_signed_in');
        const t = window.setTimeout(() => setActionBanner(null), 5000);
        return () => window.clearTimeout(t);
      }
    } catch {
      // ignore
    }
  }, [isSignedIn]);

  // Address CRUD state
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null | 'new'>(null);

  // Profile form state (synced automatically whenever user loads or updates!)
  const [profileName, setProfileName] = useState('');
  const [profileMobile, setProfileMobile] = useState('');
  const [profileDob, setProfileDob] = useState('');
  const [profileAnniversary, setProfileAnniversary] = useState('');
  const [profileCity, setProfileCity] = useState('Mathura');
  const [profilePincode, setProfilePincode] = useState('281001');
  const [profileBio, setProfileBio] = useState('');
  const [profileFavFlower, setProfileFavFlower] = useState('Garden Roses');
  const [profileDeliveryNote, setProfileDeliveryNote] = useState('');
  const [prefs, setPrefs] = useState<CommunicationPrefs>({
    orderUpdates: true,
    seasonalOffers: true,
    giftReminders: false,
  });
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileStatus, setProfileStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.fullName || '');
    setProfileMobile((user.phone || '').replace(/^\+?91\s*/, ''));
    setProfileDob(user.dateOfBirth || '');
    setProfileAnniversary(user.anniversaryDate || '');
    setProfileCity(user.city || activeCity.name);
    setProfilePincode(user.pincode || activeCity.defaultPincode);
    setProfileBio(user.bio || '');
    setProfileFavFlower(user.favoriteFlower || 'Garden Roses');
    setProfileDeliveryNote(user.defaultDeliveryNote || '');
    setPrefs(user.prefs);
  }, [user, activeCity.name, activeCity.defaultPincode]);

  // Reminder CRUD state
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [remTitle, setRemTitle] = useState('');
  const [remOccasion, setRemOccasion] = useState<GiftReminder['occasion']>('Birthday');
  const [remDate, setRemDate] = useState('');
  const [remRecipient, setRemRecipient] = useState('');
  const [remNotes, setRemNotes] = useState('');
  const [remChannel, setRemChannel] = useState<GiftReminder['channel']>('Email');
  const [remErrors, setRemErrors] = useState<Record<string, string>>({});

  // Diary note state
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryRecipient, setDiaryRecipient] = useState('');
  const [diaryOccasion, setDiaryOccasion] = useState('Love');
  const [diaryMsg, setDiaryMsg] = useState('');

  // Security password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passStatus, setPassStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [passSaving, setPassSaving] = useState(false);

  const flashBanner = (msg: string) => {
    setActionBanner(msg);
    window.setTimeout(() => setActionBanner(null), 3500);
  };

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoUploading(true);
    setProfileStatus(null);
    const res = await updateProfilePhoto(file);
    setPhotoUploading(false);
    setProfileStatus({
      ok: res.ok,
      msg: res.message ?? (res.ok ? 'Profile photo updated!' : 'Upload failed.'),
    });
    if (res.ok) flashBanner('Profile photo updated successfully.');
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

  const profilePinLookup = useMemo(() => {
    if (!/^\d{6}$/.test(profilePincode.trim())) return null;
    return lookupPinAcrossCities(profilePincode.trim(), cities);
  }, [profilePincode, cities]);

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
      anniversaryDate: profileAnniversary,
      city: profileCity,
      pincode: profilePincode,
      bio: profileBio,
      favoriteFlower: profileFavFlower,
      defaultDeliveryNote: profileDeliveryNote,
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
      anniversaryDate: parsed.data.anniversaryDate,
      city: parsed.data.city,
      pincode: parsed.data.pincode,
      bio: parsed.data.bio,
      favoriteFlower: parsed.data.favoriteFlower,
      defaultDeliveryNote: parsed.data.defaultDeliveryNote,
      prefs,
    });
    setProfileSaving(false);
    setProfileStatus({
      ok: res.ok,
      msg: res.message ?? (res.ok ? 'Profile saved.' : 'Could not save profile.'),
    });
    if (res.ok) flashBanner('Your profile settings have been saved!');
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
      flashBanner('Gift reminder saved.');
    }
    setEditingReminderId(null);
    setShowReminderForm(false);
    setRemTitle('');
    setRemDate('');
    setRemRecipient('');
    setRemNotes('');
  };

  const handleAddDiary = (e: FormEvent) => {
    e.preventDefault();
    if (!diaryMsg.trim()) return;
    addDiaryNote({
      bouquetTitle: diaryTitle.trim() || 'Personal Floral Note',
      recipientName: diaryRecipient.trim(),
      senderName: user?.firstName,
      occasionTag: diaryOccasion,
      message: diaryMsg.trim(),
    });
    setDiaryTitle('');
    setDiaryRecipient('');
    setDiaryMsg('');
    flashBanner('Saved note to your Florist Diary.');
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

  // Unauthenticated gate
  if (!isSignedIn || !user) {
    return (
      <div className="fixed inset-0 z-[70] flex h-screen w-screen items-center justify-center overflow-y-auto bg-gradient-to-br from-[#FBF6F3] via-white to-[#F5E8EC] px-5 py-10">
        <AuthPetalsCanvas density={24} />
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: ACCOUNT_EASE }}
          className="relative z-10 w-full max-w-lg rounded-3xl border border-[#C89D7C]/35 bg-white/95 p-8 text-center shadow-[0_32px_70px_-30px_rgba(48,14,24,0.34)] backdrop-blur-sm sm:p-10"
        >
          <button
            type="button"
            onClick={onClose}
            className="mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#C89D7C]/35 px-4 py-1.5 text-[11.5px] font-semibold text-[#6B4350] hover:border-[#8C1D40] hover:text-[#8C1D40]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Store</span>
          </button>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2D0613] to-[#7A1937] text-[#F6D68B] shadow-md">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-[34px] leading-tight text-[#2A1019]">
            Your Personal <span className="italic text-[#8C1D40]">Dashboard</span>
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#6B4350]">
            Sign in with Google or create your account to edit your profile, save addresses, track orders, and unlock all SUNFLORA features.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => onNavigateAuth('register')}
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] px-7 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase shadow-md hover:brightness-110"
            >
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-[#C89D7C]/50 bg-white px-7 text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:bg-[#FBF6F3]"
            >
              Sign In
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const upcomingReminders = [...reminders].sort((a, b) => a.date.localeCompare(b.date));
  const memberSince = new Date(user.createdAt).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });

  const badgeFor = (id: AccountTab): number | null => {
    if (id === 'orders' && orders.length > 0) return orders.length;
    if (id === 'wishlist' && wishlistProducts.length > 0) return wishlistProducts.length;
    if (id === 'addresses' && addresses.length > 0) return addresses.length;
    if (id === 'reminders' && reminders.length > 0) return reminders.length;
    if (id === 'diary' && diaryNotes.length > 0) return diaryNotes.length;
    return null;
  };

  return (
    <div className="fixed inset-0 z-[70] flex h-screen w-screen flex-col overflow-y-auto bg-[#FBF6F3] text-[#2A1019]">
      {/* Hidden file input for instant profile photo change */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handlePhotoFileChange}
        className="hidden"
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#C89D7C]/28 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-4 text-[11.5px] font-semibold text-[#450D20] transition-colors hover:bg-[#450D20] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Explore Store</span>
          </button>

          <img
            src={APPROVED_LOGO_SRC}
            alt="SUNFLORA"
            className="h-8 w-auto object-contain mix-blend-multiply sm:h-9"
          />

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold md:inline-flex ${
                backendConnected
                  ? 'border-emerald-700/20 bg-emerald-50 text-emerald-800'
                  : 'border-[#C89D7C]/40 bg-[#FBF6F3] text-[#6B4350]'
              }`}
            >
              <Server className="h-3 w-3" />
              {backendConnected ? 'API Connected' : 'Local Sync'}
            </span>
            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] px-4 text-[11px] font-semibold tracking-[0.1em] text-white uppercase shadow-sm hover:brightness-110"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">My Bag</span>
            </button>
          </div>
        </div>
      </header>

      {/* Velvet Wine-Noir Personal Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#C89D7C]/30 bg-gradient-to-br from-[#20040D] via-[#450D20] to-[#7A1937] text-white">
        <div className="absolute inset-0 opacity-45">
          <AuthPetalsCanvas density={22} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F6D68B]/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-8 sm:px-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            {/* Avatar with quick Edit Photo button */}
            <div className="relative shrink-0">
              {user.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt={user.fullName}
                  className="h-20 w-20 rounded-full border-2 border-[#F6D68B]/80 object-cover shadow-xl sm:h-24 sm:w-24"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#F6D68B]/80 bg-white/15 font-editorial text-[34px] text-[#F6D68B] shadow-xl sm:h-24 sm:w-24">
                  {user.firstName.charAt(0).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={photoUploading}
                title="Change profile photo"
                aria-label="Change profile photo"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#3A0A1A] bg-[#F6D68B] text-[#2D0613] shadow-md transition-transform hover:scale-105 disabled:opacity-60"
              >
                {photoUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#F6D68B]/35 bg-[#F6D68B]/12 px-3 py-0.5 text-[10px] font-semibold tracking-[0.18em] text-[#F6D68B] uppercase">
                  {ROLE_LABELS[user.role]} · Since {memberSince}
                </span>
                {user.hasGoogleConnected && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    <CheckCircle2 className="h-3 w-3 text-[#F6D68B]" />
                    Google Connected
                  </span>
                )}
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-medium text-emerald-100">
                    Verified Email
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('verify-email')}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 px-2.5 py-0.5 text-[10px] font-semibold text-amber-100 underline underline-offset-2"
                  >
                    <Clock className="h-3 w-3" />
                    Verify Email
                  </button>
                )}
              </div>

              <h1 className="font-editorial mt-2 text-[30px] leading-tight sm:text-[40px]">
                Welcome, <span className="italic text-[#F6D68B]">{user.fullName}.</span>
              </h1>
              <p className="mt-1 text-[13px] text-[#FCE4EA]/85">
                {user.email}
                {user.city ? ` · ${user.city}` : ''}
                {user.favoriteFlower ? ` · Loves ${user.favoriteFlower}` : ''}
              </p>
              {user.bio && (
                <p className="mt-1.5 max-w-xl font-editorial text-[14px] italic text-white/80">
                  “{user.bio}”
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {pendingFeatureLabel && onResumePendingFeature && (
              <button
                type="button"
                onClick={() => {
                  setPendingFeatureLabel(null);
                  onResumePendingFeature();
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F6D68B] px-5 text-[11px] font-semibold tracking-[0.1em] text-[#2D0613] uppercase shadow-lg hover:bg-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open {pendingFeatureLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeTab('profile')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 text-[11px] font-semibold tracking-[0.1em] text-white uppercase backdrop-blur-xs hover:bg-white hover:text-[#3A0A1A]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-[11px] font-semibold tracking-[0.1em] text-[#3A0A1A] uppercase hover:bg-[#FCE4EA]"
            >
              <Flower2 className="h-3.5 w-3.5" />
              <span>Flower Shop</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Tab Strip */}
      <div className="sticky top-16 z-20 overflow-x-auto border-b border-[#C89D7C]/25 bg-white lg:hidden">
        <div className="flex min-w-max gap-1.5 px-3 py-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[11.5px] font-semibold transition-colors ${
                  active ? 'bg-[#450D20] text-white' : 'bg-[#FBF6F3] text-[#450D20] hover:bg-[#F5E8EC]'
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
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C89D7C]/35 px-3.5 py-2 text-[11.5px] font-semibold text-[#6B4350]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Dashboard */}
      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-7 px-4 py-8 sm:px-8 lg:grid-cols-12 lg:py-10">
        <BotanicalRoseSprig className="pointer-events-none absolute -right-12 top-0 hidden h-56 w-56 opacity-35 lg:block" />

        {/* Desktop Pill Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-3xl border border-[#C89D7C]/30 bg-white p-4 shadow-[0_20px_44px_-32px_rgba(48,14,24,0.3)]">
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
                    className={`relative flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-[13px] font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#2A1019] hover:bg-[#FBF6F3] hover:text-[#8C1D40]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dashboard-nav-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] shadow-md"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-3 whitespace-nowrap">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#F6D68B]' : 'text-[#8C1D40]/75'
                        }`}
                        strokeWidth={1.8}
                      />
                      <span>{item.label}</span>
                    </span>
                    {badge !== null && (
                      <span
                        className={`relative z-10 rounded-full px-2 py-0.5 tabular-nums text-[10.5px] font-semibold ${
                          active ? 'bg-white/20 text-[#F6D68B]' : 'bg-[#F5E8EC] text-[#8C1D40]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="mt-4 border-t border-[#C89D7C]/25 pt-4">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[13px] font-semibold text-[#6B4350] transition-colors hover:bg-[#FCE4EA]/70 hover:text-[#8C1D40]"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          </div>
        </aside>

        {/* Content Panels */}
        <main className="relative z-10 min-w-0 lg:col-span-9">
          <AnimatePresence>
            {actionBanner && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 overflow-hidden rounded-2xl shadow-sm"
              >
                <FormSuccess message={actionBanner} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: ACCOUNT_EASE }}
              className="space-y-6"
            >
              {/* ── OVERVIEW ── */}
              {activeTab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    <AccountOverviewCard
                      label="Total Orders"
                      value={orders.length}
                      hint={`${activeOrderCount} active now`}
                      icon={<Package className="h-4 w-4" />}
                      onClick={() => onChangeTab('orders')}
                    />
                    <AccountOverviewCard
                      label="Saved Wishlist"
                      value={wishlistProducts.length}
                      hint="Favourite blooms"
                      icon={<Heart className="h-4 w-4" />}
                      onClick={() => onChangeTab('wishlist')}
                    />
                    <AccountOverviewCard
                      label="Addresses"
                      value={addresses.length}
                      hint="Delivery locations"
                      icon={<MapPin className="h-4 w-4" />}
                      onClick={() => onChangeTab('addresses')}
                    />
                    <AccountOverviewCard
                      label="Diary Notes"
                      value={diaryNotes.length}
                      hint="Personal card notes"
                      icon={<BookOpenText className="h-4 w-4" />}
                      onClick={() => onChangeTab('diary')}
                    />
                  </div>

                  {/* Profile Snapshot + Quick Actions */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm lg:col-span-7">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-[26px] text-[#2A1019]">
                          Your Personal Details
                        </h2>
                        <button
                          type="button"
                          onClick={() => onChangeTab('profile')}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F5E8EC] px-3.5 py-1 text-[11px] font-semibold text-[#7A1937] hover:bg-[#450D20] hover:text-white"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                          { label: 'Full Name', value: user.fullName },
                          { label: 'Email', value: user.email },
                          { label: 'Mobile', value: user.phone || 'Add mobile in settings' },
                          { label: 'City & PIN', value: `${user.city || 'Mathura'} · ${user.pincode || '281001'}` },
                          { label: 'Favourite Flower', value: user.favoriteFlower || 'Garden Roses' },
                          { label: 'Sign-In Method', value: user.authProviderLabel || 'Clerk Auth' },
                        ].map((f) => (
                          <div key={f.label} className="rounded-2xl border border-[#C89D7C]/20 bg-[#FBF6F3] px-4 py-3">
                            <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                              {f.label}
                            </dt>
                            <dd className="mt-0.5 truncate text-[13px] font-medium text-[#2A1019]">
                              {f.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm lg:col-span-5">
                      <h2 className="font-editorial text-[26px] text-[#2A1019]">Quick Actions</h2>
                      <div className="mt-4 space-y-2.5">
                        {[
                          { label: 'Explore Flower Shop', hint: 'Single, double & bouquets', action: onOpenMenu, icon: Flower2 },
                          { label: 'Build Custom Bouquet', hint: 'Live Stem Bar + Diary', action: onOpenBuilder, icon: Sparkles },
                          { label: 'Edit Profile & Photo', hint: 'Update info & preferences', action: () => onChangeTab('profile'), icon: UserIcon },
                          { label: 'Add Delivery Address', hint: 'Faster Mathura checkout', action: () => onChangeTab('addresses'), icon: Home },
                        ].map((q) => {
                          const Icon = q.icon;
                          return (
                            <button
                              key={q.label}
                              type="button"
                              onClick={q.action}
                              className="group flex w-full items-center justify-between rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] px-4 py-3 text-left transition-all hover:border-[#8C1D40]/45 hover:bg-[#F5E8EC]"
                            >
                              <span className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#8C1D40] shadow-xs">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span>
                                  <span className="block text-[13px] font-semibold text-[#2A1019]">
                                    {q.label}
                                  </span>
                                  <span className="block text-[11px] text-[#6B4350]">{q.hint}</span>
                                </span>
                              </span>
                              <ArrowRight className="h-4 w-4 text-[#8C1D40]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#8C1D40]" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ── PROFILE & SETTINGS ── */}
              {activeTab === 'profile' && (
                <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#C89D7C]/25 pb-5">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Account Customisation
                      </p>
                      <h2 className="font-editorial mt-1 text-[32px] leading-tight text-[#2A1019]">
                        Profile &amp; <span className="italic text-[#8C1D40]">Settings</span>
                      </h2>
                      <p className="mt-1 text-[13.5px] text-[#6B4350]">
                        Update your photo, personal dates, city, floral preferences, and alerts.
                      </p>
                    </div>
                  </div>

                  {/* Photo Change Row */}
                  <div className="mt-6 flex flex-wrap items-center gap-5 rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-4 sm:p-5">
                    {user.photoUrl ? (
                      <img
                        src={user.photoUrl}
                        alt={user.fullName}
                        className="h-20 w-20 rounded-full border-2 border-[#C89D7C]/50 object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#450D20] font-editorial text-[32px] text-[#F6D68B]">
                        {user.firstName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-editorial text-[20px] text-[#2A1019]">Profile Picture</h3>
                      <p className="text-[12px] text-[#6B4350]">
                        {user.hasGoogleConnected
                          ? 'Imported from your Google account. You can upload a custom portrait anytime.'
                          : 'Upload a JPG, PNG, or WebP portrait (max 5 MB).'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={photoUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-[#450D20]/25 bg-white px-5 text-[11.5px] font-semibold text-[#450D20] shadow-xs hover:bg-[#450D20] hover:text-white disabled:opacity-60"
                    >
                      {photoUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                      <span>{photoUploading ? 'Uploading...' : 'Change Photo'}</span>
                    </button>
                  </div>

                  <form onSubmit={handleSaveProfile} noValidate className="mt-6 space-y-5">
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
                        hint="Optional for Google users"
                        prefixText="+91"
                        inputMode="numeric"
                        placeholder="98765 43210"
                        value={profileMobile}
                        onChange={(e) =>
                          setProfileMobile(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12))
                        }
                        error={profileErrors.mobile}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <AuthInput
                        id="prof-email"
                        label="Email Address"
                        hint={user.emailVerified ? 'Verified' : 'Clerk managed'}
                        value={user.email}
                        readOnly
                        disabled
                        className="cursor-not-allowed opacity-75"
                      />
                      <AuthInput
                        id="prof-dob"
                        type="date"
                        label="Birthday"
                        hint="Optional"
                        value={profileDob}
                        onChange={(e) => setProfileDob(e.target.value)}
                      />
                      <AuthInput
                        id="prof-anniv"
                        type="date"
                        label="Anniversary Date"
                        hint="Optional"
                        value={profileAnniversary}
                        onChange={(e) => setProfileAnniversary(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <AuthInput
                        id="prof-city"
                        label="Default City"
                        value={profileCity}
                        onChange={(e) => setProfileCity(e.target.value)}
                      />
                      <div className="space-y-1">
                        <AuthInput
                          id="prof-pin"
                          label="Delivery PIN Code"
                          inputMode="numeric"
                          value={profilePincode}
                          onChange={(e) =>
                            setProfilePincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          error={profileErrors.pincode}
                        />
                        {profilePinLookup && (
                          <p className="text-[10.5px] font-medium text-[#8C1D40]">
                            {profilePinLookup.zone.sameDay
                              ? `Same-day zone: ${profilePinLookup.zone.area.split('/')[0].trim()}`
                              : `Next-day slot: ${profilePinLookup.zone.area.split('/')[0].trim()}`}
                          </p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="prof-flower" className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]">
                          Favourite Flower
                        </label>
                        <select
                          id="prof-flower"
                          value={profileFavFlower}
                          onChange={(e) => setProfileFavFlower(e.target.value)}
                          className="h-12 w-full rounded-xl border border-[#C89D7C]/38 bg-[#FBF6F3]/80 px-3.5 text-[14px] text-[#2D141C] focus:border-[#5E122C] focus:bg-white focus:outline-none"
                        >
                          {FAVORITE_FLOWERS.map((fl) => (
                            <option key={fl} value={fl}>
                              {fl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label htmlFor="prof-bio" className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]">
                          Bio / Gifting Note
                        </label>
                        <textarea
                          id="prof-bio"
                          rows={3}
                          maxLength={240}
                          value={profileBio}
                          onChange={(e) => setProfileBio(e.target.value)}
                          placeholder="e.g. Love pastel Korean wraps and surprise morning deliveries..."
                          className="w-full rounded-xl border border-[#C89D7C]/38 bg-[#FBF6F3]/80 p-3.5 text-[13.5px] text-[#2D141C] focus:border-[#5E122C] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="prof-delnote" className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]">
                          Default Delivery Instruction
                        </label>
                        <textarea
                          id="prof-delnote"
                          rows={3}
                          maxLength={180}
                          value={profileDeliveryNote}
                          onChange={(e) => setProfileDeliveryNote(e.target.value)}
                          placeholder="e.g. Call 5 minutes before reaching gate / keep surprise..."
                          className="w-full rounded-xl border border-[#C89D7C]/38 bg-[#FBF6F3]/80 p-3.5 text-[13.5px] text-[#2D141C] focus:border-[#5E122C] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5 border-t border-[#C89D7C]/25 pt-5">
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                        Communication Preferences
                      </p>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {(
                          [
                            {
                              key: 'orderUpdates',
                              title: 'Order Updates',
                              desc: 'Dispatch & delivery slot alerts.',
                            },
                            {
                              key: 'seasonalOffers',
                              title: 'Seasonal Notes',
                              desc: 'New roses, peonies & festive edits.',
                            },
                            {
                              key: 'giftReminders',
                              title: 'Gift Reminders',
                              desc: 'Alerts before saved special dates.',
                            },
                          ] as const
                        ).map((item) => (
                          <label
                            key={item.key}
                            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-3.5 transition-colors hover:border-[#8C1D40]/40"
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
                              <p className="text-[13px] font-semibold text-[#2A1019]">{item.title}</p>
                              <p className="text-[11.5px] text-[#6B4350]">{item.desc}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <AuthButton
                        type="submit"
                        loading={profileSaving}
                        loadingText="Saving changes..."
                        showArrow={false}
                        className="w-auto px-8"
                      >
                        Save Profile Settings
                      </AuthButton>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileName(user.fullName);
                          setProfileMobile((user.phone || '').replace(/^\+?91\s*/, ''));
                          setProfileDob(user.dateOfBirth || '');
                          setProfileAnniversary(user.anniversaryDate || '');
                          setProfileCity(user.city || activeCity.name);
                          setProfilePincode(user.pincode || activeCity.defaultPincode);
                          setProfileBio(user.bio || '');
                          setProfileFavFlower(user.favoriteFlower || 'Garden Roses');
                          setProfileDeliveryNote(user.defaultDeliveryNote || '');
                          setPrefs(user.prefs);
                          setProfileErrors({});
                          setProfileStatus(null);
                        }}
                        className="h-12 rounded-full border border-[#C89D7C]/45 bg-white px-7 text-[11.5px] font-semibold tracking-[0.12em] text-[#6B4350] uppercase hover:border-[#8C1D40] hover:text-[#8C1D40]"
                      >
                        Reset
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ── MY ORDERS ── */}
              {activeTab === 'orders' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[32px] text-[#2A1019]">My Orders</h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Demo preview orders synced to your account. No real charges occur.
                    </p>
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
                        className={`rounded-full px-4 py-2 text-[11.5px] font-semibold transition-colors ${
                          orderFilter === t.id
                            ? 'bg-[#450D20] text-white'
                            : 'border border-[#C89D7C]/35 bg-white text-[#2A1019] hover:border-[#8C1D40]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
                      <Package className="mx-auto h-10 w-10 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[26px] text-[#2A1019]">
                        No orders in this view yet
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-[#6B4350]">
                        Explore our single stems, bouquets, and gift combos to place your first order.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenMenu}
                        className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[#450D20] px-7 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#8C1D40]"
                      >
                        <span>Explore Flowers</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((ord) => {
                        const cancelled = cancelledIds.includes(ord.orderId);
                        const firstItem = ord.items[0];
                        return (
                          <article key={ord.orderId} className="overflow-hidden rounded-3xl border border-[#C89D7C]/30 bg-white shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C89D7C]/20 bg-[#FBF6F3] px-5 py-3 text-[12px]">
                              <div className="flex flex-wrap items-center gap-4">
                                <span className="font-semibold tabular-nums text-[#8C1D40]">#{ord.orderId}</span>
                                <span className="text-[#6B4350]">{ord.deliveryDate} · {ord.deliverySlot}</span>
                              </div>
                              <span className="rounded-full bg-[#F5E8EC] px-3 py-0.5 text-[10.5px] font-semibold text-[#7A1937] uppercase">
                                {cancelled ? 'Cancelled' : ORDER_STAGES[Math.min(ord.stageIndex, ORDER_STAGES.length - 1)]}
                              </span>
                            </div>
                            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-center gap-4">
                                {firstItem && (
                                  <img
                                    src={firstItem.image}
                                    alt={firstItem.name}
                                    className="h-20 w-16 rounded-t-full rounded-b-xl object-cover ring-1 ring-[#C89D7C]/30"
                                  />
                                )}
                                <div>
                                  <h4 className="font-editorial text-[21px] text-[#2A1019]">
                                    {firstItem ? firstItem.name : 'SUNFLORA Order'}
                                    {ord.items.length > 1 ? ` + ${ord.items.length - 1} more` : ''}
                                  </h4>
                                  <p className="text-[12.5px] text-[#6B4350]">
                                    For {ord.recipientName} · {ord.area}, {ord.city} ({ord.pincode})
                                  </p>
                                </div>
                              </div>
                              <div className="text-left sm:text-right">
                                <p className="font-editorial tabular-nums text-[26px] text-[#8C1D40]">
                                  ₹{ord.total.toLocaleString('en-IN')}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 border-t border-[#C89D7C]/20 px-5 py-3">
                              <button
                                type="button"
                                onClick={() => onChangeTab('track')}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C89D7C]/40 px-4 text-[11.5px] font-semibold text-[#450D20] hover:bg-[#F5E8EC]"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                Track
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onReorderItems(ord.items);
                                  onOpenBag();
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#450D20] px-4 text-[11.5px] font-semibold text-white hover:bg-[#8C1D40]"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Reorder
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenInfo('contact')}
                                className="inline-flex h-9 items-center px-3 text-[11.5px] font-medium text-[#6B4350] hover:text-[#8C1D40]"
                              >
                                Support
                              </button>
                              {!cancelled && ord.stageIndex < 3 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCancelledIds((p) => [...p, ord.orderId]);
                                    onCancelOrder(ord.orderId);
                                    flashBanner(`Cancellation requested for #${ord.orderId}.`);
                                  }}
                                  className="ml-auto text-[11.5px] font-semibold text-[#B42E57] hover:underline"
                                >
                                  Cancel Order
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ── TRACK ── */}
              {activeTab === 'track' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[32px] text-[#2A1019]">Track Orders</h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Follow every stage from 5 AM stem conditioning to doorstep delivery.
                    </p>
                  </div>
                  {orders.length === 0 ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
                      <Truck className="mx-auto h-10 w-10 text-[#8C1D40]/45" />
                      <p className="font-editorial mt-4 text-[26px] text-[#2A1019]">
                        Nothing to track right now
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {orders.map((ord) => {
                        const cancelled = cancelledIds.includes(ord.orderId);
                        return (
                          <div key={ord.orderId} className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89D7C]/20 pb-4">
                              <div>
                                <p className="font-semibold tabular-nums text-[#8C1D40]">
                                  Order #{ord.orderId}
                                </p>
                                <p className="text-[12.5px] text-[#6B4350]">
                                  {ord.area}, {ord.city} · {ord.deliveryDate} ({ord.deliverySlot})
                                </p>
                              </div>
                              <span className="rounded-full bg-[#F5E8EC] px-3 py-1 text-[11px] font-semibold text-[#7A1937]">
                                {cancelled ? 'Cancelled' : ORDER_STAGES[ord.stageIndex] ?? ORDER_STAGES[0]}
                              </span>
                            </div>
                            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-7">
                              {ORDER_STAGES.map((stage, idx) => {
                                const done = !cancelled && idx <= ord.stageIndex;
                                return (
                                  <div key={stage} className="flex items-center gap-2 sm:flex-col sm:text-center">
                                    <div
                                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                        done
                                          ? 'bg-[#450D20] text-[#F6D68B]'
                                          : 'border border-[#C89D7C]/35 bg-[#FBF6F3] text-[#6B4350]'
                                      }`}
                                    >
                                      {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                                    </div>
                                    <span className={`text-[11px] leading-tight ${done ? 'font-semibold text-[#2A1019]' : 'text-[#6B4350]'}`}>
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

              {/* ── WISHLIST ── */}
              {activeTab === 'wishlist' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[32px] text-[#2A1019]">My Wishlist</h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Saved blooms, hampers, and keepsakes in {activeCity.name}.
                    </p>
                  </div>
                  {wishlistProducts.length === 0 ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
                      <Heart className="mx-auto h-10 w-10 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[26px] text-[#2A1019]">
                        Your wishlist is waiting for blooms
                      </h3>
                      <button
                        type="button"
                        onClick={onOpenMenu}
                        className="mt-5 inline-flex h-11 items-center rounded-full bg-[#450D20] px-7 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#8C1D40]"
                      >
                        Browse Flower Shop
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                      {wishlistProducts.map((product) => (
                        <article key={product.id} className="group flex flex-col overflow-hidden rounded-3xl border border-[#C89D7C]/30 bg-white p-3 shadow-sm">
                          <div className="relative">
                            <div className="aspect-[4/4.6] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-[#F5E8EC]">
                              <img
                                src={product.image}
                                alt={product.imageAlt}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${product.name} from wishlist`}
                              onClick={() => onToggleWishlist(product.id)}
                              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#8C1D40] shadow-md hover:bg-[#8C1D40] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex flex-1 flex-col px-1 pt-3 text-center">
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                              {product.flowerName}
                            </p>
                            <h3 className="font-editorial mt-0.5 text-[20px] leading-snug text-[#2A1019]">
                              {product.name}
                            </h3>
                            <p className="mt-1 tabular-nums text-[15px] font-semibold text-[#8C1D40]">
                              ₹{product.price.toLocaleString('en-IN')}
                            </p>
                            <div className="mt-auto flex items-center gap-2 pt-3">
                              <button
                                type="button"
                                onClick={() => {
                                  onQuickAdd(product);
                                  onOpenBag();
                                }}
                                className="flex-1 rounded-full bg-[#450D20] py-2.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#8C1D40]"
                              >
                                Add to Bag
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectProduct(product);
                                  onClose();
                                }}
                                className="rounded-full border border-[#C89D7C]/45 px-4 py-2.5 text-[11px] font-semibold text-[#450D20] hover:bg-[#FBF6F3]"
                              >
                                View
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── ADDRESSES ── */}
              {activeTab === 'addresses' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-[32px] text-[#2A1019]">Saved Addresses</h2>
                      <p className="text-[13.5px] text-[#6B4350]">
                        Home, work, and gifting addresses across {activeCity.name}.
                      </p>
                    </div>
                    {editingAddress === null && (
                      <button
                        type="button"
                        onClick={() => setEditingAddress('new')}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-[#450D20] px-5 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#8C1D40]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Address</span>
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
                          flashBanner('Address saved & synced.');
                        } else {
                          updateAddress(editingAddress.id, payload);
                          flashBanner('Address updated.');
                        }
                        setEditingAddress(null);
                      }}
                    />
                  )}

                  {addresses.length === 0 && editingAddress === null ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
                      <MapPin className="mx-auto h-10 w-10 text-[#8C1D40]/45" />
                      <h3 className="font-editorial mt-4 text-[26px] text-[#2A1019]">
                        No saved addresses yet
                      </h3>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {addresses.map((addr) => (
                        <article key={addr.id} className="flex flex-col justify-between rounded-3xl border border-[#C89D7C]/30 bg-white p-5 shadow-sm">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="rounded-full bg-[#F5E8EC] px-3 py-0.5 text-[10.5px] font-semibold text-[#7A1937] uppercase">
                                {addr.type}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[11px] font-semibold text-[#8C1D40]">Default</span>
                              )}
                            </div>
                            <h4 className="font-editorial mt-3 text-[22px] text-[#2A1019]">{addr.fullName}</h4>
                            <p className="mt-1 text-[13px] leading-relaxed text-[#6B4350]">
                              {addr.flat}, {addr.street}
                              {addr.landmark ? `, Near ${addr.landmark}` : ''}
                              <br />
                              {addr.city}, {addr.state} — <strong className="tabular-nums text-[#2A1019]">{addr.pincode}</strong>
                            </p>
                            <p className="mt-1.5 tabular-nums text-[12.5px] text-[#2A1019]">{addr.mobile}</p>
                          </div>
                          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#C89D7C]/20 pt-3 text-[12px]">
                            <button type="button" onClick={() => setEditingAddress(addr)} className="inline-flex items-center gap-1 font-semibold text-[#8C1D40]">
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            {!addr.isDefault && (
                              <button type="button" onClick={() => { setDefaultAddress(addr.id); flashBanner('Default address updated.'); }} className="font-medium text-[#6B4350] hover:text-[#8C1D40]">
                                Set Default
                              </button>
                            )}
                            <button type="button" onClick={() => { deleteAddress(addr.id); flashBanner('Address removed.'); }} className="ml-auto inline-flex items-center gap-1 text-[#B42E57] hover:underline">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── REMINDERS ── */}
              {activeTab === 'reminders' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="font-editorial text-[32px] text-[#2A1019]">Gift Reminders</h2>
                      <p className="text-[13.5px] text-[#6B4350]">
                        Never miss a birthday, anniversary, or thoughtful gesture.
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
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-[#450D20] px-5 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#8C1D40]"
                      >
                        <Plus className="h-4 w-4" /> Add Reminder
                      </button>
                    )}
                  </div>

                  {showReminderForm && (
                    <form onSubmit={handleSaveReminder} noValidate className="space-y-4 rounded-3xl border border-[#C89D7C]/35 bg-white p-6 shadow-sm">
                      <h3 className="font-editorial text-[24px] text-[#2A1019]">
                        {editingReminderId ? 'Edit Gift Reminder' : 'New Gift Reminder'}
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <AuthInput id="rem-title" label="Reminder Title" placeholder="Mom's Birthday Roses" value={remTitle} onChange={(e) => setRemTitle(e.target.value)} error={remErrors.title} required />
                        <AuthInput id="rem-date" type="date" label="Occasion Date" value={remDate} onChange={(e) => setRemDate(e.target.value)} error={remErrors.date} required />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                          <label htmlFor="rem-occasion" className="block text-[12px] font-medium text-[#2D141C]">Occasion</label>
                          <select id="rem-occasion" value={remOccasion} onChange={(e) => setRemOccasion(e.target.value as GiftReminder['occasion'])} className="h-12 w-full rounded-xl border border-[#C89D7C]/38 bg-[#FBF6F3] px-3 text-[13.5px] focus:outline-none">
                            <option value="Birthday">Birthday</option>
                            <option value="Anniversary">Anniversary</option>
                            <option value="Wedding">Wedding</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <AuthInput id="rem-recipient" label="Recipient" hint="Optional" placeholder="Priya" value={remRecipient} onChange={(e) => setRemRecipient(e.target.value)} />
                        <div className="space-y-1.5">
                          <label htmlFor="rem-channel" className="block text-[12px] font-medium text-[#2D141C]">Channel</label>
                          <select id="rem-channel" value={remChannel} onChange={(e) => setRemChannel(e.target.value as GiftReminder['channel'])} className="h-12 w-full rounded-xl border border-[#C89D7C]/38 bg-[#FBF6F3] px-3 text-[13.5px] focus:outline-none">
                            <option value="Email">Email</option>
                            <option value="SMS">SMS</option>
                            <option value="In-app">In-app</option>
                          </select>
                        </div>
                      </div>
                      <AuthInput id="rem-notes" label="Notes" hint="Optional" placeholder="Loves blush roses & dark truffles" value={remNotes} onChange={(e) => setRemNotes(e.target.value)} />
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#450D20] px-6 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#8C1D40]">
                          <Check className="h-4 w-4" /> Save Reminder
                        </button>
                        <button type="button" onClick={() => setShowReminderForm(false)} className="h-11 rounded-full border border-[#C89D7C]/45 px-6 text-[11.5px] font-semibold uppercase text-[#6B4350]">
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {upcomingReminders.length === 0 ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-14 text-center">
                      <CalendarHeart className="mx-auto h-10 w-10 text-[#8C1D40]/45" />
                      <p className="font-editorial mt-4 text-[26px] text-[#2A1019]">No reminders saved yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {upcomingReminders.map((rem) => (
                        <article key={rem.id} className="rounded-3xl border border-[#C89D7C]/30 bg-white p-5 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-full bg-[#F5E8EC] px-3 py-0.5 text-[10.5px] font-semibold text-[#7A1937] uppercase">{rem.occasion}</span>
                            <span className="tabular-nums text-[12.5px] font-semibold text-[#8C1D40]">{rem.date}</span>
                          </div>
                          <h4 className="font-editorial mt-3 text-[22px] text-[#2A1019]">{rem.title}</h4>
                          {rem.recipientName && <p className="text-[12.5px] text-[#6B4350]">For {rem.recipientName} · via {rem.channel}</p>}
                          {rem.notes && <p className="mt-2 font-editorial text-[14px] italic text-[#6B4350]">“{rem.notes}”</p>}
                          <div className="mt-4 flex items-center gap-4 border-t border-[#C89D7C]/20 pt-3 text-[12px]">
                            <button type="button" onClick={() => { setEditingReminderId(rem.id); setRemTitle(rem.title); setRemOccasion(rem.occasion); setRemDate(rem.date); setRemRecipient(rem.recipientName ?? ''); setRemNotes(rem.notes ?? ''); setRemChannel(rem.channel); setShowReminderForm(true); }} className="inline-flex items-center gap-1 font-semibold text-[#8C1D40]">
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button type="button" onClick={() => { deleteReminder(rem.id); flashBanner('Reminder deleted.'); }} className="ml-auto inline-flex items-center gap-1 text-[#B42E57] hover:underline">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── FLORIST DIARY ── */}
              {activeTab === 'diary' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-editorial text-[32px] text-[#2A1019]">
                      Personal <span className="italic text-[#8C1D40]">Florist Diary</span>
                    </h2>
                    <p className="text-[13.5px] text-[#6B4350]">
                      Keep handwritten bouquet notes, messages, and flower memories in one calm notebook.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddDiary}
                    className="space-y-4 rounded-3xl border border-[#C89D7C]/45 bg-[#FFFDF8] p-6 shadow-sm"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(200,157,124,0.14) 32px)',
                    }}
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <AuthInput id="d-title" label="Note / Bouquet Title" placeholder="Sunday Sunflowers" value={diaryTitle} onChange={(e) => setDiaryTitle(e.target.value)} />
                      <AuthInput id="d-to" label="For (Optional)" placeholder="e.g. Ananya" value={diaryRecipient} onChange={(e) => setDiaryRecipient(e.target.value)} />
                      <div className="space-y-1.5">
                        <label htmlFor="d-occ" className="block text-[12px] font-medium text-[#2D141C]">Occasion</label>
                        <select id="d-occ" value={diaryOccasion} onChange={(e) => setDiaryOccasion(e.target.value)} className="h-12 w-full rounded-xl border border-[#C89D7C]/38 bg-white px-3 text-[13.5px] focus:outline-none">
                          {['Love', 'Birthday', 'Anniversary', 'Thank You', 'Sorry', 'Festive'].map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={diaryMsg}
                      onChange={(e) => setDiaryMsg(e.target.value)}
                      placeholder="Write a note straight from the heart..."
                      className="w-full rounded-2xl border border-[#C89D7C]/40 bg-white/92 p-4 font-editorial text-[15px] italic text-[#2A1019] focus:border-[#5E122C] focus:outline-none"
                      required
                    />
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#7A1937] px-6 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase shadow-md hover:brightness-110"
                    >
                      <BookOpenText className="h-4 w-4" /> Save to Diary
                    </button>
                  </form>

                  {diaryNotes.length === 0 ? (
                    <div className="rounded-3xl border border-[#C89D7C]/30 bg-white px-6 py-12 text-center text-[13.5px] text-[#6B4350]">
                      Your saved diary entries will appear here — synced across sessions.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {diaryNotes.map((n) => (
                        <article key={n.id} className="rounded-3xl border border-[#C89D7C]/35 bg-[#FFFDF8] p-5 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-full bg-[#F5E8EC] px-3 py-0.5 text-[10px] font-semibold text-[#7A1937] uppercase">
                              {n.occasionTag}
                            </span>
                            <button
                              type="button"
                              aria-label="Delete diary note"
                              onClick={() => { deleteDiaryNote(n.id); flashBanner('Note removed.'); }}
                              className="text-[#B42E57] hover:scale-110"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <h4 className="font-editorial mt-2.5 text-[21px] text-[#2A1019]">{n.bouquetTitle}</h4>
                          <p className="mt-1.5 font-editorial text-[14.5px] italic leading-relaxed text-[#5C3A45]">
                            “{n.message}”
                          </p>
                          <p className="mt-3 text-[11px] text-[#9E6B4F]">
                            {n.recipientName ? `For ${n.recipientName} · ` : ''}
                            {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── NOTIFICATIONS ── */}
              {activeTab === 'notifications' && (
                <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm sm:p-8">
                  <h2 className="font-editorial text-[32px] text-[#2A1019]">Notifications</h2>
                  <p className="mt-1 text-[13.5px] text-[#6B4350]">
                    Recent activity, account updates, and dispatch notes.
                  </p>
                  <div className="mt-6 space-y-3">
                    {orders.slice(0, 3).map((ord) => (
                      <div key={ord.orderId} className="flex items-start gap-3 rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-4">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                        <div className="text-[13px]">
                          <p className="font-semibold text-[#2A1019]">
                            Demo order #{ord.orderId} — {ORDER_STAGES[ord.stageIndex] ?? ORDER_STAGES[0]}
                          </p>
                          <p className="text-[12px] text-[#6B4350]">
                            {ord.deliveryDate} ({ord.deliverySlot}) · {ord.city}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-start gap-3 rounded-2xl border border-[#C89D7C]/25 bg-white p-4">
                      <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
                      <div className="text-[13px]">
                        <p className="font-semibold text-[#2A1019]">
                          Welcome to SUNFLORA, {user.firstName}!
                        </p>
                        <p className="text-[12px] text-[#6B4350]">
                          Manage order alerts, seasonal notes, and gift reminders inside Profile &amp; Settings.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── SECURITY ── */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="font-editorial text-[32px] text-[#2A1019]">Security &amp; Connected Accounts</h2>
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-4">
                        <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                          Login Provider
                        </p>
                        <p className="mt-1 font-semibold text-[#2A1019]">{user.authProviderLabel}</p>
                        <p className="mt-0.5 text-[11px] text-[#6B4350]">
                          {user.hasGoogleConnected ? 'Google OAuth active' : 'Protected via Clerk'}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-4">
                        <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                          Email Status
                        </p>
                        <p className="mt-1 font-semibold text-[#2A1019]">
                          {user.emailVerified ? 'Verified' : 'Pending Verification'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigateAuth('verify-status')}
                          className="mt-0.5 text-[11px] font-semibold text-[#8C1D40] underline underline-offset-2"
                        >
                          Check status
                        </button>
                      </div>
                      <div className="rounded-2xl border border-[#C89D7C]/25 bg-[#FBF6F3] p-4">
                        <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                          Primary Email
                        </p>
                        <p className="mt-1 truncate text-[13px] font-semibold text-[#2A1019]">
                          {maskEmail(user.email)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6B4350]">Encrypted via Clerk Core 3</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#C89D7C]/30 bg-white p-6 shadow-sm sm:p-8">
                    <h3 className="font-editorial text-[26px] text-[#2A1019]">Password Management</h3>
                    {user.hasPassword === false ? (
                      <div className="mt-4 rounded-2xl border border-[#C89D7C]/35 bg-[#FBF6F3] p-5 text-[13.5px] text-[#5C3A45]">
                        <p className="font-semibold text-[#2A1019]">
                          You signed in with Google.
                        </p>
                        <p className="mt-1">
                          Your account is protected directly by Google Sign-In — no separate password is required. Want an email password too? Use Forgot Password to set one securely.
                        </p>
                        <button
                          type="button"
                          onClick={() => onNavigateAuth('forgot-password')}
                          className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-[#450D20]/30 bg-white px-5 text-[11.5px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                        >
                          Set an Email Password
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleChangePassword} className="mt-5 max-w-md space-y-4">
                        {passStatus &&
                          (passStatus.ok ? (
                            <FormSuccess message={passStatus.msg} />
                          ) : (
                            <FormError message={passStatus.msg} />
                          ))}
                        <PasswordInput id="sec-current-pass" label="Current Password" autoComplete="current-password" value={currPass} onChange={(e) => setCurrPass(e.target.value)} required />
                        <div className="space-y-2">
                          <PasswordInput id="sec-new-pass" label="New Password" autoComplete="new-password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required />
                          <PasswordStrength password={newPass} />
                        </div>
                        <PasswordInput id="sec-confirm-pass" label="Confirm New Password" autoComplete="new-password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} required />
                        <AuthButton type="submit" loading={passSaving} loadingText="Updating..." showArrow={false}>
                          Update Password
                        </AuthButton>
                      </form>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#C89D7C]/35 bg-white p-6 shadow-sm">
                    <div>
                      <h3 className="font-editorial text-[24px] text-[#2A1019]">Sign Out of SUNFLORA</h3>
                      <p className="text-[13px] text-[#6B4350]">
                        Your profile, addresses, diary, and wishlist stay saved for your return.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-[#8C1D40] bg-white px-6 text-[11.5px] font-semibold tracking-[0.12em] text-[#8C1D40] uppercase hover:bg-[#8C1D40] hover:text-white"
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
