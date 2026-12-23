import type { CategoryItem, Product, StoreSettings } from '../types';

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  // Prevent closing </script> breakout inside inline JSON script payloads
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

async function fetchAsDataUrl(url: string): Promise<string> {
  if (!url) return '';
  if (url.startsWith('data:image/')) return url;
  try {
    const resp = await fetch(url);
    if (!resp.ok) return '';
    const blob = await resp.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export interface ExportHtmlPayload {
  settings: StoreSettings;
  products: Product[];
  categories: CategoryItem[];
}

export async function downloadStandaloneStoreHtml({
  settings,
  products,
  categories,
}: ExportHtmlPayload): Promise<void> {
  const logoDataUrl = settings.logoUrl ? await fetchAsDataUrl(settings.logoUrl) : '';

  // Embed reachable product images as data URLs so the exported HTML file works offline
  const exportProducts = await Promise.all(
    products.map(async (p) => {
      let embeddedImg = '';
      if (p.imageUrl && p.imageSource !== 'model_render') {
        embeddedImg = await fetchAsDataUrl(p.imageUrl);
      }
      return {
        id: p.id,
        name: p.name,
        brand: p.brand,
        model: p.model,
        category: p.category,
        pricePkr: p.pricePkr,
        isDemoPrice: p.isDemoPrice,
        stockStatus: p.stockStatus,
        stockQty: p.stockQty,
        description: p.description,
        highlights: p.highlights || [],
        powerSource: p.powerSource || '',
        displayType: p.displayType || '',
        digits: p.digits || '',
        dimensions: p.dimensions || '',
        warranty: p.warranty || '',
        imageDataUrl: embeddedImg,
        visualConfig: p.visualConfig || null,
      };
    })
  );

  const exportSettings = {
    brandName: settings.brandName || 'HASHIM TRADERS',
    logoDataUrl,
    whatsappNumber: (settings.whatsappNumber || '923001234567').replace(/[^\d]/g, '') || '923001234567',
    phone: settings.phone || '+92 300 1234567',
    email: settings.email || 'sales@hashimtraders.pk',
    address: settings.address || '',
    city: settings.city || 'Pakistan',
    hours: settings.hours || '',
    deliveryFeePkr: Number(settings.deliveryFeePkr) || 0,
    freeDeliveryThresholdPkr: Number(settings.freeDeliveryThresholdPkr) || 5000,
  };

  const exportCategories = categories.map((c) => c.name);
  const safeBrand = escapeHtml(exportSettings.brandName);
  const exportedDate = escapeHtml(new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' }));

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeBrand} — Online Calculator Store (Standalone HTML)</title>
<style>
  :root {
    --royal: #1d4ed8;
    --royal-dark: #1e40af;
    --ink: #0a0f1c;
    --studio: #eef1f5;
    --muted: #64748b;
    --border: #e2e8f0;
    --bg: #ffffff;
    --surface: #f8fafc;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: var(--ink); background: var(--bg); line-height: 1.5; }
  a { color: inherit; text-decoration: none; }
  button, input, select { font-family: inherit; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 0 20px; }
  .banner { background: var(--ink); color: #cbd5e1; font-size: 12px; text-align: center; padding: 8px 16px; }
  header { position: sticky; top: 0; z-index: 30; background: rgba(255,255,255,0.96); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); }
  .nav { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 19px; letter-spacing: -0.02em; color: var(--ink); }
  .brand img { height: 36px; width: auto; max-width: 180px; object-fit: contain; display: block; }
  .cart-btn { display: inline-flex; align-items: center; gap: 8px; background: var(--royal); color: #fff; border: 0; border-radius: 8px; padding: 9px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .cart-btn:hover { background: var(--royal-dark); }
  .hero { background: var(--studio); border-bottom: 1px solid var(--border); padding: 48px 0; }
  .hero-kicker { color: var(--royal); font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 10px; }
  .hero h1 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; max-width: 720px; }
  .hero p { color: #475569; margin-top: 12px; max-width: 660px; font-size: 15px; }
  .controls { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 12px; margin: 28px 0; }
  .controls input, .controls select { height: 42px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; font-size: 14px; color: var(--ink); }
  .meta-bar { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: var(--muted); margin-bottom: 18px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; padding-bottom: 60px; }
  .card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: #fff; display: flex; flex-direction: column; transition: transform .18s ease, box-shadow .18s ease; }
  .card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(15,23,42,0.06); }
  .media { aspect-ratio: 4 / 3; background: var(--studio); overflow: hidden; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .media img, .media svg { width: 100%; height: 100%; object-fit: cover; display: block; }
  .body { padding: 16px; display: flex; flex-direction: column; flex: 1; }
  .kicker { font-size: 11px; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; }
  .title { font-size: 16px; font-weight: 700; color: var(--ink); cursor: pointer; line-height: 1.3; margin-bottom: 6px; }
  .title:hover { color: var(--royal); }
  .sub { font-size: 12px; color: var(--muted); margin-bottom: 14px; }
  .price-row { margin-top: auto; padding-top: 12px; border-top: 1px solid #f1f5f9; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; }
  .price { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 16px; font-weight: 700; color: var(--ink); }
  .demo-lbl { font-size: 10px; font-weight: 700; color: var(--royal); letter-spacing: 0.04em; }
  .actual-lbl { font-size: 10px; font-weight: 600; color: #059669; }
  .add-btn { background: var(--ink); color: #fff; border: 0; border-radius: 7px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
  .add-btn:hover { background: var(--royal); }
  .add-btn:disabled { background: #e2e8f0; color: #64748b; cursor: not-allowed; }
  .in-stock { color: #047857; font-weight: 600; }
  .low-stock { color: #b45309; font-weight: 600; }
  .out-stock { color: #be123c; font-weight: 600; }
  .drawer-bg, .modal-bg { position: fixed; inset: 0; background: rgba(10,15,28,0.5); z-index: 50; display: none; }
  .drawer-bg.open { display: flex; justify-content: flex-end; }
  .drawer { width: 100%; max-width: 420px; background: #fff; height: 100%; display: flex; flex-direction: column; }
  .drawer-head, .modal-head { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
  .drawer-items { flex: 1; overflow-y: auto; padding: 16px 20px; }
  .drawer-foot { padding: 18px 20px; border-top: 1px solid var(--border); background: var(--surface); }
  .cart-item { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
  .qty-ctrl { display: inline-flex; border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; margin-top: 6px; }
  .qty-ctrl button { width: 26px; height: 26px; border: 0; background: #fff; cursor: pointer; font-weight: 700; }
  .qty-ctrl span { width: 28px; text-align: center; line-height: 26px; font-size: 12px; font-family: ui-monospace, monospace; }
  .wa-btn { display: flex; align-items: center; justify-content: center; width: 100%; padding: 12px; background: var(--royal); color: #fff; border-radius: 8px; font-weight: 700; font-size: 14px; margin-top: 12px; border: 0; cursor: pointer; }
  .wa-btn:hover { background: var(--royal-dark); }
  .modal-bg.open { display: flex; align-items: center; justify-content: center; padding: 20px; }
  .modal { background: #fff; border-radius: 14px; max-width: 780px; width: 100%; max-height: 90vh; overflow-y: auto; }
  .modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 24px; }
  .spec-table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
  .spec-table td { padding: 7px 0; border-bottom: 1px solid var(--border); }
  .spec-table td:last-child { text-align: right; font-family: ui-monospace, monospace; font-weight: 600; }
  .close-btn { border: 0; background: transparent; font-size: 22px; color: #64748b; cursor: pointer; }
  footer { background: var(--ink); color: #94a3b8; padding: 40px 0; font-size: 13px; }
  .foot-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; border-top: 1px solid #1e293b; padding-top: 22px; margin-top: 22px; }
  @media (max-width: 980px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .controls { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } .controls { grid-template-columns: 1fr; } .modal-grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="banner">Offline HTML Snapshot exported ${exportedDate} — Prices labeled DEMO PRICE are sample PKR figures only.</div>
<header>
  <div class="wrap nav">
    <div class="brand">
      ${exportSettings.logoDataUrl ? `<img src="${escapeHtml(exportSettings.logoDataUrl)}" alt="${safeBrand}" />` : `<span>${safeBrand}</span>`}
    </div>
    <button type="button" class="cart-btn" id="openCartBtn">Cart (<span id="cartCount">0</span>)</button>
  </div>
</header>

<section class="hero">
  <div class="wrap">
    <div class="hero-kicker">${safeBrand} · ${escapeHtml(exportSettings.city)}</div>
    <h1>Precision calculators for every desk, exam, and counter.</h1>
    <p>Browse ${exportProducts.length} calculator models across ${exportCategories.length} categories. Add items to your cart and send your order directly via WhatsApp.</p>
  </div>
</section>

<main class="wrap">
  <div class="controls">
    <input type="text" id="searchInput" placeholder="Search by name, brand, or model..." />
    <select id="catSelect"><option value="">All Categories</option></select>
    <select id="brandSelect"><option value="">All Brands</option></select>
    <select id="sortSelect">
      <option value="featured">Sort: Featured</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
      <option value="name_asc">Name: A to Z</option>
    </select>
  </div>
  <div class="meta-bar">
    <span id="resultCount"></span>
    <span>Contact: ${escapeHtml(exportSettings.phone)}</span>
  </div>
  <div class="grid" id="productGrid"></div>
</main>

<footer>
  <div class="wrap">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:center;">
      <div class="brand" style="color:#fff;">
        ${exportSettings.logoDataUrl ? `<img src="${escapeHtml(exportSettings.logoDataUrl)}" alt="${safeBrand}" style="height:40px;" />` : `<span>${safeBrand}</span>`}
      </div>
      <div>${escapeHtml(exportSettings.phone)} · ${escapeHtml(exportSettings.email)} · ${escapeHtml(exportSettings.address)}</div>
    </div>
    <div class="foot-row">
      <span>© ${new Date().getFullYear()} ${safeBrand}. Sample DEMO PRICE figures are illustrative only.</span>
      <span style="color:#f8fafc;font-weight:600;">Presented by Ahmad Rajput and Abdullah Baloch.</span>
    </div>
  </div>
</footer>

<div class="drawer-bg" id="cartBg">
  <div class="drawer">
    <div class="drawer-head">
      <strong>Shopping Cart</strong>
      <button type="button" class="close-btn" id="closeCartBtn">×</button>
    </div>
    <div class="drawer-items" id="cartItems"></div>
    <div class="drawer-foot" id="cartFoot"></div>
  </div>
</div>

<div class="modal-bg" id="detailBg">
  <div class="modal">
    <div class="modal-head">
      <strong id="detailTitle">Details</strong>
      <button type="button" class="close-btn" id="closeDetailBtn">×</button>
    </div>
    <div id="detailContent"></div>
  </div>
</div>

<script id="storeData" type="application/json">${safeJsonForScript({ settings: exportSettings, products: exportProducts, categories: exportCategories })}</script>
<script>
(function(){
  var data = JSON.parse(document.getElementById('storeData').textContent);
  var SETTINGS = data.settings;
  var PRODUCTS = data.products;
  var CATEGORIES = data.categories;
  var cart = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function pkr(n) { return 'Rs. ' + Math.round(Number(n) || 0).toLocaleString('en-PK'); }
  function stockMeta(s) {
    if (s === 'low_stock') return { label: 'Low stock', cls: 'low-stock' };
    if (s === 'out_of_stock') return { label: 'Out of stock', cls: 'out-stock' };
    return { label: 'In stock', cls: 'in-stock' };
  }
  function renderCalcSvg(p) {
    var vc = p.visualConfig || {};
    var body = vc.bodyColor || '#1e293b';
    var bezel = vc.bezelColor || '#0f172a';
    var scrBg = vc.screenBg || '#dbe4d8';
    var scrFg = vc.screenFg || '#0f172a';
    var acc = vc.accentColor || '#1d4ed8';
    var key = vc.keyColor || '#334155';
    var txt = esc(vc.screenText || '1,234.50');
    var top = esc(vc.labelTop || p.brand.toUpperCase().slice(0,10));
    var mod = esc(vc.labelModel || p.model);
    var keys = '';
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 4; c++) {
        var isAcc = (r === 4 && c === 3);
        keys += '<rect x="' + (134 + c*34) + '" y="' + (120 + r*26) + '" width="29" height="20" rx="3" fill="' + (isAcc ? acc : key) + '" />';
      }
    }
    return '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="400" height="300" fill="#eef1f5"/>' +
      '<ellipse cx="200" cy="272" rx="95" ry="9" fill="#0f172a" opacity="0.12"/>' +
      '<rect x="116" y="24" width="168" height="242" rx="14" fill="' + body + '" stroke="#0f172a" stroke-opacity="0.25"/>' +
      '<text x="134" y="46" font-family="sans-serif" font-weight="700" font-size="9" fill="#ffffff" opacity="0.85">' + top + '</text>' +
      '<text x="266" y="46" text-anchor="end" font-family="monospace" font-size="7" fill="#ffffff" opacity="0.7">' + mod + '</text>' +
      '<rect x="130" y="54" width="140" height="48" rx="6" fill="' + bezel + '"/>' +
      '<rect x="134" y="58" width="132" height="40" rx="3" fill="' + scrBg + '"/>' +
      '<text x="260" y="85" text-anchor="end" font-family="monospace" font-weight="700" font-size="14" fill="' + scrFg + '">' + txt + '</text>' +
      keys + '</svg>';
  }
  function mediaHtml(p) {
    if (p.imageDataUrl) return '<img src="' + p.imageDataUrl + '" alt="' + esc(p.name) + '" />';
    return renderCalcSvg(p);
  }

  var catSel = document.getElementById('catSelect');
  CATEGORIES.forEach(function(c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o);
  });
  var brandSel = document.getElementById('brandSelect');
  Array.from(new Set(PRODUCTS.map(function(p){ return p.brand; }))).sort().forEach(function(b) {
    var o = document.createElement('option'); o.value = b; o.textContent = b; brandSel.appendChild(o);
  });

  function getFiltered() {
    var q = document.getElementById('searchInput').value.trim().toLowerCase();
    var c = catSel.value;
    var b = brandSel.value;
    var s = document.getElementById('sortSelect').value;
    var list = PRODUCTS.filter(function(p) {
      if (c && p.category !== c) return false;
      if (b && p.brand !== b) return false;
      if (q && (p.name + ' ' + p.brand + ' ' + p.model + ' ' + p.category).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (s === 'price_asc') list.sort(function(a,b){ return a.pricePkr - b.pricePkr; });
    else if (s === 'price_desc') list.sort(function(a,b){ return b.pricePkr - a.pricePkr; });
    else if (s === 'name_asc') list.sort(function(a,b){ return a.name.localeCompare(b.name); });
    return list;
  }

  function renderGrid() {
    var list = getFiltered();
    document.getElementById('resultCount').textContent = 'Showing ' + list.length + ' of ' + PRODUCTS.length + ' calculators';
    var grid = document.getElementById('productGrid');
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:48px;text-align:center;color:#64748b;border:1px solid #e2e8f0;border-radius:12px;">No matching calculators found.</div>';
      return;
    }
    grid.innerHTML = list.map(function(p) {
      var st = stockMeta(p.stockStatus);
      return '<article class="card">' +
        '<div class="media" data-view="' + esc(p.id) + '">' + mediaHtml(p) + '</div>' +
        '<div class="body">' +
          '<div class="kicker">' + esc(p.brand) + ' · ' + esc(p.model) + '</div>' +
          '<div class="title" data-view="' + esc(p.id) + '">' + esc(p.name) + '</div>' +
          '<div class="sub">' + esc(p.category.replace(' Calculators','')) + ' · <span class="' + st.cls + '">' + st.label + '</span></div>' +
          '<div class="price-row">' +
            '<div><div class="price">' + pkr(p.pricePkr) + '</div>' +
            (p.isDemoPrice ? '<div class="demo-lbl">DEMO PRICE</div>' : '<div class="actual-lbl">Actual price</div>') + '</div>' +
            '<button type="button" class="add-btn" data-add="' + esc(p.id) + '" ' + (p.stockStatus==='out_of_stock'?'disabled':'') + '>' + (p.stockStatus==='out_of_stock'?'Sold out':'Add') + '</button>' +
          '</div>' +
        '</div></article>';
    }).join('');
  }

  function openDetail(id) {
    var p = PRODUCTS.find(function(x){ return x.id === id; });
    if (!p) return;
    var st = stockMeta(p.stockStatus);
    var waMsg = encodeURIComponent('Assalam-o-Alaikum ' + SETTINGS.brandName + ', I want to order:\\n• ' + p.name + ' (' + p.brand + ' ' + p.model + ')\\n• Price: ' + pkr(p.pricePkr) + (p.isDemoPrice ? ' (DEMO PRICE)' : ''));
    document.getElementById('detailTitle').textContent = p.brand + ' ' + p.model;
    document.getElementById('detailContent').innerHTML =
      '<div class="modal-grid">' +
        '<div class="media" style="border-radius:10px;border:1px solid #e2e8f0;">' + mediaHtml(p) + '</div>' +
        '<div>' +
          '<div class="kicker">' + esc(p.category) + '</div>' +
          '<h2 style="font-size:22px;margin-bottom:8px;">' + esc(p.name) + '</h2>' +
          '<div class="price" style="font-size:24px;">' + pkr(p.pricePkr) + '</div>' +
          (p.isDemoPrice ? '<div class="demo-lbl" style="margin-bottom:8px;">DEMO PRICE — confirm final price on WhatsApp</div>' : '<div class="actual-lbl" style="margin-bottom:8px;">Verified store price</div>') +
          '<div class="' + st.cls + '" style="font-size:13px;margin-bottom:12px;">' + st.label + ' (' + p.stockQty + ' units)</div>' +
          '<p style="font-size:14px;color:#475569;margin-bottom:14px;">' + esc(p.description) + '</p>' +
          '<table class="spec-table">' +
            '<tr><td>Brand</td><td>' + esc(p.brand) + '</td></tr>' +
            '<tr><td>Model</td><td>' + esc(p.model) + '</td></tr>' +
            '<tr><td>Digits</td><td>' + esc(p.digits) + '</td></tr>' +
            '<tr><td>Display</td><td>' + esc(p.displayType) + '</td></tr>' +
            '<tr><td>Power</td><td>' + esc(p.powerSource) + '</td></tr>' +
          '</table>' +
          '<button type="button" class="add-btn" style="width:100%;margin-top:16px;padding:11px;" data-add="' + esc(p.id) + '" ' + (p.stockStatus==='out_of_stock'?'disabled':'') + '>Add to Cart</button>' +
          '<a class="wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + SETTINGS.whatsappNumber + '?text=' + waMsg + '">Order on WhatsApp</a>' +
        '</div>' +
      '</div>';
    document.getElementById('detailBg').classList.add('open');
  }

  function addToCart(id) {
    var p = PRODUCTS.find(function(x){ return x.id === id; });
    if (!p || p.stockStatus === 'out_of_stock') return;
    var existing = cart.find(function(i){ return i.id === id; });
    if (existing) existing.qty += 1;
    else cart.push({ id: p.id, name: p.name, brand: p.brand, model: p.model, pricePkr: p.pricePkr, isDemoPrice: p.isDemoPrice, qty: 1 });
    renderCart();
  }

  function renderCart() {
    var count = cart.reduce(function(s,i){ return s + i.qty; }, 0);
    document.getElementById('cartCount').textContent = String(count);
    var itemsEl = document.getElementById('cartItems');
    var footEl = document.getElementById('cartFoot');
    if (!cart.length) {
      itemsEl.innerHTML = '<p style="text-align:center;color:#64748b;padding:40px 0;">Your cart is empty.</p>';
      footEl.innerHTML = '';
      return;
    }
    var sub = cart.reduce(function(s,i){ return s + i.pricePkr * i.qty; }, 0);
    var del = sub >= SETTINGS.freeDeliveryThresholdPkr ? 0 : SETTINGS.deliveryFeePkr;
    var tot = sub + del;
    itemsEl.innerHTML = cart.map(function(i) {
      return '<div class="cart-item">' +
        '<div><div style="font-weight:600;font-size:14px;">' + esc(i.name) + '</div>' +
        '<div style="font-size:12px;color:#64748b;">' + esc(i.brand) + ' · ' + esc(i.model) + '</div>' +
        '<div class="qty-ctrl"><button type="button" data-dec="' + esc(i.id) + '">−</button><span>' + i.qty + '</span><button type="button" data-inc="' + esc(i.id) + '">+</button></div></div>' +
        '<div style="text-align:right;font-family:monospace;font-weight:700;font-size:13px;">' + pkr(i.pricePkr * i.qty) + (i.isDemoPrice ? '<div class="demo-lbl">DEMO</div>' : '') + '</div></div>';
    }).join('');
    var lines = ['Assalam-o-Alaikum ' + SETTINGS.brandName + ', New Order:'].concat(cart.map(function(i,idx){
      return (idx+1) + '. ' + i.name + ' (' + i.model + ') x ' + i.qty + ' = ' + pkr(i.pricePkr * i.qty) + (i.isDemoPrice?' [DEMO]':'');
    })).concat(['', 'Subtotal: ' + pkr(sub), 'Delivery: ' + (del===0?'Free':pkr(del)), 'Total: ' + pkr(tot)]);
    footEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;"><span>Subtotal</span><span>' + pkr(sub) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;"><span>Delivery</span><span>' + (del===0?'Free':pkr(del)) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;font-weight:800;font-size:15px;"><span>Estimated Total</span><span>' + pkr(tot) + '</span></div>' +
      '<a class="wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + SETTINGS.whatsappNumber + '?text=' + encodeURIComponent(lines.join('\\n')) + '">Order on WhatsApp</a>';
  }

  document.addEventListener('click', function(e) {
    var t = e.target.closest('[data-add],[data-view],[data-inc],[data-dec]');
    if (!t) return;
    if (t.hasAttribute('data-add')) { addToCart(t.getAttribute('data-add')); document.getElementById('cartBg').classList.add('open'); }
    else if (t.hasAttribute('data-view')) openDetail(t.getAttribute('data-view'));
    else if (t.hasAttribute('data-inc')) {
      var ii = cart.find(function(x){ return x.id === t.getAttribute('data-inc'); }); if (ii) { ii.qty++; renderCart(); }
    } else if (t.hasAttribute('data-dec')) {
      var id = t.getAttribute('data-dec');
      var di = cart.find(function(x){ return x.id === id; });
      if (di) { di.qty--; if (di.qty <= 0) cart = cart.filter(function(x){ return x.id !== id; }); renderCart(); }
    }
  });
  ['searchInput','catSelect','brandSelect','sortSelect'].forEach(function(id){
    document.getElementById(id).addEventListener('input', renderGrid);
    document.getElementById(id).addEventListener('change', renderGrid);
  });
  document.getElementById('openCartBtn').onclick = function(){ document.getElementById('cartBg').classList.add('open'); };
  document.getElementById('closeCartBtn').onclick = function(){ document.getElementById('cartBg').classList.remove('open'); };
  document.getElementById('cartBg').onclick = function(e){ if (e.target === this) this.classList.remove('open'); };
  document.getElementById('closeDetailBtn').onclick = function(){ document.getElementById('detailBg').classList.remove('open'); };
  document.getElementById('detailBg').onclick = function(e){ if (e.target === this) this.classList.remove('open'); };

  renderGrid();
  renderCart();
})();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = 'hashim-traders-store.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
