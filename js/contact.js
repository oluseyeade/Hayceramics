/* ==========================================================================
   HAYCERAMICS — Contact & Quotation Form Validation, URL/Cart Handoff & History
   ========================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('quotationForm');
  const feedbackEl = document.getElementById('quotationFeedback');
  const historyEl = document.getElementById('quoteHistoryList');
  const importBagBtn = document.getElementById('importBagToQuote');

  const inputName = document.getElementById('qName');
  const inputEmail = document.getElementById('qEmail');
  const inputPhone = document.getElementById('qPhone');
  const inputProjectType = document.getElementById('qProjectType');
  const inputProducts = document.getElementById('qProducts');
  const inputQuantity = document.getElementById('qQuantity');
  const inputLocation = document.getElementById('qLocation');
  const inputMessage = document.getElementById('qMessage');

  /* Hydrate Configurable Contact Placeholders */
  if (window.HAY_CONFIG) {
    const c = window.HAY_CONFIG.contact;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    set('contactAddress', c.address);
    set('contactPhone', c.phone);
    set('contactEmail', c.email);
    set('contactHours', c.hours);
  }

  /* Pre-fill From URL Params (Product Detail, Calculator, Virtual Showroom, or Cart) */
  function hydrateFromContext() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'cart' && window.HAY_STORE) {
      populateFromBag();
      return;
    }

    const sku = params.get('sku');
    const wallSku = params.get('wall');
    const area = params.get('area');
    const cartons = params.get('cartons');
    const room = params.get('room');

    if (sku && window.HAY_DATA && inputProducts) {
      const p = window.HAY_DATA.getBySku(sku);
      let summary = p.name + ' (' + p.sku + ', ' + p.dimensions + ')';
      if (wallSku) {
        const w = window.HAY_DATA.getBySku(wallSku);
        summary += ' + Wall: ' + w.name + ' (' + w.sku + ')';
      }
      inputProducts.value = summary;
    }

    if ((area || cartons) && inputQuantity) {
      const parts = [];
      if (area) parts.push(area + ' m²');
      if (cartons) parts.push(cartons + ' cartons (incl. waste)');
      inputQuantity.value = parts.join(' / ');
    }

    if (room && inputMessage && !inputMessage.value) {
      inputMessage.value = 'Enquiry originating from the Virtual Showroom (' + room + ' template).';
    }
  }

  function populateFromBag() {
    if (!window.HAY_STORE) return;
    const summary = window.HAY_STORE.getCartSummary();
    if (!summary.items.length) {
      window.HAY_STORE.showToast('Your project bag is currently empty.');
      return;
    }
    if (inputProducts) {
      inputProducts.value = summary.items
        .map((i) => i.product.name + ' [' + i.product.sku + '] — ' + i.cartons + ' cartons')
        .join('; ');
    }
    if (inputQuantity) {
      inputQuantity.value = summary.totalSqm.toFixed(2) + ' m² (' + summary.totalCartons + ' cartons, est. ' + window.HAY_STORE.formatMoney(summary.totalCost) + ')';
    }
    window.HAY_STORE.showToast('Imported current Project Bag items into quotation form.');
  }

  if (importBagBtn) {
    importBagBtn.addEventListener('click', populateFromBag);
  }

  function clearErrors() {
    if (!form) return;
    form.querySelectorAll('.field-error').forEach((el) => el.remove());
  }

  function showError(inputEl, message) {
    if (!inputEl || !inputEl.parentElement) return;
    const span = document.createElement('span');
    span.className = 'field-error';
    span.textContent = message;
    inputEl.parentElement.appendChild(span);
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    if (!inputName.value.trim() || inputName.value.trim().length < 2) {
      showError(inputName, 'Please enter your full name.');
      valid = false;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(inputEmail.value.trim())) {
      showError(inputEmail, 'Please enter a valid email address.');
      valid = false;
    }
    if (!inputPhone.value.trim() || inputPhone.value.replace(/\D/g, '').length < 6) {
      showError(inputPhone, 'Please enter a valid contact telephone number.');
      valid = false;
    }
    if (!inputLocation.value.trim()) {
      showError(inputLocation, 'Please enter the project city or region.');
      valid = false;
    }
    if (!inputMessage.value.trim() || inputMessage.value.trim().length < 10) {
      showError(inputMessage, 'Please share brief project details (at least 10 characters).');
      valid = false;
    }
    return valid;
  }

  function renderHistory() {
    if (!historyEl || !window.HAY_STORE) return;
    const list = window.HAY_STORE.getQuotations();
    if (!list.length) {
      historyEl.innerHTML = '<p style="font-size:0.84rem;color:var(--color-muted);">No demonstration quotation requests recorded in this browser session yet.</p>';
      return;
    }
    historyEl.innerHTML = list
      .map(
        (q) => `
        <div class="quote-history-item">
          <div>
            <strong style="color:var(--color-gold-dark);">${q.ref}</strong> &middot; <strong>${q.type || q.projectType || 'Quotation Request'}</strong>
            <div style="color:var(--color-muted-dark);margin-top:0.2rem;">${q.products || 'General Surface Consultation'} ${q.totalSqm ? '(' + q.totalSqm + ')' : ''}</div>
            <div style="font-size:0.74rem;color:var(--color-muted);margin-top:0.15rem;">${q.name} &middot; ${q.location || ''} &middot; ${q.submittedAt}</div>
          </div>
          <span style="font-size:0.68rem;font-weight:600;text-transform:uppercase;letter-spacing:0.14em;color:var(--color-black);align-self:center;">Recorded (Demo)</span>
        </div>`
      )
      .join('');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) return;

      const record = window.HAY_STORE
        ? window.HAY_STORE.saveQuotation({
            type: inputProjectType ? inputProjectType.value : 'Project Quotation',
            name: inputName.value.trim(),
            email: inputEmail.value.trim(),
            phone: inputPhone.value.trim(),
            products: inputProducts ? inputProducts.value.trim() : '',
            totalSqm: inputQuantity ? inputQuantity.value.trim() : '',
            location: inputLocation.value.trim(),
            notes: inputMessage.value.trim()
          })
        : { ref: 'HC-DEMO' };

      if (feedbackEl) {
        feedbackEl.innerHTML = `
          <div class="demo-confirm-box" role="status">
            <strong>Demonstration Quotation Recorded (${record.ref})</strong>
            <p>Thank you, ${inputName.value.trim()}. Your quotation request details have been validated and saved locally in this browser for demonstration purposes. Because this is a frontend concept demo, no email has been transmitted to a live HAYCERAMICS inbox.</p>
          </div>`;
      }

      form.reset();
      renderHistory();
      if (window.HAY_STORE) window.HAY_STORE.showToast('Demo quotation ' + record.ref + ' recorded locally.');
    });
  }

  hydrateFromContext();
  renderHistory();
})();
