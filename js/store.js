/* ==========================================================================
   HAYCERAMICS — Shared Frontend State Store (NGN Currency, Cart, Favourites,
   Saved Designs, Demo Quotations) + Connected Customer Account Checkout
   Uses localStorage strictly for frontend demonstration state.
   ========================================================================== */

window.HAY_STORE = (function () {
  'use strict';

  const KEYS = {
    cart: 'hayceramics_demo_cart_v1',
    favourites: 'hayceramics_demo_favourites_v1',
    designs: 'hayceramics_demo_designs_v1',
    quotations: 'hayceramics_demo_quotations_v1'
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getRootPrefix() {
    return document.body && document.body.dataset.pageDepth === 'subpage' ? '../' : '';
  }

  function getCurrentUserId() {
    const u = window.HAY_AUTH && window.HAY_AUTH.getCurrentUser ? window.HAY_AUTH.getCurrentUser() : null;
    return u ? u.id : null;
  }

  function formatMoney(amount) {
    if (window.HAY_CONFIG && typeof window.HAY_CONFIG.formatNGN === 'function') {
      return window.HAY_CONFIG.formatNGN(amount);
    }
    return '₦' + Math.round(Number(amount) || 0).toLocaleString('en-NG');
  }

  /* --- Cart Operations (Preserved seamlessly across guest -> login/register) --- */
  function getCart() {
    return readJSON(KEYS.cart, []);
  }

  function saveCart(items) {
    writeJSON(KEYS.cart, items);
    syncBadges();
    renderCartDrawer();
    window.dispatchEvent(new CustomEvent('hay:cart-updated', { detail: items }));
  }

  function addToCart(sku, cartons, note) {
    if (!window.HAY_DATA) return;
    const prod = window.HAY_DATA.getBySku(sku);
    if (!prod) return;
    const qty = Math.max(1, parseInt(cartons, 10) || 1);
    const items = getCart();
    const existing = items.find((i) => i.sku === prod.sku);
    if (existing) {
      existing.cartons += qty;
      if (note) existing.note = note;
    } else {
      items.push({
        sku: prod.sku,
        cartons: qty,
        note: note || ''
      });
    }
    saveCart(items);
    showToast(prod.name + ' (' + qty + ' carton' + (qty > 1 ? 's' : '') + ') added to project bag.');
  }

  function updateCartQty(sku, cartons) {
    const items = getCart();
    const nextQty = parseInt(cartons, 10) || 0;
    const updated = nextQty <= 0
      ? items.filter((i) => i.sku !== sku)
      : items.map((i) => (i.sku === sku ? Object.assign({}, i, { cartons: nextQty }) : i));
    saveCart(updated);
  }

  function clearCart() {
    saveCart([]);
  }

  function getCartSummary() {
    const items = getCart();
    let totalCartons = 0;
    let totalSqm = 0;
    let totalCost = 0;
    const enriched = items
      .map((item) => {
        const prod = window.HAY_DATA ? window.HAY_DATA.products.find((p) => p.sku === item.sku) : null;
        if (!prod) return null;
        const sqm = item.cartons * prod.cartonCoverage;
        const subtotal = Math.round(sqm * prod.pricePerSqm);
        totalCartons += item.cartons;
        totalSqm += sqm;
        totalCost += subtotal;
        return Object.assign({}, item, { product: prod, sqm, subtotal });
      })
      .filter(Boolean);
    return { items: enriched, totalCartons, totalSqm, totalCost };
  }

  /* --- Favourites Operations (Scoped per user when signed in, guest otherwise) --- */
  function getFavKey() {
    const uid = getCurrentUserId();
    return uid ? KEYS.favourites + '_' + uid : KEYS.favourites;
  }

  function getFavourites() {
    return readJSON(getFavKey(), []);
  }

  function isFavourite(sku) {
    return getFavourites().includes(sku);
  }

  function toggleFavourite(sku) {
    const key = getFavKey();
    const favs = readJSON(key, []);
    const exists = favs.includes(sku);
    const next = exists ? favs.filter((s) => s !== sku) : favs.concat(sku);
    writeJSON(key, next);
    syncBadges();
    window.dispatchEvent(new CustomEvent('hay:favourites-updated', { detail: next }));
    showToast(exists ? 'Removed from saved favourites.' : 'Saved to favourites.');
    return !exists;
  }

  /* --- Saved Showroom Designs (Scoped per user when signed in) --- */
  function getSavedDesigns() {
    const uid = getCurrentUserId();
    const all = readJSON(KEYS.designs, []);
    if (!uid) return all.filter((d) => !d.userId);
    return all.filter((d) => d.userId === uid);
  }

  function saveDesign(designObj) {
    const uid = getCurrentUserId();
    const list = readJSON(KEYS.designs, []);
    const entry = Object.assign(
      { id: 'DSN-' + Date.now(), userId: uid || null, savedAt: new Date().toLocaleString('en-NG') },
      designObj
    );
    list.unshift(entry);
    writeJSON(KEYS.designs, list.slice(0, 30));
    window.dispatchEvent(new CustomEvent('hay:designs-updated', { detail: getSavedDesigns() }));
    showToast('Showroom design saved.');
    return entry;
  }

  function deleteDesign(id) {
    const uid = getCurrentUserId();
    const list = readJSON(KEYS.designs, []).filter((d) => !(d.id === id && (!d.userId || d.userId === uid)));
    writeJSON(KEYS.designs, list);
    window.dispatchEvent(new CustomEvent('hay:designs-updated', { detail: getSavedDesigns() }));
  }

  /* --- Demo Quotations Log (Scoped per user when signed in) --- */
  function getQuotations() {
    const uid = getCurrentUserId();
    const all = readJSON(KEYS.quotations, []);
    if (!uid) return all.filter((q) => !q.userId);
    return all.filter((q) => q.userId === uid);
  }

  function saveQuotation(quote) {
    const uid = getCurrentUserId();
    const list = readJSON(KEYS.quotations, []);
    const entry = Object.assign(
      {
        ref: 'HC-Q-' + String(Date.now()).slice(-6),
        userId: uid || null,
        submittedAt: new Date().toLocaleString('en-NG')
      },
      quote
    );
    list.unshift(entry);
    writeJSON(KEYS.quotations, list.slice(0, 30));
    window.dispatchEvent(new CustomEvent('hay:quotations-updated', { detail: getQuotations() }));
    return entry;
  }

  /* Attach anonymous guest favourites/designs/quotations to newly logged-in user */
  function attachGuestRecordsToUser(userId) {
    if (!userId) return;
    // Merge guest favourites into user favourites
    const guestFavs = readJSON(KEYS.favourites, []);
    if (guestFavs.length) {
      const userFavKey = KEYS.favourites + '_' + userId;
      const merged = Array.from(new Set(readJSON(userFavKey, []).concat(guestFavs)));
      writeJSON(userFavKey, merged);
      writeJSON(KEYS.favourites, []);
    }
    // Attach guest designs
    const designs = readJSON(KEYS.designs, []);
    let changedDesigns = false;
    designs.forEach((d) => {
      if (!d.userId) {
        d.userId = userId;
        changedDesigns = true;
      }
    });
    if (changedDesigns) writeJSON(KEYS.designs, designs);

    // Attach guest quotations
    const quotes = readJSON(KEYS.quotations, []);
    let changedQuotes = false;
    quotes.forEach((q) => {
      if (!q.userId) {
        q.userId = userId;
        changedQuotes = true;
      }
    });
    if (changedQuotes) writeJSON(KEYS.quotations, quotes);
  }

  /* --- Toast Notification --- */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById('hayToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hayToast';
      el.className = 'hay-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3000);
  }

  /* --- Shared Slide-Over Cart & Connected Checkout Demo Drawer --- */
  function ensureCartDrawer() {
    if (document.getElementById('cartDrawer')) return;
    const drawer = document.createElement('div');
    drawer.id = 'cartDrawer';
    drawer.className = 'cart-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Project Estimate Bag');
    drawer.innerHTML = `
      <div class="cart-drawer__backdrop" id="cartDrawerBackdrop"></div>
      <div class="cart-drawer__panel">
        <div class="cart-drawer__head">
          <div>
            <span class="eyebrow" style="margin-bottom:0.25rem;">Demo Order &amp; Estimate (NGN)</span>
            <h2 class="cart-drawer__title">Your Project Bag</h2>
          </div>
          <button type="button" class="header-icon-btn" id="cartDrawerClose" aria-label="Close project bag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18"></line>
              <line x1="18" y1="6" x2="6" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="cart-drawer__tabs" role="tablist">
          <button type="button" class="cart-tab is-active" data-cart-tab="bag" role="tab" aria-selected="true">Bag (<span id="cartTabCount">0</span>)</button>
          <button type="button" class="cart-tab" data-cart-tab="saved" role="tab" aria-selected="false">Saved (<span id="favTabCount">0</span>)</button>
          <button type="button" class="cart-tab" data-cart-tab="checkout" role="tab" aria-selected="false">Checkout Demo</button>
        </div>

        <div class="cart-drawer__body" id="cartDrawerBody"></div>
        <div class="cart-drawer__foot" id="cartDrawerFoot"></div>
      </div>
    `;
    document.body.appendChild(drawer);

    document.getElementById('cartDrawerBackdrop').addEventListener('click', () => setCartOpen(false));
    document.getElementById('cartDrawerClose').addEventListener('click', () => setCartOpen(false));

    drawer.querySelectorAll('.cart-tab').forEach((tab) => {
      tab.addEventListener('click', function () {
        drawer.querySelectorAll('.cart-tab').forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        this.classList.add('is-active');
        this.setAttribute('aria-selected', 'true');
        drawer.dataset.activeTab = this.dataset.cartTab;
        renderCartDrawer();
      });
    });
    drawer.dataset.activeTab = 'bag';
  }

  function setCartOpen(open, tab) {
    ensureCartDrawer();
    const drawer = document.getElementById('cartDrawer');
    if (tab) {
      drawer.dataset.activeTab = tab;
      drawer.querySelectorAll('.cart-tab').forEach((t) => {
        const active = t.dataset.cartTab === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
    }
    drawer.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) renderCartDrawer();
  }

  function renderCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    if (!drawer) return;
    const body = document.getElementById('cartDrawerBody');
    const foot = document.getElementById('cartDrawerFoot');
    const prefix = getRootPrefix();
    const summary = getCartSummary();
    const favs = getFavourites();
    const activeTab = drawer.dataset.activeTab || 'bag';
    const currentUser = window.HAY_AUTH && window.HAY_AUTH.getCurrentUser ? window.HAY_AUTH.getCurrentUser() : null;

    const cartTabCount = document.getElementById('cartTabCount');
    const favTabCount = document.getElementById('favTabCount');
    if (cartTabCount) cartTabCount.textContent = String(summary.totalCartons);
    if (favTabCount) favTabCount.textContent = String(favs.length);

    if (activeTab === 'saved') {
      const savedProds = (window.HAY_DATA ? window.HAY_DATA.products : []).filter((p) => favs.includes(p.sku));
      const savedDesigns = getSavedDesigns();
      let html = '<p class="cart-demo-banner">' +
        (currentUser
          ? 'Saved under <strong>' + currentUser.fullName + '</strong> (local demonstration account storage).'
          : 'Saved locally in your browser. <a href="' + prefix + 'pages/login.html" style="text-decoration:underline;color:var(--color-gold-dark);">Sign in</a> to link saved items to your customer account.') +
        '</p>';
      html += '<h3 class="cart-subhead">Saved Favourite Surfaces (' + savedProds.length + ')</h3>';
      if (!savedProds.length) {
        html += '<p class="cart-empty">No favourite surfaces saved yet. Click the heart icon on any tile to bookmark it.</p>';
      } else {
        html += savedProds
          .map(
            (p) => `
          <div class="cart-item">
            <img src="${prefix}${p.image}" alt="${p.name}" class="cart-item__img">
            <div class="cart-item__info">
              <a href="${prefix}pages/product.html?sku=${encodeURIComponent(p.sku)}" class="cart-item__name">${p.name}</a>
              <div class="cart-item__meta">${p.sku} · ${formatMoney(p.pricePerSqm)}/m² (Demo)</div>
              <div class="cart-item__actions">
                <button type="button" class="cart-text-btn" data-add-fav="${p.sku}">Add 1 Carton</button>
                <button type="button" class="cart-text-btn cart-text-btn--muted" data-remove-fav="${p.sku}">Remove</button>
              </div>
            </div>
          </div>`
          )
          .join('');
      }
      html += '<h3 class="cart-subhead" style="margin-top:1.5rem;">Saved Showroom Visualisations (' + savedDesigns.length + ')</h3>';
      if (!savedDesigns.length) {
        html += '<p class="cart-empty">Save room layouts in the Virtual Showroom to revisit them here.</p>';
      } else {
        html += savedDesigns
          .map(
            (d) => `
          <div class="cart-saved-design">
            <div>
              <strong>${d.roomLabel || d.room}</strong>
              <div class="cart-item__meta">Floor: ${d.floorName} · Wall: ${d.wallName}</div>
              <div class="cart-item__meta">${d.savedAt}</div>
            </div>
            <a href="${prefix}pages/showroom.html?room=${encodeURIComponent(d.room)}&floor=${encodeURIComponent(d.floorSku)}&wall=${encodeURIComponent(d.wallSku)}&scale=${encodeURIComponent(d.scale)}&pattern=${encodeURIComponent(d.pattern)}" class="cart-text-btn">Open &rarr;</a>
          </div>`
          )
          .join('');
      }
      body.innerHTML = html;
      foot.innerHTML = `<a href="${prefix}pages/${currentUser ? 'account.html#saved-products' : 'showroom.html'}" class="btn btn--outline-dark" style="width:100%;">${currentUser ? 'Manage in My Account' : 'Open Virtual Showroom'}</a>`;

      body.querySelectorAll('[data-add-fav]').forEach((btn) => {
        btn.addEventListener('click', () => addToCart(btn.dataset.addFav, 1));
      });
      body.querySelectorAll('[data-remove-fav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleFavourite(btn.dataset.removeFav);
          renderCartDrawer();
        });
      });
      return;
    }

    if (activeTab === 'checkout') {
      if (!summary.items.length) {
        body.innerHTML = '<p class="cart-empty">Add at least one tile surface to your bag to preview the demonstration checkout flow.</p>';
        foot.innerHTML = `<a href="${prefix}pages/catalogue.html" class="btn btn--primary-dark" style="width:100%;">Browse Catalogue</a>`;
        return;
      }

      if (!currentUser) {
        body.innerHTML = `
          <p class="cart-demo-banner"><strong>Account Required for Order Tracking:</strong> Sign in or create a HAYCERAMICS customer account to place and track orders in Nigerian Naira (₦). Your current project bag (${summary.totalCartons} cartons · ${formatMoney(summary.totalCost)}) will be preserved automatically.</p>
          <div class="cart-summary-box">
            <div class="cart-summary-row"><span>Items</span><strong>${summary.items.length} surface(s)</strong></div>
            <div class="cart-summary-row"><span>Total Cartons</span><strong>${summary.totalCartons} cartons</strong></div>
            <div class="cart-summary-row"><span>Estimated Coverage</span><strong>${summary.totalSqm.toFixed(2)} m²</strong></div>
            <div class="cart-summary-row cart-summary-row--total"><span>Indicative Material Total</span><strong>${formatMoney(summary.totalCost)}</strong></div>
          </div>
          <div style="display:grid;gap:0.75rem;">
            <a href="${prefix}pages/login.html?next=checkout" class="btn btn--gold" style="width:100%;">Sign In to Continue Checkout</a>
            <a href="${prefix}pages/register.html?next=checkout" class="btn btn--primary-dark" style="width:100%;">Create Customer Account</a>
          </div>
        `;
        foot.innerHTML = `<a href="${prefix}pages/contact.html?from=cart#quotation" class="btn btn--outline-dark" style="width:100%;">Request Quotation Without Account</a>`;
        return;
      }

      const defaultLoc = [currentUser.address, currentUser.city, currentUser.state, currentUser.country].filter(Boolean).join(', ');
      body.innerHTML = `
        <p class="cart-demo-banner"><strong>Frontend Demonstration Only:</strong> Placing this order records a demonstration order in your account history (NGN). No live payment is charged.</p>
        <div class="cart-summary-box">
          <div class="cart-summary-row"><span>Customer</span><strong>${currentUser.fullName}</strong></div>
          <div class="cart-summary-row"><span>Total Cartons</span><strong>${summary.totalCartons} cartons</strong></div>
          <div class="cart-summary-row"><span>Estimated Coverage</span><strong>${summary.totalSqm.toFixed(2)} m²</strong></div>
          <div class="cart-summary-row cart-summary-row--total"><span>Order Total (NGN)</span><strong>${formatMoney(summary.totalCost)}</strong></div>
        </div>
        <form id="demoCheckoutForm" class="cart-checkout-form">
          <label class="field-label">Delivery Address / Location *
            <input type="text" name="location" class="field-input" required value="${defaultLoc.replace(/"/g, '&quot;')}" placeholder="e.g. Victoria Island, Lagos, Nigeria">
          </label>
          <label class="field-label">Intended Payment Method (Demo Preview)
            <select name="payment" class="field-input">
              <option>Bank Transfer / Proforma Invoice (NGN)</option>
              <option>Corporate Trade Account</option>
              <option>Online Payment Gateway (Future Integration)</option>
            </select>
          </label>
          <button type="submit" class="btn btn--gold" style="width:100%;margin-top:0.5rem;">Place Demonstration Order (${formatMoney(summary.totalCost)})</button>
        </form>
        <div id="demoCheckoutFeedback"></div>
      `;
      foot.innerHTML = `<a href="${prefix}pages/account.html#orders" class="btn btn--outline-dark" style="width:100%;">View My Orders</a>`;

      const form = document.getElementById('demoCheckoutForm');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(form);
          const loc = String(fd.get('location') || '').trim();
          if (!loc) return;
          const res = window.HAY_AUTH.createOrder({
            items: summary.items.map((i) => ({ sku: i.sku, cartons: i.cartons })),
            deliveryLocation: loc,
            paymentMethod: fd.get('payment')
          });
          if (!res.ok) {
            showToast(res.error || 'Could not place demonstration order.');
            return;
          }
          clearCart();
          setCartOpen(true, 'checkout');
          const b = document.getElementById('cartDrawerBody');
          if (b) {
            b.innerHTML = `
              <div class="demo-confirm-box" style="margin-top:0;">
                <strong>Demonstration Order ${res.order.ref} Created</strong>
                <p>Recorded under ${currentUser.fullName} for <strong>${formatMoney(res.order.totalNGN)}</strong> (${res.order.totalCartons} cartons · ${res.order.totalSqm.toFixed(2)} m²). Status: <strong>${res.order.orderStatus}</strong> / <strong>${res.order.paymentStatus}</strong>.</p>
                <p style="margin-top:0.5rem;opacity:0.8;">Frontend demonstration only — no real payment was processed.</p>
              </div>
              <a href="${prefix}pages/account.html#orders" class="btn btn--gold" style="width:100%;margin-top:1.15rem;">Track Order in My Account</a>
            `;
          }
        });
      }
      return;
    }

    /* Default Bag Tab */
    if (!summary.items.length) {
      body.innerHTML = `
        <p class="cart-demo-banner">Indicative Nigerian Naira (₦) demonstration bag &mdash; calculate required cartons on any product page or add surfaces from the catalogue.</p>
        <p class="cart-empty">Your project bag is currently empty.</p>
      `;
      foot.innerHTML = `<a href="${prefix}pages/catalogue.html" class="btn btn--primary-dark" style="width:100%;">Explore Surfaces</a>`;
      return;
    }

    body.innerHTML =
      '<p class="cart-demo-banner">Illustrative Nigerian Naira (₦) demonstration prices per m² shown for concept preview only.</p>' +
      summary.items
        .map(
          (i) => `
        <div class="cart-item">
          <img src="${prefix}${i.product.image}" alt="${i.product.name}" class="cart-item__img">
          <div class="cart-item__info">
            <a href="${prefix}pages/product.html?sku=${encodeURIComponent(i.product.sku)}" class="cart-item__name">${i.product.name}</a>
            <div class="cart-item__meta">${i.product.sku} · ${i.product.dimensions} · ${i.sqm.toFixed(2)} m²</div>
            ${i.note ? '<div class="cart-item__note">' + i.note + '</div>' : ''}
            <div class="cart-item__controls">
              <div class="qty-stepper">
                <button type="button" data-qty-dec="${i.sku}" aria-label="Decrease cartons">&minus;</button>
                <span>${i.cartons} ctn</span>
                <button type="button" data-qty-inc="${i.sku}" aria-label="Increase cartons">+</button>
              </div>
              <strong class="cart-item__price">${formatMoney(i.subtotal)}</strong>
            </div>
          </div>
        </div>`
        )
        .join('');

    foot.innerHTML = `
      <div class="cart-totals">
        <div class="cart-summary-row"><span>Total Coverage</span><strong>${summary.totalSqm.toFixed(2)} m² (${summary.totalCartons} cartons)</strong></div>
        <div class="cart-summary-row cart-summary-row--total"><span>Estimated Material Total (NGN)</span><strong>${formatMoney(summary.totalCost)}</strong></div>
      </div>
      <div class="cart-foot-actions">
        <button type="button" class="btn btn--gold" id="cartGoCheckout" style="width:100%;">Proceed to Checkout Demo</button>
        <a href="${prefix}pages/contact.html?from=cart#quotation" class="btn btn--outline-dark" style="width:100%;">Request Formal Quotation</a>
      </div>
    `;

    body.querySelectorAll('[data-qty-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = getCart().find((x) => x.sku === btn.dataset.qtyDec);
        if (cur) updateCartQty(cur.sku, cur.cartons - 1);
      });
    });
    body.querySelectorAll('[data-qty-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = getCart().find((x) => x.sku === btn.dataset.qtyInc);
        if (cur) updateCartQty(cur.sku, cur.cartons + 1);
      });
    });
    const goCheckout = document.getElementById('cartGoCheckout');
    if (goCheckout) {
      goCheckout.addEventListener('click', () => setCartOpen(true, 'checkout'));
    }
  }

  function syncBadges() {
    const summary = getCartSummary();
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = String(summary.totalCartons);
      el.classList.toggle('is-nonzero', summary.totalCartons > 0);
    });
  }

  function initGlobalStoreUI() {
    syncBadges();
    document.querySelectorAll('[data-cart-open]').forEach((btn) => {
      btn.addEventListener('click', () => setCartOpen(true, 'bag'));
    });

    if (window.HAY_CONFIG) {
      document.querySelectorAll('[data-whatsapp-link]').forEach((a) => {
        const customMsg = a.dataset.whatsappMsg || '';
        a.href = window.HAY_CONFIG.getWhatsAppUrl(customMsg);
      });
    }

    // Open checkout drawer automatically if redirected back after login/register with ?openCheckout=1
    const params = new URLSearchParams(window.location.search);
    if (params.get('openCheckout') === '1') {
      setTimeout(() => setCartOpen(true, 'checkout'), 120);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const drawer = document.getElementById('cartDrawer');
        if (drawer && drawer.classList.contains('is-open')) setCartOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGlobalStoreUI);
  } else {
    initGlobalStoreUI();
  }

  return {
    getCart,
    addToCart,
    updateCartQty,
    clearCart,
    getCartSummary,
    getFavourites,
    isFavourite,
    toggleFavourite,
    getSavedDesigns,
    saveDesign,
    deleteDesign,
    getQuotations,
    saveQuotation,
    attachGuestRecordsToUser,
    setCartOpen,
    formatMoney,
    showToast
  };
})();
