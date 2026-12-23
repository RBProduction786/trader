import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { RouteView, StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  settings: StoreSettings;
  route: RouteView;
  cartCount: number;
  onNavigate: (next: RouteView) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ label: string; target: RouteView }> = [
  { label: 'Calculators', target: { page: 'catalog' } },
  { label: 'Categories', target: { page: 'categories' } },
  { label: 'About', target: { page: 'about' } },
  { label: 'Contact', target: { page: 'contact' } },
  { label: 'Admin', target: { page: 'admin' } },
];

export const Header: React.FC<HeaderProps> = ({
  settings,
  route,
  cartCount,
  onNavigate,
  onOpenCart,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: RouteView) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Original brand logo / clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-700 rounded cursor-pointer"
          aria-label={`${settings.brandName} Home`}
        >
          <BrandLogo logoUrl={settings.logoUrl} brandName={settings.brandName} variant="light" size="md" />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              route.page === item.target.page ||
              (item.target.page === 'catalog' && route.page === 'product');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-royal-700 border-royal-700'
                    : 'text-slate-600 border-transparent hover:text-slate-950 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Cart) + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 bg-royal-700 hover:bg-royal-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-royal-700"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="tabular-nums font-mono text-xs bg-white/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1" aria-label="Mobile">
            <button
              type="button"
              onClick={() => handleNav({ page: 'home' })}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                route.page === 'home' ? 'bg-royal-50 text-royal-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  route.page === item.target.page
                    ? 'bg-royal-50 text-royal-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav({ page: 'cart' })}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                route.page === 'cart' ? 'bg-royal-50 text-royal-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Shopping Cart ({cartCount})
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
