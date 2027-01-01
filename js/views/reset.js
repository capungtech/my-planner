/* ============================================================
   RESET View (Monthly Reflection & Planning Ritual)
   Linked directly from Today's "My December reset -> Begin"
   Awards +50 pts & unlocks First monthly reset milestone
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const lang = state.profile.language;
    const stats = Store.computeStats();
    const activeYM = state.ui.resetMonth || state.ui.selectedDate.slice(0, 7);
    const data = state.resets[activeYM] || { completed: false };

    container.innerHTML = `
      <div class="page-view reset-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.reset.title)}</h1>
            <p class="page-subtitle">${esc(T.reset.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <!-- Month Selector Pills -->
          <div class="glass-card" style="padding:14px 16px;">
            <div class="chip-row" style="margin-top:0;">
              ${stats.rangeData.map((rm) => {
                const isSelected = rm.ym === activeYM;
                const isDone = !!(state.resets[rm.ym] && state.resets[rm.ym].completed);
                const lbl = lang === 'en' ? rm.labelEn : rm.labelZh;
                return `
                  <button class="mood-btn ${isSelected ? 'active' : ''}" data-reset-ym="${esc(rm.ym)}">
                    ${isDone ? '✓ ' : ''}${esc(lbl)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Guided Reflection Prompts -->
          <div class="grid-2">
            ${T.reset.prompts.map((pr) => `
              <div class="glass-card">
                <div class="card-title">${esc(pr.label)}</div>
                <textarea
                  class="glass-textarea"
                  style="margin-top:12px;min-height:112px;"
                  data-reset-field="${esc(pr.key)}"
                  placeholder="${esc(pr.placeholder)}"
                >${esc(data[pr.key] || '')}</textarea>
              </div>
            `).join('')}
          </div>

          <!-- Next Month Word + Complete CTA -->
          <div class="glass-card reset-banner-card">
            <div style="flex:1;min-width:220px;">
              <div class="card-title">${esc(T.reset.nextWordLabel)}</div>
              <input
                class="glass-input"
                style="margin-top:10px;max-width:340px;font-style:italic;"
                data-reset-field="nextWord"
                value="${esc(data.nextWord || '')}"
                placeholder="${esc(T.reset.nextWordPlaceholder)}"
              />
            </div>
            <button class="${data.completed ? 'btn-ghost' : 'btn-dark'}" id="complete-reset-btn">
              ${data.completed ? `✓ ${esc(T.reset.completedBadge)}` : esc(T.reset.completeBtn)}
            </button>
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-reset-ym]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setResetMonth(btn.dataset.resetYm));
    });
    container.querySelectorAll('[data-reset-field]').forEach((el) => {
      el.addEventListener('input', (e) => {
        Store.updateResetField(activeYM, el.dataset.resetField, e.target.value);
      });
    });
    container.querySelector('#complete-reset-btn')?.addEventListener('click', () => {
      Store.toggleResetComplete(activeYM);
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.reset = { render };
})();
