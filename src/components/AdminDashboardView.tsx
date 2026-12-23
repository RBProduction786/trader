import React, { useEffect, useState } from 'react';
import { Download, LogOut, MessageCircle, Pencil, Plus, RefreshCw, Search, ShieldCheck, Trash2, Upload } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CategoryItem,
  InquiryRecord,
  InquiryStatus,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import { formatPkr, getStockLabel, normalizeWhatsappNumber, slugifyId } from '../lib/format';
import {
  deleteCategoryRecord,
  loadAllInquiriesForAdmin,
  loadAllOrdersForAdmin,
  removeProduct,
  saveStoreSettings,
  syncAllSeedProductsToFirestore,
  updateInquiryStatus,
  updateOrderStatus,
  uploadImageToServer,
  upsertCategory,
  upsertProduct,
} from '../lib/storeService';
import { BrandLogo } from './BrandLogo';
import { ProductMedia } from './ProductMedia';
import { AdminProductModal } from './AdminProductModal';

interface AdminDashboardViewProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  products: Product[];
  categories: CategoryItem[];
  settings: StoreSettings;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefreshStore: () => Promise<void>;
  onDownloadHtml: () => void;
  downloadingHtml?: boolean;
}

type Tab = 'overview' | 'products' | 'categories' | 'orders' | 'inquiries' | 'branding';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  user,
  authReady,
  isAdmin,
  products,
  categories,
  settings,
  onSignIn,
  onSignOut,
  onRefreshStore,
  onDownloadHtml,
  downloadingHtml,
}) => {
  const [tab, setTab] = useState<Tab>('overview');
  const [search, setSearch] = useState('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'demo' | 'actual'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Orders & inquiries
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // New category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatOrder, setNewCatOrder] = useState(String(categories.length + 1));

  // Settings / branding form
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast((cur) => (cur?.text === text ? null : cur)), 4500);
  };

  const refreshAdminLists = async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [ordList, inqList] = await Promise.all([
        loadAllOrdersForAdmin(),
        loadAllInquiriesForAdmin(),
      ]);
      setOrders(ordList);
      setInquiries(inqList);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to load orders/inquiries.');
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void refreshAdminLists();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24">
        <div className="border border-slate-200 rounded-2xl p-8 bg-white text-center space-y-5">
          <ShieldCheck className="w-10 h-10 text-royal-700 mx-auto" />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950">Admin Dashboard</h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Sign in with your authorized Google account to manage products, upload shop photos and your original HASHIM TRADERS logo, switch demo prices to actual prices, and process orders.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="w-full py-3 px-5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24">
        <div className="border border-slate-200 rounded-2xl p-8 bg-white text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-950">Access Restricted</h1>
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-mono text-slate-900">{user.email}</span>. This account does not have administrator permissions for {settings.brandName}.
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            Sign out & switch account
          </button>
        </div>
      </div>
    );
  }

  const demoCount = products.filter((p) => p.isDemoPrice).length;
  const outCount = products.filter((p) => p.stockStatus === 'out_of_stock').length;

  const filteredProducts = products.filter((p) => {
    if (priceFilter === 'demo' && !p.isDemoPrice) return false;
    if (priceFilter === 'actual' && p.isDemoPrice) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.brand} ${p.model} ${p.category}`.toLowerCase().includes(q);
  });

  const handleSaveProduct = async (product: Product) => {
    await upsertProduct(product);
    await onRefreshStore();
    notify('ok', `Saved "${product.name}" to database.`);
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await removeProduct(product, settings);
      setConfirmDeleteId(null);
      await onRefreshStore();
      notify('ok', `Deleted "${product.name}".`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleSyncCatalog = async () => {
    setSyncing(true);
    try {
      const count = await syncAllSeedProductsToFirestore();
      await onRefreshStore();
      notify('ok', count > 0 ? `Synced ${count} demo products into Firestore.` : 'All demo products are already in Firestore.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to sync catalog.');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await upsertCategory({
        id: slugifyId(newCatName),
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        sortOrder: Math.max(0, Math.round(Number(newCatOrder) || categories.length + 1)),
      });
      setNewCatName('');
      setNewCatDesc('');
      await onRefreshStore();
      notify('ok', `Category "${newCatName.trim()}" saved.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save category.');
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    try {
      await deleteCategoryRecord(cat.id);
      await onRefreshStore();
      notify('ok', `Removed custom category "${cat.name}".`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete category.');
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      notify('ok', `Order status updated to ${status}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update order.');
    }
  };

  const handleInquiryStatus = async (inquiryId: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(inquiryId, status);
      setInquiries((prev) => prev.map((q) => (q.id === inquiryId ? { ...q, status } : q)));
      notify('ok', `Inquiry marked ${status}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImageToServer(file, 'logo');
      const next = { ...draftSettings, logoUrl: url };
      setDraftSettings(next);
      await saveStoreSettings(next);
      await onRefreshStore();
      notify('ok', 'Original HASHIM TRADERS logo uploaded and applied to header & footer.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveStoreSettings(draftSettings);
      await onRefreshStore();
      notify('ok', 'Store branding & contact settings saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const TABS: Array<{ id: Tab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'categories', label: `Categories (${categories.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
    { id: 'branding', label: 'Logo & Settings' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-royal-700 mb-1">
            Admin Console
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-950">
            {settings.brandName} Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-mono">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onDownloadHtml}
            disabled={downloadingHtml}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingHtml ? 'Preparing...' : 'Download HTML'}</span>
          </button>
          <button
            type="button"
            onClick={() => setEditingProduct(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Inline feedback banner */}
      {toast && (
        <div
          className={`mt-5 px-4 py-3 rounded-lg border text-sm font-medium ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div className="mt-6 flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-slate-200 rounded-xl p-5 bg-white">
              <div className="text-xs text-slate-500 font-medium">Total Products</div>
              <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-1">{products.length}</div>
            </div>
            <div className="border border-slate-200 rounded-xl p-5 bg-white">
              <div className="text-xs text-slate-500 font-medium">Demo Prices Remaining</div>
              <div className="font-mono text-3xl font-bold text-royal-700 tabular-nums mt-1">{demoCount}</div>
            </div>
            <div className="border border-slate-200 rounded-xl p-5 bg-white">
              <div className="text-xs text-slate-500 font-medium">Out of Stock</div>
              <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-1">{outCount}</div>
            </div>
            <div className="border border-slate-200 rounded-xl p-5 bg-white">
              <div className="text-xs text-slate-500 font-medium">Online Orders</div>
              <div className="font-mono text-3xl font-bold text-slate-950 tabular-nums mt-1">{orders.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950">Upload Your Original Logo</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Upload your exact HASHIM TRADERS logo image to apply it automatically across the storefront header and footer without modifying it.
              </p>
              <button
                type="button"
                onClick={() => setTab('branding')}
                className="px-4 py-2 bg-slate-950 text-white text-sm font-semibold rounded-lg hover:bg-royal-700 cursor-pointer"
              >
                Open Logo & Settings
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950">Sync Demo Catalog to Firestore</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                All 62 demo products are already live. Click below if you want every sample product written as an individual document inside your Firestore console.
              </p>
              <button
                type="button"
                onClick={handleSyncCatalog}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-4 py-2 bg-royal-700 text-white text-sm font-semibold rounded-lg hover:bg-royal-800 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing...' : 'Sync Demo Products'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by name, model, brand, or category..."
                className="w-full h-10 pl-9 pr-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-royal-700"
              />
            </div>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as 'all' | 'demo' | 'actual')}
              className="h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
            >
              <option value="all">All Prices ({products.length})</option>
              <option value="demo">DEMO PRICE only ({demoCount})</option>
              <option value="actual">Actual Price only ({products.length - demoCount})</option>
            </select>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Model</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Price (PKR)</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => {
                    const stock = getStockLabel(p.stockStatus);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-12 h-9 rounded bg-studio overflow-hidden shrink-0">
                              <ProductMedia
                                imageUrl={p.imageUrl}
                                imageSource={p.imageSource}
                                visualKey={p.visualKey || p.id}
                                visualConfig={p.visualConfig}
                                alt={p.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-950 line-clamp-1">{p.name}</div>
                              <div className="text-xs text-slate-500">{p.brand}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">{p.model}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{p.category.replace(' Calculators', '')}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="font-mono font-semibold text-slate-950 tabular-nums">{formatPkr(p.pricePkr)}</div>
                          <div className={`text-[10px] font-semibold ${p.isDemoPrice ? 'text-royal-700' : 'text-emerald-700'}`}>
                            {p.isDemoPrice ? 'DEMO PRICE' : 'ACTUAL'}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs">
                          <span className={`font-medium ${stock.textClass}`}>{stock.label}</span>
                          <span className="text-slate-400 font-mono ml-1.5">({p.stockQty})</span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {confirmDeleteId === p.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="px-2.5 py-1 bg-rose-600 text-white text-xs font-semibold rounded cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 border border-slate-300 text-xs font-medium rounded cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                className="p-2 text-slate-600 hover:text-royal-700 hover:bg-royal-50 rounded-lg cursor-pointer"
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleAddCategory} className="lg:col-span-4 border border-slate-200 rounded-xl p-6 bg-slate-50 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-950">Add Category</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name *</label>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                required
                placeholder="e.g. Exam Calculators"
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                rows={2}
                className="w-full p-3 bg-white border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sort Order</label>
              <input
                type="number"
                min={0}
                value={newCatOrder}
                onChange={(e) => setNewCatOrder(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              Save Category
            </button>
          </form>

          <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
            {categories.map((cat) => (
              <div key={cat.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-950">{cat.name}</div>
                  <div className="text-xs text-slate-500">{cat.description || 'Calculator category'}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {products.filter((p) => p.category === cat.name).length} items
                  </span>
                  {cat.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="mt-8 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-lg font-bold text-slate-950">Customer Orders</h2>
            <button
              type="button"
              onClick={refreshAdminLists}
              className="text-xs font-semibold text-royal-700 hover:underline cursor-pointer"
            >
              {loadingAdminData ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500 bg-slate-50">
              No online orders recorded yet. Orders submitted from the Cart Checkout page appear here automatically.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-slate-200 rounded-xl p-5 bg-white space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-mono font-bold text-slate-950">{order.orderNumber}</div>
                      <div className="text-sm text-slate-700">
                        {order.customerName} · {order.customerPhone} · {order.city}
                      </div>
                      <div className="text-xs text-slate-500">{order.shippingAddress}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-950 tabular-nums">
                        {formatPkr(order.totalPkr)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="h-9 px-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <a
                        href={`https://wa.me/${normalizeWhatsappNumber(order.customerPhone)}?text=${encodeURIComponent(
                          `Assalam-o-Alaikum ${order.customerName}, regarding your ${settings.brandName} order ${order.orderNumber} (${formatPkr(order.totalPkr)}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-royal-700 hover:bg-royal-50 rounded-lg"
                        aria-label="Message customer on WhatsApp"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-3 text-xs text-slate-600 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-2">
                        <span>{item.name} ({item.model}) × {item.qty}</span>
                        <span className="font-mono tabular-nums">{formatPkr(item.pricePkr * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INQUIRIES */}
      {tab === 'inquiries' && (
        <div className="mt-8 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-950">Contact Inquiries</h2>
          {inquiries.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500 bg-slate-50">
              No inquiries received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="border border-slate-200 rounded-xl p-5 bg-white space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-950">{inq.subject}</div>
                      <div className="text-xs text-slate-500">
                        {inq.name} · {inq.email}{inq.phone ? ` · ${inq.phone}` : ''}
                      </div>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                      className="h-8 px-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BRANDING & SETTINGS */}
      {tab === 'branding' && (
        <div className="mt-8 max-w-3xl space-y-8">
          <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Original HASHIM TRADERS Logo
            </h2>
            <p className="text-sm text-slate-600">
              Upload your exact original logo (PNG, JPEG, or WebP). It will be rendered as-is in the header and footer without resizing distortion or redesign.
            </p>
            <div className="flex flex-wrap items-center gap-6 py-2">
              <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 min-w-[200px] flex items-center justify-center">
                <BrandLogo logoUrl={draftSettings.logoUrl} brandName={draftSettings.brandName} variant="light" size="lg" />
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload Original Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>
                {draftSettings.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setDraftSettings({ ...draftSettings, logoUrl: '' })}
                    className="px-4 py-2.5 border border-slate-300 bg-white text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4 text-sm">
            <h2 className="font-display text-lg font-bold text-slate-950">Store Contact & Delivery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={draftSettings.brandName}
                  onChange={(e) => setDraftSettings({ ...draftSettings, brandName: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (with country code)</label>
                <input
                  type="text"
                  value={draftSettings.whatsappNumber}
                  onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
                  placeholder="923001234567"
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Display Phone</label>
                <input
                  type="text"
                  value={draftSettings.phone}
                  onChange={(e) => setDraftSettings({ ...draftSettings, phone: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={draftSettings.email}
                  onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={draftSettings.address}
                  onChange={(e) => setDraftSettings({ ...draftSettings, address: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={draftSettings.city}
                  onChange={(e) => setDraftSettings({ ...draftSettings, city: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Hours</label>
                <input
                  type="text"
                  value={draftSettings.hours}
                  onChange={(e) => setDraftSettings({ ...draftSettings, hours: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Fee (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={draftSettings.deliveryFeePkr}
                  onChange={(e) => setDraftSettings({ ...draftSettings, deliveryFeePkr: Number(e.target.value) })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Free Delivery Threshold (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={draftSettings.freeDeliveryThresholdPkr}
                  onChange={(e) => setDraftSettings({ ...draftSettings, freeDeliveryThresholdPkr: Number(e.target.value) })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Top Announcement Banner (leave blank to hide)</label>
                <input
                  type="text"
                  value={draftSettings.announcement}
                  onChange={(e) => setDraftSettings({ ...draftSettings, announcement: e.target.value })}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 bg-royal-700 hover:bg-royal-800 text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
              >
                {savingSettings ? 'Saving...' : 'Save Store Settings'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Create/Edit Modal */}
      {editingProduct !== undefined && (
        <AdminProductModal
          initial={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
};
