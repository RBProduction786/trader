import React, { useState } from 'react';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product, RouteView, StoreSettings } from '../types';
import {
  buildSingleProductWhatsAppUrl,
  formatPkr,
  getImageProvenanceLabel,
  getStockLabel,
} from '../lib/format';
import { ProductMedia } from './ProductMedia';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  related: Product[];
  settings: StoreSettings;
  onNavigate: (next: RouteView) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  related,
  settings,
  onNavigate,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const stock = getStockLabel(product.stockStatus);
  const isOut = product.stockStatus === 'out_of_stock';
  const waUrl = buildSingleProductWhatsAppUrl(settings, {
    name: product.name,
    brand: product.brand,
    model: product.model,
    pricePkr: product.pricePkr,
    isDemoPrice: product.isDemoPrice,
    qty,
  });

  const specs = [
    { label: 'Brand', value: product.brand },
    { label: 'Model Number', value: product.model },
    { label: 'Category', value: product.category },
    { label: 'Digits / Capacity', value: product.digits || 'Standard' },
    { label: 'Display Type', value: product.displayType || 'LCD' },
    { label: 'Power Source', value: product.powerSource || 'Dual Power' },
    { label: 'Dimensions', value: product.dimensions || 'Standard desk / pocket size' },
    { label: 'Warranty', value: product.warranty || 'Confirm on order' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <button
        type="button"
        onClick={() => onNavigate({ page: 'catalog' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-royal-700 mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Calculators</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full bg-studio rounded-2xl overflow-hidden border border-slate-200">
            <ProductMedia
              imageUrl={product.imageUrl}
              imageSource={product.imageSource}
              visualKey={product.visualKey || product.id}
              visualConfig={product.visualConfig}
              alt={`${product.brand} ${product.model} ${product.name}`}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Image source: <span className="font-medium text-slate-700">{getImageProvenanceLabel(product.imageSource)}</span>
            {product.imageSource !== 'uploaded_shop' && (
              <span> — Admin can replace this preview with an original shop photograph anytime.</span>
            )}
          </p>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-semibold uppercase tracking-wider text-slate-700">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.model}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'catalog', category: product.category })}
                className="hover:text-royal-700 cursor-pointer"
              >
                {product.category}
              </button>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="border-y border-slate-200 py-5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-slate-950 tabular-nums">
                {formatPkr(product.pricePkr)}
              </span>
              {product.isDemoPrice ? (
                <span className="text-xs font-bold tracking-wider uppercase text-royal-700">
                  DEMO PRICE
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-500">
                  Verified store price
                </span>
              )}
            </div>
            {product.isDemoPrice && (
              <p className="text-xs text-slate-500 mt-1.5">
                Sample demonstration price in PKR only — not a verified selling price. Please confirm final price on WhatsApp.
              </p>
            )}
            <div className="mt-3 text-sm">
              <span className={`font-semibold ${stock.textClass}`}>{stock.label}</span>
              <span className="text-slate-400 mx-2" aria-hidden="true">·</span>
              <span className="text-slate-600 tabular-nums">
                {product.stockQty > 0 ? `${product.stockQty} units listed` : 'Currently unavailable'}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {product.description}
          </p>

          {product.highlights && product.highlights.length > 0 && (
            <ul className="space-y-2">
              {product.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-royal-700 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Purchase controls */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-slate-300 rounded-lg h-11">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-full flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="w-10 h-full flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOut}
                onClick={() => onAddToCart(product, qty)}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 px-5 bg-slate-950 hover:bg-royal-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isOut ? 'Out of Stock' : `Add to Cart · ${formatPkr(product.pricePkr * qty)}`}</span>
              </button>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </a>
          </div>

          {/* Technical Specifications */}
          <div className="pt-6">
            <h2 className="font-display text-sm font-bold text-slate-950 uppercase tracking-wider mb-3">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-slate-200 border-y border-slate-200 text-sm">
              {specs.map((row) => (
                <div key={row.label} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{row.label}</dt>
                  <dd className="text-slate-950 font-medium text-right font-mono">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-slate-200">
          <h2 className="font-display text-2xl font-bold text-slate-950 mb-8">
            Related Calculators
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.slice(0, 3).map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onView={(id) => onNavigate({ page: 'product', productId: id })}
                onAddToCart={(p) => onAddToCart(p, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
