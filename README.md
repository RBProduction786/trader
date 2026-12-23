# HASHIM TRADERS — Online Calculator Store

Full-stack calculator e-commerce storefront with **62 pre-populated calculator models** across **25 categories**, Firebase Firestore persistence, secure Google Admin sign-in, real image uploads, WhatsApp ordering, and a full Admin Dashboard.

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the full-stack server (Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
4. Type-check:
   ```bash
   npm run lint
   ```
5. Lint Firestore security rules:
   ```bash
   npx eslint firestore.rules
   ```

## Admin Dashboard Setup

1. Open the store and click **Admin** in the top navigation bar.
2. Sign in with the authorized Google account configured in `firestore.rules`.
3. Open **Logo & Settings** to upload your exact original **HASHIM TRADERS** logo (PNG, JPEG, or WebP) and configure your WhatsApp number, phone, email, address, and delivery fees.
4. Open **Products** to add new calculators, upload real shop photographs, edit names/models, toggle **DEMO PRICE** to actual selling prices, or delete items.
5. Click **Sync Demo Products** in **Overview** if you want all 62 sample records materialized inside your Firestore console.
6. Manage **Categories**, **Orders**, and **Inquiries** directly from their tabs.

## Important Notes

- Products labeled **DEMO PRICE** display sample PKR demonstration prices only and are not verified selling prices.
- Please review and test `firestore.rules` before sharing the store broadly.
- Presented by Ahmad Rajput and Abdullah Baloch.
