/* ==========================================================================
   HAYCERAMICS — UI Controllers for Register, Login & Protected Customer Account
   ========================================================================== */

(function () {
  'use strict';

  if (!window.HAY_AUTH) return;

  function formatNGN(amount) {
    if (window.HAY_CONFIG && window.HAY_CONFIG.formatNGN) return window.HAY_CONFIG.formatNGN(amount);
    return '₦' + Math.round(Number(amount) || 0).toLocaleString('en-NG');
  }

  /* Shared Password Visibility Toggles */
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', function () {
      const target = document.getElementById(this.dataset.togglePassword);
      if (!target) return;
      const isHidden = target.type === 'password';
      target.type = isHidden ? 'text' : 'password';
      this.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      this.setAttribute('aria-pressed', String(isHidden));
    });
  });

  function resolveNextRedirect() {
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    if (next === 'checkout') return 'catalogue.html?openCheckout=1';
    if (next && /^[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?$/i.test(next)) return next;
    return 'account.html';
  }

  /* ========================================================================
     1. REGISTRATION PAGE CONTROLLER
     ======================================================================== */
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    const alertEl = document.getElementById('registerAlert');
    regForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (alertEl) alertEl.innerHTML = '';

      const res = await window.HAY_AUTH.register({
        fullName: document.getElementById('regFullName').value,
        email: document.getElementById('regEmail').value,
        phone: document.getElementById('regPhone').value,
        password: document.getElementById('regPassword').value,
        confirmPassword: document.getElementById('regConfirmPassword').value
      });

      if (!res.ok) {
        if (alertEl) {
          alertEl.innerHTML = '<div class="auth-alert auth-alert--error" role="alert">' + res.error + '</div>';
        }
        return;
      }

      if (alertEl) {
        alertEl.innerHTML =
          '<div class="auth-alert auth-alert--success" role="status"><strong>Account Created Successfully</strong><br>Welcome to HAYCERAMICS, ' +
          res.user.fullName +
          '. Redirecting to your account...</div>';
      }
      setTimeout(() => {
        window.location.href = resolveNextRedirect();
      }, 650);
    });
  }

  /* ========================================================================
     2. LOGIN PAGE CONTROLLER
     ======================================================================== */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const alertEl = document.getElementById('loginAlert');
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (alertEl) alertEl.innerHTML = '';

      const res = await window.HAY_AUTH.login(
        document.getElementById('loginEmail').value,
        document.getElementById('loginPassword').value
      );

      if (!res.ok) {
        if (alertEl) {
          alertEl.innerHTML = '<div class="auth-alert auth-alert--error" role="alert">' + res.error + '</div>';
        }
        return;
      }

      if (alertEl) {
        alertEl.innerHTML =
          '<div class="auth-alert auth-alert--success" role="status"><strong>Signed In</strong><br>Welcome back, ' +
          res.user.fullName +
          '. Redirecting...</div>';
      }
      setTimeout(() => {
        window.location.href = resolveNextRedirect();
      }, 500);
    });
  }

  /* ========================================================================
     3. PROTECTED CUSTOMER DASHBOARD CONTROLLER (pages/account.html)
     ======================================================================== */
  const accountRoot = document.getElementById('accountDashboard');
  if (!accountRoot) return;

  const user = window.HAY_AUTH.getCurrentUser();
  if (!user) {
    window.location.replace('login.html?next=account.html');
    return;
  }

  let activeOrderRef = null;

  function setActivePanel(panelId) {
    document.querySelectorAll('.account-nav__btn[data-panel]').forEach((btn) => {
      const match = btn.dataset.panel === panelId;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', String(match));
    });
    document.querySelectorAll('.account-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === 'panel-' + panelId);
    });
  }

  function hydrateSidebarAndProfile() {
    const u = window.HAY_AUTH.getCurrentUser();
    if (!u) return;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };

    set('dashUserName', u.fullName);
    set('dashUserEmail', u.email);
    set('dashMemberSince', u.createdAt || 'Current Session');

    setVal('profFullName', u.fullName);
    setVal('profEmail', u.email);
    setVal('profPhone', u.phone);
    setVal('profAddress', u.address);
    setVal('profCity', u.city);
    setVal('profState', u.state);
    setVal('profCountry', u.country || 'Nigeria');
    setVal('profCreatedAt', u.createdAt);
  }

  /* Profile Save */
  const profileForm = document.getElementById('profileForm');
  const profileFeedback = document.getElementById('profileFeedback');
  if (profileForm) {
    profileForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const res = window.HAY_AUTH.updateProfile({
        fullName: document.getElementById('profFullName').value,
        phone: document.getElementById('profPhone').value,
        address: document.getElementById('profAddress').value,
        city: document.getElementById('profCity').value,
        state: document.getElementById('profState').value,
        country: document.getElementById('profCountry').value
      });
      if (!res.ok) {
        profileFeedback.innerHTML = '<div class="auth-alert auth-alert--error">' + res.error + '</div>';
        return;
      }
      hydrateSidebarAndProfile();
      profileFeedback.innerHTML = '<div class="auth-alert auth-alert--success">Your profile details have been updated.</div>';
      if (window.HAY_STORE) window.HAY_STORE.showToast('Customer profile updated.');
    });
  }

  /* Change Password */
  const pwForm = document.getElementById('changePasswordForm');
  const pwFeedback = document.getElementById('passwordFeedback');
  if (pwForm) {
    pwForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const res = await window.HAY_AUTH.changePassword(
        document.getElementById('curPassword').value,
        document.getElementById('newPassword').value,
        document.getElementById('confirmNewPassword').value
      );
      if (!res.ok) {
        pwFeedback.innerHTML = '<div class="auth-alert auth-alert--error">' + res.error + '</div>';
        return;
      }
      pwForm.reset();
      pwFeedback.innerHTML = '<div class="auth-alert auth-alert--success">Your password has been updated for this demonstration account.</div>';
      if (window.HAY_STORE) window.HAY_STORE.showToast('Password updated.');
    });
  }

  /* Orders & Order Detail Renderer */
  function badgeClass(status) {
    if (status === 'Cancelled') return 'order-status-badge order-status-badge--cancelled';
    if (status === 'Payment Confirmed' || status === 'Delivered' || status === 'Dispatched') {
      return 'order-status-badge order-status-badge--gold';
    }
    return 'order-status-badge';
  }

  function renderOrders() {
    const listEl = document.getElementById('myOrdersList');
    const detailEl = document.getElementById('orderDetailContainer');
    if (!listEl) return;
    const orders = window.HAY_AUTH.getMyOrders();

    const badge = document.getElementById('ordersCountBadge');
    if (badge) badge.textContent = String(orders.length);

    if (!orders.length) {
      listEl.innerHTML = `
        <div class="order-card" style="text-align:center;padding:2.5rem 1.5rem;">
          <h3 style="margin-bottom:0.5rem;">No Orders Recorded Yet</h3>
          <p style="color:var(--color-muted-dark);font-size:0.86rem;max-width:48ch;margin:0 auto 1.35rem;">
            Add Spanish porcelain surfaces to your project bag and complete Checkout Demo to track your order here in Nigerian Naira (₦).
          </p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.75rem;">
            <a href="catalogue.html" class="btn btn--primary-dark btn--compact">Browse Catalogue</a>
            <button type="button" class="btn btn--outline-dark btn--compact" id="loadSampleOrderBtn">Load Illustrative Sample Order (Demo)</button>
          </div>
        </div>`;
      const sampleBtn = document.getElementById('loadSampleOrderBtn');
      if (sampleBtn) {
        sampleBtn.addEventListener('click', () => {
          window.HAY_AUTH.createSamplePreviewOrder();
          renderOrders();
          if (window.HAY_STORE) window.HAY_STORE.showToast('Illustrative sample NGN order added.');
        });
      }
      if (detailEl) detailEl.innerHTML = '<p style="font-size:0.86rem;color:var(--color-muted);">Select an order from My Orders to inspect its full specification and status timeline.</p>';
      return;
    }

    listEl.innerHTML = orders
      .map(
        (ord) => `
        <article class="order-card">
          <div class="order-card__top">
            <div>
              <strong style="font-size:0.95rem;letter-spacing:0.06em;">${ord.ref}</strong>
              <span style="font-size:0.76rem;color:var(--color-muted);margin-left:0.65rem;">Placed ${ord.createdAt}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
              <span class="${badgeClass(ord.paymentStatus)}">${ord.paymentStatus}</span>
              <span class="${badgeClass(ord.orderStatus)}">${ord.orderStatus}</span>
            </div>
          </div>
          <div class="order-card__grid">
            <div><span>Products</span><strong>${ord.items.map((i) => i.name).join(', ')}</strong></div>
            <div><span>Quantity</span><strong>${ord.totalCartons} cartons (${ord.totalSqm.toFixed(2)} m&sup2;)</strong></div>
            <div><span>Total (NGN)</span><strong style="color:var(--color-gold-dark);">${formatNGN(ord.totalNGN)}</strong></div>
            <div style="display:flex;align-items:center;justify-content:flex-end;">
              <button type="button" class="btn btn--outline-dark btn--compact" data-view-order="${ord.ref}">View Details</button>
            </div>
          </div>
        </article>`
      )
      .join('');

    listEl.querySelectorAll('[data-view-order]').forEach((btn) => {
      btn.addEventListener('click', function () {
        activeOrderRef = this.dataset.viewOrder;
        renderOrderDetail(activeOrderRef);
        setActivePanel('order-detail');
      });
    });

    if (activeOrderRef) {
      renderOrderDetail(activeOrderRef);
    } else if (orders[0]) {
      renderOrderDetail(orders[0].ref);
    }
  }

  function renderOrderDetail(ref) {
    const detailEl = document.getElementById('orderDetailContainer');
    if (!detailEl) return;
    const ord = window.HAY_AUTH.getOrderByRef(ref);
    if (!ord) {
      detailEl.innerHTML = '<div class="auth-alert auth-alert--error">Order not found or does not belong to the signed-in account.</div>';
      return;
    }

    const steps = ['Pending', 'Awaiting Payment', 'Payment Confirmed', 'Processing', 'Delivered'];
    const curStepIdx = ord.orderStatus === 'Cancelled' ? -1 : Math.max(0, steps.indexOf(ord.orderStatus));
    const canCancel = window.HAY_AUTH.CANCELLABLE_STATUSES.includes(ord.orderStatus);

    detailEl.innerHTML = `
      <div class="order-card">
        <div class="order-card__top">
          <div>
            <span class="eyebrow" style="margin-bottom:0.2rem;">Order Reference</span>
            <h3 style="font-size:1.35rem;">${ord.ref}</h3>
            <span style="font-size:0.76rem;color:var(--color-muted);">Placed ${ord.createdAt} &middot; Delivery: ${ord.deliveryLocation}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <span class="${badgeClass(ord.paymentStatus)}">Payment: ${ord.paymentStatus}</span>
            <span class="${badgeClass(ord.orderStatus)}">Status: ${ord.orderStatus}</span>
          </div>
        </div>

        <div class="order-progress-track" aria-label="Order progress">
          ${steps
            .map((st, idx) => `<div class="order-step ${curStepIdx >= idx ? 'is-done' : ''}">${idx + 1}. ${st}</div>`)
            .join('')}
        </div>

        <p style="font-size:0.75rem;color:var(--color-muted);margin-bottom:1.1rem;">
          Payment confirmations and fulfilment stage updates (Processing, Ready for Collection, Dispatched, Delivered) are managed exclusively by authorised HAYCERAMICS administrators in production.
        </p>

        <table class="compare-table" style="margin-top:0.5rem;">
          <thead>
            <tr>
              <th>Surface</th>
              <th>Format</th>
              <th>Qty</th>
              <th>Unit Rate (NGN)</th>
              <th>Subtotal (NGN)</th>
            </tr>
          </thead>
          <tbody>
            ${ord.items
              .map(
                (i) => `
              <tr>
                <td><strong>${i.name}</strong><div style="font-size:0.72rem;color:var(--color-muted);">${i.sku} · ${i.finish}</div></td>
                <td>${i.dimensions}</td>
                <td>${i.cartons} ctn (${i.sqm.toFixed(2)} m&sup2;)</td>
                <td>${formatNGN(i.unitPriceNGN)}/m&sup2;</td>
                <td><strong>${formatNGN(i.subtotalNGN)}</strong></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;margin-top:1.35rem;padding-top:1rem;border-top:1px solid var(--border-light);">
          <div>
            <span style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.14em;color:var(--color-muted);display:block;">Order Total (Nigerian Naira)</span>
            <strong style="font-size:1.45rem;color:var(--color-black);">${formatNGN(ord.totalNGN)}</strong>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <button type="button" class="btn btn--outline-dark btn--compact" id="backToOrdersBtn">&larr; All Orders</button>
            ${
              canCancel
                ? '<button type="button" class="btn btn--primary-dark btn--compact" id="requestCancelOrderBtn">Request Order Cancellation</button>'
                : ''
            }
          </div>
        </div>
      </div>
    `;

    const backBtn = document.getElementById('backToOrdersBtn');
    if (backBtn) backBtn.addEventListener('click', () => setActivePanel('orders'));

    const cancelBtn = document.getElementById('requestCancelOrderBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        const res = window.HAY_AUTH.requestCancellation(ord.ref, 'Cancelled by customer from account dashboard');
        if (res.ok) {
          renderOrders();
          renderOrderDetail(ord.ref);
          if (window.HAY_STORE) window.HAY_STORE.showToast('Order ' + ord.ref + ' marked as Cancelled.');
        }
      });
    }
  }

  /* Saved Products, Designs & Quotations */
  function renderSavedProducts() {
    const el = document.getElementById('dashSavedProducts');
    if (!el || !window.HAY_STORE || !window.HAY_DATA) return;
    const favSkus = window.HAY_STORE.getFavourites();
    const prods = window.HAY_DATA.products.filter((p) => favSkus.includes(p.sku));
    if (!prods.length) {
      el.innerHTML = '<p style="color:var(--color-muted);font-size:0.86rem;">You have not bookmarked any surfaces yet. Browse the <a href="catalogue.html" style="text-decoration:underline;">Catalogue</a> to save your favourite Spanish tiles.</p>';
      return;
    }
    el.innerHTML =
      '<div class="catalogue-grid" style="grid-template-columns:repeat(2,1fr);">' +
      prods
        .map(
          (p) => `
        <article class="order-card" style="margin-bottom:0;">
          <img src="../${p.image}" alt="${p.name}" style="width:100%;aspect-ratio:16/10;object-fit:cover;margin-bottom:0.85rem;">
          <span class="product-card__sku">${p.sku}</span>
          <h3 class="product-card__name">${p.name}</h3>
          <div style="font-size:0.84rem;font-weight:600;margin-bottom:0.85rem;">${formatNGN(p.pricePerSqm)} / m&sup2; <small style="font-weight:400;color:var(--color-muted);">(Demo)</small></div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <a href="product.html?sku=${encodeURIComponent(p.sku)}" class="btn btn--outline-dark btn--compact">Details</a>
            <button type="button" class="btn btn--primary-dark btn--compact" data-dash-add="${p.sku}">+ Bag</button>
            <button type="button" class="cart-text-btn cart-text-btn--muted" data-dash-unfav="${p.sku}">Remove</button>
          </div>
        </article>`
        )
        .join('') +
      '</div>';

    el.querySelectorAll('[data-dash-add]').forEach((b) => {
      b.addEventListener('click', () => window.HAY_STORE.addToCart(b.dataset.dashAdd, 1));
    });
    el.querySelectorAll('[data-dash-unfav]').forEach((b) => {
      b.addEventListener('click', () => {
        window.HAY_STORE.toggleFavourite(b.dataset.dashUnfav);
        renderSavedProducts();
      });
    });
  }

  function renderSavedDesigns() {
    const el = document.getElementById('dashSavedDesigns');
    if (!el || !window.HAY_STORE) return;
    const designs = window.HAY_STORE.getSavedDesigns();
    if (!designs.length) {
      el.innerHTML = '<p style="color:var(--color-muted);font-size:0.86rem;">No Virtual Showroom designs saved under your account yet. <a href="showroom.html" style="text-decoration:underline;">Launch the 2D Virtual Showroom</a> to design and save a room.</p>';
      return;
    }
    el.innerHTML =
      '<div class="saved-designs-grid" style="grid-template-columns:repeat(2,1fr);margin-top:0;">' +
      designs
        .map(
          (d) => `
        <div class="saved-design-card">
          <div class="saved-design-card__title">${d.roomLabel || d.room}</div>
          <div class="saved-design-card__meta"><strong>Floor:</strong> ${d.floorName}</div>
          <div class="saved-design-card__meta"><strong>Wall:</strong> ${d.wallName}</div>
          <div class="saved-design-card__meta">${d.pattern} · Scale ${d.scale}x · ${d.savedAt}</div>
          <div class="saved-design-card__actions">
            <a href="showroom.html?room=${encodeURIComponent(d.room)}&floor=${encodeURIComponent(d.floorSku)}&wall=${encodeURIComponent(d.wallSku)}&scale=${encodeURIComponent(d.scale)}&pattern=${encodeURIComponent(d.pattern)}" class="cart-text-btn">Reopen in Showroom &rarr;</a>
            <button type="button" class="cart-text-btn cart-text-btn--muted" data-dash-del-design="${d.id}">Delete</button>
          </div>
        </div>`
        )
        .join('') +
      '</div>';

    el.querySelectorAll('[data-dash-del-design]').forEach((b) => {
      b.addEventListener('click', () => {
        window.HAY_STORE.deleteDesign(b.dataset.dashDelDesign);
        renderSavedDesigns();
      });
    });
  }

  function renderQuotations() {
    const el = document.getElementById('dashQuotations');
    if (!el || !window.HAY_STORE) return;
    const quotes = window.HAY_STORE.getQuotations();
    if (!quotes.length) {
      el.innerHTML = '<p style="color:var(--color-muted);font-size:0.86rem;">No quotation requests submitted under your account yet. <a href="contact.html#quotation" style="text-decoration:underline;">Request a Project Quotation</a>.</p>';
      return;
    }
    el.innerHTML = quotes
      .map(
        (q) => `
        <div class="quote-history-item">
          <div>
            <strong style="color:var(--color-gold-dark);">${q.ref}</strong> &middot; <strong>${q.type || 'Project Quotation'}</strong>
            <div style="color:var(--color-muted-dark);margin-top:0.2rem;">${q.products || 'General Surface Advisory'} ${q.totalSqm ? '(' + q.totalSqm + ')' : ''}</div>
            <div style="font-size:0.74rem;color:var(--color-muted);margin-top:0.15rem;">${q.location || ''} &middot; ${q.submittedAt}</div>
          </div>
          <span class="order-status-badge">Submitted (Demo)</span>
        </div>`
      )
      .join('');
  }

  /* Dashboard Sidebar Navigation & Logout */
  document.querySelectorAll('.account-nav__btn[data-panel]').forEach((btn) => {
    btn.addEventListener('click', function () {
      setActivePanel(this.dataset.panel);
    });
  });

  const logoutBtn = document.getElementById('dashLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      window.HAY_AUTH.logout();
      window.location.href = 'login.html';
    });
  }

  // Deep-link via URL hash (#orders, #saved-products, #designs, #quotations, #settings)
  const hash = (window.location.hash || '').replace('#', '');
  const validPanels = ['profile', 'orders', 'order-detail', 'saved-products', 'designs', 'quotations', 'settings'];
  if (validPanels.includes(hash)) {
    setActivePanel(hash);
  }

  hydrateSidebarAndProfile();
  renderOrders();
  renderSavedProducts();
  renderSavedDesigns();
  renderQuotations();
})();
