/* ============================================================
   YEAR View
   365-day botanical pixel grid + Year stats + Quarterly Focus
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const stats = Store.computeStats();
    const yr = Number(state.profile.year) || 2027;

    const monthsHTML = Array.from({ length: 12 }).map((_, mIdx) => {
      const first = new Date(yr, mIdx, 1);
      const offset = (first.getDay() + 6) % 7;
      const daysInM = new Date(yr, mIdx + 1, 0).getDate();

      let dots = '';
      for (let i = 0; i < offset; i++) dots += '<span class="pixel-day empty"></span>';
      for (let d = 1; d <= daysInM; d++) {
        const iso = `${yr}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const prog = Store.getDayProgress(iso);
        const active = Store.isDayActive(iso);
        let lv = '';
        if (prog.isSummit) lv = 'lv4';
        else if (prog.pct >= 70) lv = 'lv3';
        else if (prog.pct >= 35) lv = 'lv2';
        else if (active || prog.pct > 0) lv = 'lv1';
        dots += `<button class="pixel-day ${lv}" data-jump-day="${iso}" title="${iso} (${prog.pct}%)"></button>`;
      }

      return `
        <div class="glass-card" style="padding:14px 16px;">
          <div style="font-size:13.5px;font-weight:600;color:var(--ink-primary);">${esc(T.monthsFull[mIdx])}</div>
          <div class="mini-month-dots">${dots}</div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="page-view year-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${yr} · ${esc(T.year.title)}</h1>
            <p class="page-subtitle">${esc(T.year.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <div class="grid-4">
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.year.activeDays)}</div>
              <div style="font-family:var(--font-serif);font-size:32px;margin-top:4px;">${stats.activeDaysCount}</div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.year.summitDays)}</div>
              <div style="font-family:var(--font-serif);font-size:32px;margin-top:4px;">${stats.summits}</div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.year.totalTicks)}</div>
              <div style="font-family:var(--font-serif);font-size:32px;margin-top:4px;">${stats.totalTicks}</div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.year.journalEntries)}</div>
              <div style="font-family:var(--font-serif);font-size:32px;margin-top:4px;">${stats.journalCount}</div>
            </div>
          </div>

          <div class="year-months-grid">
            ${monthsHTML}
          </div>

          <div class="glass-card">
            <div class="card-title">${esc(T.year.quartersTitle)}</div>
            <div class="grid-2" style="margin-top:14px;">
              ${T.year.quarters.map((qTitle, i) => `
                <div>
                  <div class="field-label" style="margin-bottom:6px;">${esc(qTitle)}</div>
                  <textarea class="glass-textarea" style="min-height:74px;" data-quarter-idx="${i}" placeholder="${esc(T.year.quarterPlaceholder)}">${esc(state.quarters[i] || '')}</textarea>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-jump-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setDate(btn.dataset.jumpDay);
        Store.setPage('today');
      });
    });
    container.querySelectorAll('[data-quarter-idx]').forEach((el) => {
      el.addEventListener('input', (e) => {
        Store.updateQuarter(Number(el.dataset.quarterIdx), e.target.value);
      });
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.year = { render };
})();
