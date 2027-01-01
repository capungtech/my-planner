/* ============================================================
   CONTENT View
   Exact 4-column frosted glass Kanban: Idea / Drafting / Ready / Posted
   Moving to Posted awards +25 points automatically.
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  const STAGES = ['idea', 'drafting', 'ready', 'posted'];

  function openNewIdeaModal(defaultStatus = 'idea') {
    const Store = window.Planner.Store;
    const App = window.Planner.App;
    const T = window.Planner.I18n.t();
    const { esc } = window.Planner.UI;

    App.openModal({
      title: T.content.modalTitle,
      body: `
        <form id="new-idea-form">
          <div class="field-group">
            <label class="field-label">${esc(T.content.titleLabel)}</label>
            <input class="glass-input" id="idea-title-inp" required />
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.content.platformLabel)}</label>
            <select class="glass-select" id="idea-plat-inp" style="width:100%;">
              ${T.content.platforms.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">${esc(T.content.notesLabel)}</label>
            <textarea class="glass-textarea" id="idea-notes-inp" style="min-height:76px;"></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
            <button type="submit" class="btn-dark">${esc(T.today.add)}</button>
          </div>
        </form>
      `,
      onMount(modalEl) {
        modalEl.querySelector('#idea-title-inp').focus();
        modalEl.querySelector('#new-idea-form').addEventListener('submit', (e) => {
          e.preventDefault();
          Store.addContentCard({
            title: modalEl.querySelector('#idea-title-inp').value,
            platform: modalEl.querySelector('#idea-plat-inp').value,
            notes: modalEl.querySelector('#idea-notes-inp').value,
            status: defaultStatus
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
      <div class="page-view content-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.content.title)}</h1>
            <p class="page-subtitle">${esc(T.content.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
            <button class="btn-dark" id="new-idea-btn">+ ${esc(T.content.newIdea)}</button>
          </div>
        </header>

        <section class="kanban-board">
          ${STAGES.map((stage, stageIdx) => {
            const colInfo = T.content.cols[stage];
            const cards = state.contentCards.filter((c) => c.status === stage);
            return `
              <div class="glass-card kanban-col" data-drop-stage="${stage}">
                <div class="kanban-col-head">
                  <span class="kanban-col-title">${esc(colInfo.title)}</span>
                  <span class="kanban-col-count">${cards.length}</span>
                </div>

                ${stage === 'idea' ? `
                  <button class="dashed-add-btn" id="inline-add-idea-btn">${esc(T.content.addAnIdea)}</button>
                ` : ''}

                ${cards.length === 0 && colInfo.empty ? `
                  <div class="card-subtitle" style="margin-top:4px;">${esc(colInfo.empty)}</div>
                ` : ''}

                ${cards.map((c) => `
                  <article class="kanban-card" draggable="true" data-drag-card="${esc(c.id)}">
                    <div class="kanban-card-title">${esc(c.title)}</div>
                    ${c.notes ? `<div class="kanban-card-note">${esc(c.notes)}</div>` : ''}
                    <div class="kanban-card-foot">
                      <span class="platform-badge">${esc(c.platform || 'Note')}</span>
                      <div style="display:flex;align-items:center;gap:2px;">
                        ${stageIdx > 0 ? `<button class="btn-icon" data-move-card="${esc(c.id)}::${STAGES[stageIdx - 1]}" title="Move left">${Icons.get('arrowLeft')}</button>` : ''}
                        ${stageIdx < STAGES.length - 1 ? `<button class="btn-icon" data-move-card="${esc(c.id)}::${STAGES[stageIdx + 1]}" title="Move right">${Icons.get('arrowRight')}</button>` : '<span class="pts-tag">+25</span>'}
                        <button class="btn-icon danger" data-del-card="${esc(c.id)}" aria-label="Delete">${Icons.get('trash')}</button>
                      </div>
                    </div>
                  </article>
                `).join('')}
              </div>
            `;
          }).join('')}
        </section>
      </div>
    `;

    container.querySelector('#new-idea-btn')?.addEventListener('click', () => openNewIdeaModal('idea'));
    container.querySelector('#inline-add-idea-btn')?.addEventListener('click', () => openNewIdeaModal('idea'));

    container.querySelectorAll('[data-move-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cid, nextStage] = btn.dataset.moveCard.split('::');
        Store.moveContentCard(cid, nextStage);
      });
    });

    container.querySelectorAll('[data-del-card]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteContentCard(btn.dataset.delCard));
    });

    // Drag & Drop across columns
    let draggedId = null;
    container.querySelectorAll('[data-drag-card]').forEach((card) => {
      card.addEventListener('dragstart', () => {
        draggedId = card.dataset.dragCard;
        card.style.opacity = '0.5';
      });
      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
        draggedId = null;
      });
    });
    container.querySelectorAll('[data-drop-stage]').forEach((col) => {
      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        col.style.borderColor = 'var(--accent-dark)';
      });
      col.addEventListener('dragleave', () => {
        col.style.borderColor = '';
      });
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.style.borderColor = '';
        if (draggedId) Store.moveContentCard(draggedId, col.dataset.dropStage);
      });
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.content = { render };
})();
