import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Flower2,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  APPROVED_LOGO_SRC,
  OCCASIONS_LIST,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
} from '../../data/storeData';

import type { AccountTab, AuthRoute, AuthUser } from '../../auth/types';

type MegaMenuKey = 'flowers' | 'gifts' | 'collections' | 'occasions' | null;

interface EditorialHeaderProps {
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  cartCount: number;
  wishlistCount: number;
  authUser?: AuthUser | null;
  isSignedIn?: boolean;
  onOpenAuth?: (route: AuthRoute, tab?: AccountTab) => void;
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string; occasion?: string | null }) => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder: () => void;
  onOpenLocation: () => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
  onOpenShowcase: () => void;
}

const FLOWER_MENU_LINKS: { label: string; note: string; section: MenuSectionId | 'all'; query?: string }[] = [
  { label: 'All Fresh Flowers', note: 'Complete studio flower shop', section: 'all' },
  { label: 'Signature Bouquets', note: 'Hand-tied seasonal wraps', section: 'signature-bouquets' },
  { label: 'Heirloom Roses & Tulips', note: 'Crimson, blush & arching stems', section: 'roses-romance' },
  { label: 'Sunflowers & Meadow', note: 'Golden stems & chamomile', section: 'sunflowers-brights' },
  { label: 'Lilies & Orchids', note: 'Stoneware vases & aromatic stems', section: 'lilies-orchids' },
];

const GIFT_MENU_LINKS: { label: string; note: string; section: MenuSectionId | 'all'; query?: string }[] = [
  { label: 'Artisan Gift Hampers', note: 'Eggless truffles & keepsake boxes', section: 'gifts-hampers' },
  { label: 'Flowers + Gift Combos', note: 'Curated pairings ready to send', section: 'combos' },
  { label: 'Chocolates & Sweet Boxes', note: 'Dark cocoa truffles & craft bars', section: 'gifts-hampers', query: 'chocolate' },
  { label: 'Soft Plush Keepsakes', note: 'Cream teddy sets & note cards', section: 'gifts-hampers', query: 'teddy' },
  { label: 'Indoor Plants & Vases', note: 'Living ceramic arrangements', section: 'lilies-orchids' },
];

const COLLECTION_MENU_LINKS: { num: string; label: string; note: string; section: MenuSectionId; query?: string }[] = [
  { num: '01', label: 'The Rose Edit', note: 'Garden & heirloom crimson', section: 'roses-romance' },
  { num: '02', label: 'Sunshine Collection', note: 'Golden sunflowers & daisies', section: 'sunflowers-brights' },
  { num: '03', label: 'Seasonal Flowers', note: 'Tulips, lavender & bluebells', section: 'signature-bouquets' },
  { num: '04', label: 'The Lily Collection', note: 'Fragrant white oriental lilies', section: 'lilies-orchids' },
  { num: '05', label: 'Orchid & Luxury', note: 'Matte ceramic vase pieces', section: 'lilies-orchids' },
  { num: '06', label: 'Wildflower Stories', note: 'Unstructured meadow posies', section: 'sunflowers-brights', query: 'daisy' },
];

const HEADER_IMAGES = {
  flowers: '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
  gifts: '/src/assets/images/product_chocolate_hamper_1798097328828.jpg',
  collections: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
  occasions: '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg',
};

