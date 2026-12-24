import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  getCityById,
  getDefaultZoneForCity,
  getSellerById,
} from './data/cities';
import {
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
import { AdminPreviewPage } from './components/store/AdminPreviewPage';
import {
  GiftAssistantModal,
  InfoPoliciesModal,
  OrderTrackerModal,
  type InfoModalTab,
} from './components/store/ExtraModals';
import {
  AccountInfoModal,
  ArticleReaderModal,
  BouquetBuilderModal,
  ProductDetailModal,
  SearchModal,
  StoreCartDrawer,
} from './components/store/StoreOverlays';

import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react';
import { useAuthContext } from './auth/AuthContext';
import type { AccountTab, AuthRoute } from './auth/types';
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
const STORAGE_CATALOG_KEY = 'sunflora_catalog_v1';
const STORAGE_CITIES_KEY = 'sunflora_cities_v1';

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
      return saved ? (JSON.parse(saved) as StoreProduct[]) : STORE_PRODUCTS;
    } catch {
      return STORE_PRODUCTS;
    }
  });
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
  const [builderOpen, setBuilderOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [giftFinderOpen, setGiftFinderOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<InfoModalTab>(null);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  const { clerkConfigured, isLoaded: authLoaded, isSignedIn, user: authUser, setReturnTo } =
    useAuthContext();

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

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseAuthHash(window.location.hash);
      setSsoCallback(parsed.ssoCallback);
      setAuthRoute(parsed.route);
      setAccountTab(parsed.tab);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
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

  const handleOrderPlaced = (order: DemoOrderRecord) => {
    setDemoOrders((prev) => [order, ...prev].slice(0, 10));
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
        {/* 1. Single Unified Frosted Header — fixed at the very top of the front page */}
        <EditorialHeader
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          cartCount={cartCount}
          wishlistCount={wishlistIds.length}
          authUser={authUser}
          isSignedIn={isSignedIn}
          onOpenAuth={(route, tab) => navigateAuth(route, tab)}
          onOpenMenu={handleOpenMenuWith}
          onOpenBuilder={() => setBuilderOpen(true)}
          onOpenGiftFinder={() => setGiftFinderOpen(true)}
          onOpenLocation={() => setAccountOpen(true)}
          onOpenSearch={() => {
            setSearchDraft(searchQuery);
            setSearchOpen(true);
          }}
          onOpenBag={() => setCartOpen(true)}
          onOpenInfo={(tab) => setInfoTab(tab)}
          onOpenShowcase={handleScrollToAnimation}
        />

        {/* 2. Combined Live WebGL2 6-Bouquet Animation Hero + 01–06 Bloom Tabs + Live Explore Store Info */}
        <WebGLHeroStage
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          products={cityProducts}
          onOpenMenu={handleOpenMenuWith}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onQuickAdd={handleQuickAdd}
          onOpenBag={() => setCartOpen(true)}
          onSkipToStore={handleScrollToStore}
        />

        {/* 3. Seamless Transition straight into Philosophy & Complete Petal-Filled Editorial Store */}
        <div
          id="editorial-store-shell"
          className="editorial-stage-bg relative z-10 scroll-mt-20 overflow-x-clip"
        >
          <FloatingPetalsBackground />
          <div className="relative z-10">
            <EditorialHomepage
              activeCity={activeCity}
              cities={cityRegistry}
              products={cityProducts}
              wishlistIds={wishlistIds}
              selectedPinZone={selectedPinZone}
              orderCount={demoOrders.length}
              onSelectCity={handleSelectCity}
              onSelectPinZone={setSelectedPinZone}
              onOpenMenu={handleOpenMenuWith}
              onOpenBuilder={() => setBuilderOpen(true)}
              onOpenGiftFinder={() => setGiftFinderOpen(true)}
              onOpenTracker={() => setTrackerOpen(true)}
              onOpenBag={() => setCartOpen(true)}
              onOpenAdmin={() => setAdminOpen(true)}
              onOpenInfo={(tab) => setInfoTab(tab)}
              onOpenArticle={(article) => setActiveArticle(article)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onToggleWishlist={handleToggleWishlist}
              onQuickAdd={handleQuickAdd}
              onOpenShowcase={handleScrollToAnimation}
              onOpenAuth={() => navigateAuth(isSignedIn ? 'account' : 'login')}
            />
          </div>
        </div>

        {/* Preserved Interactive Overlays */}
        <FlowerMenuModal
          open={menuOpen}
          initialQuery={searchQuery}
          initialOccasion={menuOccasion}
          initialSection={menuSection}
          activeCity={activeCity}
          selectedPinZone={selectedPinZone}
          products={cityProducts}
          cartItems={cartItems}
          wishlistIds={wishlistIds}
          onClose={() => setMenuOpen(false)}
          onOpenLocation={() => setAccountOpen(true)}
          onOpenBag={() => setCartOpen(true)}
          onOpenBuilder={() => setBuilderOpen(true)}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onToggleWishlist={handleToggleWishlist}
          onQuickAdd={handleQuickAdd}
          onUpdateProductQty={handleUpdateProductQty}
        />

        <SearchModal
          open={searchOpen}
          query={searchDraft}
          onChange={setSearchDraft}
          onSubmit={handleSubmitSearch}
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
          selectedPinZone={selectedPinZone}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveCartItem}
          onClear={() => setCartItems([])}
          onOrderPlaced={handleOrderPlaced}
          onOpenTracker={() => setTrackerOpen(true)}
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

        <InfoPoliciesModal
          tab={infoTab}
          activeCity={activeCity}
          onChangeTab={(tab) => setInfoTab(tab)}
          onClose={() => setInfoTab(null)}
        />

        <ArticleReaderModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
        />

        <AdminPreviewPage
          open={adminOpen}
          activeCity={activeCity}
          products={catalogProducts}
          onClose={() => setAdminOpen(false)}
          onUpdateProduct={handleAdminUpdateProduct}
          onToggleZoneSameDay={handleAdminToggleZone}
          onUpdateAnnouncement={handleAdminUpdateAnnouncement}
          onResetDefaults={handleAdminReset}
        />

        {/* Clerk SSO Redirect Callback Handler */}
        {ssoCallback && clerkConfigured && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#FFF5F7] text-[#8C1D40]">
            <div className="space-y-3 text-center">
              <p className="font-editorial text-[26px]">Completing your sign-in...</p>
              <p className="text-[13px] text-[#6B4350]">Returning you to SUNFLORA.</p>
              <AuthenticateWithRedirectCallback
                signInForceRedirectUrl="/#auth-success"
                signUpForceRedirectUrl="/#auth-success"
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
            orders={demoOrders}
            wishlistProducts={catalogProducts.filter((p) => wishlistIds.includes(p.id))}
            activeCity={activeCity}
            cities={cityRegistry}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
            onReorderItems={(items) => items.forEach((it) => handleAddToCart(it))}
            onOpenBag={() => {
              navigateAuth(null);
              setCartOpen(true);
            }}
            onOpenMenu={() => {
              navigateAuth(null);
              handleOpenMenuWith({ section: 'all' });
            }}
            onOpenInfo={(tab) => setInfoTab(tab)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
