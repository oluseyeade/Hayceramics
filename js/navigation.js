/* ==========================================================================
   HAYCERAMICS — Navigation, Mega Dropdown, Live Search & Mobile Drawer
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const collectionsTrigger = document.getElementById('collectionsTrigger');
  const megaDropdown = document.getElementById('collectionsDropdown');
  const searchToggle = document.getElementById('searchToggle');
  const searchDrawer = document.getElementById('searchDrawer');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('headerSearchInput');
  const searchResults = document.getElementById('headerSearchResults');
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileClose = document.getElementById('mobileDrawerClose');
  const mobileBackdrop = document.getElementById('mobileDrawerBackdrop');
  const mobileCollectionsToggle = document.getElementById('mobileCollectionsToggle');
  const mobileCollectionsList = document.getElementById('mobileCollectionsList');

  if (!header) return;

  const isSubpage = document.body.dataset.pageDepth === 'subpage';
  const rootPrefix = isSubpage ? '../' : '';

  /* --- Scroll Behaviour --- */
  function updateHeaderScroll() {
    if (window.scrollY > 48) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  updateHeaderScroll();
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });

  /* --- Collections Mega Dropdown --- */
  function setDropdownOpen(open) {
    if (!megaDropdown || !collectionsTrigger) return;
    if (open) setSearchOpen(false);
    megaDropdown.classList.toggle('is-open', open);
    header.classList.toggle('is-dropdown-open', open);
    collectionsTrigger.setAttribute('aria-expanded', String(open));
  }

  if (collectionsTrigger && megaDropdown) {
    collectionsTrigger.addEventListener('click', function (e) {
      e.preventDefault();
      const isOpen = megaDropdown.classList.contains('is-open');
      setDropdownOpen(!isOpen);
    });

    // Subtle hover support on desktop pointers
    let closeTimer = null;
    const cancelClose = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    };
    const scheduleClose = () => {
      cancelClose();
      closeTimer = setTimeout(() => setDropdownOpen(false), 180);
    };

    collectionsTrigger.addEventListener('mouseenter', () => {
      if (window.innerWidth > 1080) {
        cancelClose();
        setDropdownOpen(true);
      }
    });
    collectionsTrigger.addEventListener('mouseleave', () => {
      if (window.innerWidth > 1080) scheduleClose();
    });
    megaDropdown.addEventListener('mouseenter', cancelClose);
    megaDropdown.addEventListener('mouseleave', () => {
      if (window.innerWidth > 1080) scheduleClose();
    });
  }

  /* --- Search Drawer & Instant Filtering --- */
  function renderSearchResults(query) {
    if (!searchResults || !window.HAY_DATA) return;
    const q = (query || '').trim().toLowerCase();
    const list = q
      ? window.HAY_DATA.products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.collectionLabel.toLowerCase().includes(q) ||
            p.finish.toLowerCase().includes(q) ||
            p.colour.toLowerCase().includes(q)
        )
      : window.HAY_DATA.products.slice(0, 6);

    if (!list.length) {
      searchResults.innerHTML =
        '<p class="search-results__empty">No demonstration surfaces match "' +
        q.replace(/[&<>"']/g, '') +
        '". Try "Calacatta", "Stone", "Matte", or "Bronze".</p>';
      return;
    }

    searchResults.innerHTML = list
      .slice(0, 6)
      .map(
        (item) => `
        <a class="search-result-item" href="${rootPrefix}pages/product.html?sku=${encodeURIComponent(item.sku)}">
          <img src="${rootPrefix}${item.image}" alt="${item.name}" loading="lazy">
          <div>
            <div class="search-result-item__name">${item.name}</div>
            <div class="search-result-item__meta">${item.sku} · ${item.collectionLabel} · ${item.finish}</div>
          </div>
        </a>`
      )
      .join('');
  }

  function setSearchOpen(open) {
    if (!searchDrawer || !searchToggle) return;
    if (open) setDropdownOpen(false);
    searchDrawer.classList.toggle('is-open', open);
    header.classList.toggle('is-search-open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      renderSearchResults(searchInput ? searchInput.value : '');
      setTimeout(() => searchInput && searchInput.focus(), 100);
    }
  }

  if (searchToggle && searchDrawer) {
    searchToggle.addEventListener('click', function () {
      setSearchOpen(!searchDrawer.classList.contains('is-open'));
    });
  }

  if (searchClose) {
    searchClose.addEventListener('click', () => setSearchOpen(false));
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderSearchResults(this.value);
    });
  }

  /* --- Mobile Drawer --- */
  function setMobileOpen(open) {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      setMobileOpen(!mobileDrawer.classList.contains('is-open'));
    });
  }
  if (mobileClose) mobileClose.addEventListener('click', () => setMobileOpen(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setMobileOpen(false));

  if (mobileCollectionsToggle && mobileCollectionsList) {
    mobileCollectionsToggle.addEventListener('click', () => {
      const open = !mobileCollectionsList.classList.contains('is-open');
      mobileCollectionsList.classList.toggle('is-open', open);
      mobileCollectionsToggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* --- Global Escape & Outside Click --- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  });

  document.addEventListener('click', function (e) {
    if (
      megaDropdown &&
      megaDropdown.classList.contains('is-open') &&
      !megaDropdown.contains(e.target) &&
      collectionsTrigger &&
      !collectionsTrigger.contains(e.target)
    ) {
      setDropdownOpen(false);
    }
    if (
      searchDrawer &&
      searchDrawer.classList.contains('is-open') &&
      !searchDrawer.contains(e.target) &&
      searchToggle &&
      !searchToggle.contains(e.target)
    ) {
      setSearchOpen(false);
    }
  });
})();
