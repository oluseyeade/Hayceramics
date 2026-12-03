/* ==========================================================================
   HAYCERAMICS — Product Detail Renderer & Integrated Tile Quantity Calculator
   ========================================================================== */

(function () {
  'use strict';

  if (!window.HAY_DATA) return;

  const params = new URLSearchParams(window.location.search);
  const skuParam = params.get('sku');
  let activeProduct = window.HAY_DATA.getBySku(skuParam);

  const breadcrumbName = document.getElementById('pdBreadcrumbName');
  const mainImg = document.getElementById('pdMainImg');
  const thumbsEl = document.getElementById('pdThumbs');
  const skuEl = document.getElementById('pdSku');
  const stockEl = document.getElementById('pdStock');
  const titleEl = document.getElementById('pdTitle');
  const descEl = document.getElementById('pdDesc');
  const priceEl = document.getElementById('pdPrice');
  const specsGrid = document.getElementById('pdSpecsGrid');
  const techSpecsEl = document.getElementById('pdTechSpecs');
  const favBtn = document.getElementById('pdFavBtn');
  const addBagBtn = document.getElementById('pdAddBagBtn');
  const showroomBtn = document.getElementById('pdShowroomBtn');
  const quoteBtn = document.getElementById('pdQuoteBtn');
  const relatedGrid = document.getElementById('pdRelatedGrid');

  /* Calculator Elements */
  const calcTileSelect = document.getElementById('calcTileSelect');
  const calcLength = document.getElementById('calcLength');
  const calcWidth = document.getElementById('calcWidth');
  const calcWaste = document.getElementById('calcWaste');
  const calcDimDisplay = document.getElementById('calcDimDisplay');
  const calcCoverageDisplay = document.getElementById('calcCoverageDisplay');
  const outNetArea = document.getElementById('outNetArea');
  const outWasteArea = document.getElementById('outWasteArea');
  const outTilesCount = document.getElementById('outTilesCount');
  const outCartons = document.getElementById('outCartons');
  const outPurchasedArea = document.getElementById('outPurchasedArea');
  const outEstCost = document.getElementById('outEstCost');
  const calcAddBagBtn = document.getElementById('calcAddBagBtn');
  const calcQuoteBtn = document.getElementById('calcQuoteBtn');

  function formatMoney(n) {
    if (window.HAY_CONFIG && window.HAY_CONFIG.formatNGN) return window.HAY_CONFIG.formatNGN(n);
    return window.HAY_STORE ? window.HAY_STORE.formatMoney(n) : '₦' + Math.round(Number(n)).toLocaleString('en-NG');
  }

  function renderProduct(prod) {
    activeProduct = prod;
    document.title = prod.name + ' | HAYCERAMICS Catalogue';
    if (breadcrumbName) breadcrumbName.textContent = prod.name;
    if (skuEl) skuEl.textContent = prod.sku + ' · ' + prod.collectionLabel;
    if (stockEl) stockEl.textContent = prod.stockStatus + ' (' + prod.stockCartons + ' demo cartons)';
    if (titleEl) titleEl.textContent = prod.name;
    if (descEl) descEl.textContent = prod.description;
    if (priceEl) priceEl.textContent = formatMoney(prod.pricePerSqm);

    const gallery = prod.gallery && prod.gallery.length ? prod.gallery : [prod.image];
    if (mainImg) {
      mainImg.src = '../' + gallery[0];
      mainImg.alt = prod.name + ' architectural installation';
    }
    if (thumbsEl) {
      thumbsEl.innerHTML = gallery
        .map(
          (src, i) => `
          <button type="button" class="pd-thumb ${i === 0 ? 'is-active' : ''}" data-thumb-src="../${src}" aria-label="View image ${i + 1}">
            <img src="../${src}" alt="${prod.name} view ${i + 1}">
          </button>`
        )
        .join('');
      thumbsEl.querySelectorAll('.pd-thumb').forEach((btn) => {
        btn.addEventListener('click', function () {
          thumbsEl.querySelectorAll('.pd-thumb').forEach((b) => b.classList.remove('is-active'));
          this.classList.add('is-active');
          if (mainImg) mainImg.src = this.dataset.thumbSrc;
        });
      });
    }

    if (specsGrid) {
      const specs = [
        ['Dimensions', prod.dimensions],
        ['Thickness', prod.thickness],
        ['Surface Finish', prod.finish],
        ['Colour', prod.colour],
        ['Design & Pattern', prod.design],
        ['Material Composition', prod.material],
        ['Carton Coverage', prod.cartonCoverage.toFixed(2) + ' m² (' + prod.tilesPerCarton + ' tile' + (prod.tilesPerCarton > 1 ? 's' : '') + '/carton)'],
        ['Recommended Applications', prod.applications.join(', ')]
      ];
      specsGrid.innerHTML = specs
        .map(([k, v]) => `<div class="pd-spec-item"><span>${k}</span><strong>${v}</strong></div>`)
        .join('');
    }

    if (techSpecsEl && prod.technicalSpecs) {
      const ts = prod.technicalSpecs;
      const cards = [
        ['Water Absorption', ts.waterAbsorption],
        ['Slip Resistance', ts.slipResistance],
        ['Edge Calibration', ts.edgeFinish],
        ['Frost Resistance', ts.frostResistance],
        ['Wear / PEI Rating', ts.peiRating],
        ['Shade Variation', ts.variation]
      ];
      techSpecsEl.innerHTML = cards
        .map(([k, v]) => `<div class="tech-spec-card"><span>${k}</span><strong>${v}</strong></div>`)
        .join('');
    }

    if (showroomBtn) {
      showroomBtn.href = 'showroom.html?floor=' + encodeURIComponent(prod.sku);
    }
    if (quoteBtn) {
      quoteBtn.href = 'contact.html?sku=' + encodeURIComponent(prod.sku) + '#quotation';
    }

    syncFavBtn();

    if (relatedGrid) {
      const rel = window.HAY_DATA.products.filter((p) => p.sku !== prod.sku).slice(0, 4);
      relatedGrid.innerHTML = rel
        .map(
          (p) => `
          <a href="product.html?sku=${encodeURIComponent(p.sku)}" class="product-card">
            <div class="product-card__media">
              <img src="../${p.image}" alt="${p.name}" loading="lazy">
              <span class="product-card__finish">${p.finish}</span>
            </div>
            <span class="product-card__sku">${p.sku}</span>
            <h3 class="product-card__name">${p.name}</h3>
            <div class="product-card__specs">
              <span>${p.dimensions}</span>
              <span class="product-card__dot" aria-hidden="true"></span>
              <span>${formatMoney(p.pricePerSqm)}/m&sup2;</span>
            </div>
          </a>`
        )
        .join('');
    }
  }

  function syncFavBtn() {
    if (!favBtn || !window.HAY_STORE) return;
    const isFav = window.HAY_STORE.isFavourite(activeProduct.sku);
    favBtn.textContent = isFav ? 'Saved in Favourites' : 'Save to Favourites';
    favBtn.setAttribute('aria-pressed', String(isFav));
  }

  if (favBtn) {
    favBtn.addEventListener('click', () => {
      if (!window.HAY_STORE) return;
      window.HAY_STORE.toggleFavourite(activeProduct.sku);
      syncFavBtn();
    });
  }

  if (addBagBtn) {
    addBagBtn.addEventListener('click', () => {
      if (window.HAY_STORE) window.HAY_STORE.addToCart(activeProduct.sku, 1);
    });
  }

  /* --- Tile Quantity & Cost Calculator --- */
  let lastCalc = null;

  function initCalculator() {
    if (!calcTileSelect) return;
    calcTileSelect.innerHTML = window.HAY_DATA.products
      .map(
        (p) =>
          `<option value="${p.sku}" ${p.sku === activeProduct.sku ? 'selected' : ''}>${p.name} (${p.dimensions} · ${formatMoney(p.pricePerSqm)}/m²)</option>`
      )
      .join('');

    const recalc = () => {
      const prod = window.HAY_DATA.getBySku(calcTileSelect.value);
      const len = Math.max(0.5, parseFloat(calcLength.value) || 0);
      const wid = Math.max(0.5, parseFloat(calcWidth.value) || 0);
      const wastePct = Math.max(0, Math.min(35, parseFloat(calcWaste.value) || 0));

      const netArea = len * wid;
      const wasteArea = netArea * (wastePct / 100);
      const totalRequiredArea = netArea + wasteArea;

      // Single tile area in m²
      const singleTileArea = (prod.tileLengthCm / 100) * (prod.tileWidthCm / 100);
      const cartonsRequired = Math.max(1, Math.ceil(totalRequiredArea / prod.cartonCoverage));
      const purchasedArea = cartonsRequired * prod.cartonCoverage;
      const tilesRequired = Math.ceil(totalRequiredArea / singleTileArea);
      const estimatedCost = purchasedArea * prod.pricePerSqm;

      if (calcDimDisplay) calcDimDisplay.value = prod.dimensions + ' (' + prod.tilesPerCarton + ' tiles/ctn)';
      if (calcCoverageDisplay) calcCoverageDisplay.value = prod.cartonCoverage.toFixed(2) + ' m² / carton';

      if (outNetArea) outNetArea.textContent = netArea.toFixed(2) + ' m²';
      if (outWasteArea) outWasteArea.textContent = '+' + wasteArea.toFixed(2) + ' m² (' + wastePct + '%)';
      if (outTilesCount) outTilesCount.textContent = tilesRequired + ' tiles';
      if (outCartons) outCartons.textContent = cartonsRequired + ' carton' + (cartonsRequired > 1 ? 's' : '');
      if (outPurchasedArea) outPurchasedArea.textContent = purchasedArea.toFixed(2) + ' m²';
      if (outEstCost) outEstCost.textContent = formatMoney(estimatedCost);

      lastCalc = { prod, netArea, wasteArea, wastePct, cartonsRequired, purchasedArea, estimatedCost };

      if (calcQuoteBtn) {
        calcQuoteBtn.href =
          'contact.html?sku=' +
          encodeURIComponent(prod.sku) +
          '&area=' +
          encodeURIComponent(netArea.toFixed(2)) +
          '&cartons=' +
          encodeURIComponent(cartonsRequired) +
          '&waste=' +
          encodeURIComponent(wastePct) +
          '#quotation';
      }
    };

    [calcTileSelect, calcLength, calcWidth, calcWaste].forEach((el) => {
      if (el) el.addEventListener('input', recalc);
      if (el) el.addEventListener('change', recalc);
    });

    if (calcAddBagBtn) {
      calcAddBagBtn.addEventListener('click', () => {
        if (!lastCalc || !window.HAY_STORE) return;
        window.HAY_STORE.addToCart(
          lastCalc.prod.sku,
          lastCalc.cartonsRequired,
          'Calculated for ' + lastCalc.netArea.toFixed(1) + ' m² (+' + lastCalc.wastePct + '% waste)'
        );
        window.HAY_STORE.setCartOpen(true, 'bag');
      });
    }

    recalc();
  }

  renderProduct(activeProduct);
  initCalculator();
})();
