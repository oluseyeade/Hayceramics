/* ==========================================================================
   HAYCERAMICS — Customer Account, Profile & Order Management Engine
   Frontend Demonstration Mode (localStorage + SHA-256 password digest)

   PRODUCTION NOTE:
   Browser localStorage is strictly for frontend concept demonstration.
   Production deployment requires server-side password hashing (Argon2/bcrypt),
   HttpOnly Secure session cookies or signed tokens, server-side input
   validation, database-enforced per-user authorization, and admin-only
   payment/order status workflows.
   ========================================================================== */

window.HAY_AUTH = (function () {
  'use strict';

  const KEYS = {
    users: 'hayceramics_demo_users_v1',
    session: 'hayceramics_demo_session_v1',
    orders: 'hayceramics_demo_orders_v1'
  };

  const ORDER_STATUSES = [
    'Pending',
    'Awaiting Payment',
    'Payment Confirmed',
    'Processing',
    'Ready for Collection',
    'Dispatched',
    'Delivered',
    'Cancelled'
  ];

  const CANCELLABLE_STATUSES = ['Pending', 'Awaiting Payment'];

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
      // Ignore quota errors
    }
  }

  /* SHA-256 digest so raw passwords are never stored in browser storage */
  async function hashPassword(plain, salt) {
    const input = String(salt || 'hay') + '::' + String(plain || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch (e) {
        // Fall through to deterministic digest fallback
      }
    }
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  function sanitizeUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      fullName: u.fullName || '',
      email: u.email || '',
      phone: u.phone || '',
      address: u.address || '',
      city: u.city || '',
      state: u.state || '',
      country: u.country || 'Nigeria',
      createdAt: u.createdAt || ''
    };
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function validatePhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function validatePassword(pw) {
    const s = String(pw || '');
    const issues = [];
    if (s.length < 8) issues.push('at least 8 characters');
    if (!/[A-Z]/.test(s)) issues.push('one uppercase letter');
    if (!/[a-z]/.test(s)) issues.push('one lowercase letter');
    if (!/[0-9]/.test(s)) issues.push('one number');
    return { valid: issues.length === 0, issues };
  }

  function getSession() {
    return readJSON(KEYS.session, null);
  }

  function getCurrentUser() {
    const sess = getSession();
    if (!sess || !sess.userId) return null;
    const users = readJSON(KEYS.users, []);
    const found = users.find((u) => u.id === sess.userId);
    return found ? sanitizeUser(found) : null;
  }

  function isAuthenticated() {
    return Boolean(getCurrentUser());
  }

  async function register(payload) {
    const fullName = String(payload.fullName || '').trim();
    const email = String(payload.email || '').trim().toLowerCase();
    const phone = String(payload.phone || '').trim();
    const password = String(payload.password || '');
    const confirmPassword = String(payload.confirmPassword || '');

    if (fullName.length < 2) return { ok: false, field: 'fullName', error: 'Please enter your full name.' };
    if (!validateEmail(email)) return { ok: false, field: 'email', error: 'Please enter a valid email address.' };
    if (!validatePhone(phone)) return { ok: false, field: 'phone', error: 'Please enter a valid telephone number.' };

    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return {
        ok: false,
        field: 'password',
        error: 'Password must include ' + pwCheck.issues.join(', ') + '.'
      };
    }
    if (password !== confirmPassword) {
      return { ok: false, field: 'confirmPassword', error: 'Passwords do not match.' };
    }

    const users = readJSON(KEYS.users, []);
    if (users.some((u) => u.email === email)) {
      return {
        ok: false,
        field: 'email',
        error: 'An account with this email address already exists. Please sign in instead.'
      };
    }

    const id = 'USR-' + Date.now().toString(36).toUpperCase();
    const passwordHash = await hashPassword(password, id);
    const newUser = {
      id,
      fullName,
      email,
      phone,
      address: '',
      city: '',
      state: '',
      country: 'Nigeria',
      createdAt: new Date().toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' }),
      passwordHash
    };

    users.push(newUser);
    writeJSON(KEYS.users, users);
    writeJSON(KEYS.session, { userId: id, loggedInAt: new Date().toISOString() });

    if (window.HAY_STORE && typeof window.HAY_STORE.attachGuestRecordsToUser === 'function') {
      window.HAY_STORE.attachGuestRecordsToUser(id);
    }

    syncHeaderAccountUI();
    window.dispatchEvent(new CustomEvent('hay:auth-changed', { detail: sanitizeUser(newUser) }));
    return { ok: true, user: sanitizeUser(newUser) };
  }

  async function login(emailInput, password) {
    const email = String(emailInput || '').trim().toLowerCase();
    const pw = String(password || '');
    if (!validateEmail(email)) return { ok: false, field: 'email', error: 'Please enter a valid email address.' };
    if (!pw) return { ok: false, field: 'password', error: 'Please enter your password.' };

    const users = readJSON(KEYS.users, []);
    const found = users.find((u) => u.email === email);
    if (!found) {
      return { ok: false, field: 'general', error: 'Invalid email address or password.' };
    }

    const digest = await hashPassword(pw, found.id);
    if (digest !== found.passwordHash) {
      return { ok: false, field: 'general', error: 'Invalid email address or password.' };
    }

    writeJSON(KEYS.session, { userId: found.id, loggedInAt: new Date().toISOString() });
    if (window.HAY_STORE && typeof window.HAY_STORE.attachGuestRecordsToUser === 'function') {
      window.HAY_STORE.attachGuestRecordsToUser(found.id);
    }

    syncHeaderAccountUI();
    window.dispatchEvent(new CustomEvent('hay:auth-changed', { detail: sanitizeUser(found) }));
    return { ok: true, user: sanitizeUser(found) };
  }

  function logout() {
    localStorage.removeItem(KEYS.session);
    syncHeaderAccountUI();
    window.dispatchEvent(new CustomEvent('hay:auth-changed', { detail: null }));
  }

  function updateProfile(patch) {
    const current = getCurrentUser();
    if (!current) return { ok: false, error: 'You must be signed in to update your profile.' };

    const fullName = String(patch.fullName || '').trim();
    const phone = String(patch.phone || '').trim();
    if (fullName.length < 2) return { ok: false, error: 'Full name must be at least 2 characters.' };
    if (!validatePhone(phone)) return { ok: false, error: 'Please enter a valid telephone number.' };

    const users = readJSON(KEYS.users, []);
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) return { ok: false, error: 'Account record not found.' };

    // Only allow editing of own permitted profile fields (never email, id, createdAt, or passwordHash)
    users[idx].fullName = fullName;
    users[idx].phone = phone;
    users[idx].address = String(patch.address || '').trim();
    users[idx].city = String(patch.city || '').trim();
    users[idx].state = String(patch.state || '').trim();
    users[idx].country = String(patch.country || 'Nigeria').trim() || 'Nigeria';

    writeJSON(KEYS.users, users);
    const updated = sanitizeUser(users[idx]);
    window.dispatchEvent(new CustomEvent('hay:auth-changed', { detail: updated }));
    return { ok: true, user: updated };
  }

  async function changePassword(currentPassword, newPassword, confirmPassword) {
    const current = getCurrentUser();
    if (!current) return { ok: false, error: 'Authentication required.' };

    const users = readJSON(KEYS.users, []);
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) return { ok: false, error: 'Account record not found.' };

    const curHash = await hashPassword(currentPassword, current.id);
    if (curHash !== users[idx].passwordHash) {
      return { ok: false, field: 'currentPassword', error: 'Current password is incorrect.' };
    }

    const pwCheck = validatePassword(newPassword);
    if (!pwCheck.valid) {
      return { ok: false, field: 'newPassword', error: 'New password must include ' + pwCheck.issues.join(', ') + '.' };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, field: 'confirmPassword', error: 'New passwords do not match.' };
    }

    users[idx].passwordHash = await hashPassword(newPassword, current.id);
    writeJSON(KEYS.users, users);
    return { ok: true };
  }

  /* --- Customer-Scoped Order Management --- */
  function createOrder(details) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Please sign in to place a demonstration order.' };
    if (!window.HAY_DATA) return { ok: false, error: 'Product catalogue data unavailable.' };

    const rawItems = Array.isArray(details.items) ? details.items : [];
    if (!rawItems.length) return { ok: false, error: 'Cannot create an empty order.' };

    // Always recalculate line totals from authoritative catalogue prices (prevents tampered client totals)
    let totalCartons = 0;
    let totalSqm = 0;
    let totalNGN = 0;
    const normalizedItems = [];

    rawItems.forEach((item) => {
      const prod = window.HAY_DATA.products.find((p) => p.sku === item.sku);
      if (!prod) return;
      const cartons = Math.max(1, parseInt(item.cartons, 10) || 1);
      const sqm = Number((cartons * prod.cartonCoverage).toFixed(2));
      const subtotalNGN = Math.round(sqm * prod.pricePerSqm);
      totalCartons += cartons;
      totalSqm += sqm;
      totalNGN += subtotalNGN;
      normalizedItems.push({
        sku: prod.sku,
        name: prod.name,
        dimensions: prod.dimensions,
        finish: prod.finish,
        image: prod.image,
        cartons,
        sqm,
        unitPriceNGN: prod.pricePerSqm,
        subtotalNGN
      });
    });

    if (!normalizedItems.length) return { ok: false, error: 'No valid products found in order.' };

    const order = {
      ref: 'HC-ORD-' + String(Date.now()).slice(-6),
      userId: user.id,
      customerName: details.customerName || user.fullName,
      customerEmail: user.email,
      deliveryLocation: details.deliveryLocation || [user.address, user.city, user.state, user.country].filter(Boolean).join(', ') || 'To Be Confirmed',
      paymentMethod: details.paymentMethod || 'Bank Transfer / Proforma Invoice',
      paymentStatus: 'Awaiting Payment',
      orderStatus: 'Pending',
      createdAt: new Date().toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' }),
      createdIso: new Date().toISOString(),
      items: normalizedItems,
      totalCartons,
      totalSqm: Number(totalSqm.toFixed(2)),
      totalNGN,
      notes: details.notes || '',
      timeline: [
        { status: 'Pending', date: new Date().toLocaleString('en-NG'), note: 'Order submitted via HAYCERAMICS demonstration checkout.' }
      ]
    };

    const orders = readJSON(KEYS.orders, []);
    orders.unshift(order);
    writeJSON(KEYS.orders, orders);
    window.dispatchEvent(new CustomEvent('hay:orders-updated', { detail: order }));
    return { ok: true, order };
  }

  function getMyOrders() {
    const user = getCurrentUser();
    if (!user) return [];
    const orders = readJSON(KEYS.orders, []);
    return orders.filter((o) => o.userId === user.id);
  }

  function getOrderByRef(ref) {
    const user = getCurrentUser();
    if (!user) return null;
    const orders = readJSON(KEYS.orders, []);
    return orders.find((o) => o.ref === ref && o.userId === user.id) || null;
  }

  function requestCancellation(ref, reason) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Authentication required.' };
    const orders = readJSON(KEYS.orders, []);
    const idx = orders.findIndex((o) => o.ref === ref && o.userId === user.id);
    if (idx === -1) return { ok: false, error: 'Order not found or access denied.' };

    const ord = orders[idx];
    if (!CANCELLABLE_STATUSES.includes(ord.orderStatus)) {
      return { ok: false, error: 'Only orders in Pending or Awaiting Payment status can be cancelled by customers.' };
    }

    ord.orderStatus = 'Cancelled';
    ord.cancellationReason = String(reason || 'Customer requested cancellation').trim();
    ord.timeline = (ord.timeline || []).concat({
      status: 'Cancelled',
      date: new Date().toLocaleString('en-NG'),
      note: 'Customer cancellation request recorded (Demo).'
    });

    writeJSON(KEYS.orders, orders);
    window.dispatchEvent(new CustomEvent('hay:orders-updated', { detail: ord }));
    return { ok: true, order: ord };
  }

  /* Optional explicit sample order preview for management walkthroughs */
  function createSamplePreviewOrder() {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sign in first.' };
    return createOrder({
      items: [
        { sku: 'HC-MB-101', cartons: 6 },
        { sku: 'HC-ST-204', cartons: 4 }
      ],
      deliveryLocation: [user.city, user.state, user.country].filter(Boolean).join(', ') || 'Victoria Island, Lagos, Nigeria (Demo)',
      paymentMethod: 'Bank Transfer / Proforma Invoice',
      notes: 'Illustrative demonstration order created for order-tracking walkthrough.'
    });
  }

  /* Hydrate Header Account Icon & Mobile Link Across All Pages */
  function syncHeaderAccountUI() {
    const user = getCurrentUser();
    const isSubpage = document.body && document.body.dataset.pageDepth === 'subpage';
    const prefix = isSubpage ? '' : 'pages/';

    document.querySelectorAll('[data-account-link]').forEach((a) => {
      a.href = user ? prefix + 'account.html' : prefix + 'login.html';
      a.setAttribute('aria-label', user ? 'My Account (' + user.fullName + ')' : 'Customer Sign In or Register');
      a.setAttribute('title', user ? 'My Account — ' + user.fullName : 'Sign In / Register');
      a.classList.toggle('is-authenticated', Boolean(user));
    });

    document.querySelectorAll('[data-account-mobile-link]').forEach((a) => {
      a.href = user ? prefix + 'account.html' : prefix + 'login.html';
      a.textContent = user ? 'My Account (' + user.fullName.split(' ')[0] + ')' : 'Sign In / Register';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncHeaderAccountUI);
  } else {
    syncHeaderAccountUI();
  }

  return {
    ORDER_STATUSES,
    CANCELLABLE_STATUSES,
    validateEmail,
    validatePhone,
    validatePassword,
    getCurrentUser,
    isAuthenticated,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    createOrder,
    getMyOrders,
    getOrderByRef,
    requestCancellation,
    createSamplePreviewOrder,
    syncHeaderAccountUI
  };
})();
