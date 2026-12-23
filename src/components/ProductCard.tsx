import React from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatPkr, getImageProvenanceLabel, getStockLabel } from '../lib/format';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
  onView: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onView, onAddToCart }) => {
  const stock = getStockLabel(product.stockStatus);
  const isOut = product.stockStatus === 'out_of_stock';

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5">
      {/* Studio 4:3 Image Frame */}
      <button
        type="button"
        onClick={() => onView(product.id)}
        className="relative aspect-[4/3] w-full bg-studio overflow-hidden block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-royal-700"
        aria-label={`View details for ${product.name}`}
      >
        <ProductMedia
          imageUrl={product.imageUrl}
          imageSource={product.imageSource}
          visualKey={product.visualKey || product.id}
          visualConfig={product.visualConfig}
          alt={`${product.brand} ${product.model} ${product.name}`}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Clean unboxed metadata + title + price */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5 truncate">
          <span className="font-semibold text-slate-700 uppercase tracking-wide">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{product.model}</span>
        </div>

        <button
          type="button"
          onClick={() => onView(product.id)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-display text-base font-semibold text-slate-950 leading-snug line-clamp-2 group-hover:text-royal-700 transition-colors">
            {product.name}
          </h3>
        </button>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <span>{product.category.replace(' Calculators', '')}</span>
          <span aria-hidden="true">·</span>
          <span className={stock.textClass}>{stock.label}</span>
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-slate-100 mt-4">
          <div className="min-w-0">
            <div className="font-mono text-base font-semibold text-slate-950 tabular-nums">
              {formatPkr(product.pricePkr)}
            </div>
            <div className="text-[11px] font-medium tracking-wide text-slate-500">
              {product.isDemoPrice ? (
                <span className="text-royal-700 font-semibold">DEMO PRICE</span>
              ) : (
                <span>Actual price</span>
              )}
              <span className="mx-1" aria-hidden="true">·</span>
              <span>{getImageProvenanceLabel(product.imageSource)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isOut}
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer bg-slate-950 text-white hover:bg-royal-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOut ? 'Sold out' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