export function EditorialHeader({
  activeCity,
  selectedPinZone,
  cartCount,
  wishlistCount,
  authUser,
  isSignedIn,
  onOpenAuth,
  onOpenMenu,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenLocation,
  onOpenSearch,
  onOpenBag,
  onOpenInfo,
  onOpenShowcase,
}: EditorialHeaderProps) {
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [activeMega, setActiveMega] = useState<MegaMenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const closeAll = () => {
    setActiveMega(null);
    setMobileOpen(false);
  };

  const navItems: { id: MegaMenuKey; label: string }[] = [
    { id: 'flowers', label: 'Flowers' },
    { id: 'gifts', label: 'Gifts' },
    { id: 'collections', label: 'Collections' },
    { id: 'occasions', label: 'Occasions' },
  ];

  return (
    <div
      ref={navRef}
      className="fixed left-0 right-0 top-0 z-50 w-full"
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Crisp Silk Porcelain & Velvet Wine Unified Header */}
      <header
        className={`relative border-b transition-all duration-300 ${
          scrolled || activeMega
            ? 'border-[#C89D7C]/35 bg-[#FBF6F3]/96 shadow-[0_16px_38px_-24px_rgba(42,16,25,0.42)] backdrop-blur-xl'
            : 'border-[#C89D7C]/22 bg-[#FBF6F3]/92 backdrop-blur-lg'
        }`}
      >
        {/* Slim Velvet Wine Dispatch Strip */}
        <AnimatePresence initial={false}>
          {announcementVisible && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden bg-gradient-to-r from-[#24050F] via-[#4E0F24] to-[#24050F] text-[#FBF6F3]"
            >
              <div className="mx-auto flex h-7 max-w-[1440px] items-center justify-between px-4 sm:px-8">
                <div className="hidden w-5 sm:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onOpenMenu({ section: 'all' })}
                  className="group inline-flex items-center gap-2 whitespace-nowrap text-[10.5px] font-medium tracking-[0.14em] text-[#FBF6F3]/95 hover:text-[#F6D68B]"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-[#F6D68B]" />
                  <span className="truncate">
                    {activeCity.announcements[0] || `${activeCity.name} Studio · Same-Day Delivery before 6:30 PM · Code SUNFLORA10`}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#E9CEB7] transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  aria-label="Dismiss announcement"
                  onClick={() => setAnnouncementVisible(false)}
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-[#E9CEB7]/75 transition-colors hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scroll Progress Champagne Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#8C1D40] via-[#C89D7C] to-[#F6D68B] transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />

        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          {/* Left: Mobile Trigger + Approved Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center text-[#8C1D40] transition-colors hover:bg-[#FCE4EA] lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            </button>

            <a
              href="#top"
              aria-label="SUNFLORA Home"
              onClick={(e) => {
                e.preventDefault();
                closeAll();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex shrink-0 items-center gap-2.5"
            >
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA — Flowers, Gifts & Happiness"
                className="h-10 w-auto object-contain brightness-[1.03] contrast-[1.06] mix-blend-multiply sm:h-11"
              />
            </a>
          </div>

          {/* Centre: Desktop Editorial Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex xl:gap-8"
          >
            {navItems.map((item) => {
              const isOpen = activeMega === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveMega(item.id)}
                  onClick={() => setActiveMega(isOpen ? null : item.id)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 text-[13px] font-medium tracking-[0.04em] transition-colors ${
                    isOpen ? 'text-[#8C1D40]' : 'text-[#2D141C] hover:text-[#8C1D40]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#8C1D40]' : ''}`}
                    strokeWidth={1.7}
                  />
                </button>
              );
            })}

            <button
              type="button"
              onMouseEnter={() => setActiveMega(null)}
              onClick={() => {
                closeAll();
                onOpenMenu({ section: 'all' });
              }}
              className="whitespace-nowrap shrink-0 py-1 text-[13px] font-semibold tracking-[0.04em] text-[#8C1D40] transition-colors hover:text-[#4E0F24]"
            >
              Flower Shop
            </button>

            <button
              type="button"
              onMouseEnter={() => setActiveMega(null)}
              onClick={() => {
                closeAll();
                onOpenBuilder();
              }}
              className="whitespace-nowrap shrink-0 border-b border-[#8C1D40]/40 py-1 text-[13px] font-medium tracking-[0.04em] text-[#8C1D40] transition-colors hover:border-[#8C1D40] hover:text-[#4E0F24]"
            >
              Make Your Bunch
            </button>
          </nav>

          {/* Right: Location + Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenLocation}
              aria-label={`Delivery location: ${activeCity.name}${selectedPinZone ? ` ${selectedPinZone.pincode}` : ''}`}
              className="hidden items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-[#C89D7C]/45 bg-white px-3.5 py-1.5 text-[11.5px] font-medium text-[#450D20] transition-colors hover:border-[#6E1734]/55 hover:bg-[#F6E9ED] sm:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9E6B4F]" strokeWidth={1.8} />
              <span>
                {activeCity.name}
                {selectedPinZone ? ` · ${selectedPinZone.pincode}` : ''}
              </span>
            </button>

            <button
              type="button"
              aria-label="Search flowers and gifts"
              onClick={() => {
                closeAll();
                onOpenSearch();
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#2A1019] transition-colors hover:bg-[#F6E9ED] hover:text-[#6E1734]"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              aria-label={isSignedIn && authUser ? `My Account (${authUser.firstName})` : 'Sign in or create account'}
              onClick={() => {
                closeAll();
                if (onOpenAuth) {
                  onOpenAuth(isSignedIn ? 'account' : 'login');
                } else {
                  onOpenLocation();
                }
              }}
              className={`hidden h-9 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full transition-colors sm:inline-flex ${
                isSignedIn && authUser
                  ? 'border border-[#C89D7C]/45 bg-white px-2.5 text-[12px] font-medium text-[#450D20] hover:border-[#6E1734]/60 hover:bg-[#F6E9ED]'
                  : 'w-9 text-[#2A1019] hover:bg-[#F6E9ED] hover:text-[#6E1734]'
              }`}
            >
              {isSignedIn && authUser ? (
                <>
                  {authUser.photoUrl ? (
                    <img
                      src={authUser.photoUrl}
                      alt=""
                      className="h-5 w-5 rounded-full object-cover ring-1 ring-[#C89D7C]/50"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#450D20] to-[#8C1D40] text-[10px] font-semibold text-white"
                    >
                      {authUser.firstName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[92px] truncate">{authUser.firstName}</span>
                </>
              ) : (
                <User className="h-[18px] w-[18px]" strokeWidth={1.7} />
              )}
            </button>

            <button
              type="button"
              aria-label={`Wishlist (${wishlistCount} saved)`}
              onClick={() => {
                closeAll();
                onOpenLocation();
              }}
              className="relative inline-flex h-9 items-center justify-center gap-1 rounded-full px-2 text-[#2A1019] transition-colors hover:bg-[#F6E9ED] hover:text-[#6E1734]"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {wishlistCount > 0 && (
                <span className="tabular-nums text-[11px] font-semibold text-[#6E1734]">
                  {wishlistCount}
                </span>
              )}
            </button>

            <motion.button
              key={cartCount}
              type="button"
              initial={cartCount > 0 ? { scale: 1.12 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              aria-label={`Shopping bag (${cartCount} items)`}
              onClick={() => {
                closeAll();
                onOpenBag();
              }}
              className="relative inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-3.5 text-white shadow-[0_10px_22px_-10px_rgba(45,6,19,0.75)] transition-all hover:brightness-110"
            >
              <ShoppingBag className="h-[15px] w-[15px] text-[#E9CEB7]" strokeWidth={1.8} />
              <span className="tabular-nums text-[12px] font-semibold">{cartCount}</span>
            </motion.button>
          </div>
        </div>

        {/* Desktop Mega Menu Panel */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              key={activeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 top-full hidden border-b border-[#8C1D40]/18 bg-white shadow-[0_28px_64px_-24px_rgba(78,15,36,0.24)] lg:block"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-10 px-10 py-10">
                {/* Left columns */}
                <div className="col-span-7 flex flex-col justify-between">
                  {activeMega === 'flowers' && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8C1D40]">
                        Fresh Cut &amp; Hand-Tied
                      </p>
                      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4">
                        {FLOWER_MENU_LINKS.map((link) => (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => {
                              closeAll();
                              onOpenMenu({ section: link.section, query: link.query });
                            }}
                            className="group border-b border-[#8C1D40]/12 pb-3 text-left transition-colors hover:border-[#8C1D40]"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-editorial text-[19px] text-[#2D141C] group-hover:text-[#8C1D40]">
                                {link.label}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#8C1D40]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#8C1D40]" />
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#6B4350]">{link.note}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMega === 'gifts' && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8C1D40]">
                        Hampers, Combos &amp; Keepsakes
                      </p>
                      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4">
                        {GIFT_MENU_LINKS.map((link) => (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => {
                              closeAll();
                              onOpenMenu({ section: link.section, query: link.query });
                            }}
                            className="group border-b border-[#8C1D40]/12 pb-3 text-left transition-colors hover:border-[#8C1D40]"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-editorial text-[19px] text-[#2D141C] group-hover:text-[#8C1D40]">
                                {link.label}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#8C1D40]/60 transition-transform group-hover:translate-x-1 group-hover:text-[#8C1D40]" />
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#6B4350]">{link.note}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMega === 'collections' && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8C1D40]">
                        Six Seasonal Edits
                      </p>
                      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4">
                        {COLLECTION_MENU_LINKS.map((col) => (
                          <button
                            key={col.num}
                            type="button"
                            onClick={() => {
                              closeAll();
                              onOpenMenu({ section: col.section, query: col.query });
                            }}
                            className="group border-b border-[#8C1D40]/12 pb-3 text-left transition-colors hover:border-[#8C1D40]"
                          >
                            <div className="flex items-baseline gap-3">
                              <span className="tabular-nums text-[11px] font-semibold text-[#8C1D40]">
                                {col.num}
                              </span>
                              <span className="font-editorial text-[19px] text-[#2D141C] group-hover:text-[#8C1D40]">
                                {col.label}
                              </span>
                            </div>
                            <p className="mt-0.5 pl-7 text-[12px] text-[#6B4350]">{col.note}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMega === 'occasions' && (
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8C1D40]">
                        Shop by Moment
                      </p>
                      <div className="mt-5 grid grid-cols-3 gap-x-6 gap-y-3">
                        {OCCASIONS_LIST.map((occ) => (
                          <button
                            key={occ.id}
                            type="button"
                            onClick={() => {
                              closeAll();
                              onOpenMenu({ occasion: occ.label });
                            }}
                            className="group flex items-center justify-between border-b border-[#8C1D40]/12 py-2 text-left text-[13.5px] text-[#2D141C] transition-colors hover:border-[#8C1D40] hover:text-[#8C1D40]"
                          >
                            <span>{occ.label}</span>
                            <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Utility row at bottom of mega menu */}
                  <div className="mt-8 flex items-center gap-6 text-[12px] font-semibold text-[#8C1D40]">
                    <button
                      type="button"
                      onClick={() => {
                        closeAll();
                        onOpenMenu({ section: 'all' });
                      }}
                      className="editorial-link whitespace-nowrap"
                    >
                      <Flower2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>Full Flower Shop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeAll();
                        onOpenGiftFinder();
                      }}
                      className="editorial-link whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
                      <span>Gift Finder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeAll();
                        onOpenShowcase();
                      }}
                      className="editorial-link whitespace-nowrap text-[#6B4350] hover:text-[#8C1D40]"
                    >
                      <span>6-Bloom Animation ↑</span>
                    </button>
                  </div>
                </div>

                {/* Right editorial photo */}
                <div className="col-span-5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#8C1D40]/14 bg-[#FCE4EA]">
                    <img
                      src={HEADER_IMAGES[activeMega]}
                      alt={`SUNFLORA ${activeMega} editorial preview`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px] text-[#6B4350]">
                    <span>Fresh morning cut stems in {activeCity.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        closeAll();
                        onOpenBuilder();
                      }}
                      className="font-semibold text-[#8C1D40] underline underline-offset-4"
                    >
                      Build a custom bunch
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#4E0F24]/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full max-w-[340px] flex-col bg-[#FFF5F7] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#8C1D40]/14 bg-white px-5 py-4">
                <img
                  src={APPROVED_LOGO_SRC}
                  alt="SUNFLORA"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center text-[#8C1D40]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <button
                  type="button"
                  onClick={() => {
                    closeAll();
                    onOpenLocation();
                  }}
                  className="mb-3 flex w-full items-center justify-between border border-[#8C1D40]/20 bg-white px-3.5 py-2.5 text-left text-[13px] text-[#8C1D40]"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <MapPin className="h-4 w-4" strokeWidth={1.7} />
                    {activeCity.name}
                    {selectedPinZone ? ` · ${selectedPinZone.pincode}` : ''}
                  </span>
                  <span className="text-[11px] font-semibold text-[#6B4350]">
                    Change
                  </span>
                </button>

                {onOpenAuth && (
                  <div className="mb-5 grid grid-cols-2 gap-2">
                    {isSignedIn && authUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          closeAll();
                          onOpenAuth('account');
                        }}
                        className="col-span-2 flex items-center justify-center gap-2 bg-[#8C1D40] px-4 py-2.5 text-[12px] font-semibold tracking-[0.1em] text-white uppercase"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>My Account ({authUser.firstName})</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            closeAll();
                            onOpenAuth('login');
                          }}
                          className="bg-[#8C1D40] px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-white uppercase"
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closeAll();
                            onOpenAuth('register');
                          }}
                          className="border border-[#8C1D40]/25 bg-white px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase"
                        >
                          Register
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div className="space-y-1">
                  {[
                    { label: 'Flower Shop', action: () => onOpenMenu({ section: 'all' }) },
                    { label: 'Gifts & Hampers', action: () => onOpenMenu({ section: 'gifts-hampers' }) },
                    { label: 'Flower + Gift Combos', action: () => onOpenMenu({ section: 'combos' }) },
                    { label: 'Signature Collections', action: () => onOpenMenu({ section: 'signature-bouquets' }) },
                    { label: 'Make Your Bunch', action: onOpenBuilder },
                    { label: 'Gift Finder', action: onOpenGiftFinder },
                    { label: '6-Bloom Animation ↑', action: onOpenShowcase },
                    { label: 'Our Story', action: () => onOpenInfo('about') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        closeAll();
                        item.action();
                      }}
                      className="flex w-full items-center justify-between border-b border-[#8C1D40]/12 py-3.5 text-left font-editorial text-[21px] text-[#2D141C] hover:text-[#8C1D40]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-[#8C1D40]/70" />
                    </button>
                  ))}
                </div>

                <div className="mt-8">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C1D40]">
                    Popular Occasions
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {OCCASIONS_LIST.slice(0, 6).map((occ) => (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => {
                          closeAll();
                          onOpenMenu({ occasion: occ.label });
                        }}
                        className="border border-[#8C1D40]/16 bg-white px-3 py-2 text-left text-[12.5px] text-[#2D141C] hover:border-[#8C1D40] hover:text-[#8C1D40]"
                      >
                        {occ.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#8C1D40]/14 bg-white px-5 py-4 text-[12px] text-[#6B4350]">
                {activeCity.name}, {activeCity.state} · Same-Day Delivery
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
