import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CartItem, PaymentMethod, RouteView, StoreSettings } from '../types';
import { buildCartWhatsAppUrl, formatPkr } from '../lib/format';
import { createOrder } from '../lib/storeService';
import { ProductMedia } from './ProductMedia';

interface CartPageViewProps {
  items: CartItem[];
  settings: StoreSettings;
  user: User | null;
  onSignIn: () => Promise<void>;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (next: RouteView) => void;
}

export const CartPageView: React.FC<CartPageViewProps> = ({
  items,
  settings,
  user,
  onSignIn,
  onUpdateQty,
  onRemove,
  onClearCart,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ orderNumber: string; waUrl: string } | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.qty, 0);
  const delivery =
    subtotal === 0 || subtotal >= settings.freeDeliveryThresholdPkr
      ? 0
      : settings.deliveryFeePkr;
  const total = subtotal + delivery;

  const waDirectUrl = buildCartWhatsAppUrl(settings, items, {
    name: customerName || undefined,
    phone: customerPhone || undefined,
    city: city || undefined,
    address: shippingAddress || undefined,
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !customerPhone.trim() || !city.trim() || !shippingAddress.trim()) {
      setError('Please fill in your name, phone number, city, and delivery address.');
      return;
    }

    const orderNumber = `HT-${String(Date.now()).slice(-6)}`;
    const waUrl = buildCartWhatsAppUrl(settings, items, {
      name: customerName,
      phone: customerPhone,
      city,
      address: shippingAddress,
      orderNumber,
    });

    if (!user) {
      setError('Please sign in with Google to save your order record online, or tap Order via WhatsApp below.');
      return;
    }

    setSubmitting(true);
    try {
      await createOrder({
        orderNumber,
        customerName,
        customerPhone,
        customerEmail: user.email || '',
        shippingAddress,
        city,
        paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          model: i.model,
          brand: i.brand,
          pricePkr: i.pricePkr,
          qty: i.qty,
          isDemoPrice: i.isDemoPrice,
        })),
        subtotalPkr: subtotal,
        deliveryFeePkr: delivery,
        totalPkr: total,
        notes,
      });
      setConfirmed({ orderNumber, waUrl });
      onClearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
        <h1 className="font-display text-3xl font-bold text-slate-950 mb-2">
          Order {confirmed.orderNumber} Received
        </h1>
        <p className="text-sm text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
          Your order has been saved securely in the store database. You can also forward the formatted order summary on WhatsApp for faster confirmation.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={confirmed.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Confirmation on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog' })}
            className="px-6 py-3 border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 mb-2">
        Shopping Cart
      </h1>
      <p className="text-sm text-slate-600 mb-10">
        Free delivery on orders of {formatPkr(settings.freeDeliveryThresholdPkr)} or above.
      </p>

      {items.length === 0 ? (
        <div className="border border-slate-200 rounded-2xl p-12 text-center bg-slate-50">
          <p className="font-display text-lg font-semibold text-slate-900 mb-2">Your cart is empty</p>
          <p className="text-sm text-slate-600 mb-6">Add calculators from the catalog to place an order.</p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog' })}
            className="px-6 py-2.5 bg-royal-700 text-white text-sm font-semibold rounded-lg hover:bg-royal-800 cursor-pointer"
          >
            Explore Calculators
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 p-4 bg-white border border-slate-200 rounded-xl"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'product', productId: item.productId })}
                  className="w-24 h-20 bg-studio rounded-lg overflow-hidden shrink-0 cursor-pointer"
                >
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    imageSource={item.imageSource}
                    visualKey={item.visualKey || item.productId}
                    alt={item.name}
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500 font-mono">
                        {item.brand} · {item.model}
                      </p>
                      <h2 className="font-display text-base font-semibold text-slate-950">
                        {item.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.productId)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center border border-slate-300 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.qty - 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center font-mono text-sm font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.productId, item.qty + 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                        {formatPkr(item.pricePkr * item.qty)}
                      </span>
                      {item.isDemoPrice && (
                        <span className="ml-2 text-[11px] font-bold text-royal-700">DEMO PRICE</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handlePlaceOrder}
            className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-950">Checkout Details</h2>

            <div className="space-y-3 text-sm">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name *"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone / WhatsApp Number *"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City *"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Complete Delivery Address *"
                rows={2}
                className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              >
                <option value="cod">Cash on Delivery (COD)</option>
                <option value="whatsapp">Confirm Payment on WhatsApp</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Order note (optional)"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPkr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-mono tabular-nums">{delivery === 0 ? 'Free' : formatPkr(delivery)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-950 text-base pt-2 border-t border-slate-200">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatPkr(total)}</span>
              </div>
            </div>

            {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>}

            {!user && (
              <button
                type="button"
                onClick={onSignIn}
                className="w-full py-2.5 px-4 border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Sign in with Google to save online order
              </button>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Placing Order...' : 'Place Online Order'}
            </button>

            <a
              href={waDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order Instantly via WhatsApp</span>
            </a>
          </form>
        </div>
      )}
    </div>
  );
};
