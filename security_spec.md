# Security Specification — HASHIM TRADERS Firestore Rules

## 1. Data Invariants
1. Only verified admins (bootstrapped email `nomanrajputbhatti464@gmail.com` with `email_verified == true`, or a document in `/admins/{uid}`) may create, modify, or delete `/products`, `/categories`, `/settings`, and `/admins`.
2. Public catalog reads (`get` and `list`) are allowed on `/products` and `/categories`, and `get` on `/settings/store` only, so shoppers can browse calculators immediately without signing in.
3. Customer `/orders` contain PII (`customerName`, `customerPhone`, `customerEmail`, `shippingAddress`) and must NEVER be readable publicly or by another shopper. Only `resource.data.customerUid == request.auth.uid` or `isAdmin()` may read or list orders.
4. Customer `/orders` creation requires `isSignedIn()`, `email_verified == true`, `customerUid == request.auth.uid`, initial `status == 'pending'`, non-empty bounded `items` list (`<= 50`), and `createdAt == request.time`.
5. Once an order reaches a terminal status (`delivered` or `cancelled`), non-admins cannot modify it. Only admins may update order status.
6. Contact `/inquiries` contain PII and may only be created by verified signed-in users with `status == 'new'` and read/listed by `resource.data.ownerId == request.auth.uid` or `isAdmin()`.
7. All document IDs (`productId`, `categoryId`, `orderId`, `inquiryId`, `settingId`, `userId`) must pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
8. Every string and list field is strictly bounded in size and type-checked inside `isValid[Entity]()`, called on both `create` and `update`.
9. Every `create` enforces `hasAll` + `hasOnly`, and every `update` uses `incoming().diff(existing()).affectedKeys().hasOnly(...)` with immutable `createdAt` / `ownerId` / `customerUid`.
10. `/admins/{userId}` prevents self-promotion — non-admins cannot read, create, update, or delete admin records.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Product Injection**: `create /products/evil` without auth -> `PERMISSION_DENIED`.
2. **Non-Admin Price Tampering**: `update /products/calc-01` setting `pricePkr: 1` as non-admin shopper -> `PERMISSION_DENIED`.
3. **Email Spoofing Attack**: `create /products/spoof` with `email: 'nomanrajputbhatti464@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Product**: `create /products/p1` with extra key `isVerified: true` as admin -> `PERMISSION_DENIED`.
5. **ID Poisoning Attack**: `create /products/bad$id..123` -> `PERMISSION_DENIED`.
6. **Negative / Invalid Price Poisoning**: `update /products/calc-01` with `pricePkr: -500` or string `"100"` -> `PERMISSION_DENIED`.
7. **PII Leak on Orders**: `get /orders/order-other-user` by different signed-in shopper -> `PERMISSION_DENIED`.
8. **Unbounded Order List Scraping**: `list /orders` without `where('customerUid', '==', uid)` by non-admin -> `PERMISSION_DENIED`.
9. **Order Status Shortcutting**: `create /orders/ord1` with `status: 'delivered'` by shopper -> `PERMISSION_DENIED`.
10. **Order Identity Spoofing**: `create /orders/ord2` with `customerUid: 'someone-else'` -> `PERMISSION_DENIED`.
11. **Self-Promotion to Admin**: `create /admins/<myUid>` by non-admin user -> `PERMISSION_DENIED`.
12. **Client-Forged Timestamp**: `create /inquiries/inq1` with `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
