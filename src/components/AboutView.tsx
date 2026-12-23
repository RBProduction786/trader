import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { RouteView, StoreSettings } from '../types';
import { HERO_BANNER_IMAGE } from '../data/seedCatalog';

interface AboutViewProps {
  settings: StoreSettings;
  productCount: number;
  categoryCount: number;
  onNavigate: (next: RouteView) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  settings,
  productCount,
  categoryCount,
  onNavigate,
}) => {
  return (
    <div className="bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-royal-700">
              About {settings.brandName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 leading-[1.1] text-balance">
              Dedicated to reliable calculation hardware across Pakistan.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {settings.brandName} supplies students, engineers, chartered accountants, retail counters, and institutions with a broad lineup of precision calculators — spanning everyday pocket and desktop units through multi-line scientific, financial, graphing, electrical, construction, and heavy-duty printing machines.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              This storefront currently ships pre-loaded with {productCount} sample catalog entries across {categoryCount} categories. Prices labeled <strong className="text-royal-700">DEMO PRICE</strong> are illustrative PKR figures only and can be replaced directly with actual selling prices and real shop photographs through the Admin Dashboard.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'catalog' })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <span>Browse Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="px-6 py-3 border border-slate-300 text-slate-900 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Contact Our Team
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 bg-studio">
              <img
                src={HERO_BANNER_IMAGE}
                alt={`${settings.brandName} precision calculator lineup`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-12 border-t border-slate-200">
          <div>
            <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums">{productCount}+</div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-1">Catalog Models</h2>
            <p className="text-sm text-slate-600 mt-1">
              Each calculator has its own unique visual, model number, brand, category, and specification table.
            </p>
          </div>
          <div>
            <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums">{categoryCount}</div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-1">Specialized Categories</h2>
            <p className="text-sm text-slate-600 mt-1">
              Covering classroom, office, finance, engineering, construction, electrical, and printing needs.
            </p>
          </div>
          <div>
            <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums">PKR</div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-1">Transparent Pricing</h2>
            <p className="text-sm text-slate-600 mt-1">
              Clear separation between sample demo prices and admin-verified selling prices before ordering.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
