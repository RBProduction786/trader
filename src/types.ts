export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type ImageSource = 'studio_generated' | 'model_render' | 'uploaded_shop' | 'external_url';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'whatsapp' | 'bank_transfer';
export type InquiryStatus = 'new' | 'reviewed' | 'resolved';

export type CalculatorChassis =
  | 'scientific'
  | 'desktop'
  | 'desktop_tilted'
  | 'pocket'
  | 'printing'
  | 'financial'
  | 'graphing'
  | 'construction'
  | 'mechanical'
  | 'adding'
  | 'dual_display'
  | 'slim_solar';

export interface VisualConfig {
  chassis: CalculatorChassis;
  bodyColor: string;
  bezelColor: string;
  screenBg: string;
  screenFg: string;
  screenMode: 'digits' | 'formula' | 'graph' | 'financial' | 'dual' | 'stats' | 'tax' | 'currency' | 'electrical' | 'construction' | 'mechanical';
  screenText: string;
  screenSubtext?: string;
  keyColor: string;
  keyTextColor: string;
  accentColor: string;
  secondaryAccent?: string;
  solarCells: number;
  rows: number;
  cols: number;
  labelTop: string;
  labelModel: string;
  paperText?: string[];
  badgeKey?: string;
  metalFinish?: boolean;
  rubberBumper?: boolean;
  roundKeys?: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  pricePkr: number;
  isDemoPrice: boolean;
  stockStatus: StockStatus;
  stockQty: number;
  description: string;
  highlights: string[];
  powerSource: string;
  displayType: string;
  digits: string;
  dimensions: string;
  warranty: string;
  imageUrl: string;
  imageSource: ImageSource;
  visualKey?: string;
  visualConfig?: VisualConfig;
  featured: boolean;
  isSeeded?: boolean;
  ownerId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isCustom?: boolean;
  ownerId?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  model: string;
  pricePkr: number;
  isDemoPrice: boolean;
  qty: number;
  imageUrl: string;
  imageSource: ImageSource;
  visualKey?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  model: string;
  brand: string;
  pricePkr: number;
  qty: number;
  isDemoPrice: boolean;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  city: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  status: OrderStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  ownerId: string;
  name: string;
  phone?: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  brandName: string;
  logoUrl: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  hours: string;
  announcement: string;
  deliveryFeePkr: number;
  freeDeliveryThresholdPkr: number;
  deletedSeedIds: string[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export type RouteView =
  | { page: 'home' }
  | { page: 'catalog'; category?: string; brand?: string; query?: string }
  | { page: 'categories' }
  | { page: 'product'; productId: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'cart' }
  | { page: 'admin' };
