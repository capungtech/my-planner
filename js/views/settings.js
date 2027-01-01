/* ============================================================
   SETTINGS Modal
   Name, Year, Currency, Language, JSON Export/Import & Reset
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function open() {
    const Store = window.Planner.Store;
    const App = window.Planner.App;
    const T = window.Planner.I18n.t();
    const { esc } = window.Planner.UI;
    const p = Store.getState().profile;

    App.openModal({
      title: T.settings.title,
      body: `
        <form id="settings-form">
          <div class="grid-2">
            <div class="field-group">
              <label class="field-label">${esc(T.settings.nameLabel)}</label>
              <input class="glass-input" id="set-name" value="${esc(p.name)}" required />
            </div>
            <div class="field-group">
              <label class="field-label">${esc(T.settings.yearLabel)}</label>
              <input class="glass-input" id="set-year" type="number" min="2024" max="2035" value="${esc(p.year)}" required />
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label class="field-label">${esc(T.settings.currencyLabel)}</label>
              <select class="glass-select" id="set-currency" style="width:100%;">
                ${['¥', '$', '₹', '€', '£'].map((sym) => `<option value="${sym}" ${p.currency === sym ? 'selected' : ''}>${sym}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label class="field-label">${esc(T.settings.languageLabel)}</label>
              <select class="glass-select" id="set-lang" style="width:100%;">
                <option value="zh" ${p.language === 'zh' ? 'selected' : ''}>中文</option>
                <option value="en" ${p.language === 'en' ? 'selected' : ''}>English</option>
              </select>
            </div>
          </div>

          

          <div style="border-top:1px solid rgba(200,120,165,0.22);padding-top:14px;margin-top:8px;">
            <div class="field-label" style="margin-bottom:10px;">${esc(T.settings.backupTitle)}</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="btn-ghost" id="export-json-btn">${esc(T.settings.exportBtn)}</button>
              <label class="btn-ghost" style="cursor:pointer;">
                ${esc(T.settings.importBtn)}
                <input type="file" id="import-json-input" accept="application/json" style="display:none;" />
              </label>
              <button type="button" class="btn-ghost" id="reset-all-btn" style="color:var(--danger-rose);">${esc(T.settings.resetDataBtn)}</button>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px;">
            <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
            <button type="submit" class="btn-dark">${esc(T.settings.save)}</button>
          </div>
        </form>
      `,
      onMount(modalEl) {
        modalEl.querySelector('#settings-form').addEventListener('submit', (e) => {
          e.preventDefault();
          Store.updateProfile({
            name: modalEl.querySelector('#set-name').value.trim() || '垂垂猫',
            year: Number(modalEl.querySelector('#set-year').value) || 2027,
            currency: modalEl.querySelector('#set-currency').value,
            language: modalEl.querySelector('#set-lang').value
          });
          App.closeModal();
        });

        modalEl.querySelector('#export-json-btn').addEventListener('click', () => {
          const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `mountain-diary-${p.year}-${Store.toISODate(new Date())}.json`;
          a.click();
          URL.revokeObjectURL(url);
          App.toast(T.toasts.exported);
        });

        modalEl.querySelector('#import-json-input').addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              Store.importJSON(String(reader.result || ''));
              App.toast(T.toasts.imported);
              App.closeModal();
            } catch (err) {
              App.toast(T.toasts.importErr);
            }
          };
          reader.readAsText(file);
        });

        modalEl.querySelector('#reset-all-btn').addEventListener('click', () => {
          if (window.confirm(T.settings.resetConfirm)) {
            Store.resetAll();
            App.closeModal();
          }
        });
      }
    });
  }

  window.Planner.Settings = { open };
})();
