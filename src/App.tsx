import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import type { CartItem, CategoryItem, Product, RouteView, StoreSettings } from './types';
import { auth, googleProvider, testConnection } from './lib/firebase';
import { DEFAULT_STORE_SETTINGS } from './lib/format';
import {
  checkIsUserAdmin,
  loadRemoteCategories,
  loadRemoteProducts,
  loadStoreSettings,
  mergeCatalog,
  mergeCategories,
} from './lib/storeService';
import { downloadStandaloneStoreHtml } from './lib/exportHtml';
import { DEFAULT_CATEGORIES } from './data/categories';
import { SEED_PRODUCTS } from './data/seedCatalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { CategoriesView } from './components/CategoriesView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartPageView } from './components/CartPageView';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { AdminDashboardView } from './components/AdminDashboardView';

const CART_STORAGE_KEY = 'hashim_traders_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteView>({ page: 'home' });
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  const refreshStore = async () => {
    const [nextSettings, remoteProducts, remoteCategories] = await Promise.all([
      loadStoreSettings(),
      loadRemoteProducts(),
      loadRemoteCategories(),
    ]);
    setSettings(nextSettings);
    setProducts(mergeCatalog(remoteProducts, nextSettings.deletedSeedIds));
    setCategories(mergeCategories(remoteCategories));
  };

  useEffect(() => {
    void testConnection();
    void refreshStore();

    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const admin = await checkIsUserAdmin(u.uid, u.email, u.emailVerified);
        setIsAdmin(admin);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const navigate = (next: RouteView) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, qty: Math.min(99, i.qty + qty) } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          model: product.model,
          pricePkr: product.pricePkr,
          isDemoPrice: product.isDemoPrice,
          qty,
          imageUrl: product.imageUrl,
          imageSource: product.imageSource,
          visualKey: product.visualKey || product.id,
        },
      ];
    });
    setCartNotice(`Added ${product.model} to cart`);
    window.setTimeout(() => setCartNotice((cur) => (cur === `Added ${product.model} to cart` ? null : cur)), 2400);
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, qty } : i)));
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleDownloadHtml = async () => {
    if (downloadingHtml) return;
    setDownloadingHtml(true);
    try {
      await downloadStandaloneStoreHtml({ settings, products, categories });
      setCartNotice('Downloaded hashim-traders-store.html');
      window.setTimeout(
        () => setCartNotice((cur) => (cur === 'Downloaded hashim-traders-store.html' ? null : cur)),
        2600
      );
    } finally {
      setDownloadingHtml(false);
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const selectedProduct =
    route.page === 'product'
      ? products.find((p) => p.id === route.productId) || null
      : null;

  const relatedProducts = selectedProduct
    ? products.filter(
        (p) => p.category === selectedProduct.category && p.id !== selectedProduct.id
      )
    : [];

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-slate-950">
        {/* Optional slim dismissible announcement bar */}
        {settings.announcement && !bannerDismissed && (
          <div className="bg-ink text-slate-200 text-xs px-4 py-2 flex items-center justify-between gap-4">
            <p className="truncate mx-auto">{settings.announcement}</p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
              aria-label="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <Header
          settings={settings}
          route={route}
          cartCount={cartCount}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
        />

        {/* Quiet transient cart toast */}
        {cartNotice && (
          <div className="fixed bottom-5 right-5 z-40 bg-slate-950 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-3">
            <span>{cartNotice}</span>
            <button
              type="button"
              onClick={() => {
                setCartNotice(null);
                setCartOpen(true);
              }}
              className="text-blue-300 hover:text-white underline cursor-pointer"
            >
              View cart
            </button>
          </div>
        )}

        <main className="flex-1">
          {route.page === 'home' && (
            <HomeView
              products={products}
              categories={categories}
              onNavigate={navigate}
              onAddToCart={(p) => addToCart(p, 1)}
            />
          )}

          {route.page === 'catalog' && (
            <CatalogView
              key={`${route.category || ''}|${route.brand || ''}|${route.query || ''}`}
              products={products}
              categories={categories}
              initialCategory={route.category}
              initialBrand={route.brand}
              initialQuery={route.query}
              onNavigate={navigate}
              onAddToCart={(p) => addToCart(p, 1)}
            />
          )}

          {route.page === 'categories' && (
            <CategoriesView
              categories={categories}
              products={products}
              onNavigate={navigate}
            />
          )}

          {route.page === 'product' && selectedProduct && (
            <ProductDetailView
              product={selectedProduct}
              related={relatedProducts}
              settings={settings}
              onNavigate={navigate}
              onAddToCart={addToCart}
            />
          )}

          {route.page === 'product' && !selectedProduct && (
            <div className="max-w-xl mx-auto px-4 py-24 text-center">
              <h1 className="font-display text-2xl font-bold text-slate-950 mb-2">
                Calculator not found
              </h1>
              <button
                type="button"
                onClick={() => navigate({ page: 'catalog' })}
                className="mt-4 px-5 py-2.5 bg-royal-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Browse All Calculators
              </button>
            </div>
          )}

          {route.page === 'about' && (
            <AboutView
              settings={settings}
              productCount={products.length}
              categoryCount={categories.length}
              onNavigate={navigate}
            />
          )}

          {route.page === 'contact' && (
            <ContactView
              settings={settings}
              user={user}
              onSignIn={handleSignIn}
            />
          )}

          {route.page === 'cart' && (
            <CartPageView
              items={cart}
              settings={settings}
              user={user}
              onSignIn={handleSignIn}
              onUpdateQty={updateCartQty}
              onRemove={removeFromCart}
              onClearCart={clearCart}
              onNavigate={navigate}
            />
          )}

          {route.page === 'admin' && (
            <AdminDashboardView
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              products={products}
              categories={categories}
              settings={settings}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onRefreshStore={refreshStore}
              onDownloadHtml={handleDownloadHtml}
              downloadingHtml={downloadingHtml}
            />
          )}
        </main>

        <Footer
          settings={settings}
          onNavigate={navigate}
          onDownloadHtml={handleDownloadHtml}
          downloadingHtml={downloadingHtml}
        />

        <CartDrawer
          open={cartOpen}
          items={cart}
          settings={settings}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onNavigate={navigate}
        />
      </div>
    </ErrorBoundary>
  );
}
