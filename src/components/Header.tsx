import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { ProductCategory } from '../types/print';

interface HeaderProps {
  activeView: string;
  activeCategory: ProductCategory;
  cartCount: number;
  onNavigateHome: (category?: ProductCategory) => void;
  onOpenTemplates: () => void;
  onOpenStudio: () => void;
  onOpenCart: () => void;
}

export function Header({
  activeView,
  activeCategory,
  cartCount,
  onNavigateHome,
  onOpenTemplates,
  onOpenStudio,
  onOpenCart,
}: HeaderProps) {
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      label: 'Visiting Cards',
      active: activeView === 'home' && activeCategory === 'visiting-cards',
      onClick: () => onNavigateHome('visiting-cards'),
    },
    {
      label: 'Custom Apparel',
      active: activeView === 'home' && activeCategory === 'apparel',
      onClick: () => onNavigateHome('apparel'),
    },
    {
      label: 'Stationery',
      active: activeView === 'home' && activeCategory === 'stationery',
      onClick: () => onNavigateHome('stationery'),
    },
    {
      label: 'Templates',
      active: activeView === 'templates',
      onClick: onOpenTemplates,
    },
    {
      label: 'Design Studio',
      active: activeView === 'studio',
      onClick: onOpenStudio,
    },
  ];

  return (
    <div className="sticky top-0 z-40 bg-white">
      {/* Slim dismissible promotional bar (<= 36px, non-sticky/hidden on compact mobile to respect 15% cap) */}
      {!promoDismissed && (
        <div className="hidden sm:flex h-9 items-center justify-center bg-[#14181F] px-6 text-xs text-white">
          <p className="truncate text-center">
            First business order? Use code{' '}
            <span className="font-mono font-semibold text-[#7DD3FC]">NEW15</span>{' '}
            for 15% off · Free Pan-India standard shipping on orders above ₹1,500
          </p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss promotional banner"
            className="ml-4 inline-flex h-7 w-7 items-center justify-center rounded text-white/70 transition-colors hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Strict 1-row, 3-zone Top Bar Contract */}
      <header className="border-b border-[#E2E6EC] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome('all');
            }}
            className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#14181F] whitespace-nowrap shrink-0"
            aria-label="VistaPrint India home"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M4 8.5L14 14.2L24 8.5"
                stroke="#0061B0"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 15L14 20.7L24 15"
                stroke="#14181F"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>vistaprint</span>
          </button>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Primary categories"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#525B69]"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  item.active
                    ? 'font-semibold text-[#0061B0]'
                    : 'hover:text-[#14181F]'
                }`}
              >
                {item.label}
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#0061B0]"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (Cart) + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0061B0] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#004B8A] whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Cart ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E6EC] text-[#14181F] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile categories"
            className="border-t border-[#E2E6EC] bg-white px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    item.onClick();
                  }}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium ${
                    item.active
                      ? 'bg-[#EEF5FC] text-[#0061B0]'
                      : 'text-[#14181F] hover:bg-[#F5F6F8]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
