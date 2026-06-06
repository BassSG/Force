/* Ocean Ten Daily News — App Logic
   - Fetch data/news.json
   - Render news cards
   - Filter + Search
   - PWA install + SW registration
   - Theme toggle
*/

(() => {
  'use strict';

  // ============================
  // STATE
  // ============================
  const state = {
    news: [],
    meta: {},
    filter: 'all',
    search: '',
    deferredPrompt: null
  };

  // ============================
  // DOM
  // ============================
  const $ = id => document.getElementById(id);
  const els = {
    dateBadge: $('dateBadge'),
    updatedAt: $('updatedAt'),
    tagsRow: $('tagsRow'),
    tagsSection: $('tagsSection'),
    newsGrid: $('newsGrid'),
    emptyState: $('emptyState'),
    loadingState: $('loadingState'),
    searchInput: $('searchInput'),
    installBtn: $('installBtn'),
    iosInstall: $('iosInstall'),
    iosClose: $('iosClose'),
    themeToggle: $('themeToggle'),
    themeIcon: $('themeIcon'),
    toast: $('toast')
  };

  // ============================
  // THEME
  // ============================
  const initTheme = () => {
    const saved = localStorage.getItem('ocean-theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    els.themeIcon.textContent = theme === 'light' ? '☀️' : '🌙';
  };

  els.themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ocean-theme', next);
    els.themeIcon.textContent = next === 'light' ? '☀️' : '🌙';
  });

  // ============================
  // DATA LOADING
  // ============================
  const loadNews = async () => {
    try {
      // Try cache first (instant), then network (fresh)
      const cacheRes = await caches.match('data/news.json');
      if (cacheRes) {
        const cached = await cacheRes.json();
        renderAll(cached);
      }

      const res = await fetch('data/news.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderAll(data);
    } catch (err) {
      console.error('[App] Failed to load news:', err);
      if (!state.news.length) {
        els.loadingState.innerHTML = `
          <div class="empty-icon">⚠️</div>
          <h3>โหลดข่าวไม่สำเร็จ</h3>
          <p>กรุณาลองใหม่อีกครั้ง หรือเช็คการเชื่อมต่ออินเทอร์เน็ต</p>
        `;
      }
      showToast('⚠️ โหลดข่าวไม่สำเร็จ');
    }
  };

  // ============================
  // RENDER
  // ============================
  const renderAll = (data) => {
    state.news = data.news || [];
    state.meta = {
      date: data.date,
      dateThai: data.date_thai,
      updatedAt: data.updated_at,
      sources: data.sources || [],
      tags: data.mastodon_tags || []
    };

    // Date + updated
    if (state.meta.dateThai) {
      els.dateBadge.textContent = state.meta.dateThai;
    } else if (state.meta.date) {
      els.dateBadge.textContent = state.meta.date;
    }
    if (state.meta.updatedAt) {
      const d = new Date(state.meta.updatedAt);
      const time = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
      els.updatedAt.textContent = `อัปเดต ${time}`;
    }

    // Mastodon tags
    if (state.meta.tags.length) {
      els.tagsRow.innerHTML = state.meta.tags
        .map(t => `<a class="tag" href="https://mastodon.social/tags/${encodeURIComponent(t)}" target="_blank" rel="noopener">#${escapeHtml(t)}</a>`)
        .join('');
      els.tagsSection.hidden = false;
    }

    renderNews();
  };

  const renderNews = () => {
    let filtered = state.news;

    // Filter
    if (state.filter !== 'all') {
      filtered = filtered.filter(n => n.category === state.filter);
    }

    // Search (Thai + English)
    if (state.search) {
      const q = state.search.toLowerCase();
      filtered = filtered.filter(n =>
        (n.title_en || '').toLowerCase().includes(q) ||
        (n.thai_title || '').toLowerCase().includes(q) ||
        (n.summary_th || '').toLowerCase().includes(q) ||
        (n.source || '').toLowerCase().includes(q)
      );
    }

    // Loading state
    els.loadingState.hidden = true;

    // Empty
    if (filtered.length === 0) {
      els.newsGrid.innerHTML = '';
      els.emptyState.hidden = false;
      return;
    }
    els.emptyState.hidden = true;

    // Render
    els.newsGrid.innerHTML = filtered.map(n => newsCardHtml(n)).join('');
  };

  const newsCardHtml = (n) => {
    const rank = n.rank || '★';
    const cat = n.category || 'GNEWS';
    return `
      <article class="news-card" data-rank="${rank}">
        <div class="card-head">
          <div class="rank-badge rank-${cat}">${rank}</div>
          <div class="card-meta">
            <div class="meta-source">
              <span class="src-${cat}">${escapeHtml(cat)}</span> · ${escapeHtml(n.source || '')}
            </div>
            <h2 class="title-en">${escapeHtml(n.title_en || '')}</h2>
          </div>
        </div>
        <div class="card-divider"></div>
        <div class="thai-block">
          <div class="thai-title">🇹🇭 ${escapeHtml(n.thai_title || '')}</div>
          <div class="summary-th">${escapeHtml(n.summary_th || '')}</div>
        </div>
        <a class="read-more" href="${escapeAttr(n.url || '#')}" target="_blank" rel="noopener noreferrer">
          อ่านต่อ →
        </a>
      </article>
    `;
  };

  // ============================
  // ESCAPE
  // ============================
  const escapeHtml = s => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  const escapeAttr = s => escapeHtml(s);

  // ============================
  // FILTER + SEARCH
  // ============================
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter = chip.dataset.filter;
      // Update URL hash
      if (state.filter !== 'all') history.replaceState(null, '', `?filter=${state.filter.toLowerCase()}`);
      else history.replaceState(null, '', location.pathname);
      renderNews();
    });
  });

  // Search with debounce
  let searchTimer;
  els.searchInput.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = e.target.value.trim();
      renderNews();
    }, 200);
  });

  // ============================
  // URL PARAMS
  // ============================
  const applyUrlParams = () => {
    const params = new URLSearchParams(location.search);
    const filter = (params.get('filter') || '').toUpperCase();
    if (['GNEWS', 'HN'].includes(filter)) {
      const chip = document.querySelector(`.filter-chip[data-filter="${filter}"]`);
      if (chip) chip.click();
    }
  };

  // ============================
  // PWA INSTALL
  // ============================
  const initInstall = () => {
    // Android/Chrome: beforeinstallprompt
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      state.deferredPrompt = e;
      els.installBtn.hidden = false;
    });

    els.installBtn.addEventListener('click', async () => {
      if (!state.deferredPrompt) return;
      state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('✅ ติดตั้งสำเร็จ!');
        els.installBtn.hidden = true;
      }
      state.deferredPrompt = null;
    });

    // Already installed
    window.addEventListener('appinstalled', () => {
      els.installBtn.hidden = true;
      showToast('✅ ติดตั้งเป็น App แล้ว');
    });

    // iOS Safari
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
                      || window.navigator.standalone === true;
    if (isIOS && !isStandalone && !localStorage.getItem('ios-hint-dismissed')) {
      setTimeout(() => {
        els.iosInstall.hidden = false;
      }, 3000);
    }
    els.iosClose?.addEventListener('click', () => {
      els.iosInstall.hidden = true;
      localStorage.setItem('ios-hint-dismissed', '1');
    });
  };

  // ============================
  // SERVICE WORKER
  // ============================
  const registerSW = async () => {
    if (!('serviceWorker' in navigator)) return;
    try {
      const reg = await navigator.serviceWorker.register('sw.js');
      console.log('[App] SW registered:', reg.scope);

      // Listen for updates
      reg.addEventListener('updatefound', () => {
        const newSw = reg.installing;
        newSw?.addEventListener('statechange', () => {
          if (newSw.state === 'installed' && navigator.serviceWorker.controller) {
            showToast('🔄 มีเวอร์ชันใหม่ รีเฟรชเพื่ออัปเดต');
          }
        });
      });
    } catch (err) {
      console.warn('[App] SW registration failed:', err);
    }
  };

  // ============================
  // TOAST
  // ============================
  let toastTimer;
  const showToast = (msg, ms = 3000) => {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, ms);
  };

  // ============================
  // INIT
  // ============================
  const init = () => {
    initTheme();
    applyUrlParams();
    initInstall();
    loadNews();
    registerSW();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
