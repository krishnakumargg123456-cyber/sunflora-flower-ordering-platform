import { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { BRAND_LOGO_SRC } from '../data/catalog';
import type { CategoryFilter } from '../types/store';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  onNavigateFilter: (filter: CategoryFilter, sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export function Header({
  cartCount,
  wishlistCount,
  onNavigateFilter,
  onOpenSearch,
  onOpenCart,
  onOpenWishlist,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; filter: CategoryFilter; sectionId: string }[] = [
    { label: 'Home', filter: 'all', sectionId: 'top' },
    { label: 'Flowers', filter: 'flowers', sectionId: 'collection' },
    { label: 'Gifts', filter: 'gifts', sectionId: 'collection' },
    { label: 'Combos', filter: 'combos', sectionId: 'collection' },
    { label: 'Occasions', filter: 'all', sectionId: 'occasions' },
  ];

  const handleNavClick = (filter: CategoryFilter, sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateFilter(filter, sectionId);
  };

  return (
    <div className="sticky top-0 z-40">
      {bannerVisible && (
        <div className="relative flex h-8 items-center justify-center bg-[#1A3320] px-10 text-xs text-[#FFF9EC]">
          <p className="truncate tracking-[0.01em]">
            Same-day delivery across Patna · Free delivery on orders above{' '}
            <span className="tabular-nums font-medium text-[#F5B51B]">₹999</span>
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss delivery announcement"
            className="absolute right-3 flex h-6 w-6 items-center justify-center text-[#FFF9EC]/75 transition-colors hover:text-[#FFF9EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B51B]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#24452B]/12 bg-[#FFFDF7]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark using user's actual Sunflora logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('all', 'top');
            }}
            aria-label="Sunflora Home"
            className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
          >
            <div className="relative h-11 w-[132px] overflow-hidden sm:h-12 sm:w-[148px]">
              <img
                src={BRAND_LOGO_SRC}
                alt="Sunflora"
                referrerPolicy="no-referrer"
                className="h-[155%] w-full max-w-none -translate-y-[6%] object-cover object-top mix-blend-multiply"
              />
            </div>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.filter, item.sectionId)}
                className="group relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-[#24452B]/85 transition-colors hover:text-[#1A3320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
              >
                {item.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D99B48] transition-transform duration-200 group-hover:scale-x-100" />
              </button>
            ))}
          </nav>

          {/* Zone 3: Search + Bag primary action */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search flowers and gifts"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#24452B] transition-colors hover:bg-[#F4EEE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B]"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#24452B] px-4 text-sm font-semibold text-[#FFFDF7] transition-colors duration-150 hover:bg-[#1A3320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24452B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF7]"
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.9]" />
              <span>Bag</span>
              <span className="tabular-nums text-[#F5B51B]">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#24452B] transition-colors hover:bg-[#F4EEE0] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#24452B]/10 bg-[#FFFDF7] px-4 pb-5 pt-3 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#24452B]/8">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.filter, item.sectionId)}
                  className="flex min-h-[44px] items-center justify-between py-2.5 text-left text-base font-medium text-[#1B2A1E]"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#526355]">→</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="flex min-h-[44px] items-center justify-between py-2.5 text-left text-base font-medium text-[#1B2A1E]"
              >
                <span>Saved Wishlist</span>
                <span className="tabular-nums text-xs text-[#526355]">{wishlistCount}</span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
