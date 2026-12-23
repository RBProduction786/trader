import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { CategoryItem, Product, RouteView } from '../types';
import { ProductMedia } from './ProductMedia';

interface CategoriesViewProps {
  categories: CategoryItem[];
  products: Product[];
  onNavigate: (next: RouteView) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  products,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-2">
          Browse by Discipline
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
          Calculator Categories
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Select any of our {categories.length} specialized calculator categories to filter models, compare demo PKR prices, and order online or via WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const matching = products.filter((p) => p.category === cat.name);
          const sample = matching[0];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate({ page: 'catalog', category: cat.name })}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden text-left flex flex-col hover:border-royal-700 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="aspect-[16/9] w-full bg-studio overflow-hidden">
                {sample ? (
                  <ProductMedia
                    imageUrl={sample.imageUrl}
                    imageSource={sample.imageSource}
                    visualKey={sample.visualKey || sample.id}
                    visualConfig={sample.visualConfig}
                    alt={cat.name}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                    No models listed yet
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h2 className="font-display text-lg font-semibold text-slate-950 group-hover:text-royal-700 transition-colors">
                    {cat.name}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
                    {matching.length}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
                  {cat.description || `Browse ${cat.name.toLowerCase()} from HASHIM TRADERS.`}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-royal-700">
                  <span>Explore models</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
