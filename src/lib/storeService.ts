import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_STORE_SETTINGS } from './format';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { SEED_PRODUCTS } from '../data/seedCatalog';
import type {
  CategoryItem,
  InquiryRecord,
  InquiryStatus,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';

function clampString(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

function sanitizeProductPayload(p: Product, ownerId: string, isCreate: boolean) {
  const safeId = p.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const safeHighlights = (p.highlights || [])
    .map((h) => h.trim().slice(0, 140))
    .filter(Boolean)
    .slice(0, 10);

  const base: Record<string, unknown> = {
    id: safeId,
    name: clampString(p.name, 120) || 'Calculator',
    brand: clampString(p.brand, 60) || 'Generic',
    model: clampString(p.model, 60) || 'Model-01',
    category: clampString(p.category, 60) || 'Basic Calculators',
    pricePkr: Math.max(0, Math.min(10000000, Math.round(Number(p.pricePkr) || 0))),
    isDemoPrice: Boolean(p.isDemoPrice),
    stockStatus: p.stockStatus,
    stockQty: Math.max(0, Math.min(100000, Math.round(Number(p.stockQty) || 0))),
    description: clampString(p.description, 1500) || 'Calculator product.',
    highlights: safeHighlights,
    powerSource: clampString(p.powerSource, 60),
    displayType: clampString(p.displayType, 80),
    digits: clampString(p.digits, 40),
    dimensions: clampString(p.dimensions, 80),
    warranty: clampString(p.warranty, 80),
    imageUrl: clampString(p.imageUrl, 500),
    imageSource: p.imageSource,
    visualKey: clampString(p.visualKey, 80),
    featured: Boolean(p.featured),
    isSeeded: Boolean(p.isSeeded),
    ownerId,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    base.createdAt = serverTimestamp();
  }
  return base;
}

export async function loadStoreSettings(): Promise<StoreSettings> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return { ...DEFAULT_STORE_SETTINGS };
    const data = snap.data() as Partial<StoreSettings>;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...data,
      deletedSeedIds: Array.isArray(data.deletedSeedIds) ? data.deletedSeedIds : [],
    };
  } catch (err) {
    // Graceful fallback if settings not initialized yet or offline
    console.warn('Could not fetch store settings:', path, err);
    return { ...DEFAULT_STORE_SETTINGS };
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in as administrator first.');
  const ref = doc(db, 'settings', 'store');
  const existing = await getDoc(ref);
  const payload = {
    brandName: clampString(settings.brandName, 80) || 'HASHIM TRADERS',
    logoUrl: clampString(settings.logoUrl, 500),
    whatsappNumber: clampString(settings.whatsappNumber, 24),
    phone: clampString(settings.phone, 30),
    email: clampString(settings.email, 120),
    address: clampString(settings.address, 240),
    city: clampString(settings.city, 60),
    hours: clampString(settings.hours, 120),
    announcement: clampString(settings.announcement, 160),
    deliveryFeePkr: Math.max(0, Math.min(100000, Math.round(Number(settings.deliveryFeePkr) || 0))),
    freeDeliveryThresholdPkr: Math.max(
      0,
      Math.min(10000000, Math.round(Number(settings.freeDeliveryThresholdPkr) || 0))
    ),
    deletedSeedIds: (settings.deletedSeedIds || []).slice(0, 200),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, existing.exists() ? OperationType.UPDATE : OperationType.CREATE, 'settings/store');
  }
}

export async function loadRemoteProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), where('pricePkr', '>=', 0), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
  } catch (error) {
    console.warn('Remote product read fell back to demo catalog:', error);
    return [];
  }
}

export async function loadRemoteCategories(): Promise<CategoryItem[]> {
  try {
    const q = query(collection(db, 'categories'), where('sortOrder', '>=', 0), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as CategoryItem), id: d.id, isCustom: true }));
  } catch (error) {
    console.warn('Remote categories read fell back to defaults:', error);
    return [];
  }
}

export function mergeCatalog(remote: Product[], deletedSeedIds: string[]): Product[] {
  const deletedSet = new Set(deletedSeedIds || []);
  const byId = new Map<string, Product>();

  for (const seed of SEED_PRODUCTS) {
    if (!deletedSet.has(seed.id)) {
      byId.set(seed.id, seed);
    }
  }

  for (const item of remote) {
    if (deletedSet.has(item.id) && item.isSeeded) continue;
    const seedMatch = SEED_PRODUCTS.find((s) => s.id === item.id);
    byId.set(item.id, {
      ...item,
      visualConfig: seedMatch?.visualConfig,
    });
  }

  return Array.from(byId.values());
}

