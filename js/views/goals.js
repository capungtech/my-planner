/* ============================================================
   GOALS View
   Exact starter card ("Pick your first one") + interactive goal
   step tracker (+15 pts/step, +100 pts goal reached)
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function openNewGoalModal() {
    const Store = window.Planner.Store;
    const App = window.Planner.App;
    const T = window.Planner.I18n.t();
    const { esc } = window.Planner.UI;

    App.openModal({
      title: T.goals.modalTitle,
      body: `
        <form id="new-goal-form">
          <div class="field-group">
            <label class="field-label">${esc(T.goals.goalTitleLabel)}</label>
            <input class="glass-input" id="goal-title-inp" required />
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.goals.goalWhyLabel)}</label>
            <input class="glass-input" id="goal-why-inp" />
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.goals.goalCatLabel)}</label>
            <select class="glass-select" id="goal-cat-inp" style="width:100%;">
              ${T.goals.categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
            <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
            <button type="submit" class="btn-dark">${esc(T.today.add)}</button>
          </div>
        </form>
      `,
      onMount(modalEl) {
        modalEl.querySelector('#goal-title-inp').focus();
        modalEl.querySelector('#new-goal-form').addEventListener('submit', (e) => {
          e.preventDefault();
          Store.addGoal({
            title: modalEl.querySelector('#goal-title-inp').value,
            why: modalEl.querySelector('#goal-why-inp').value,
            category: modalEl.querySelector('#goal-cat-inp').value
          });
          App.closeModal();
        });
      }
    });
  }

  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const Icons = window.Planner.Icons;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const stats = Store.computeStats();

    container.innerHTML = `
      <div class="page-view goals-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.goals.title)}</h1>
            <p class="page-subtitle">${esc(T.goals.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
            <button class="btn-dark" id="new-goal-btn">+ ${esc(T.goals.newGoal)}</button>
          </div>
        </header>

        <section class="stack-16">
          ${state.goals.length === 0 ? `
            <div class="glass-card">
              <div class="card-title">${esc(T.goals.pickFirst)}</div>
              <div class="card-subtitle">${esc(T.goals.pickFirstSub)}</div>
              <div class="chip-row">
                ${T.goals.suggestions.map((s) => `
                  <button class="suggestion-chip" data-suggest-goal="${esc(s)}">+ ${esc(s)}</button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="grid-2">
              ${state.goals.map((g) => {
                const totalSteps = g.steps.length;
                const doneSteps = g.steps.filter((s) => s.done).length;
                const pct = g.reached ? 100 : (totalSteps === 0 ? 0 : Math.round((doneSteps / totalSteps) * 100));
                return `
                  <div class="glass-card">
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                      <div>
                        ${g.category ? `<span class="platform-badge" style="margin-bottom:6px;display:inline-block;">${esc(g.category)}</span>` : ''}
                        <div class="card-title" style="font-size:18px;">${esc(g.title)}</div>
                        ${g.why ? `<div class="card-subtitle">${esc(g.why)}</div>` : ''}
                      </div>
                      <button class="btn-icon danger" data-del-goal="${esc(g.id)}" aria-label="Delete goal">${Icons.get('trash')}</button>
                    </div>

                    <div style="margin-top:14px;">
                      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted);margin-bottom:6px;">
                        <span>${pct}%</span>
                        <span>${doneSteps} / ${totalSteps}</span>
                      </div>
                      <div class="progress-bar-track">
                        <div class="progress-bar-fill" style="width:${pct}%;"></div>
                      </div>
                    </div>

                    ${g.steps.length > 0 ? `
                      <div class="stack-16" style="gap:7px;margin-top:14px;">
                        ${g.steps.map((s) => `
                          <div class="check-row ${s.done ? 'done' : ''}" style="padding:8px 10px;">
                            <button class="check-box ${s.done ? 'checked' : ''}" data-toggle-step="${esc(g.id)}::${esc(s.id)}">${Icons.get('check')}</button>
                            <span class="check-label" data-toggle-step="${esc(g.id)}::${esc(s.id)}">${esc(s.text)}</span>
                            <span class="pts-tag">+15</span>
                          </div>
                        `).join('')}
                      </div>
                    ` : ''}

                    <form class="inline-form" data-add-step-form="${esc(g.id)}" style="margin-top:14px;">
                      <input class="glass-input" placeholder="${esc(T.goals.addStepPlaceholder)}" />
                      <button class="btn-ghost" type="submit">${esc(T.today.add)}</button>
                    </form>

                    <div style="margin-top:14px;display:flex;justify-content:flex-end;">
                      <button class="${g.reached ? 'btn-ghost' : 'btn-dark sm'}" data-reach-goal="${esc(g.id)}">
                        ${g.reached ? `✓ ${esc(T.goals.reachedBadge)}` : esc(T.goals.markReached)}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </section>
      </div>
    `;

    container.querySelector('#new-goal-btn')?.addEventListener('click', openNewGoalModal);

    container.querySelectorAll('[data-suggest-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.addGoal({ title: btn.dataset.suggestGoal, category: T.goals.categories[0] });
      });
    });

    container.querySelectorAll('[data-add-step-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = form.querySelector('input');
        if (inp.value.trim()) Store.addGoalStep(form.dataset.addStepForm, inp.value);
      });
    });

    container.querySelectorAll('[data-toggle-step]').forEach((el) => {
      el.addEventListener('click', () => {
        const [gid, sid] = el.dataset.toggleStep.split('::');
        Store.toggleGoalStep(gid, sid);
      });
    });

    container.querySelectorAll('[data-reach-goal]').forEach((btn) => {
      btn.addEventListener('click', () => Store.toggleGoalReached(btn.dataset.reachGoal));
    });

    container.querySelectorAll('[data-del-goal]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteGoal(btn.dataset.delGoal));
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.goals = { render };
})();
