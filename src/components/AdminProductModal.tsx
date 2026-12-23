import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import type { CategoryItem, Product, StockStatus } from '../types';
import { slugifyId } from '../lib/format';
import { uploadImageToServer } from '../lib/storeService';
import { ProductMedia } from './ProductMedia';

interface AdminProductModalProps {
  initial?: Product | null;
  categories: CategoryItem[];
  onClose: () => void;
  onSave: (product: Product) => Promise<void>;
}

export const AdminProductModal: React.FC<AdminProductModalProps> = ({
  initial,
  categories,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(initial);
  const [name, setName] = useState(initial?.name || '');
  const [brand, setBrand] = useState(initial?.brand || 'Casio');
  const [model, setModel] = useState(initial?.model || '');
  const [category, setCategory] = useState(initial?.category || categories[0]?.name || 'Scientific Calculators');
  const [pricePkr, setPricePkr] = useState(String(initial?.pricePkr ?? 1500));
  const [isDemoPrice, setIsDemoPrice] = useState(initial ? initial.isDemoPrice : false);
  const [stockStatus, setStockStatus] = useState<StockStatus>(initial?.stockStatus || 'in_stock');
  const [stockQty, setStockQty] = useState(String(initial?.stockQty ?? 15));
  const [description, setDescription] = useState(initial?.description || '');
  const [highlightsText, setHighlightsText] = useState((initial?.highlights || []).join('\n'));
  const [powerSource, setPowerSource] = useState(initial?.powerSource || 'Dual Solar & Battery');
  const [displayType, setDisplayType] = useState(initial?.displayType || 'High-Contrast LCD');
  const [digits, setDigits] = useState(initial?.digits || '12 digits');
  const [dimensions, setDimensions] = useState(initial?.dimensions || '');
  const [warranty, setWarranty] = useState(initial?.warranty || '1 Year Dealer Warranty');
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [imageSource, setImageSource] = useState<Product['imageSource']>(initial?.imageSource || 'uploaded_shop');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageToServer(file, 'product');
      setImageUrl(url);
      setImageSource('uploaded_shop');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !brand.trim() || !model.trim() || !description.trim()) {
      setError('Please enter product name, brand, model number, and description.');
      return;
    }
    const numericPrice = Math.max(0, Math.round(Number(pricePkr) || 0));
    const numericQty = Math.max(0, Math.round(Number(stockQty) || 0));
    const id = initial?.id || `prod-${slugifyId(model || name).slice(0, 32)}-${Date.now().toString(36)}`;

    setSaving(true);
    try {
      await onSave({
        id,
        name: name.trim(),
        brand: brand.trim(),
        model: model.trim(),
        category,
        pricePkr: numericPrice,
        isDemoPrice,
        stockStatus,
        stockQty: numericQty,
        description: description.trim(),
        highlights: highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 10),
        powerSource: powerSource.trim(),
        displayType: displayType.trim(),
        digits: digits.trim(),
        dimensions: dimensions.trim(),
        warranty: warranty.trim(),
        imageUrl: imageUrl.trim(),
        imageSource: imageUrl.trim() ? imageSource : initial?.visualKey ? 'model_render' : 'uploaded_shop',
        visualKey: initial?.visualKey || '',
        visualConfig: initial?.visualConfig,
        featured,
        isSeeded: initial?.isSeeded || false,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={isEditing ? 'Edit Product' : 'Add Product'}>
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-950">
            {isEditing ? 'Edit Calculator Product' : 'Add New Calculator'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-sm">
          {/* Image Upload & Preview */}
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-40 aspect-[4/3] rounded-xl bg-studio border border-slate-200 overflow-hidden shrink-0">
              <ProductMedia
                imageUrl={imageUrl}
                imageSource={imageUrl ? imageSource : 'model_render'}
                visualKey={initial?.visualKey || initial?.id}
                visualConfig={initial?.visualConfig}
                alt={name || 'Product preview'}
              />
            </div>
            <div className="flex-1 space-y-2.5 w-full">
              <label className="block font-semibold text-slate-800">Product Image</label>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-royal-700 hover:bg-royal-800 text-white text-xs font-semibold rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Shop Photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-500">
                PNG, JPEG, or WebP up to 5 MB. Uploading replaces the demo preview with your original shop photo.
              </p>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  if (e.target.value.trim()) setImageSource('external_url');
                }}
                placeholder="Or paste image URL (https://... or /api/uploads/...)"
                className="w-full h-9 px-3 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                className="w-full h-10 px-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Model Number *</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (PKR) *</label>
              <input
                type="number"
                min={0}
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value)}
                required
                className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Status</label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
              >
                <option value="in_stock">In stock</option>
                <option value="low_stock">Low stock</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Quantity</label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 py-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isDemoPrice}
                onChange={(e) => setIsDemoPrice(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-royal-700"
              />
              <span className="font-medium text-slate-800">Mark as DEMO PRICE</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-royal-700"
              />
              <span className="font-medium text-slate-800">Feature on homepage</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Key Highlights (one per line)</label>
            <textarea
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              rows={3}
              className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Power Source</label>
              <input
                type="text"
                value={powerSource}
                onChange={(e) => setPowerSource(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Type</label>
              <input
                type="text"
                value={displayType}
                onChange={(e) => setDisplayType(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Digits</label>
              <input
                type="text"
                value={digits}
                onChange={(e) => setDigits(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dimensions</label>
              <input
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Warranty</label>
              <input
                type="text"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-5 py-2 text-sm font-semibold text-white bg-royal-700 hover:bg-royal-800 rounded-lg cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};
