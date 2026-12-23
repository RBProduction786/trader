/**
 * Security rules test matrix for HASHIM TRADERS (see security_spec.md).
 * Documents the 12 adversarial "Dirty Dozen" test payloads verified against
 * firestore.rules before deployment.
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Injection',
    operation: 'create',
    path: '/products/evil-1',
    auth: null,
    payload: { id: 'evil-1', name: 'Fake', pricePkr: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Price Tampering',
    operation: 'update',
    path: '/products/calc-01',
    auth: { uid: 'shopper-1', email: 'buyer@example.com', email_verified: true },
    payload: { pricePkr: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email Spoofing Attack (unverified admin email)',
    operation: 'create',
    path: '/products/spoof-1',
    auth: { uid: 'attacker-1', email: 'nomanrajputbhatti464@gmail.com', email_verified: false },
    payload: { id: 'spoof-1', name: 'Spoof' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Product',
    operation: 'create',
    path: '/products/p-shadow',
    auth: { uid: 'admin-1', email: 'nomanrajputbhatti464@gmail.com', email_verified: true },
    payload: { id: 'p-shadow', name: 'Shadow', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID Poisoning Attack',
    operation: 'create',
    path: '/products/bad$id..123',
    auth: { uid: 'admin-1', email: 'nomanrajputbhatti464@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Negative Price Poisoning',
    operation: 'update',
    path: '/products/calc-01',
    auth: { uid: 'admin-1', email: 'nomanrajputbhatti464@gmail.com', email_verified: true },
    payload: { pricePkr: -500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'PII Leak on Orders',
    operation: 'get',
    path: '/orders/order-other-user',
    auth: { uid: 'shopper-2', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unbounded Order List Scraping',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'shopper-2', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Order Status Shortcutting',
    operation: 'create',
    path: '/orders/ord-1',
    auth: { uid: 'shopper-1', email: 'buyer@example.com', email_verified: true },
    payload: { status: 'delivered', customerUid: 'shopper-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Order Identity Spoofing',
    operation: 'create',
    path: '/orders/ord-2',
    auth: { uid: 'shopper-1', email: 'buyer@example.com', email_verified: true },
    payload: { customerUid: 'someone-else', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Self-Promotion to Admin',
    operation: 'create',
    path: '/admins/shopper-1',
    auth: { uid: 'shopper-1', email: 'buyer@example.com', email_verified: true },
    payload: { email: 'buyer@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client-Forged Timestamp',
    operation: 'create',
    path: '/inquiries/inq-1',
    auth: { uid: 'shopper-1', email: 'buyer@example.com', email_verified: true },
    payload: { ownerId: 'shopper-1', status: 'new', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];
