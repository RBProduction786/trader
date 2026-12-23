import React from 'react';
import { MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem, RouteView, StoreSettings } from '../types';
import { buildCartWhatsAppUrl, formatPkr } from '../lib/format';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onNavigate: (next: RouteView) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemove,
  onNavigate,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.qty, 0);
  const delivery =
    subtotal === 0 || subtotal >= settings.freeDeliveryThresholdPkr
      ? 0
      : settings.deliveryFeePkr;
  const total = subtotal + delivery;
  const waUrl = buildCartWhatsAppUrl(settings, items);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950">Shopping Cart</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {items.reduce((s, i) => s + i.qty, 0)} items selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-base font-semibold text-slate-900 mb-1">
                Your cart is empty
              </p>
              <p className="text-sm text-slate-500 mb-6">
                Explore 60+ scientific, desktop, printing, and financial calculators.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'catalog' });
                }}
                className="px-5 py-2.5 text-sm font-medium bg-royal-700 text-white rounded-lg hover:bg-royal-800 cursor-pointer"
              >
                Browse Calculators
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-3.5 pb-4 border-b border-slate-100">
                <div className="w-20 h-16 rounded-lg bg-studio overflow-hidden shrink-0">
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    imageSource={item.imageSource}
                    visualKey={item.visualKey || item.productId}
                    alt={item.name}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-950 line-clamp-1">{item.name}</h3>
                    <button
                      type="button"
                      onClick={() => onRemove(item.productId)}
                      className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.brand} · {item.model}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.qty - 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-mono font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.qty + 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                        {formatPkr(item.pricePkr * item.qty)}
                      </div>
                      {item.isDemoPrice && (
                        <div className="text-[10px] font-semibold text-royal-700">DEMO PRICE</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 px-6 py-5 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPkr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-mono tabular-nums">
                  {delivery === 0 ? 'Free' : formatPkr(delivery)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-slate-950 pt-2 border-t border-slate-200">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatPkr(total)}</span>
              </div>
            </div>

            {items.some((i) => i.isDemoPrice) && (
              <p className="text-[11px] text-slate-500">
                Includes sample DEMO PRICE items. Final price is confirmed before dispatch.
              </p>
            )}

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'cart' });
                }}
                className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Review Cart & Checkout
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
