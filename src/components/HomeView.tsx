import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { CategoryItem, Product, RouteView } from '../types';
import { HERO_BANNER_IMAGE } from '../data/seedCatalog';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  categories: CategoryItem[];
  onNavigate: (next: RouteView) => void;
  onAddToCart: (product: Product) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  categories,
  onNavigate,
  onAddToCart,
}) => {
  const [heroSearch, setHeroSearch] = useState('');

  const featuredProducts = products
    .filter((p) => p.featured)
    .slice(0, 6);

  const fallbackFeatured =
    featuredProducts.length >= 6
      ? featuredProducts
      : [...featuredProducts, ...products.filter((p) => !p.featured)].slice(0, 6);

  const categoryCounts = new Map<string, number>();
  for (const p of products) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({ page: 'catalog', query: heroSearch.trim() });
  };

  return (
    <div className="bg-white">
      {/* Section 1: Storefront Hero */}
      <section className="relative bg-studio border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[500px] lg:min-h-[540px]">
          <div className="lg:col-span-6 py-12 lg:py-16 flex flex-col justify-center lg:pr-10 z-10">
            <p className="text-xs font-semibold tracking-widest uppercase text-royal-700 mb-3">
              HASHIM TRADERS · Pakistan
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.08] text-balance">
              Precision calculators for every desk, exam, and counter.
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              Explore {products.length} distinct calculator models across {categories.length} categories — from classroom scientific units to heavy-duty printing and financial instruments. Prices marked DEMO PRICE are sample PKR figures.
            </p>

            {/* Quick Search */}
            <form onSubmit={handleSearch} className="mt-7 flex items-stretch max-w-lg">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search model or name (e.g. FX-991, Printing)..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 border-r-0 rounded-l-lg text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-royal-700 focus:border-royal-700"
                />
              </div>
              <button
                type="submit"
                className="px-5 h-11 bg-slate-950 hover:bg-royal-700 text-white text-sm font-semibold rounded-r-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'catalog' })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Browse All Calculators</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'categories' })}
                className="text-sm font-semibold text-slate-800 hover:text-royal-700 underline underline-offset-4 transition-colors cursor-pointer"
              >
                Explore {categories.length} Categories
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-full">
            <img
              src={HERO_BANNER_IMAGE}
              alt="HASHIM TRADERS calculator lineup featuring scientific, desktop, graphing, and pocket models"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0 rounded-t-xl lg:rounded-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection (3-column studio grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-2">
              Featured Lineup
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950">
              Flagship Calculators
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-royal-700 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View all {products.length} models</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {fallbackFeatured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onView={(id) => onNavigate({ page: 'product', productId: id })}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Browse by Category Directory */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-2">
                Full Taxonomy
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950">
                Shop by Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'categories' })}
              className="text-sm font-semibold text-royal-700 hover:text-royal-800 transition-colors cursor-pointer self-start sm:self-auto"
            >
              See all {categories.length} categories
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {categories.slice(0, 15).map((cat) => {
              const count = categoryCounts.get(cat.name) || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'catalog', category: cat.name })}
                  className="text-left p-4 bg-white border border-slate-200 rounded-xl hover:border-royal-700 hover:shadow-sm transition-all cursor-pointer group"
                >
                  <div className="font-display text-sm font-semibold text-slate-950 group-hover:text-royal-700 transition-colors line-clamp-1">
                    {cat.name.replace(' Calculators', '')}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                    {count} {count === 1 ? 'model' : 'models'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Brand Assurance & Demo Catalog Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          <div className="border-t border-slate-200 pt-5">
            <h3 className="font-display text-lg font-semibold text-slate-950 mb-2">
              {products.length}+ Curated Models
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Stocking Casio, Texas Instruments, Sharp, Canon, Citizen, HP, Deli, Victor, Monroe, Olympia, Aurora, and more — each listed with dedicated specs and stock status.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-5">
            <h3 className="font-display text-lg font-semibold text-slate-950 mb-2">
              WhatsApp & Direct Checkout
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Send itemized orders directly to HASHIM TRADERS on WhatsApp in one click, or sign in to submit and track orders in your persistent store database.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-5">
            <h3 className="font-display text-lg font-semibold text-slate-950 mb-2">
              Live Admin Price & Photo Control
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every sample product is marked DEMO PRICE. Administrators can sign in to upload original shop photos, replace demo prices with actual selling prices, and upload the official brand logo.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
