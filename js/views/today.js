/* ============================================================
   Shared UI Helpers & TODAY View
   Matches video layout 1:1 + adds serene Today's Journal card
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStatusPills(stats, T) {
    const lang = window.Planner.I18n.getLang();
    const streakHtml = lang !== 'en'
      ? `<span>🔥</span> <strong>${stats.currentStreak}</strong> hari beruntun`
      : `<span>🔥</span><strong>${stats.currentStreak}</strong> day streak`;
    const pointsHtml = lang !== 'en'
      ? `<strong>${stats.points.toLocaleString()}</strong> poin`
      : `<strong>${stats.points.toLocaleString()}</strong> points`;
    const levelHtml = lang !== 'en'
      ? `Level <strong>${stats.level}</strong>`
      : `Level <strong>${stats.level}</strong>`;
    return `
      <div class="status-pills">
        <button class="status-pill" data-nav="journey" title="${esc(T.nav.journey)}">${streakHtml}</button>
        <button class="status-pill" data-nav="journey" title="${esc(T.nav.journey)}">${pointsHtml}</button>
        <button class="status-pill" data-nav="journey" title="${esc(T.nav.journey)}">${levelHtml}</button>
      </div>
    `;
  }

  window.Planner.UI = { esc, renderStatusPills };

  function getGreeting(effectiveTheme, T) {
    if (effectiveTheme === 'dawn') return T.greetings.morning;
    if (effectiveTheme === 'day') return T.greetings.afternoon;
    if (effectiveTheme === 'night') return T.greetings.night;
    return T.greetings.evening;
  }

  function getProgressCopy(prog, T) {
    if (prog.total === 0) return { title: T.today.nothingPlanned, sub: T.today.addFirstStep };
    if (prog.pct === 0) return { title: T.today.justStarted, sub: T.today.completedOf(0, prog.total) };
    if (prog.pct < 75) return { title: T.today.climbing, sub: T.today.completedOf(prog.done, prog.total) };
    if (prog.pct < 100) return { title: T.today.almostThere, sub: T.today.completedOf(prog.done, prog.total) };
    return { title: T.today.summitReached, sub: T.today.completedOf(prog.done, prog.total) };
  }

  function render(container) {
    const Store = window.Planner.Store;
    const I18n = window.Planner.I18n;
    const Icons = window.Planner.Icons;
    const App = window.Planner.App;

    const state = Store.getState();
    const T = I18n.t();
    const lang = state.profile.language;
    const dateStr = state.ui.selectedDate;
    const day = Store.ensureDay(dateStr);
    const prog = Store.getDayProgress(dateStr);
    const stats = Store.computeStats();
    const effectiveTheme = App.getEffectiveTheme();

    const [, mNum] = dateStr.split('-').map(Number);
    const curMonthName = T.monthsFull[mNum - 1];
    const nextMonthName = T.monthsFull[mNum % 12];

    const ringCircumference = 2 * Math.PI * 19;
    const ringOffset = ringCircumference * (1 - prog.pct / 100);
    const progCopy = getProgressCopy(prog, T);
    const wordOfYear = Store.getDisplayWordOfYear();



    const activeHabits = state.habits.filter((h) => !h.createdDate || h.createdDate <= dateStr);
    const remainingHabitSuggestions = T.today.habitSuggestions.filter(
      (s) => !state.habits.some((h) => h.title === s)
    );

    const mode = state.profile.themeMode || 'dusk';

    container.innerHTML = `
      <div class="page-view today-view">
        <!-- HERO OVERLAY ABOVE THE MOUNTAIN -->
        <section class="today-hero">
          <div class="today-hero-top">
            <div class="today-hero-left">
              <div class="today-date-nav">
                <button class="date-nav-arrow" id="date-prev-btn" aria-label="Previous day">${Icons.get('chevLeft')}</button>
                <button class="date-label-btn" id="date-today-btn" title="Jump to today">
                  ${esc(I18n.formatFullDate(dateStr, lang))}
                </button>
                <button class="date-nav-arrow" id="date-next-btn" aria-label="Next day">${Icons.get('chevRight')}</button>
              </div>

              <h1 class="today-greeting">
                ${esc(getGreeting(effectiveTheme, T))}<br />
                <span class="greeting-name" id="inline-name-edit" title="Click to edit name">${esc(state.profile.name)}</span>
              </h1>

              <div class="word-of-year-row" id="word-of-year-row">
                <span>${esc(T.today.wordPrefix(state.profile.year))}</span>
                <span class="word-of-year-val" id="word-val-trigger">${esc(wordOfYear)}</span>
                <button class="word-edit-btn" id="word-edit-btn" aria-label="Edit word of year">${Icons.get('pencil')}</button>
              </div>
            </div>

            <div class="today-hero-right">
              ${renderStatusPills(stats, T)}

              </div>
          </div>
          <div class="hero-stats">
            <div class="big-pct">${prog.pct}%<small>${esc(progCopy.title)}</small></div>
            <div class="bars" role="img" aria-label="7 days">
              ${[6, 5, 4, 3, 2, 1, 0].map((n) => {
                const [y, m, d] = dateStr.split('-').map(Number);
                const x = new Date(y, m - 1, d - n);
                const key = x.toLocaleDateString('sv-SE');
                const pct = Store.getDayProgress(key).pct;
                return `<div class="bar-day" title="${key}: ${pct}%"><span><i style="height:${pct}%"></i></span>${x.getDate()}</div>`;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- DASHBOARD GLASS CARDS -->
        <section class="stack-16">
          <!-- 1. Monthly Reset Banner Card -->
          <div class="glass-card reset-banner-card">
            <div>
              <div class="card-title">${esc(T.today.resetBannerTitle(curMonthName))}</div>
              <div class="card-subtitle">${esc(T.today.resetBannerSub(nextMonthName))}</div>
            </div>
            <button class="btn-dark" id="begin-reset-btn">${esc(T.today.begin)}</button>
          </div>

          <!-- 2. Today's Priority + Quick Add -->
          <div class="grid-2">
            <div class="glass-card">
              <div class="card-title">${esc(T.today.priorityTitle)}</div>
              ${day.priority && day.priority.text ? `
                <div class="check-row ${day.priority.done ? 'done' : ''}" style="margin-top: 12px;">
                  <button class="check-box ${day.priority.done ? 'checked' : ''}" id="toggle-priority-btn" aria-label="Complete priority">
                    ${Icons.get('check')}
                  </button>
                  <span class="check-label" id="toggle-priority-label">${esc(day.priority.text)}</span>
                  <span class="pts-tag">+20</span>
                  <button class="btn-icon" id="edit-priority-btn" title="${esc(T.today.change)}">${Icons.get('pencil')}</button>
                </div>
              ` : `
                <form class="inline-form" id="priority-form">
                  <input class="glass-input" id="priority-input" type="text" placeholder="${esc(T.today.priorityPlaceholder)}" />
                  <button class="btn-dark" type="submit">${esc(T.today.set)}</button>
                </form>
              `}
            </div>

            <div class="glass-card">
              <div class="card-title">${esc(T.today.quickAddTitle)}</div>
              <form class="inline-form" id="quick-add-form">
                <input class="glass-input" id="quick-add-input" type="text" placeholder="${esc(T.today.quickAddPlaceholder)}" />
                <select class="glass-select" id="quick-add-when" aria-label="When">
                  <option value="today">${esc(T.today.whenToday)}</option>
                  <option value="tomorrow">${esc(T.today.whenTomorrow)}</option>
                  <option value="week">${esc(T.today.whenWeek)}</option>
                  <option value="someday">${esc(T.today.whenSomeday)}</option>
                </select>
                <button class="btn-dark" type="submit">${esc(T.today.add)}</button>
              </form>
            </div>
          </div>

          <!-- 3. Habits Card -->
          <div class="glass-card">
            <div class="card-title">${esc(T.today.habitsTitle)}</div>
            <div class="card-subtitle">${esc(T.today.habitsSub)}</div>

            ${activeHabits.length > 0 ? `
              <div class="stack-16" style="gap: 8px; margin-top: 14px;">
                ${activeHabits.map((h) => {
                  const checked = !!(day.habitChecks && day.habitChecks[h.id]);
                  return `
                    <div class="check-row ${checked ? 'done' : ''}">
                      <button class="check-box ${checked ? 'checked' : ''}" data-toggle-habit="${esc(h.id)}">
                        ${Icons.get('check')}
                      </button>
                      <span class="check-label" data-toggle-habit="${esc(h.id)}">${esc(h.title)}</span>
                      <span class="pts-tag">+10</span>
                      <button class="btn-icon danger" data-del-habit="${esc(h.id)}" aria-label="Delete habit">${Icons.get('trash')}</button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}

            ${remainingHabitSuggestions.length > 0 ? `
              <div class="chip-row">
                ${remainingHabitSuggestions.map((s) => `
                  <button class="suggestion-chip" data-suggest-habit="${esc(s)}">+ ${esc(s)}</button>
                `).join('')}
              </div>
            ` : ''}

            <div style="margin-top: 12px;" id="custom-habit-area">
              <button class="btn-dark pill" id="show-custom-habit-btn">+ ${esc(T.today.writeMyOwn)}</button>
            </div>
          </div>

          <!-- 4. To-dos + Happening Today -->
          <div class="grid-2">
            <div class="glass-card">
              <div class="card-title">${esc(T.today.todosTitle)}</div>
              ${day.todos.length === 0 ? `
                <div class="card-subtitle" style="margin-top: 10px;">${esc(T.today.todosEmpty)}</div>
              ` : `
                <div class="stack-16" style="gap: 8px; margin-top: 12px;">
                  ${day.todos.map((td) => `
                    <div class="check-row ${td.done ? 'done' : ''}">
                      <button class="check-box ${td.done ? 'checked' : ''}" data-toggle-todo="${esc(td.id)}">
                        ${Icons.get('check')}
                      </button>
                      <span class="check-label" data-toggle-todo="${esc(td.id)}">${esc(td.text)}</span>
                      <span class="pts-tag">+10</span>
                      <button class="btn-icon danger" data-del-todo="${esc(td.id)}" aria-label="Delete to-do">${Icons.get('trash')}</button>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <div class="glass-card">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div class="card-title">${esc(T.today.happeningTitle)}</div>
                <button class="btn-icon" id="add-event-modal-btn" title="${esc(T.today.addEventTitle)}" aria-label="Add event">${Icons.get('plus')}</button>
              </div>
              ${day.events.length === 0 ? `
                <div class="card-subtitle" style="margin-top: 10px;">${esc(T.today.happeningEmpty)}</div>
              ` : `
                <div class="stack-16" style="gap: 8px; margin-top: 12px;">
                  ${day.events.map((ev) => `
                    <div class="check-row ${ev.done ? 'done' : ''}">
                      <button class="check-box ${ev.done ? 'checked' : ''}" data-toggle-event="${esc(ev.id)}">
                        ${Icons.get('check')}
                      </button>
                      <span class="check-label" data-toggle-event="${esc(ev.id)}">
                        ${ev.time ? `<strong style="margin-right:6px;font-variant-numeric:tabular-nums;">${esc(ev.time)}</strong>` : ''}
                        ${esc(ev.title)}
                      </span>
                      <span class="platform-badge">${esc(T.today.eventTypes[ev.kind] || ev.kind)}</span>
                      <button class="btn-icon danger" data-del-event="${esc(ev.id)}" aria-label="Delete event">${Icons.get('trash')}</button>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <!-- 5. Today's Journal / Daily Diary Entry -->
          <div class="glass-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div class="card-title">${esc(T.today.journalTitle)}</div>
                <div class="card-subtitle">${esc(T.today.journalSub)}</div>
              </div>
              <div class="mood-strip">
                ${T.today.moods.map((m) => `
                  <button class="mood-btn ${day.journal && day.journal.mood === m ? 'active' : ''}" data-mood="${esc(m)}">${esc(m)}</button>
                `).join('')}
              </div>
            </div>
            <textarea
              id="daily-journal-textarea"
              class="glass-textarea"
              style="margin-top: 14px;"
              placeholder="${esc(T.today.journalPlaceholder)}"
            >${esc((day.journal && day.journal.text) || '')}</textarea>
          </div>
        </section>
      </div>
    `;

    bindEvents(container, dateStr);
  }

  function bindEvents(container, dateStr) {
    const Store = window.Planner.Store;
    const App = window.Planner.App;
    const T = window.Planner.I18n.t();

    // Date navigation
    container.querySelector('#date-prev-btn')?.addEventListener('click', () => {
      Store.setDate(Store.shiftISODate(dateStr, -1));
    });
    container.querySelector('#date-next-btn')?.addEventListener('click', () => {
      Store.setDate(Store.shiftISODate(dateStr, 1));
    });
    container.querySelector('#date-today-btn')?.addEventListener('click', () => {
      Store.setDate(Store.toISODate(new Date()));
    });

    // Inline name edit
    container.querySelector('#inline-name-edit')?.addEventListener('click', () => {
      const current = Store.getState().profile.name;
      App.openModal({
        title: T.settings.nameLabel,
        body: `
          <form id="quick-name-form">
            <div class="field-group">
              <input class="glass-input" id="quick-name-input" value="${esc(current)}" autofocus />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
              <button type="submit" class="btn-dark">${esc(T.settings.save)}</button>
            </div>
          </form>
        `,
        onMount(modalEl) {
          modalEl.querySelector('#quick-name-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const val = modalEl.querySelector('#quick-name-input').value.trim();
            if (val) Store.updateProfile({ name: val });
            App.closeModal();
          });
        }
      });
    });

    // Inline Word of Year edit
    const startWordEdit = () => {
      const row = container.querySelector('#word-of-year-row');
      if (!row) return;
      const current = Store.getDisplayWordOfYear();
      row.innerHTML = `
        <span>${esc(T.today.wordPrefix(Store.getState().profile.year))}</span>
        <form id="word-inline-form" style="display:inline-flex;align-items:center;gap:6px;">
          <input class="glass-input" id="word-inline-input" value="${esc(current)}" style="height:30px;width:165px;font-style:italic;" />
          <button class="btn-dark sm" type="submit">${esc(T.today.set)}</button>
        </form>
      `;
      const inp = row.querySelector('#word-inline-input');
      inp.focus();
      inp.select();
      row.querySelector('#word-inline-form').addEventListener('submit', (e) => {
        e.preventDefault();
        Store.setWordOfYear(inp.value);
      });
    };
    container.querySelector('#word-edit-btn')?.addEventListener('click', startWordEdit);
    container.querySelector('#word-val-trigger')?.addEventListener('click', startWordEdit);

    // Sky Theme Switcher
    container.querySelectorAll('[data-theme-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setThemeMode(btn.dataset.themeMode);
      });
    });

    // Sanrio Companion Switcher
    container.querySelectorAll('[data-companion]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setCompanion(btn.dataset.companion);
      });
    });

    // Monthly reset jump
    container.querySelector('#begin-reset-btn')?.addEventListener('click', () => {
      Store.setResetMonth(dateStr.slice(0, 7));
      Store.setPage('reset');
    });

    // Today's priority
    container.querySelector('#priority-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = container.querySelector('#priority-input').value;
      if (val.trim()) Store.setPriority(dateStr, val);
    });
    container.querySelector('#toggle-priority-btn')?.addEventListener('click', () => Store.togglePriority(dateStr));
    container.querySelector('#toggle-priority-label')?.addEventListener('click', () => Store.togglePriority(dateStr));
    container.querySelector('#edit-priority-btn')?.addEventListener('click', () => {
      const prev = Store.ensureDay(dateStr).priority?.text || '';
      Store.setPriority(dateStr, '');
      const inp = document.getElementById('priority-input');
      if (inp) {
        inp.value = prev;
        inp.focus();
      }
    });

    // Quick add to-do
    container.querySelector('#quick-add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#quick-add-input');
      const when = container.querySelector('#quick-add-when').value;
      if (inp.value.trim()) {
        Store.addTodo(inp.value, when);
      }
    });

    // Habits suggest & custom
    container.querySelectorAll('[data-suggest-habit]').forEach((btn) => {
      btn.addEventListener('click', () => Store.addHabit(btn.dataset.suggestHabit));
    });
    container.querySelectorAll('[data-toggle-habit]').forEach((el) => {
      el.addEventListener('click', () => Store.toggleHabit(dateStr, el.dataset.toggleHabit));
    });
    container.querySelectorAll('[data-del-habit]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteHabit(btn.dataset.delHabit));
    });
    container.querySelector('#show-custom-habit-btn')?.addEventListener('click', () => {
      const area = container.querySelector('#custom-habit-area');
      area.innerHTML = `
        <form class="inline-form" id="custom-habit-form" style="margin-top:0;max-width:440px;">
          <input class="glass-input" id="custom-habit-input" placeholder="${esc(T.today.customHabitPlaceholder)}" />
          <button class="btn-dark" type="submit">${esc(T.today.add)}</button>
        </form>
      `;
      const inp = area.querySelector('#custom-habit-input');
      inp.focus();
      area.querySelector('#custom-habit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (inp.value.trim()) Store.addHabit(inp.value);
      });
    });

    // To-dos toggle & delete
    container.querySelectorAll('[data-toggle-todo]').forEach((el) => {
      el.addEventListener('click', () => Store.toggleTodo(dateStr, el.dataset.toggleTodo));
    });
    container.querySelectorAll('[data-del-todo]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteTodo(dateStr, btn.dataset.delTodo));
    });

    // Events modal + toggle + delete
    container.querySelector('#add-event-modal-btn')?.addEventListener('click', () => {
      App.openModal({
        title: T.today.addEventTitle,
        body: `
          <form id="add-event-form">
            <div class="field-group">
              <label class="field-label">${esc(T.today.eventTitleLabel)}</label>
              <input class="glass-input" id="ev-title" placeholder="${esc(T.today.eventTitlePlaceholder)}" required />
            </div>
            <div class="grid-2">
              <div class="field-group">
                <label class="field-label">${esc(T.today.eventTimeLabel)}</label>
                <input class="glass-input" id="ev-time" type="time" />
              </div>
              <div class="field-group">
                <label class="field-label">${esc(T.today.eventTypeLabel)}</label>
                <select class="glass-select" id="ev-kind" style="width:100%;">
                  <option value="event">${esc(T.today.eventTypes.event)}</option>
                  <option value="reminder">${esc(T.today.eventTypes.reminder)}</option>
                  <option value="workout">${esc(T.today.eventTypes.workout)}</option>
                </select>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
              <button type="button" class="btn-ghost" data-close-modal>${esc(T.settings.cancel)}</button>
              <button type="submit" class="btn-dark">${esc(T.today.add)}</button>
            </div>
          </form>
        `,
        onMount(modalEl) {
          modalEl.querySelector('#ev-title').focus();
          modalEl.querySelector('#add-event-form').addEventListener('submit', (e) => {
            e.preventDefault();
            Store.addEvent(dateStr, {
              title: modalEl.querySelector('#ev-title').value,
              time: modalEl.querySelector('#ev-time').value,
              kind: modalEl.querySelector('#ev-kind').value
            });
            App.closeModal();
          });
        }
      });
    });

    container.querySelectorAll('[data-toggle-event]').forEach((el) => {
      el.addEventListener('click', () => Store.toggleEvent(dateStr, el.dataset.toggleEvent));
    });
    container.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteEvent(dateStr, btn.dataset.delEvent));
    });

    // Daily journal mood & auto-save text
    container.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = Store.ensureDay(dateStr).journal?.mood;
        Store.updateJournal(dateStr, { mood: cur === btn.dataset.mood ? '' : btn.dataset.mood });
      });
    });
    container.querySelector('#daily-journal-textarea')?.addEventListener('input', (e) => {
      Store.updateJournal(dateStr, { text: e.target.value });
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.today = { render };
})();
