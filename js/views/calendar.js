/* ============================================================
   CALENDAR View
   Monthly frosted calendar grid + Day Inspector (diary, climbs, events)
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }

  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const Icons = window.Planner.Icons;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const lang = state.profile.language;
    const stats = Store.computeStats();
    const todayStr = Store.toISODate(new Date());
    const selectedDate = state.ui.selectedDate;
    const curYM = state.ui.calendarMonth || selectedDate.slice(0, 7);
    const [year, month] = curYM.split('-').map(Number);

    // Build Monday-first calendar cells
    const firstDay = new Date(year, month - 1, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      const dt = new Date(year, month - 1, 1 - startOffset + i);
      const iso = Store.toISODate(dt);
      const inMonth = dt.getMonth() === month - 1;
      const dayData = state.days[iso];
      const prog = Store.getDayProgress(iso);
      const hasJournal = !!(dayData && dayData.journal && dayData.journal.text && dayData.journal.text.trim());
      const hasEvent = !!(dayData && dayData.events && dayData.events.length > 0);
      const active = Store.isDayActive(iso);
      cells.push({ iso, dayNum: dt.getDate(), inMonth, prog, hasJournal, hasEvent, active });
    }

    const selDay = Store.ensureDay(selectedDate);
    const selProg = Store.getDayProgress(selectedDate);
    const monthLabel = lang === 'en' ? `${T.monthsFull[month - 1]} ${year}` : `${year}年 ${T.monthsFull[month - 1]}`;

    container.innerHTML = `
      <div class="page-view calendar-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.calendar.title)}</h1>
            <p class="page-subtitle">${esc(T.calendar.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <button class="btn-icon" id="cal-prev-btn">${Icons.get('chevLeft')}</button>
                <div class="card-title" style="min-width:140px;text-align:center;">${esc(monthLabel)}</div>
                <button class="btn-icon" id="cal-next-btn">${Icons.get('chevRight')}</button>
              </div>
              <div style="display:flex;align-items:center;gap:14px;font-size:12px;color:var(--ink-muted);flex-wrap:wrap;">
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot summit"></i>${esc(T.calendar.legendSummit)}</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot tick"></i>${esc(T.calendar.legendTick)}</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot journal"></i>${esc(T.calendar.legendJournal)}</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot event"></i>${esc(T.calendar.legendEvent)}</span>
              </div>
            </div>

            <div class="calendar-grid">
              ${T.calendar.weekdays.map((wd) => `<div class="cal-dow">${esc(wd)}</div>`).join('')}
              ${cells.map((c) => `
                <button class="cal-cell ${c.inMonth ? '' : 'other-month'} ${c.iso === selectedDate ? 'selected' : ''} ${c.iso === todayStr ? 'today' : ''}" data-cal-day="${esc(c.iso)}">
                  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
                    <span style="font-size:13px;">${c.dayNum}</span>
                    ${c.inMonth && (c.prog.done > 0 || c.iso === todayStr) && c.prog.total > 0 ? `<span style="font-size:10.5px;color:var(--ink-muted);">${c.prog.pct}%</span>` : ''}
                  </div>
                  <div class="cal-dots">
                    ${c.prog.isSummit ? '<span class="cal-dot summit"></span>' : (c.active ? '<span class="cal-dot tick"></span>' : '')}
                    ${c.hasJournal ? '<span class="cal-dot journal"></span>' : ''}
                    ${c.hasEvent ? '<span class="cal-dot event"></span>' : ''}
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Selected Day Inspector -->
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div class="card-title">${esc(I18n.formatFullDate(selectedDate, lang))}</div>
                <div class="card-subtitle">${selProg.total > 0 ? esc(T.today.completedOf(selProg.done, selProg.total)) + ` (${selProg.pct}%)` : esc(T.calendar.noEntries)}</div>
              </div>
              <button class="btn-dark sm" id="cal-open-today-btn">${esc(T.calendar.goToDay)}</button>
            </div>

            ${selDay.priority && selDay.priority.text ? `
              <div style="margin-top:12px;font-size:13.5px;">
                <strong>${esc(T.today.priorityTitle)}:</strong> ${esc(selDay.priority.text)} ${selDay.priority.done ? '✓' : ''}
              </div>
            ` : ''}

            ${selDay.events && selDay.events.length > 0 ? `
              <div class="chip-row" style="margin-top:10px;">
                ${selDay.events.map((ev) => `<span class="platform-badge">${ev.time ? esc(ev.time) + ' · ' : ''}${esc(ev.title)}</span>`).join('')}
              </div>
            ` : ''}

            ${selDay.journal && selDay.journal.text ? `
              <div style="margin-top:12px;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.38);font-size:13.5px;line-height:1.6;white-space:pre-wrap;">
                ${selDay.journal.mood ? `<span class="platform-badge" style="margin-bottom:6px;display:inline-block;">${esc(selDay.journal.mood)}</span><br/>` : ''}${esc(selDay.journal.text)}
              </div>
            ` : ''}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#cal-prev-btn')?.addEventListener('click', () => {
      state.ui.calendarMonth = shiftMonth(curYM, -1);
      render(container);
    });
    container.querySelector('#cal-next-btn')?.addEventListener('click', () => {
      state.ui.calendarMonth = shiftMonth(curYM, 1);
      render(container);
    });
    container.querySelectorAll('[data-cal-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setDate(btn.dataset.calDay);
      });
    });
    container.querySelector('#cal-open-today-btn')?.addEventListener('click', () => {
      Store.setPage('today');
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.calendar = { render };
})();
