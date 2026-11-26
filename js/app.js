/**
 * 精明格價網 — Shared Multi-Page Interactive Controller
 * Powers Page 1 (index.html: live), Page 2 (catalog.html: catalog), and Page 3 (about-faq.html: about).
 */
(function (global) {
  const state = {
    lang: global.SPWi18n.getLang(),
    theme: 'light',
    products: [],
    watchlist: [],
    activeCategory: 'all',
    activeStore: 'all',
    searchQuery: '',
    sortBy: 'spread'
  };

  function loadPrefs() {
    try {
      const savedTheme = localStorage.getItem('spw_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        state.theme = savedTheme;
      } else if (global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
        state.theme = 'dark';
      }
      const savedWatch = JSON.parse(localStorage.getItem('spw_watchlist') || '[]');
      if (Array.isArray(savedWatch)) state.watchlist = savedWatch;
    } catch {}
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.lang = state.lang === 'en' ? 'en-HK' : state.lang + '-HK';
  }

  function saveWatchlist() {
    try { localStorage.setItem('spw_watchlist', JSON.stringify(state.watchlist)); } catch {}
  }

  function showToast(msg) {
    const toast = document.getElementById('spw-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function t(key) {
    return global.SPWi18n.t(state.lang, key);
  }

  function loc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj['zh-Hant'] || obj.en || '';
  }

  function updateStaticTranslations() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
      themeBtn.setAttribute('aria-label', state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    }
    const watchCount = document.getElementById('watchlist-count');
    if (watchCount) watchCount.textContent = state.watchlist.length;
  }

  function renderCategoryGrid(containerId, isCatalogPage) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = global.SPWData.CATEGORIES.map((cat) => {
      const activeClass = isCatalogPage && state.activeCategory === cat.id ? 'active' : '';
      return `
        <button type="button" class="category-visual-card ${activeClass}" data-cat-id="${cat.id}">
          <img src="${cat.image}" alt="${loc(cat.name)}" loading="lazy" decoding="async" />
          <div class="category-card-overlay">
            <div class="cat-top-row">
              <span class="cat-icon-bubble" aria-hidden="true">${cat.icon}</span>
              <span class="cat-drop-pill">${cat.topDropBadge}</span>
            </div>
            <div>
              <div class="cat-title-main">${loc(cat.name)}</div>
              <div class="cat-sub-count">${cat.skuCount}+ SKUs</div>
            </div>
          </div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.category-visual-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.dataset.catId;
        global.SPWAnalytics.track('category_select', { category_id: catId, source_page: document.body.dataset.page });
        if (isCatalogPage) {
          state.activeCategory = state.activeCategory === catId ? 'all' : catId;
          renderCatalogPage();
          const gridEl = document.getElementById('catalog-products-grid');
          if (gridEl) gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (typeof global.SPWPreviewNavigate === 'function') {
          global.SPWPreviewNavigate('catalog', { cat: catId });
        } else {
          window.location.href = `catalog.html?cat=${encodeURIComponent(catId)}`;
        }
      });
    });
  }

  function buildProductCardHTML(p) {
    const cat = global.SPWData.getCategoryById(p.category);
    const bestStore = global.SPWData.getStoreById(p.cheapestStore);
    const isSaved = state.watchlist.includes(p.id);
    const topBars = p.sortedPrices.slice(0, 3);
    const maxP = p.highestPrice || 1;

    const badgeHTML = p.dropPct
      ? `<span class="pill-tag pill-drop">📉 -${p.dropPct.toFixed(1)}%</span>`
      : `<span class="pill-tag pill-spread">✨ ${t('savePrefix')} $${p.spreadAmt.toFixed(0)}</span>`;

    return `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-card-top">
          <div class="product-card-top-badges">
            ${badgeHTML}
            <span class="pill-tag pill-cat">${cat ? cat.icon + ' ' + loc(cat.name) : ''}</span>
          </div>
          <button type="button" class="fav-btn ${isSaved ? 'saved' : ''}" data-fav-id="${p.id}" aria-label="Toggle Watchlist">
            ${isSaved ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="product-body">
          <div class="product-brand">
            <span>${p.brand}</span>
            <span style="color:var(--text-muted);font-weight:600;font-size:0.82rem;">#${p.id}</span>
          </div>
          <h3 class="product-name">${loc(p.name)}</h3>
          <div class="price-hero-row">
            <div class="best-price-wrap">
              <span class="best-store-label">🏆 ${t('cheapestLabel')}・${bestStore ? loc(bestStore.name) : ''}</span>
              <span class="best-price-num">HK$${p.cheapestPrice.toFixed(2)}</span>
            </div>
            <div class="high-price-wrap">
              <div class="high-price-strike">HK$${p.highestPrice.toFixed(2)}</div>
              <span class="save-chip">${t('savePrefix')} HK$${p.spreadAmt.toFixed(1)}</span>
            </div>
          </div>
          ${p.promo ? `<div class="promo-note">🎀 ${loc(p.promo)}</div>` : ''}
          <div class="mini-bars">
            ${topBars.map(([sid, price], idx) => {
              const st = global.SPWData.getStoreById(sid);
              const pct = Math.max(18, Math.round((price / maxP) * 100));
              return `
                <div class="mini-bar-row">
                  <span class="mini-bar-store">${st ? loc(st.name) : sid}</span>
                  <div class="mini-bar-track"><div class="mini-bar-fill ${idx === 0 ? 'cheapest' : ''}" style="width:${pct}%"></div></div>
                  <span class="mini-bar-price">$${price.toFixed(1)}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="product-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-compare-id="${p.id}">${t('compareBtn')}</button>
            <a href="${bestStore ? bestStore.url : '#'}" target="_blank" rel="noopener noreferrer sponsored" class="btn btn-primary btn-sm" data-affiliate-id="${p.id}" data-store-id="${p.cheapestStore}">${t('buyBtn')} ↗</a>
          </div>
        </div>
      </article>
    `;
  }

  function attachProductCardEvents(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.favId;
        const idx = state.watchlist.indexOf(id);
        if (idx >= 0) {
          state.watchlist.splice(idx, 1);
          showToast(t('toastRemoved'));
          global.SPWAnalytics.track('watchlist_toggle', { action: 'remove', product_id: id });
        } else {
          state.watchlist.push(id);
          showToast(t('toastSaved'));
          global.SPWAnalytics.track('watchlist_toggle', { action: 'add', product_id: id });
        }
        saveWatchlist();
        updateStaticTranslations();
        renderActivePage();
      });
    });

    rootEl.querySelectorAll('[data-compare-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === btn.dataset.compareId);
        if (prod) openCompareModal(prod);
      });
    });

    rootEl.querySelectorAll('[data-affiliate-id]').forEach((link) => {
      link.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === link.dataset.affiliateId);
        global.SPWAnalytics.track('affiliate_outbound_click', {
          product_id: link.dataset.affiliateId,
          store_id: link.dataset.storeId,
          price_hkd: prod ? prod.cheapestPrice : 0,
          savings_hkd: prod ? prod.spreadAmt : 0
        });
        showToast(t('toastAffiliate'));
      });
    });
  }

  function openCompareModal(prod) {
    const modal = document.getElementById('compare-modal');
    const body = document.getElementById('compare-modal-body');
    if (!modal || !body) return;

    global.SPWAnalytics.track('product_compare_open', {
      product_id: prod.id,
      category_id: prod.category,
      cheapest_store: prod.cheapestStore,
      cheapest_price: prod.cheapestPrice
    });

    const rows = global.SPWData.SUPERMARKETS.map((store) => {
      const price = prod.prices[store.id];
      const isMin = price !== undefined && price === prod.cheapestPrice;
      return `
        <tr style="${isMin ? 'background:var(--accent-mint-bg);font-weight:800;' : ''}">
          <td>
            <span style="display:inline-flex;align-items:center;gap:8px;">
              <span style="width:12px;height:12px;border-radius:50%;background:${store.color};display:inline-block;"></span>
              ${loc(store.name)} ${isMin ? '👑' : ''}
            </span>
          </td>
          <td style="font-variant-numeric:tabular-nums;color:${isMin ? 'var(--accent-mint)' : 'inherit'};">
            ${price !== undefined ? `HK$${price.toFixed(2)}` : '<span style="color:var(--text-muted);">--</span>'}
          </td>
          <td>
            ${price !== undefined ? `<a href="${store.url}" target="_blank" rel="noopener noreferrer sponsored" class="btn btn-sm ${isMin ? 'btn-primary' : 'btn-secondary'}" data-modal-aff="${store.id}">${t('buyBtn')} ↗</a>` : '<span style="color:var(--text-muted);font-size:0.86rem;">N/A</span>'}
          </td>
        </tr>
      `;
    }).join('');

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <div style="font-size:0.9rem;font-weight:800;color:var(--accent-lavender);">${prod.brand} · #${prod.id}</div>
          <h3 style="margin:4px 0 6px;font-size:1.35rem;font-weight:900;">${loc(prod.name)}</h3>
          <div style="font-size:0.92rem;color:var(--text-secondary);">📅 ${prod.updated} · ${t('savePrefix')} HK$${prod.spreadAmt.toFixed(2)} (${prod.spreadPct}%)</div>
        </div>
        <button type="button" class="icon-btn" id="close-compare-modal" aria-label="Close">✕</button>
      </div>
      ${prod.promo ? `<div class="promo-note" style="margin-bottom:14px;">🎀 ${loc(prod.promo)}</div>` : ''}
      <table class="store-table">
        <thead>
          <tr>
            <th>Supermarket / Store</th>
            <th>Unit Price (HKD)</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    modal.classList.add('open');
    const closeBtn = document.getElementById('close-compare-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    body.querySelectorAll('[data-modal-aff]').forEach((a) => {
      a.addEventListener('click', () => {
        global.SPWAnalytics.track('affiliate_outbound_click', {
          product_id: prod.id,
          store_id: a.dataset.modalAff,
          surface: 'compare_modal'
        });
      });
    });
  }

  function openWatchlistModal() {
    const modal = document.getElementById('compare-modal');
    const body = document.getElementById('compare-modal-body');
    if (!modal || !body) return;
    const savedItems = state.products.filter((p) => state.watchlist.includes(p.id));
    body.innerHTML = `
      <div class="modal-header">
        <h3 style="margin:0;font-size:1.35rem;font-weight:900;">❤️ ${t('watchlistTitle')} (${savedItems.length})</h3>
        <button type="button" class="icon-btn" id="close-watch-modal" aria-label="Close">✕</button>
      </div>
      ${
        savedItems.length === 0
          ? `<p style="color:var(--text-secondary);padding:20px 0;">${t('watchlistEmpty')}</p>`
          : `<div style="display:flex;flex-direction:column;gap:12px;">
              ${savedItems.map((p) => {
                const st = global.SPWData.getStoreById(p.cheapestStore);
                return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:16px;background:var(--bg-soft);border:1px solid var(--border-subtle);">
                  <div>
                    <div style="font-weight:800;">${p.brand} · ${loc(p.name)}</div>
                    <div style="font-size:0.9rem;color:var(--accent-mint);font-weight:700;">🏆 ${st ? loc(st.name) : ''} HK$${p.cheapestPrice.toFixed(2)} (${t('savePrefix')} $${p.spreadAmt.toFixed(1)})</div>
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm" data-remove-watch="${p.id}">✕</button>
                </div>`;
              }).join('')}
            </div>`
      }
    `;
    modal.classList.add('open');
    const closeBtn = document.getElementById('close-watch-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    body.querySelectorAll('[data-remove-watch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.watchlist = state.watchlist.filter((x) => x !== btn.dataset.removeWatch);
        saveWatchlist();
        updateStaticTranslations();
        renderActivePage();
        openWatchlistModal();
      });
    });
  }

  function renderLivePage() {
    // 1. Cheapest Supermarket Leaderboard
    const rankEl = document.getElementById('store-leaderboard');
    if (rankEl) {
      const wins = {};
      state.products.forEach((p) => {
        wins[p.cheapestStore] = (wins[p.cheapestStore] || 0) + 1;
      });
      const listedCounts = {};
      state.products.forEach((p) => {
        Object.keys(p.prices).forEach((sid) => {
          listedCounts[sid] = (listedCounts[sid] || 0) + 1;
        });
      });

      const ranked = global.SPWData.SUPERMARKETS
        .map((s) => ({ ...s, winCount: wins[s.id] || 0, listedCount: listedCounts[s.id] || 0 }))
        .sort((a, b) => (b.winCount - a.winCount) || (b.listedCount - a.listedCount));

      rankEl.innerHTML = ranked.map((st, idx) => `
        <div class="store-rank-card" data-jump-store="${st.id}" data-rank="${idx + 1}">
          <div class="store-rank-photo" style="background:linear-gradient(135deg, ${st.color}, #e04f7a);">
            <img src="${st.image}" alt="${loc(st.name)} 香港門市實景" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
            <span class="store-badge-dot" style="background:${st.color};">${st.short}</span>
            <span class="rank-crown">${idx === 0 ? '👑 TOP 1' : `#${idx + 1}`}</span>
          </div>
          <div class="store-rank-body">
            <div class="store-rank-name">${loc(st.name)}</div>
            <div class="store-rank-meta">
              ${st.winCount > 0
                ? `${st.winCount} ${state.lang === 'en' ? 'lowest-price wins today' : '款今日全港最平冠軍'}`
                : `${st.listedCount} ${state.lang === 'en' ? 'tracked items compared today' : '款今日精選已格價貨品'}`}
            </div>
          </div>
        </div>
      `).join('');

      rankEl.querySelectorAll('.store-rank-photo img').forEach((img) => {
        img.addEventListener('error', () => {
          img.style.display = 'none';
        });
      });

      rankEl.querySelectorAll('[data-jump-store]').forEach((card) => {
        card.addEventListener('click', () => {
          const sid = card.dataset.jumpStore;
          global.SPWAnalytics.track('store_leaderboard_click', { store_id: sid, rank: Number(card.dataset.rank), source_page: 'live' });
          global.SPWAnalytics.track('supermarket_filter', { store_id: sid, source_page: 'live' });
          if (typeof global.SPWPreviewNavigate === 'function') {
            global.SPWPreviewNavigate('catalog', { store: sid });
          } else {
            window.location.href = `catalog.html?store=${encodeURIComponent(sid)}`;
          }
        });
      });
    }

    // 2. Featured Live Drops & Biggest Spreads (Top 6)
    const dealsEl = document.getElementById('live-deals-grid');
    if (dealsEl) {
      const featured = state.products.filter((p) => p.featured).slice(0, 6);
      dealsEl.innerHTML = featured.map(buildProductCardHTML).join('');
      attachProductCardEvents(dealsEl);
    }

    // 3. 10 Visual Categories Grid
    renderCategoryGrid('live-category-grid', false);
  }

  function renderCatalogPage() {
    renderCategoryGrid('catalog-category-grid', true);

    const storeChipsEl = document.getElementById('store-filter-chips');
    if (storeChipsEl) {
      storeChipsEl.innerHTML = [
        `<button type="button" class="store-chip ${state.activeStore === 'all' ? 'active' : ''}" data-store="all">${t('allStores')}</button>`,
        ...global.SPWData.SUPERMARKETS.map((s) =>
          `<button type="button" class="store-chip ${state.activeStore === s.id ? 'active' : ''}" data-store="${s.id}">${loc(s.name)}</button>`
        )
      ].join('');

      storeChipsEl.querySelectorAll('.store-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          state.activeStore = chip.dataset.store;
          global.SPWAnalytics.track('supermarket_filter', { store_id: state.activeStore, source_page: 'catalog' });
          renderCatalogPage();
        });
      });
    }

    const resetCatBtn = document.getElementById('reset-cat-btn');
    if (resetCatBtn) {
      resetCatBtn.classList.toggle('active', state.activeCategory === 'all');
    }

    const q = state.searchQuery.trim().toLowerCase();
    let list = state.products.filter((p) => {
      if (state.activeCategory !== 'all' && p.category !== state.activeCategory) return false;
      if (state.activeStore !== 'all' && p.prices[state.activeStore] === undefined) return false;
      if (q) {
        const hay = `${p.brand} ${p.name['zh-Hant']} ${p.name['zh-Hans']} ${p.name.en} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sortBy === 'spread') {
      list.sort((a, b) => b.spreadPct - a.spreadPct);
    } else if (state.sortBy === 'drop') {
      list.sort((a, b) => (b.dropPct || 0) - (a.dropPct || 0));
    } else if (state.sortBy === 'lowest') {
      list.sort((a, b) => a.cheapestPrice - b.cheapestPrice);
    }

    const countEl = document.getElementById('catalog-result-count');
    if (countEl) {
      countEl.textContent = `${t('showingPrefix')} ${list.length} ${t('showingSuffix')}`;
    }

    const gridEl = document.getElementById('catalog-products-grid');
    if (gridEl) {
      if (list.length === 0) {
        gridEl.innerHTML = `<div class="info-card" style="grid-column:1/-1;text-align:center;padding:42px;">
          <div style="font-size:2.4rem;margin-bottom:10px;">🔎</div>
          <p style="margin:0;font-size:1.1rem;font-weight:700;">${state.lang === 'en' ? 'No matching products found — try clearing a filter.' : '暫時搵唔到符合條件嘅貨品，試下重設篩選條件～'}</p>
        </div>`;
      } else {
        gridEl.innerHTML = list.map(buildProductCardHTML).join('');
        attachProductCardEvents(gridEl);
      }
    }
  }

  function renderAboutPage() {
    const faqEl = document.getElementById('faq-accordion');
    if (!faqEl) return;
    const faqs = global.SPWi18n.DICT[state.lang].faqs || [];
    faqEl.innerHTML = faqs.map((item, idx) => `
      <div class="faq-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="faq-q" data-faq-idx="${idx}" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.q}</span>
          <span class="faq-chevron">▾</span>
        </button>
        <div class="faq-a">${item.a}</div>
      </div>
    `).join('');

    faqEl.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) {
          global.SPWAnalytics.track('faq_expand', { faq_index: Number(btn.dataset.faqIdx) + 1 });
        }
      });
    });
  }

  function renderActivePage() {
    const page = document.body.dataset.page || 'live';
    if (page === 'live') renderLivePage();
    if (page === 'catalog') renderCatalogPage();
    if (page === 'about') renderAboutPage();
  }

  function bindGlobalControls() {
    // Language switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        global.SPWi18n.setLang(state.lang);
        global.SPWAnalytics.track('language_switch', { new_language: state.lang });
        updateStaticTranslations();
        renderActivePage();
      });
    });

    // Dark Mode toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        try { localStorage.setItem('spw_theme', state.theme); } catch {}
        global.SPWAnalytics.track('theme_toggle', { theme: state.theme });
        updateStaticTranslations();
      });
    }

    // Watchlist button
    const watchBtn = document.getElementById('watchlist-btn');
    if (watchBtn) watchBtn.addEventListener('click', openWatchlistModal);

    // Mobile menu
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('main-nav');
    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', () => nav.classList.toggle('open'));
    }

    // Modal backdrop close
    const modal = document.getElementById('compare-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    // Catalog search & sort
    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) {
      let searchTimer;
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderCatalogPage();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          if (state.searchQuery.trim().length >= 2) {
            global.SPWAnalytics.track('search_query', { query: state.searchQuery.trim() });
          }
        }, 500);
      });
    }

    const sortSelect = document.getElementById('catalog-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        global.SPWAnalytics.track('catalog_sort', { sort_by: state.sortBy });
        renderCatalogPage();
      });
    }

    const resetCatBtn = document.getElementById('reset-cat-btn');
    if (resetCatBtn) {
      resetCatBtn.addEventListener('click', () => {
        state.activeCategory = 'all';
        renderCatalogPage();
      });
    }

    // GTM Event Inspector drawer toggle
    const gtmToggle = document.getElementById('gtm-inspector-toggle');
    const gtmDrawer = document.getElementById('gtm-inspector-drawer');
    if (gtmToggle && gtmDrawer) {
      gtmToggle.addEventListener('click', () => {
        gtmDrawer.classList.toggle('open');
        const logEl = document.getElementById('gtm-event-log');
        if (logEl) global.SPWAnalytics.renderInspector(logEl);
      });
    }
  }

  async function init() {
    loadPrefs();

    // Parse query params for deep links into catalog.html?cat=...&store=...
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('cat')) state.activeCategory = params.get('cat');
      if (params.get('store')) state.activeStore = params.get('store');
    } catch {}

    const { items, mode } = await global.SPWData.loadProducts();
    state.products = items;

    bindGlobalControls();
    updateStaticTranslations();
    renderActivePage();

    global.SPWAnalytics.track('page_context_ready', {
      data_mode: mode,
      product_count: items.length
    });
  }

  global.SPWApp = {
    state,
    init,
    renderActivePage,
    updateStaticTranslations,
    applyFilter(opts = {}) {
      if (opts.cat) state.activeCategory = opts.cat;
      if (opts.store) state.activeStore = opts.store;
      renderActivePage();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
