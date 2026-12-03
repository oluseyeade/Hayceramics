/* ==========================================================================
   HAYCERAMICS — Product Catalogue Multi-Facet Filtering & Comparison
   ========================================================================== */

(function () {
  'use strict';

  if (!window.HAY_DATA) return;

  const grid = document.getElementById('catalogueGrid');
  const countEl = document.getElementById('catalogueCount');
  const searchInput = document.getElementById('catSearch');
  const colSelect = document.getElementById('catCollection');
  const dimSelect = document.getElementById('catDimension');
  const colourSelect = document.getElementById('catColour');
  const finishSelect = document.getElementById('catFinish');
  const designSelect = document.getElementById('catDesign');
  const appSelect = document.getElementById('catApplication');
  const priceSelect = document.getElementById('catPrice');
  const sortSelect = document.getElementById('catSort');
  const resetBtn = document.getElementById('catResetFilters');

  const compareDock = document.getElementById('compareDock');
  const compareChips = document.getElementById('compareChips');
  const compareOpenBtn = document.getElementById('compareOpenBtn');
  const compareClearBtn = document.getElementById('compareClearBtn');
  const compareModal = document.getElementById('compareModal');
  const compareModalClose = document.getElementById('compareModalClose');
  const compareTableContainer = document.getElementById('compareTableContainer');

  if (!grid) return;

  const products = window.HAY_DATA.products;
  let compareList = [];

  /* Populate Filter Dropdowns Dynamically */
  function fillSelect(sel, values, defaultLabel) {
    if (!sel) return;
    const unique = Array.from(new Set(values)).sort();
    sel.innerHTML = '<option value="">' + defaultLabel + '</option>' +
      unique.map((v) => '<option value="' + v + '">' + v + '</option>').join('');
  }

  if (colSelect) {
    colSelect.innerHTML = '<option value="">All Collections</option>' +
      window.HAY_DATA.collections.map((c) => '<option value="' + c.id + '">' + c.name + '</option>').join('');
  }
  fillSelect(dimSelect, products.map((p) => p.dimensions), 'All Dimensions');
  fillSelect(colourSelect, products.map((p) => p.colourGroup), 'All Colours');
  fillSelect(finishSelect, products.map((p) => p.finish), 'All Finishes');
  fillSelect(designSelect, products.map((p) => p.design), 'All Designs');
  fillSelect(
    appSelect,
    products.reduce((acc, p) => acc.concat(p.applications), []),
    'All Applications'
  );

  /* Read URL Params for Initial Pre-Filtering */
  const params = new URLSearchParams(window.location.search);
  if (params.get('collection') && colSelect) {
    colSelect.value = params.get('collection');
  }
  if (params.get('q') && searchInput) {
    searchInput.value = params.get('q');
  }

  function formatMoney(n) {
    if (window.HAY_CONFIG && window.HAY_CONFIG.formatNGN) return window.HAY_CONFIG.formatNGN(n);
    return window.HAY_STORE ? window.HAY_STORE.formatMoney(n) : '₦' + Math.round(n).toLocaleString('en-NG');
  }

  function getFilteredProducts() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const col = colSelect ? colSelect.value : '';
    const dim = dimSelect ? dimSelect.value : '';
    const colour = colourSelect ? colourSelect.value : '';
    const finish = finishSelect ? finishSelect.value : '';
    const design = designSelect ? designSelect.value : '';
    const app = appSelect ? appSelect.value : '';
    const maxPrice = priceSelect && priceSelect.value ? parseFloat(priceSelect.value) : Infinity;
    const sortBy = sortSelect ? sortSelect.value : 'featured';

    let list = products.filter((p) => {
      if (col && p.collection !== col) return false;
      if (dim && p.dimensions !== dim) return false;
      if (colour && p.colourGroup !== colour) return false;
      if (finish && p.finish !== finish) return false;
      if (design && p.design !== design) return false;
      if (app && !p.applications.includes(app)) return false;
      if (p.pricePerSqm > maxPrice) return false;
      if (q) {
        const hay = [p.name, p.sku, p.collectionLabel, p.finish, p.colour, p.design, p.material, p.dimensions]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list.sort((a, b) => a.pricePerSqm - b.pricePerSqm);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.pricePerSqm - a.pricePerSqm);
    else if (sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured));

    return list;
  }

  function renderGrid() {
    const list = getFilteredProducts();
    if (countEl) {
      countEl.textContent = 'Showing ' + list.length + ' of ' + products.length + ' demonstration surfaces';
    }

    if (!list.length) {
      grid.innerHTML = `
        <div style="grid-column:1/-1; padding:3rem 1.5rem; text-align:center; background:var(--color-off-white); border:1px solid var(--border-light);">
          <h3 style="margin-bottom:0.6rem;">No Surfaces Match Your Criteria</h3>
          <p style="color:var(--color-muted-dark); font-size:0.88rem; margin-bottom:1.25rem;">Try clearing one or more filters to explore the full HAYCERAMICS demonstration catalogue.</p>
          <button type="button" class="btn btn--primary-dark" id="emptyResetBtn">Reset All Filters</button>
        </div>`;
      const btn = document.getElementById('emptyResetBtn');
      if (btn) btn.addEventListener('click', resetAllFilters);
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const favActive = window.HAY_STORE && window.HAY_STORE.isFavourite(p.sku);
        const cmpActive = compareList.includes(p.sku);
        return `
        <article class="product-card product-card--catalogue">
          <div class="product-card__media">
            <a href="product.html?sku=${encodeURIComponent(p.sku)}">
              <img src="../${p.image}" alt="${p.name} — ${p.collectionLabel}" loading="lazy">
            </a>
            <span class="product-card__finish">${p.finish}</span>
            <div class="product-card__top-tools">
              <button type="button" class="card-icon-btn ${favActive ? 'is-active' : ''}" data-fav-sku="${p.sku}" aria-label="Save ${p.name} to favourites" aria-pressed="${favActive}">
                <svg viewBox="0 0 24 24" fill="${favActive ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                  <path d="M12 21s-7-4.35-9.33-8.5C.8 9.2 2.4 5.5 6.1 5.5c2.1 0 3.4 1.1 3.9 2 .5-.9 1.8-2 3.9-2 3.7 0 5.3 3.7 3.43 7C19 16.65 12 21 12 21z"/>
                </svg>
              </button>
              <button type="button" class="card-icon-btn ${cmpActive ? 'is-active' : ''}" data-compare-sku="${p.sku}" aria-label="Compare ${p.name}" aria-pressed="${cmpActive}" title="Compare surface">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
                  <rect x="3" y="4" width="7" height="16"></rect>
                  <rect x="14" y="4" width="7" height="16"></rect>
                </svg>
              </button>
            </div>
          </div>

          <span class="product-card__sku">${p.sku} &middot; ${p.design}</span>
          <a href="product.html?sku=${encodeURIComponent(p.sku)}">
            <h3 class="product-card__name">${p.name}</h3>
          </a>
          <div class="product-card__specs">
            <span>${p.collectionLabel}</span>
            <span class="product-card__dot" aria-hidden="true"></span>
            <span>${p.dimensions}</span>
            <span class="product-card__dot" aria-hidden="true"></span>
            <span>${p.cartonCoverage} m&sup2;/ctn</span>
          </div>

          <div class="product-card__price-row">
            <div class="product-card__price">${formatMoney(p.pricePerSqm)} <small>/ m&sup2; (Demo)</small></div>
            <span class="product-card__stock">${p.stockStatus}</span>
          </div>

          <div class="product-card__card-actions">
            <a href="product.html?sku=${encodeURIComponent(p.sku)}" class="btn btn--outline-dark btn--compact">Specifications</a>
            <a href="showroom.html?floor=${encodeURIComponent(p.sku)}" class="btn btn--outline-dark btn--compact" title="Visualise in 2D Showroom">Visualise</a>
            <button type="button" class="btn btn--primary-dark btn--compact" data-quick-add="${p.sku}">+ Bag</button>
          </div>
        </article>`;
      })
      .join('');

    bindCardActions();
  }

  function bindCardActions() {
    grid.querySelectorAll('[data-fav-sku]').forEach((btn) => {
      btn.addEventListener('click', function () {
        if (!window.HAY_STORE) return;
        window.HAY_STORE.toggleFavourite(this.dataset.favSku);
        renderGrid();
      });
    });

    grid.querySelectorAll('[data-compare-sku]').forEach((btn) => {
      btn.addEventListener('click', function () {
        const sku = this.dataset.compareSku;
        if (compareList.includes(sku)) {
          compareList = compareList.filter((s) => s !== sku);
        } else {
          if (compareList.length >= 3) {
            if (window.HAY_STORE) window.HAY_STORE.showToast('You can compare up to 3 surfaces at once.');
            return;
          }
          compareList.push(sku);
        }
        renderCompareDock();
        renderGrid();
      });
    });

    grid.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', function () {
        if (window.HAY_STORE) window.HAY_STORE.addToCart(this.dataset.quickAdd, 1);
      });
    });
  }

  function renderCompareDock() {
    if (!compareDock || !compareChips) return;
    compareDock.classList.toggle('is-visible', compareList.length > 0);
    compareChips.innerHTML = compareList
      .map((sku) => {
        const p = window.HAY_DATA.getBySku(sku);
        return `<span class="compare-chip">${p.name} <button type="button" data-rm-cmp="${sku}" aria-label="Remove ${p.name}">&times;</button></span>`;
      })
      .join('');
    compareChips.querySelectorAll('[data-rm-cmp]').forEach((b) => {
      b.addEventListener('click', () => {
        compareList = compareList.filter((s) => s !== b.dataset.rmCmp);
        renderCompareDock();
        renderGrid();
      });
    });
    if (compareOpenBtn) {
      compareOpenBtn.disabled = compareList.length < 2;
      compareOpenBtn.textContent = compareList.length < 2
        ? 'Select 1 More to Compare'
        : 'Compare (' + compareList.length + ')';
    }
  }

  function openCompareModal() {
    if (!compareModal || !compareTableContainer || compareList.length < 2) return;
    const items = compareList.map((sku) => window.HAY_DATA.getBySku(sku));
    const rows = [
      ['Surface Preview', (p) => `<img src="../${p.image}" alt="${p.name}"><strong>${p.name}</strong>`],
      ['Sample SKU', (p) => p.sku],
      ['Collection', (p) => p.collectionLabel],
      ['Dimensions', (p) => p.dimensions + ' (' + p.thickness + ')'],
      ['Finish', (p) => p.finish],
      ['Colour & Design', (p) => p.colour + ' — ' + p.design],
      ['Material', (p) => p.material],
      ['Applications', (p) => p.applications.join(', ')],
      ['Demo Price / m²', (p) => formatMoney(p.pricePerSqm) + ' (Indicative Demo)'],
      ['Carton Packaging', (p) => p.cartonCoverage + ' m² (' + p.tilesPerCarton + ' tiles/ctn)'],
      ['Stock Status', (p) => p.stockStatus],
      ['Slip Resistance', (p) => p.technicalSpecs.slipResistance],
      ['PEI Rating', (p) => p.technicalSpecs.peiRating],
      ['Actions', (p) => `<a href="product.html?sku=${encodeURIComponent(p.sku)}" class="link-arrow">View Details &rarr;</a>`]
    ];

    compareTableContainer.innerHTML =
      '<table class="compare-table"><tbody>' +
      rows
        .map(
          ([label, fn]) =>
            '<tr><th>' + label + '</th>' + items.map((p) => '<td>' + fn(p) + '</td>').join('') + '</tr>'
        )
        .join('') +
      '</tbody></table>';

    compareModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeCompareModal() {
    if (!compareModal) return;
    compareModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function resetAllFilters() {
    [searchInput, colSelect, dimSelect, colourSelect, finishSelect, designSelect, appSelect, priceSelect].forEach(
      (el) => {
        if (el) el.value = '';
      }
    );
    if (sortSelect) sortSelect.value = 'featured';
    renderGrid();
  }

  [searchInput, colSelect, dimSelect, colourSelect, finishSelect, designSelect, appSelect, priceSelect, sortSelect].forEach(
    (el) => {
      if (!el) return;
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', renderGrid);
    }
  );

  if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
  if (compareOpenBtn) compareOpenBtn.addEventListener('click', openCompareModal);
  if (compareClearBtn) {
    compareClearBtn.addEventListener('click', () => {
      compareList = [];
      renderCompareDock();
      renderGrid();
    });
  }
  if (compareModalClose) compareModalClose.addEventListener('click', closeCompareModal);
  if (compareModal) {
    compareModal.addEventListener('click', (e) => {
      if (e.target === compareModal) closeCompareModal();
    });
  }

  window.addEventListener('hay:favourites-updated', renderGrid);

  renderGrid();
  renderCompareDock();
})();
