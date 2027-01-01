/* ============================================================
   MONEY View
   Calm personal finance overview, savings target & quick ledger
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function fmtMoney(n, sym) {
    return `${sym}${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }

  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const Icons = window.Planner.Icons;
    const { esc, renderStatusPills } = window.Planner.UI;

    const state = Store.getState();
    const T = I18n.t();
    const stats = Store.computeStats();
    const sym = state.profile.currency || '¥';
    const curMonth = state.ui.selectedDate.slice(0, 7);

    const monthEntries = state.moneyEntries.filter((e) => (e.date || '').startsWith(curMonth));
    const income = monthEntries.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    const expense = monthEntries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const net = income - expense;
    const rate = income > 0 ? Math.max(0, Math.round((net / income) * 100)) : 0;

    const totalSavedAllTime = state.moneyEntries.reduce((s, e) => s + (e.type === 'income' ? e.amount : -e.amount), 0);
    const target = Number(state.profile.savingsTarget) || 50000;
    const targetPct = Math.max(0, Math.min(100, Math.round((Math.max(0, totalSavedAllTime) / target) * 100)));

    container.innerHTML = `
      <div class="page-view money-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.money.title)}</h1>
            <p class="page-subtitle">${esc(T.money.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <div class="grid-4">
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.money.income)}</div>
              <div style="font-family:var(--font-serif);font-size:28px;margin-top:6px;">${esc(fmtMoney(income, sym))}</div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.money.expense)}</div>
              <div style="font-family:var(--font-serif);font-size:28px;margin-top:6px;">${esc(fmtMoney(expense, sym))}</div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.money.net)}</div>
              <div style="font-family:var(--font-serif);font-size:28px;margin-top:6px;color:${net >= 0 ? 'var(--success-olive)' : 'var(--danger-rose)'};">
                ${net < 0 ? '-' : ''}${esc(fmtMoney(Math.abs(net), sym))}
              </div>
            </div>
            <div class="glass-card">
              <div class="card-subtitle" style="margin-top:0;">${esc(T.money.rate)}</div>
              <div style="font-family:var(--font-serif);font-size:28px;margin-top:6px;">${rate}%</div>
            </div>
          </div>

          <div class="grid-2">
            <!-- Quick Log Form -->
            <div class="glass-card">
              <div class="card-title">${esc(T.money.quickLogTitle)}</div>
              <form id="money-log-form" class="stack-16" style="gap:10px;margin-top:14px;">
                <div style="display:flex;gap:8px;">
                  <select class="glass-select" id="money-type">
                    <option value="expense">${esc(T.money.typeExpense)}</option>
                    <option value="income">${esc(T.money.typeIncome)}</option>
                  </select>
                  <input class="glass-input" id="money-amount" type="number" step="0.01" min="0" placeholder="${esc(T.money.amountPlaceholder)}" required />
                  <select class="glass-select" id="money-cat">
                    ${T.money.categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                  </select>
                </div>
                <div style="display:flex;gap:8px;">
                  <input class="glass-input" id="money-note" type="text" placeholder="${esc(T.money.notePlaceholder)}" />
                  <button class="btn-dark" type="submit">${esc(T.today.add)}</button>
                </div>
              </form>
            </div>

            <!-- Savings Target -->
            <div class="glass-card">
              <div style="display:flex;justify-content:space-between;align-items:baseline;">
                <div class="card-title">${esc(T.money.runwayTitle)}</div>
                <span style="font-weight:700;font-size:14px;">${targetPct}%</span>
              </div>
              <div class="card-subtitle">${esc(T.money.runwaySub)}</div>
              <div class="progress-bar-track" style="margin-top:14px;height:9px;">
                <div class="progress-bar-fill" style="width:${targetPct}%;"></div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px;">
                <span style="font-size:13px;color:var(--ink-secondary);">
                  ${esc(fmtMoney(Math.max(0, totalSavedAllTime), sym))} / ${esc(fmtMoney(target, sym))}
                </span>
                <form id="savings-target-form" style="display:flex;gap:6px;">
                  <input class="glass-input" id="savings-target-inp" type="number" min="100" value="${target}" style="width:110px;height:32px;font-size:12.5px;" />
                  <button class="btn-ghost" type="submit" style="height:32px;font-size:12px;">${esc(T.today.set)}</button>
                </form>
              </div>
            </div>
          </div>

          <!-- Recent Ledger -->
          <div class="glass-card">
            <div class="card-title">${esc(T.money.ledgerTitle)} (${esc(curMonth)})</div>
            ${monthEntries.length === 0 ? `
              <div class="card-subtitle" style="margin-top:10px;">${esc(T.money.ledgerEmpty)}</div>
            ` : `
              <div class="stack-16" style="gap:8px;margin-top:14px;">
                ${monthEntries.map((e) => `
                  <div class="check-row">
                    <span class="platform-badge">${esc(e.category)}</span>
                    <span class="check-label" style="cursor:default;">${esc(e.note || e.category)}</span>
                    <span class="card-subtitle" style="margin:0;font-size:12px;">${esc(e.date)}</span>
                    <strong style="font-variant-numeric:tabular-nums;color:${e.type === 'income' ? 'var(--success-olive)' : 'var(--ink-primary)'};">
                      ${e.type === 'income' ? '+' : '-'}${esc(fmtMoney(e.amount, sym))}
                    </strong>
                    <button class="btn-icon danger" data-del-money="${esc(e.id)}" aria-label="Delete">${Icons.get('trash')}</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#money-log-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      Store.addMoneyEntry({
        type: container.querySelector('#money-type').value,
        amount: container.querySelector('#money-amount').value,
        category: container.querySelector('#money-cat').value,
        note: container.querySelector('#money-note').value,
        date: state.ui.selectedDate
      });
    });

    container.querySelector('#savings-target-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseFloat(container.querySelector('#savings-target-inp').value);
      if (!isNaN(val) && val > 0) Store.updateProfile({ savingsTarget: val });
    });

    container.querySelectorAll('[data-del-money]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteMoneyEntry(btn.dataset.delMoney));
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.money = { render };
})();
