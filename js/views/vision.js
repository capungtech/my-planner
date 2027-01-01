/* ============================================================
   VISION BOARD View
   Masonry board for quotes, intentions, image URLs & local uploads
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function openAddTileModal() {
    const Store = window.Planner.Store;
    const App = window.Planner.App;
    const T = window.Planner.I18n.t();
    const { esc } = window.Planner.UI;

    let uploadedDataUrl = '';

    App.openModal({
      title: T.vision.modalTitle,
      body: `
        <form id="vision-add-form">
          <div class="field-group">
            <select class="glass-select" id="vt-type" style="width:100%;">
              <option value="quote">${esc(T.vision.typeQuote)}</option>
              <option value="image">${esc(T.vision.typeImage)}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.vision.tagLabel)}</label>
            <input class="glass-input" id="vt-tag" value="${esc(T.goals.categories[0])}" />
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.vision.textLabel)}</label>
            <textarea class="glass-textarea" id="vt-text" style="min-height:74px;" required></textarea>
          </div>
          <div id="vt-image-fields" style="display:none;">
            <div class="field-group">
              <label class="field-label">${esc(T.vision.imgUrlLabel)}</label>
              <input class="glass-input" id="vt-url" type="url" placeholder="https://…" />
            </div>
            <div class="field-group">
              <label class="field-label">${esc(T.vision.imgUploadLabel)}</label>
              <input class="glass-input" id="vt-file" type="file" accept="image/*" style="padding-top:7px;" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
            <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
            <button type="submit" class="btn-dark">${esc(T.today.add)}</button>
          </div>
        </form>
      `,
      onMount(modalEl) {
        const typeSel = modalEl.querySelector('#vt-type');
        const imgBox = modalEl.querySelector('#vt-image-fields');
        typeSel.addEventListener('change', () => {
          imgBox.style.display = typeSel.value === 'image' ? 'block' : 'none';
        });
        modalEl.querySelector('#vt-file').addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => { uploadedDataUrl = String(reader.result || ''); };
          reader.readAsDataURL(file);
        });
        modalEl.querySelector('#vision-add-form').addEventListener('submit', (e) => {
          e.preventDefault();
          Store.addVisionTile({
            type: typeSel.value,
            tag: modalEl.querySelector('#vt-tag').value.trim(),
            text: modalEl.querySelector('#vt-text').value.trim(),
            imageUrl: uploadedDataUrl || modalEl.querySelector('#vt-url').value.trim()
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
      <div class="page-view vision-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.vision.title)}</h1>
            <p class="page-subtitle">${esc(T.vision.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
            <button class="btn-dark" id="add-vision-btn">+ ${esc(T.vision.addTile)}</button>
          </div>
        </header>

        <section class="stack-16">
          ${state.visionTiles.length === 0 ? `
            <div class="glass-card">
              <div class="card-title">${esc(T.vision.starterTitle)}</div>
              <div class="card-subtitle">${esc(T.vision.starterSub)}</div>
              <div class="chip-row">
                ${T.vision.starters.map((s, idx) => `
                  <button class="suggestion-chip" data-starter-tile="${idx}">+ ${esc(s.text)}</button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="vision-grid">
              ${state.visionTiles.map((tile) => `
                <article class="glass-card vision-tile">
                  ${tile.type === 'image' && tile.imageUrl ? `<img src="${esc(tile.imageUrl)}" alt="${esc(tile.text)}" />` : ''}
                  <div class="vision-tile-body">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                      <span class="vision-tag">${esc(tile.tag || 'Vision')}</span>
                      <button class="btn-icon danger" data-del-vision="${esc(tile.id)}" aria-label="Delete">${Icons.get('trash')}</button>
                    </div>
                    <div class="${tile.type === 'quote' ? 'vision-quote-text' : ''}" style="${tile.type !== 'quote' ? 'font-size:14px;line-height:1.5;' : ''}">
                      ${esc(tile.text)}
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    `;

    container.querySelector('#add-vision-btn')?.addEventListener('click', openAddTileModal);
    container.querySelectorAll('[data-starter-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = T.vision.starters[Number(btn.dataset.starterTile)];
        if (s) Store.addVisionTile(s);
      });
    });
    container.querySelectorAll('[data-del-vision]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteVisionTile(btn.dataset.delVision));
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.vision = { render };
})();
