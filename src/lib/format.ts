import type { CartItem, StockStatus, StoreSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'HASHIM TRADERS',
  logoUrl: '',
  whatsappNumber: '923001234567',
  phone: '+92 300 1234567',
  email: 'sales@hashimtraders.pk',
  address: 'Main Commercial Stationery & Electronics Market',
  city: 'Pakistan',
  hours: 'Mon – Sat · 10:00 AM – 8:30 PM',
  announcement: 'Demo Catalog Active — Prices shown are sample PKR demo prices only until updated by admin.',
  deliveryFeePkr: 250,
  freeDeliveryThresholdPkr: 5000,
  deletedSeedIds: [],
};

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function getStockLabel(status: StockStatus): { label: string; textClass: string } {
  switch (status) {
    case 'in_stock':
      return { label: 'In stock', textClass: 'text-emerald-700' };
    case 'low_stock':
      return { label: 'Low stock', textClass: 'text-amber-700' };
    case 'out_of_stock':
      return { label: 'Out of stock', textClass: 'text-rose-700' };
  }
}

export function getImageProvenanceLabel(source: string): string {
  switch (source) {
    case 'uploaded_shop':
      return 'Shop photo';
    case 'studio_generated':
      return 'Concept studio render';
    case 'external_url':
      return 'External product image';
    default:
      return 'Demo model render';
  }
}

export function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

export function normalizeWhatsappNumber(num: string): string {
  return num.replace(/[^\d]/g, '') || '923001234567';
}

export function buildSingleProductWhatsAppUrl(
  settings: StoreSettings,
  item: { name: string; brand: string; model: string; pricePkr: number; isDemoPrice: boolean; qty?: number }
): string {
  const phone = normalizeWhatsappNumber(settings.whatsappNumber);
  const qty = item.qty || 1;
  const priceType = item.isDemoPrice ? ' (Sample Demo Price)' : '';
  const text = [
    `Assalam-o-Alaikum ${settings.brandName},`,
    `I would like to inquire / order:`,
    `• Product: ${item.name}`,
    `• Brand: ${item.brand}`,
    `• Model: ${item.model}`,
    `• Qty: ${qty}`,
    `• Listed Price: ${formatPkr(item.pricePkr)}${priceType}`,
    `• Subtotal: ${formatPkr(item.pricePkr * qty)}`,
    `Please confirm availability and final selling price.`,
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildCartWhatsAppUrl(
  settings: StoreSettings,
  items: CartItem[],
  customer?: { name?: string; phone?: string; city?: string; address?: string; orderNumber?: string }
): string {
  const phone = normalizeWhatsappNumber(settings.whatsappNumber);
  const subtotal = items.reduce((sum, i) => sum + i.pricePkr * i.qty, 0);
  const delivery = subtotal >= settings.freeDeliveryThresholdPkr || subtotal === 0 ? 0 : settings.deliveryFeePkr;
  const total = subtotal + delivery;
  const hasDemo = items.some((i) => i.isDemoPrice);

  const lines = [
    `Assalam-o-Alaikum ${settings.brandName},`,
    customer?.orderNumber ? `Order Ref: ${customer.orderNumber}` : `New Order Request:`,
    '',
    ...items.map(
      (i, idx) =>
        `${idx + 1}. ${i.name} (${i.brand} ${i.model}) × ${i.qty} = ${formatPkr(i.pricePkr * i.qty)}${i.isDemoPrice ? ' [DEMO]' : ''}`
    ),
    '',
    `Subtotal: ${formatPkr(subtotal)}`,
    `Delivery: ${delivery === 0 ? 'Free' : formatPkr(delivery)}`,
    `Estimated Total: ${formatPkr(total)}`,
  ];
  if (hasDemo) {
    lines.push('Note: Includes items with sample demo prices — please confirm actual prices.');
  }
  if (customer?.name) lines.push('', `Customer: ${customer.name}`);
  if (customer?.phone) lines.push(`Phone: ${customer.phone}`);
  if (customer?.city) lines.push(`City: ${customer.city}`);
  if (customer?.address) lines.push(`Address: ${customer.address}`);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
