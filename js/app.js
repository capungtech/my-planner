/* ============================================================
   Main App Router, Sidebar, Theme Resolver, Modal & Toast Engine
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  const NAV_ITEMS = [
    { id: 'today', icon: 'today' },
    { id: 'journey', icon: 'journey' },
    { id: 'goals', icon: 'goals' },
    { id: 'content', icon: 'content' },
    { id: 'money', isCurrency: true },
    { id: 'health', icon: 'health' },
    { id: 'reset', icon: 'reset' },
    { id: 'calendar', icon: 'calendar' },
    { id: 'year', icon: 'year' },
    { id: 'vision', icon: 'vision' }
  ];

  function getEffectiveTheme() {
    const mode = window.Planner.Store.getState().profile.themeMode || 'dusk';
    if (mode !== 'auto') return mode;
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 9) return 'dawn';
    if (hr >= 9 && hr < 17) return 'day';
    if (hr >= 17 && hr < 23) return 'dusk';
    return 'night';
  }

  function applyTheme() {
    const theme = getEffectiveTheme();
    document.documentElement.setAttribute('data-theme', theme);
  }

  function renderSidebar() {
    const Store = window.Planner.Store;
    const Icons = window.Planner.Icons;
    const T = window.Planner.I18n.t();
    const state = Store.getState();
    const active = state.ui.activePage;
    const currency = state.profile.currency || '¥';

    // Update dot-matrix year logo
    const yearSvg = Icons.renderDotMatrixYear(state.profile.year, 1);
    const logoEl = document.getElementById('dot-matrix-year');
    if (logoEl) logoEl.innerHTML = yearSvg;

    const mobileLogoEl = document.getElementById('mobile-year-logo');
    if (mobileLogoEl) mobileLogoEl.innerHTML = Icons.renderDotMatrixYear(state.profile.year, 0.72);

    const mobileMini = document.getElementById('mobile-status-mini');
    if (mobileMini) {
      const stats = Store.computeStats();
      mobileMini.innerHTML = `<span style="font-size:12.5px;font-weight:600;">🔥 ${stats.currentStreak} · ${stats.points}</span>`;
    }

    const navEl = document.getElementById('sidebar-nav');
    if (navEl) {
      navEl.innerHTML = NAV_ITEMS.map((item) => {
        const iconHtml = item.isCurrency
          ? `<span class="nav-currency-glyph">${currency}</span>`
          : Icons.get(item.icon);
        return `
          <button class="nav-item ${active === item.id ? 'active' : ''}" data-page="${item.id}">
            ${iconHtml}
            <span>${T.nav[item.id]}</span>
          </button>
        `;
      }).join('');

      navEl.querySelectorAll('[data-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          Store.setPage(btn.dataset.page);
          closeMobileDrawer();
        });
      });
    }

    const saveStatus = document.getElementById('save-status');
    if (saveStatus) saveStatus.textContent = T.saved;

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) langBtn.textContent = state.profile.language === 'en' ? 'ID' : 'EN';

    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) settingsBtn.innerHTML = Icons.get('sliders');

    document.title = `${state.profile.name} · ${T.appTitle}`;
  }

  function renderMain() {
    const Store = window.Planner.Store;
    const state = Store.getState();
    const page = state.ui.activePage || 'today';
    const main = document.getElementById('main-content');
    if (!main) return;

    document.body.classList.toggle('subpage-mode', page !== 'today');
    applyTheme();

    const view = window.Planner.Views[page] || window.Planner.Views.today;
    view.render(main);

    // Wire shared status pills navigation
    main.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => Store.setPage(el.dataset.nav));
    });
  }

  function renderAll() {
    renderSidebar();
    renderMain();
  }

  // Modal Portal
  function openModal({ title, body, onMount }) {
    const root = document.getElementById('modal-root');
    const Icons = window.Planner.Icons;
    const { esc } = window.Planner.UI;
    root.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <h2 class="modal-title">${esc(title)}</h2>
          <button class="btn-icon" data-close-modal aria-label="Close">${Icons.get('close')}</button>
        </div>
        <div class="modal-body">${body}</div>
      </div>
    `;
    root.classList.remove('hidden');
    root.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
    root.onclick = (e) => {
      if (e.target === root) closeModal();
    };
    if (typeof onMount === 'function') onMount(root);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  // Toast notifications
  function toast(message) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2750);
  }

  // Mobile Drawer
  function openMobileDrawer() {
    document.getElementById('sidebar')?.classList.add('open');
    document.getElementById('sidebar-scrim')?.classList.add('open');
  }
  function closeMobileDrawer() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-scrim')?.classList.remove('open');
  }

  function init() {
    const Store = window.Planner.Store;

    document.getElementById('settings-btn')?.addEventListener('click', () => window.Planner.Settings.open());
    document.getElementById('year-logo-btn')?.addEventListener('click', () => Store.setPage('today'));
    document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
      const cur = Store.getState().profile.language;
      Store.updateProfile({ language: cur === 'en' ? 'id' : 'en' });
    });

    document.getElementById('mobile-menu-btn')?.addEventListener('click', openMobileDrawer);
    document.getElementById('sidebar-scrim')?.addEventListener('click', closeMobileDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    Store.subscribe(renderAll);
    renderAll();
  }

  window.Planner.App = {
    getEffectiveTheme,
    openModal,
    closeModal,
    toast
  };

  document.addEventListener('DOMContentLoaded', init);
})();
