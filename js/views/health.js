/* ============================================================
   HEALTH View
   Workouts (+15 pts, synced to Today) + Sleep / Water / Energy
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const Icons = window.Planner.Icons;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const stats = Store.computeStats();
    const dateStr = state.ui.selectedDate;
    const day = Store.ensureDay(dateStr);
    const health = day.health || { sleep: '', water: 0, energy: 3 };

    container.innerHTML = `
      <div class="page-view health-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.health.title)}</h1>
            <p class="page-subtitle">${esc(T.health.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <div class="grid-2">
            <!-- Quick Workout Logger -->
            <div class="glass-card">
              <div class="card-title">${esc(T.health.workoutCardTitle)}</div>
              <div class="card-subtitle">${esc(T.health.workoutCardSub)}</div>

              <div class="chip-row">
                ${T.health.workoutSuggestions.map((w) => `
                  <button class="suggestion-chip" data-quick-workout="${esc(w)}">+ ${esc(w)}</button>
                `).join('')}
              </div>

              <form class="inline-form" id="custom-workout-form" style="margin-top:14px;">
                <input class="glass-input" id="custom-workout-inp" placeholder="${esc(T.health.logWorkout)}…" />
                <button class="btn-dark" type="submit">${esc(T.today.add)}</button>
              </form>
            </div>

            <!-- Daily Check-in -->
            <div class="glass-card">
              <div class="card-title">${esc(T.health.checkInTitle)} · ${esc(dateStr)}</div>
              <div class="stack-16" style="gap:14px;margin-top:14px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                  <span style="font-size:13.5px;font-weight:500;">${esc(T.health.sleepLabel)}</span>
                  <input class="glass-input" id="health-sleep-inp" type="number" step="0.5" min="0" max="24"
                    value="${esc(health.sleep)}" placeholder="7.5" style="width:96px;text-align:center;" />
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                  <span style="font-size:13.5px;font-weight:500;">${esc(T.health.waterLabel)}</span>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <button class="btn-ghost" id="water-dec" style="width:32px;height:32px;padding:0;">−</button>
                    <strong style="min-width:28px;text-align:center;font-size:15px;">${health.water || 0}</strong>
                    <button class="btn-dark sm" id="water-inc" style="width:32px;height:32px;padding:0;">+</button>
                  </div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                  <span style="font-size:13.5px;font-weight:500;">${esc(T.health.energyLabel)}</span>
                  <div style="display:flex;gap:6px;">
                    ${[1, 2, 3, 4, 5].map((lv) => `
                      <button class="mood-btn ${health.energy === lv ? 'active' : ''}" data-energy="${lv}" style="min-width:34px;padding:0 10px;">${lv}</button>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Workout History -->
          <div class="glass-card">
            <div class="card-title">${esc(T.health.recentTitle)} (${state.workouts.length})</div>
            ${state.workouts.length === 0 ? `
              <div class="card-subtitle" style="margin-top:10px;">${esc(T.health.recentEmpty)}</div>
            ` : `
              <div class="stack-16" style="gap:8px;margin-top:14px;">
                ${state.workouts.map((w) => `
                  <div class="check-row">
                    <span>✦</span>
                    <span class="check-label" style="cursor:default;">${esc(w.title)}</span>
                    <span class="card-subtitle" style="margin:0;font-size:12px;">${esc(w.date)}</span>
                    <span class="pts-tag">+15</span>
                    <button class="btn-icon danger" data-del-workout="${esc(w.id)}" aria-label="Delete">${Icons.get('trash')}</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-quick-workout]').forEach((btn) => {
      btn.addEventListener('click', () => Store.logWorkout(btn.dataset.quickWorkout, dateStr));
    });
    container.querySelector('#custom-workout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#custom-workout-inp');
      if (inp.value.trim()) Store.logWorkout(inp.value, dateStr);
    });
    container.querySelector('#health-sleep-inp')?.addEventListener('change', (e) => {
      Store.updateDayHealth(dateStr, { sleep: e.target.value });
    });
    container.querySelector('#water-dec')?.addEventListener('click', () => {
      Store.updateDayHealth(dateStr, { water: Math.max(0, (health.water || 0) - 1) });
    });
    container.querySelector('#water-inc')?.addEventListener('click', () => {
      Store.updateDayHealth(dateStr, { water: (health.water || 0) + 1 });
    });
    container.querySelectorAll('[data-energy]').forEach((btn) => {
      btn.addEventListener('click', () => Store.updateDayHealth(dateStr, { energy: Number(btn.dataset.energy) }));
    });
    container.querySelectorAll('[data-del-workout]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteWorkout(btn.dataset.delWorkout));
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.health = { render };
})();