export function mergeCategories(remote: CategoryItem[]): CategoryItem[] {
  const byId = new Map<string, CategoryItem>();
  for (const c of DEFAULT_CATEGORIES) byId.set(c.id, c);
  for (const c of remote) byId.set(c.id, c);
  return Array.from(byId.values()).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertProduct(product: Product): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator sign-in required.');
  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const ref = doc(db, 'products', safeId);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const data = sanitizeProductPayload(
        { ...product, id: safeId },
        (existing.data().ownerId as string) || uid,
        false
      );
      delete data.ownerId;
      delete data.id;
      await updateDoc(ref, data);
    } else {
      const data = sanitizeProductPayload({ ...product, id: safeId }, uid, true);
      await setDoc(ref, data);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${safeId}`);
  }
}

export async function removeProduct(product: Product, currentSettings: StoreSettings): Promise<StoreSettings> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator sign-in required.');
  const ref = doc(db, 'products', product.id);

  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${product.id}`);
  }

  if (SEED_PRODUCTS.some((s) => s.id === product.id)) {
    const nextDeleted = Array.from(new Set([...(currentSettings.deletedSeedIds || []), product.id]));
    const nextSettings = { ...currentSettings, deletedSeedIds: nextDeleted };
    await saveStoreSettings(nextSettings);
    return nextSettings;
  }
  return currentSettings;
}

export async function syncAllSeedProductsToFirestore(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator sign-in required.');
  const existing = await loadRemoteProducts();
  const existingIds = new Set(existing.map((p) => p.id));
  const missing = SEED_PRODUCTS.filter((p) => !existingIds.has(p.id));
  if (missing.length === 0) return 0;

  try {
    const chunkSize = 25;
    for (let i = 0; i < missing.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const p of missing.slice(i, i + chunkSize)) {
        const ref = doc(db, 'products', p.id);
        batch.set(ref, sanitizeProductPayload(p, uid, true));
      }
      await batch.commit();
    }
    return missing.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function upsertCategory(category: CategoryItem): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator sign-in required.');
  const safeId = category.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const ref = doc(db, 'categories', safeId);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        name: clampString(category.name, 60),
        description: clampString(category.description, 300),
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(category.sortOrder) || 0))),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        name: clampString(category.name, 60),
        description: clampString(category.description, 300),
        sortOrder: Math.max(0, Math.min(10000, Math.round(Number(category.sortOrder) || 0))),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${safeId}`);
  }
}

export async function deleteCategoryRecord(categoryId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Administrator sign-in required.');
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function createOrder(
  order: Omit<OrderRecord, 'id' | 'customerUid' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google to save your order online, or use WhatsApp checkout.');
  const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
  const ref = doc(db, 'orders', orderId);
  try {
    await setDoc(ref, {
      orderNumber: clampString(order.orderNumber, 32),
      customerUid: uid,
      customerName: clampString(order.customerName, 100),
      customerPhone: clampString(order.customerPhone, 30),
      customerEmail: clampString(order.customerEmail || auth.currentUser?.email || '', 120),
      shippingAddress: clampString(order.shippingAddress, 300),
      city: clampString(order.city, 60),
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 50),
      subtotalPkr: Math.max(0, Math.round(order.subtotalPkr)),
      deliveryFeePkr: Math.max(0, Math.round(order.deliveryFeePkr)),
      totalPkr: Math.max(0, Math.round(order.totalPkr)),
      status: 'pending',
      notes: clampString(order.notes, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function loadAllOrdersForAdmin(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as OrderRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function createInquiry(
  data: { name: string; phone?: string; email: string; subject: string; message: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with Google to submit a tracked inquiry, or message us directly on WhatsApp.');
  const inquiryId = `inq-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      ownerId: uid,
      name: clampString(data.name, 100),
      phone: clampString(data.phone, 30),
      email: clampString(data.email, 120),
      subject: clampString(data.subject, 120),
      message: clampString(data.message, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
  }
}

export async function loadAllInquiriesForAdmin(): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as InquiryRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(inquiryId: string, status: InquiryStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function checkIsUserAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (emailVerified && email?.toLowerCase() === 'nomanrajputbhatti464@gmail.com') {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function uploadImageToServer(file: File, prefix: 'logo' | 'product'): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in as administrator before uploading images.');
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Only PNG, JPEG, and WebP images are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const idToken = await user.getIdToken();
  const resp = await fetch('/api/uploads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ dataUrl, prefix }),
  });

  const json = (await resp.json()) as { url?: string; error?: string };
  if (!resp.ok || !json.url) {
    throw new Error(json.error || 'Image upload failed.');
  }
  return json.url;
}
