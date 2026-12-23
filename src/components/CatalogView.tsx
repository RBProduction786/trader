import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { CategoryItem, Product, RouteView } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  categories: CategoryItem[];
  initialCategory?: string;
  initialBrand?: string;
  initialQuery?: string;
  onNavigate: (next: RouteView) => void;
  onAddToCart: (product: Product) => void;
}

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  categories,
  initialCategory = '',
  initialBrand = '',
  initialQuery = '',
  onNavigate,
  onAddToCart,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [stockOnly, setStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (brand && p.brand !== brand) return false;
      if (stockOnly && p.stockStatus === 'out_of_stock') return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.model} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price_asc':
        return [...list].sort((a, b) => a.pricePkr - b.pricePkr);
      case 'price_desc':
        return [...list].sort((a, b) => b.pricePkr - a.pricePkr);
      case 'name_asc':
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
  }, [products, query, category, brand, stockOnly, sortBy]);

  const hasFilters = Boolean(query || category || brand || stockOnly);

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setBrand('');
    setStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-2">
            {category || 'Complete Catalog'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            {category ? category : 'All Calculators'}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 tabular-nums">
            Showing {filtered.length} of {products.length} products · Demo prices in PKR
          </p>
        </div>

        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or model..."
              aria-label="Search calculators"
              className="w-full h-10 pl-9 pr-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700 focus:border-royal-700"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort calculators"
            className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-700"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center gap-2 h-10 px-4 border border-slate-300 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${showFiltersMobile ? 'block' : 'hidden lg:block'}`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-950 uppercase tracking-wider">
              Filters
            </h2>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-royal-700 hover:text-royal-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear all</span>
              </button>
            )}
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-700"
            >
              <option value="">All Categories ({products.length})</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 border-t border-slate-200 pt-4">
            <label htmlFor="filter-brand" className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Brand
            </label>
            <select
              id="filter-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-royal-700"
            >
              <option value="">All Brands ({brands.length})</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(e) => setStockOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-royal-700 focus:ring-royal-700"
              />
              <span>Hide out-of-stock models</span>
            </label>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2.5">
              Quick Categories
            </p>
            <div className="flex flex-col items-start gap-1 max-h-72 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setCategory('')}
                className={`text-sm py-1 text-left cursor-pointer transition-colors ${
                  category === '' ? 'font-semibold text-royal-700' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                All Calculators
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.name)}
                  className={`text-sm py-1 text-left cursor-pointer transition-colors ${
                    category === cat.name
                      ? 'font-semibold text-royal-700'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-12 text-center bg-slate-50">
              <h3 className="font-display text-lg font-semibold text-slate-950 mb-1">
                No matching calculators
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Try adjusting your search query, category, or brand filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-5 py-2.5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={(id) => onNavigate({ page: 'product', productId: id })}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
