import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  getCityById,
  getDefaultZoneForCity,
  getSellerById,
} from './data/cities';
import {
  BLOG_ARTICLES,
  CITY_REGISTRY,
  DEFAULT_CITY_ID,
  STORE_PRODUCTS,
  type BlogArticle,
  type CartItem,
  type DemoOrderRecord,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from './data/storeData';
import { EditorialHeader } from './components/editorial/EditorialHeader';
import { EditorialHomepage } from './components/editorial/EditorialHomepage';
import { FloatingPetalsBackground } from './components/editorial/FloatingPetalsBackground';
import { WebGLHeroStage } from './components/editorial/WebGLHeroStage';
import { FlowerMenuModal } from './components/store/FlowerMenuModal';
import { CustomEventModal } from './components/store/CustomEventModal';
const AdminPortal = lazy(() =>
  import('./components/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
import {
  GiftAssistantModal,
  InfoPoliciesModal,
  OrderTrackerModal,
  type InfoModalTab,
} from './components/store/ExtraModals';
import { GiftFinderFab } from './components/store/GiftFinderModal';
import {
  AccountInfoModal,
  ArticleReaderModal,
  BouquetBuilderModal,
  ProductDetailModal,
  SearchModal,
  StoreCartDrawer,
} from './components/store/StoreOverlays';
import { CheckoutSlide } from './components/store/CheckoutSlide';

import { AuthenticateWithRedirectCallback } from '@clerk/react';
import { useAuthContext } from './auth/AuthContext';
import { sunfloraApi } from './lib/api';
import { adminApi, type BannerDto, type HomepageConfigDto } from './lib/adminApi';
import type { AccountTab, AuthRoute, SavedAddress } from './auth/types';
import {
  AuthSuccessPage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerificationStatusPage,
  VerifyEmailPage,
} from './components/auth/AuthPages';
import { AccountDashboard } from './components/auth/AccountDashboard';

const STORAGE_CART_KEY = 'sunflora_cart_v1';
const STORAGE_WISHLIST_KEY = 'sunflora_wishlist_v1';
const STORAGE_CITY_KEY = 'sunflora_city_v1';
const STORAGE_PIN_KEY = 'sunflora_pin_v1';
const STORAGE_ORDERS_KEY = 'sunflora_orders_v1';
const STORAGE_CATALOG_KEY = 'sunflora_catalog_v7';
const STORAGE_CITIES_KEY = 'sunflora_cities_v1';

function isAdminUrl(): boolean {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase().replace(/^#\/?/, '');
  return path === '/admin' || hash === 'admin' || hash.startsWith('admin/');
}

function parseAuthHash(hash: string): {
  route: AuthRoute;
  tab: AccountTab;
  ssoCallback: boolean;
} {
  const clean = hash.replace(/^#\/?/, '').toLowerCase();
  if (clean.startsWith('sso-callback')) {
    return { route: null, tab: 'overview', ssoCallback: true };
  }
  switch (clean) {
    case 'login':
      return { route: 'login', tab: 'overview', ssoCallback: false };
    case 'register':
    case 'signup':
      return { route: 'register', tab: 'overview', ssoCallback: false };
    case 'forgot-password':
      return { route: 'forgot-password', tab: 'overview', ssoCallback: false };
    case 'reset-password':
      return { route: 'reset-password', tab: 'overview', ssoCallback: false };
    case 'verify-email':
      return { route: 'verify-email', tab: 'overview', ssoCallback: false };
    case 'verify-status':
      return { route: 'verify-status', tab: 'overview', ssoCallback: false };
    case 'auth-success':
      return { route: 'auth-success', tab: 'overview', ssoCallback: false };
    case 'account':
      return { route: 'account', tab: 'overview', ssoCallback: false };
    case 'account/profile':
      return { route: 'account', tab: 'profile', ssoCallback: false };
    case 'account/security':
      return { route: 'account', tab: 'security', ssoCallback: false };
    case 'account/orders':
      return { route: 'account', tab: 'orders', ssoCallback: false };
    case 'account/wishlist':
      return { route: 'account', tab: 'wishlist', ssoCallback: false };
    case 'account/addresses':
      return { route: 'account', tab: 'addresses', ssoCallback: false };
    case 'account/reminders':
      return { route: 'account', tab: 'reminders', ssoCallback: false };
    case 'account/diary':
      return { route: 'account', tab: 'diary', ssoCallback: false };
    case 'dashboard':
      return { route: 'account', tab: 'overview', ssoCallback: false };
    default:
      return { route: null, tab: 'overview', ssoCallback: false };
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [catalogProducts, setCatalogProducts] = useState<StoreProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
      if (!saved) return STORE_PRODUCTS;
      const parsed = JSON.parse(saved) as StoreProduct[];
      const map = new Map(parsed.map((p) => [p.id, p]));
      return STORE_PRODUCTS.map((fresh) => {
        const prev = map.get(fresh.id);
        if (!prev) return fresh;
        return {
          ...fresh,
          price: prev.price ?? fresh.price,
          mrp: prev.mrp ?? fresh.mrp,
          isSeasonal: prev.isSeasonal ?? fresh.isSeasonal,
          cityAvailability: prev.cityAvailability ?? fresh.cityAvailability,
        };
      });
    } catch {
      return STORE_PRODUCTS;
    }
  });

  // Always keep catalog synced with latest STORE_PRODUCTS definitions (including across Vite HMR)
  useEffect(() => {
    setCatalogProducts((prev) => {
      const prevIds = new Set(prev.map((p) => p.id));
      const missingField = prev.some((p) => !p.flowerName || !p.stemType);
      const missingItem = STORE_PRODUCTS.some((sp) => !prevIds.has(sp.id));
      if (!missingField && !missingItem && prev.length >= STORE_PRODUCTS.length) return prev;
      const map = new Map(prev.map((p) => [p.id, p]));
      return STORE_PRODUCTS.map((fresh) => {
        const old = map.get(fresh.id);
        if (!old) return fresh;
        return {
          ...fresh,
          price: old.price ?? fresh.price,
          mrp: old.mrp ?? fresh.mrp,
          isSeasonal: old.isSeasonal ?? fresh.isSeasonal,
          cityAvailability: old.cityAvailability ?? fresh.cityAvailability,
        };
      });
    });
  }, []);
  const [cityRegistry, setCityRegistry] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CITIES_KEY);
      return saved ? (JSON.parse(saved) as typeof CITY_REGISTRY) : CITY_REGISTRY;
    } catch {
      return CITY_REGISTRY;
    }
  });
  const [activeCityId, setActiveCityId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CITY_KEY);
      return getCityById(saved, CITY_REGISTRY).id;
    } catch {
      return DEFAULT_CITY_ID;
    }
  });
  const activeCity = useMemo(
    () => getCityById(activeCityId, cityRegistry),
    [activeCityId, cityRegistry]
  );

  const [selectedPinZone, setSelectedPinZone] = useState<PinZoneInfo | null>(() => {
    try {
      const savedCity = getCityById(localStorage.getItem(STORAGE_CITY_KEY), CITY_REGISTRY);
      const savedPin = localStorage.getItem(STORAGE_PIN_KEY);
      if (savedPin) {
        const matched = savedCity.deliveryZones.find((z) => z.pincode === savedPin);
        if (matched) return matched;
      }
      return getDefaultZoneForCity(savedCity);
    } catch {
      return getDefaultZoneForCity(getCityById(DEFAULT_CITY_ID, CITY_REGISTRY));
    }
  });

  const handleSelectCity = (cityId: string) => {
    const nextCity = getCityById(cityId, cityRegistry);
    setActiveCityId(nextCity.id);
    setSelectedPinZone(getDefaultZoneForCity(nextCity));
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [searchDraft, setSearchDraft] = useState('');

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOccasion, setMenuOccasion] = useState<string | null>(null);
  const [menuSection, setMenuSection] = useState<MenuSectionId | 'all'>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutCoupon, setCheckoutCoupon] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [giftFinderOpen, setGiftFinderOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [customEventOpen, setCustomEventOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(() => isAdminUrl());
  // Sync categories from live MongoDB so custom admin categories reflect in Flower Shop
  const [liveCategories, setLiveCategories] = useState<
    Array<{ id: string; label: string; shortLabel: string; note?: string; eyebrow?: string; previewImage?: string }>
  >([]);
  const [homepageConfig, setHomepageConfig] = useState<HomepageConfigDto | null>(null);
  const [activeBanners, setActiveBanners] = useState<BannerDto[]>([]);
  const [infoTab, setInfoTab] = useState<InfoModalTab>(null);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const {
    clerkConfigured,
    isLoaded: authLoaded,
    isSignedIn,
    user: authUser,
    setReturnTo,
    setPendingFeatureLabel,
    getApiToken,
  } = useAuthContext();

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const [authRoute, setAuthRoute] = useState<AuthRoute>(
    () => parseAuthHash(window.location.hash).route
  );
  const [accountTab, setAccountTab] = useState<AccountTab>(
    () => parseAuthHash(window.location.hash).tab
  );
  const [ssoCallback, setSsoCallback] = useState<boolean>(
    () => parseAuthHash(window.location.hash).ssoCallback
  );

  const navigateAuth = useCallback(
    (route: AuthRoute, tab?: AccountTab) => {
      if (route === 'account' && authLoaded && !isSignedIn) {
        setReturnTo('account');
        setAuthRoute('login');
        if (window.location.hash !== '#login') {
          window.history.replaceState(null, '', '#login');
        }
        return;
      }
      setSsoCallback(false);
      setAuthRoute(route);
      if (tab) setAccountTab(tab);
      const nextHash =
        route === 'account'
          ? tab && tab !== 'overview'
            ? `#account/${tab}`
            : '#account'
          : route
            ? `#${route}`
            : '';
      if (nextHash) {
        window.history.replaceState(null, '', nextHash);
      } else if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    },
    [authLoaded, isSignedIn, setReturnTo]
  );

  const openAdminPortal = useCallback(() => {
    setAdminOpen(true);
    if (!isAdminUrl()) {
      window.history.pushState(null, '', '#admin');
    }
  }, []);

  const closeAdminPortal = useCallback(() => {
    setAdminOpen(false);
    if (isAdminUrl()) {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  useEffect(() => {
    const syncRoutes = () => {
      const parsed = parseAuthHash(window.location.hash);
      setSsoCallback(parsed.ssoCallback);
      setAuthRoute(parsed.route);
      setAccountTab(parsed.tab);
      setAdminOpen(isAdminUrl());
    };
    window.addEventListener('hashchange', syncRoutes);
    window.addEventListener('popstate', syncRoutes);
    return () => {
      window.removeEventListener('hashchange', syncRoutes);
      window.removeEventListener('popstate', syncRoutes);
    };
  }, []);

  // Protect account route once auth finishes loading
  useEffect(() => {
    if (!authLoaded) return;
    if (authRoute === 'account' && !isSignedIn && clerkConfigured) {
      setReturnTo('account');
      setAuthRoute('login');
      window.history.replaceState(null, '', '#login');
    }
  }, [authLoaded, authRoute, isSignedIn, clerkConfigured, setReturnTo]);

  // Global homepage feature auth gate:
  // If user is not signed in yet, smoothly prompt account creation first
  const requireAuthFor = useCallback(
    (featureLabel: string, action: () => void) => {
      if (isSignedIn || !clerkConfigured) {
        action();
        return;
      }
      setPendingFeatureLabel(featureLabel);
      setPendingAction(() => action);
      setReturnTo('account');
      navigateAuth('register');
    },
    [isSignedIn, clerkConfigured, setPendingFeatureLabel, setReturnTo, navigateAuth]
  );

  // Hydrate & live-sync catalog, categories, cities, and homepage CMS from SUNFLORA Express/MongoDB backend
  const refreshStorefrontFromServer = useCallback(async () => {
    const [prodRes, catRes, cityRes, hpRes] = await Promise.all([
      sunfloraApi.getProducts({}),
      sunfloraApi.getCategories(),
      sunfloraApi.getCities(),
      adminApi.getPublicHomepage(),
    ]);
    if (prodRes.ok && prodRes.data?.products && prodRes.data.products.length > 0) {
      setCatalogProducts(prodRes.data.products);
    }
    if (catRes.ok && catRes.data?.categories && catRes.data.categories.length > 0) {
      setLiveCategories(catRes.data.categories);
    }
    if (cityRes.ok && cityRes.data?.cities && cityRes.data.cities.length > 0) {
      setCityRegistry(cityRes.data.cities);
      setSelectedPinZone((prev) => {
        const c = cityRes.data!.cities[0];
        if (!c) return prev;
        if (!prev) return getDefaultZoneForCity(c);
        return c.deliveryZones.find((z) => z.pincode === prev.pincode) ?? getDefaultZoneForCity(c);
      });
    }
    if (hpRes.ok && hpRes.data) {
      setHomepageConfig(hpRes.data.homepage);
      setActiveBanners(hpRes.data.banners);
    }
  }, []);

  useEffect(() => {
    void refreshStorefrontFromServer();
  }, [refreshStorefrontFromServer]);

  // Sync wishlist, orders & diary from SUNFLORA Express backend when authenticated
  useEffect(() => {
    if (!authLoaded || !isSignedIn) return;
    let cancelled = false;
    (async () => {
      const token = await getApiToken();
      if (!token || cancelled) return;
      const res = await sunfloraApi.getMe(token);
      if (!res.ok || !res.data || cancelled) return;
      if (res.data.addresses.length > 0) {
        setSavedAddresses(res.data.addresses);
      }
      if (res.data.wishlist.length > 0) {
        setWishlistIds((prev) => Array.from(new Set([...res.data!.wishlist, ...prev])));
      }
      if (res.data.orders.length > 0) {
        setDemoOrders((prev) => {
          const map = new Map(prev.map((o) => [o.orderId, o]));
          for (const ord of res.data!.orders) map.set(ord.orderId, ord);
          return Array.from(map.values()).slice(0, 30);
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoaded, isSignedIn, getApiToken]);

  // Scope cart & wishlist persistence per authenticated user while preserving guest items on sign-in
  const cartStorageKey = authUser?.id ? `sunflora_cart_${authUser.id}` : STORAGE_CART_KEY;
  const wishlistStorageKey = authUser?.id
    ? `sunflora_wishlist_${authUser.id}`
    : STORAGE_WISHLIST_KEY;

  useEffect(() => {
    if (!authUser?.id) return;
    try {
      const userCartRaw = localStorage.getItem(cartStorageKey);
      const userCart = userCartRaw ? (JSON.parse(userCartRaw) as CartItem[]) : [];
      const guestCartRaw = localStorage.getItem(STORAGE_CART_KEY);
      const guestCart = guestCartRaw ? (JSON.parse(guestCartRaw) as CartItem[]) : [];
      const mergedCart = [...userCart];
      for (const item of guestCart) {
        const idx = mergedCart.findIndex(
          (m) => m.productId === item.productId && (m.note ?? '') === (item.note ?? '')
        );
        if (idx >= 0) {
          mergedCart[idx] = {
            ...mergedCart[idx],
            quantity: Math.max(mergedCart[idx].quantity, item.quantity),
          };
        } else {
          mergedCart.push(item);
        }
      }
      if (mergedCart.length > 0) setCartItems(mergedCart);

      const userWishRaw = localStorage.getItem(wishlistStorageKey);
      const userWish = userWishRaw ? (JSON.parse(userWishRaw) as string[]) : [];
      const guestWishRaw = localStorage.getItem(STORAGE_WISHLIST_KEY);
      const guestWish = guestWishRaw ? (JSON.parse(guestWishRaw) as string[]) : [];
      const mergedWish = Array.from(new Set([...userWish, ...guestWish]));
      if (mergedWish.length > 0) setWishlistIds(mergedWish);
    } catch {
      // ignore storage parsing issues
    }
  }, [authUser?.id, cartStorageKey, wishlistStorageKey]);

  const [demoOrders, setDemoOrders] = useState<DemoOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDERS_KEY);
      return saved ? (JSON.parse(saved) as DemoOrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    } catch {
      // ignore storage quota errors
    }
  }, [cartItems, cartStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(wishlistStorageKey, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlistIds, wishlistStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CITY_KEY, activeCity.id);
    } catch {
      // ignore storage quota errors
    }
  }, [activeCity.id]);

  useEffect(() => {
    try {
      if (selectedPinZone) {
        localStorage.setItem(STORAGE_PIN_KEY, selectedPinZone.pincode);
      } else {
        localStorage.removeItem(STORAGE_PIN_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [selectedPinZone]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(demoOrders));
    } catch {
      // ignore storage quota errors
    }
  }, [demoOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(catalogProducts));
    } catch {
      // ignore storage quota errors
    }
  }, [catalogProducts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CITIES_KEY, JSON.stringify(cityRegistry));
    } catch {
      // ignore storage quota errors
    }
  }, [cityRegistry]);

  const cityProducts = useMemo(
    () =>
      catalogProducts.filter((p) => p.cityAvailability[activeCity.id]?.available),
    [catalogProducts, activeCity.id]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (item: CartItem) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (existing) =>
          existing.productId === item.productId &&
          (existing.note ?? '') === (item.note ?? '') &&
          existing.subtitle === item.subtitle
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        return next;
      }
      return [...prev, item];
    });
  };

  const handleQuickAdd = (product: StoreProduct) => {
    const cityAvail = product.cityAvailability[activeCity.id];
    const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
    handleAddToCart({
      id: `${product.id}-${activeCity.id}-quick`,
      productId: product.id,
      name: product.name,
      subtitle: seller ? `${seller.name} · ${activeCity.name}` : product.sourceLabel,
      image: product.image,
      unitPrice: product.price,
      quantity: 1,
    });
  };

  const handleUpdateProductQty = (productId: string, delta: number) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((it) => it.productId === productId);
      if (idx < 0) return prev;
      const next = [...prev];
      const newQty = next[idx].quantity + delta;
      if (newQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], quantity: newQty };
      }
      return next;
    });
  };

  const handleToggleWishlist = (productId: string) => {
    if (!isSignedIn && clerkConfigured) {
      requireAuthFor('Saved Wishlist', () => {
        setWishlistIds((prev) =>
          prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
        );
      });
      return;
    }
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
    if (isSignedIn) {
      void getApiToken().then((token) => {
        if (token) void sunfloraApi.toggleWishlist(productId, token);
      });
    }
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSubmitSearch = (rawQuery: string) => {
    setSearchQuery(rawQuery.trim());
    setSearchDraft(rawQuery.trim());
    setMenuOccasion(null);
    setMenuSection('all');
    setSearchOpen(false);
    setMenuOpen(true);
  };

  const handleOpenMenuWith = useCallback((opts?: {
    section?: MenuSectionId | 'all';
    query?: string;
    occasion?: string | null;
  }) => {
    setSearchQuery(opts?.query ?? '');
    setMenuOccasion(opts?.occasion ?? null);
    setMenuSection(opts?.section ?? 'all');
    setMenuOpen(true);
  }, []);

  const handleScrollToStore = useCallback(() => {
    const el = document.getElementById('editorial-store-shell');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleScrollToAnimation = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOrderConfirmed = (order: DemoOrderRecord) => {
    setDemoOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)].slice(0, 30));
    setCartItems([]);
  };

  const handleCancelOrder = (orderId: string) => {
    if (isSignedIn) {
      void getApiToken().then((token) => {
        if (token) void sunfloraApi.cancelOrder(orderId, token);
      });
    }
  };

  const handleAdminUpdateProduct = (
    id: string,
    patch: Partial<Pick<StoreProduct, 'price' | 'mrp' | 'isSeasonal'>> & {
      available?: boolean;
      sameDayEligible?: boolean;
    }
  ) => {
    setCatalogProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const currAvail = p.cityAvailability[activeCity.id];
        return {
          ...p,
          ...(patch.price !== undefined ? { price: patch.price } : {}),
          ...('mrp' in patch ? { mrp: patch.mrp } : {}),
          ...(patch.isSeasonal !== undefined ? { isSeasonal: patch.isSeasonal } : {}),
          cityAvailability: {
            ...p.cityAvailability,
            [activeCity.id]: {
              ...currAvail,
              ...(patch.available !== undefined ? { available: patch.available } : {}),
              ...(patch.sameDayEligible !== undefined
                ? { sameDayEligible: patch.sameDayEligible }
                : {}),
            },
          },
        };
      })
    );
  };

  const handleAdminToggleZone = (pincode: string) => {
    setCityRegistry((prev) =>
      prev.map((c) => {
        if (c.id !== activeCity.id) return c;
        return {
          ...c,
          deliveryZones: c.deliveryZones.map((z) =>
            z.pincode === pincode ? { ...z, sameDay: !z.sameDay } : z
          ),
        };
      })
    );
    setSelectedPinZone((prev) =>
      prev && prev.pincode === pincode ? { ...prev, sameDay: !prev.sameDay } : prev
    );
  };

  const handleAdminUpdateAnnouncement = (text: string) => {
    setCityRegistry((prev) =>
      prev.map((c) => {
        if (c.id !== activeCity.id) return c;
        return { ...c, announcements: [text, ...c.announcements.slice(1)] };
      })
    );
  };

  const handleAdminReset = () => {
    setCatalogProducts(STORE_PRODUCTS);
    setCityRegistry(CITY_REGISTRY);
    setSelectedPinZone(getDefaultZoneForCity(getCityById(DEFAULT_CITY_ID, CITY_REGISTRY)));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFF5F7] text-[#2D141C]">
        {/* Multi-flower petals gently drifting from every direction across the entire website */}
        <FloatingPetalsBackground mode="fixed" intensity={0.95} />

        {/* 1. Single Unified Frosted Header — fixed at the very top of the front page */}
        <EditorialHeader
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          authUser={authUser}
          isSignedIn={isSignedIn}
          onOpenAuth={(route, tab) => navigateAuth(route, tab)}
          onOpenMenu={(opts) =>
            requireAuthFor('Flower Shop', () => handleOpenMenuWith(opts))
          }
          onOpenBuilder={() =>
            requireAuthFor('Bouquet Studio', () => setBuilderOpen(true))
          }
          onOpenGiftFinder={() =>
            requireAuthFor('Gift Finder', () => setGiftFinderOpen(true))
          }
          onOpenLocation={() =>
            requireAuthFor('Delivery Zones', () => setAccountOpen(true))
          }
          onOpenSearch={() =>
            requireAuthFor('Search Flowers', () => {
              setSearchDraft(searchQuery);
              setSearchOpen(true);
            })
          }
          onOpenBag={() =>
            requireAuthFor('Shopping Bag', () => setCartOpen(true))
          }
          onOpenInfo={(tab) => setInfoTab(tab)}
          onOpenShowcase={handleScrollToAnimation}
        />

        {/* 2. Combined Live WebGL2 6-Bouquet Animation Hero + 01–06 Bloom Tabs + Live Explore Store Info */}
        <WebGLHeroStage
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          products={cityProducts}
          onOpenMenu={(opts) =>
            requireAuthFor('Flower Shop', () => handleOpenMenuWith(opts))
          }
          onSelectProduct={(p) =>
            requireAuthFor(p.name, () => setSelectedProduct(p))
          }
          onQuickAdd={(p) =>
            requireAuthFor(`Add ${p.name}`, () => {
              handleQuickAdd(p);
              setCartOpen(true);
            })
          }
          onOpenBag={() =>
            requireAuthFor('Shopping Bag', () => setCartOpen(true))
          }
          onSkipToStore={handleScrollToStore}
        />

        {/* 3. Seamless Transition straight into Philosophy & Complete Petal-Filled Editorial Store */}
        <div
          id="editorial-store-shell"
          className="editorial-stage-bg relative z-10 scroll-mt-20 overflow-x-clip"
        >
          <div className="relative z-10">
            <EditorialHomepage
              activeCity={activeCity}
              cities={cityRegistry}
              products={cityProducts}
              wishlistIds={wishlistIds}
              selectedPinZone={selectedPinZone}
              orderCount={demoOrders.length}
              homepageConfig={homepageConfig}
              activeBanners={activeBanners}
              onSelectCity={handleSelectCity}
              onSelectPinZone={setSelectedPinZone}
              onOpenMenu={(opts) =>
                requireAuthFor('Flower Shop', () => handleOpenMenuWith(opts))
              }
              onOpenBuilder={() =>
                requireAuthFor('Bouquet Studio', () => setBuilderOpen(true))
              }
              onOpenGiftFinder={() =>
                requireAuthFor('Gift Finder', () => setGiftFinderOpen(true))
              }
              onOpenTracker={() =>
                requireAuthFor('Order Tracker', () => setTrackerOpen(true))
              }
              onOpenBag={() =>
                requireAuthFor('Shopping Bag', () => setCartOpen(true))
              }
              onOpenAdmin={openAdminPortal}
              onOpenInfo={(tab) => setInfoTab(tab)}
              onOpenArticle={(article) => setActiveArticle(article)}
              onSelectProduct={(p) =>
                requireAuthFor(p.name, () => setSelectedProduct(p))
              }
              onToggleWishlist={handleToggleWishlist}
              onQuickAdd={(p) =>
                requireAuthFor(`Add ${p.name}`, () => {
                  handleQuickAdd(p);
                  setCartOpen(true);
                })
              }
              onOpenShowcase={handleScrollToAnimation}
              onOpenAuth={() => navigateAuth(isSignedIn ? 'account' : 'register')}
              onOpenCustomEvent={() => setCustomEventOpen(true)}
            />
          </div>
        </div>

        {/* Floating Homepage Gift Finder Icon — opens the animated slide-over Gift Finder Studio */}
        {!authRoute &&
          !ssoCallback &&
          !menuOpen &&
          !searchOpen &&
          !cartOpen &&
          !builderOpen &&
          !accountOpen &&
          !giftFinderOpen &&
          !trackerOpen &&
          !adminOpen &&
          !infoTab &&
          !activeArticle &&
          !selectedProduct && (
            <GiftFinderFab
              onClick={() =>
                requireAuthFor('Gift Finder', () => setGiftFinderOpen(true))
              }
            />
          )}

        {/* Preserved Interactive Overlays */}
        <FlowerMenuModal
          open={menuOpen}
          initialQuery={searchQuery}
          initialOccasion={menuOccasion}
          initialSection={menuSection}
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          products={cityProducts}
          categories={liveCategories}
          cartItems={cartItems}
          wishlistIds={wishlistIds}
          onClose={() => setMenuOpen(false)}
          onOpenLocation={() => setAccountOpen(true)}
          onOpenBag={() => setCartOpen(true)}
          onOpenBuilder={() => setBuilderOpen(true)}
          onOpenGiftFinder={() => setGiftFinderOpen(true)}
          onOpenInfo={(tab) => setInfoTab(tab)}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onToggleWishlist={handleToggleWishlist}
          onQuickAdd={handleQuickAdd}
          onUpdateProductQty={handleUpdateProductQty}
        />

        <SearchModal
          open={searchOpen}
          query={searchDraft}
          products={cityProducts}
          onChange={setSearchDraft}
          onSubmit={handleSubmitSearch}
          onSelectProduct={(p) => {
            setSearchOpen(false);
            requireAuthFor(p.name, () => setSelectedProduct(p));
          }}
          onClose={() => setSearchOpen(false)}
        />

        <ProductDetailModal
          product={selectedProduct}
          allProducts={cityProducts}
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
          onClose={() => setSelectedProduct(null)}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={(item) => {
            handleAddToCart(item);
            setCartOpen(true);
          }}
        />

        <StoreCartDrawer
          open={cartOpen}
          activeCity={activeCity}
          items={cartItems}
          allProducts={cityProducts}
          selectedPinZone={selectedPinZone}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveCartItem}
          onQuickAddProduct={handleQuickAdd}
          onProceedToCheckout={(couponCode) => {
            setCheckoutCoupon(couponCode);
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />

        <CheckoutSlide
          open={checkoutOpen}
          items={cartItems}
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          authUser={authUser}
          savedAddresses={savedAddresses}
          initialCoupon={checkoutCoupon}
          getApiToken={isSignedIn ? getApiToken : undefined}
          onClose={() => setCheckoutOpen(false)}
          onBackToBag={() => {
            setCheckoutOpen(false);
            setCartOpen(true);
          }}
          onOrderConfirmed={handleOrderConfirmed}
          onOpenTracker={() => {
            setCheckoutOpen(false);
            setTrackerOpen(true);
          }}
        />

        <BouquetBuilderModal
          open={builderOpen}
          onClose={() => setBuilderOpen(false)}
          onAdd={(item) => {
            handleAddToCart(item);
            setCartOpen(true);
          }}
        />

        <AccountInfoModal
          open={accountOpen}
          activeCity={activeCity}
          cities={cityRegistry}
          selectedPinZone={selectedPinZone}
          wishlistCount={wishlistIds.length}
          wishlistProducts={cityProducts.filter((p) => wishlistIds.includes(p.id))}
          onSelectCity={handleSelectCity}
          onSelectZone={setSelectedPinZone}
          onSelectProduct={setSelectedProduct}
          onToggleWishlist={handleToggleWishlist}
          onClose={() => setAccountOpen(false)}
        />

        <GiftAssistantModal
          open={giftFinderOpen}
          products={cityProducts}
          activeCity={activeCity}
          onClose={() => setGiftFinderOpen(false)}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onQuickAdd={(p) => {
            handleQuickAdd(p);
            setGiftFinderOpen(false);
            setCartOpen(true);
          }}
        />

        <OrderTrackerModal
          open={trackerOpen}
          orders={demoOrders}
          activeCity={activeCity}
          onClose={() => setTrackerOpen(false)}
          onOpenMenu={() => handleOpenMenuWith({ section: 'all' })}
        />

        <CustomEventModal
          open={customEventOpen}
          activeCity={activeCity}
          onClose={() => setCustomEventOpen(false)}
        />

        <InfoPoliciesModal
          tab={infoTab}
          activeCity={activeCity}
          onChangeTab={(tab) => setInfoTab(tab)}
          onClose={() => setInfoTab(null)}
        />

        <ArticleReaderModal
          article={activeArticle}
          allArticles={BLOG_ARTICLES}
          onSelectArticle={(next) => setActiveArticle(next)}
          onOpenShop={() => handleOpenMenuWith({ section: 'all' })}
          onClose={() => setActiveArticle(null)}
        />

        {adminOpen && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#11182E] text-white">
                <p className="text-sm font-medium tracking-wide text-white/80">
                  Loading SUNFLORA Command Center…
                </p>
              </div>
            }
          >
            <AdminPortal
              open={adminOpen}
              activeCity={activeCity}
              onClose={closeAdminPortal}
              onStorefrontSync={refreshStorefrontFromServer}
            />
          </Suspense>
        )}

        {/* Clerk SSO Redirect Callback Handler */}
        {ssoCallback && clerkConfigured && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#FBF6F3] text-[#450D20]">
            <div className="space-y-3 rounded-3xl border border-[#C89D7C]/35 bg-white px-10 py-8 text-center shadow-xl">
              <p className="font-editorial text-[28px]">Completing Google Sign-In...</p>
              <p className="text-[13px] text-[#6B4350]">Opening your personal SUNFLORA dashboard.</p>
              <AuthenticateWithRedirectCallback
                signInForceRedirectUrl="/#account"
                signUpForceRedirectUrl="/#account"
              />
            </div>
          </div>
        )}

        {/* Dedicated Rose & White Authentication Pages */}
        {authRoute === 'login' && (
          <LoginPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'register' && (
          <RegisterPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'forgot-password' && (
          <ForgotPasswordPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'reset-password' && (
          <ResetPasswordPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'verify-email' && (
          <VerifyEmailPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'verify-status' && (
          <VerificationStatusPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'auth-success' && (
          <AuthSuccessPage
            onNavigate={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onOpenPolicy={(tab) => setInfoTab(tab)}
          />
        )}
        {authRoute === 'account' && (
          <AccountDashboard
            activeTab={accountTab}
            onChangeTab={(tab) => navigateAuth('account', tab)}
            onNavigateAuth={(r) => navigateAuth(r)}
            onClose={() => navigateAuth(null)}
            onResumePendingFeature={
              pendingAction
                ? () => {
                    const fn = pendingAction;
                    setPendingAction(null);
                    navigateAuth(null);
                    fn();
                  }
                : undefined
            }
            orders={demoOrders}
            wishlistProducts={catalogProducts.filter((p) => wishlistIds.includes(p.id))}
            activeCity={activeCity}
            cities={cityRegistry}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
            onReorderItems={(items) => items.forEach((it) => handleAddToCart(it))}
            onCancelOrder={handleCancelOrder}
            onOpenBag={() => {
              navigateAuth(null);
              setCartOpen(true);
            }}
            onOpenMenu={() => {
              navigateAuth(null);
              handleOpenMenuWith({ section: 'all' });
            }}
            onOpenBuilder={() => {
              navigateAuth(null);
              setBuilderOpen(true);
            }}
            onOpenInfo={(tab) => setInfoTab(tab)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
