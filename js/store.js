/* ============================================================
   Reactive State Store, LocalStorage Persistence & Gamification
   Exact point rules, levels, streaks, 12 milestones, 13-peak range
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  const STORAGE_KEY = 'mountain_diary_2027_v1';

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function shiftISODate(dateStr, deltaDays) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return toISODate(dt);
  }

  function uid() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function createDefaultState() {
    const todayStr = toISODate(new Date());
    return {
      profile: {
        name: 'Teman',
        year: 2027,
        wordOfYear: 'Tentukan sendiri',
        wordOfYearEn: 'up to you',
        currency: '¥',
        language: 'id',
        themeMode: 'dusk', // 'auto' | 'dawn' | 'day' | 'dusk' | 'night'
        companion: 'kitty', // 'kitty' | 'melody' | 'kuromi'
        savingsTarget: 50000
      },
      ui: {
        activePage: 'today',
        selectedDate: todayStr,
        calendarMonth: todayStr.slice(0, 7),
        resetMonth: todayStr.slice(0, 7)
      },
      // Persistent list of repeating daily habits
      habits: [],
      // Per-day map keyed by YYYY-MM-DD
      days: {},
      // Non-dated / future backlog to-dos (someday / this week)
      backlogTodos: [],
      // Annual goals
      goals: [],
      // Content pipeline cards
      contentCards: [],
      // Wins log
      wins: [],
      // Money ledger entries
      moneyEntries: [],
      // Health workouts log
      workouts: [],
      // Monthly resets keyed by YYYY-MM
      resets: {},
      // Year quarterly themes
      quarters: ['', '', '', ''],
      // Vision board tiles
      visionTiles: [],
      // Bonus / ledger adjustments if needed
      meta: {
        lastLevelNotified: 1
      }
    };
  }

  let state = loadState();
  const listeners = new Set();
  let saveTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        ui: { ...base.ui, ...(parsed.ui || {}), selectedDate: base.ui.selectedDate },
        meta: { ...base.meta, ...(parsed.meta || {}) }
      };
    } catch (e) {
      return createDefaultState();
    }
  }

  function persist() {
    const statusEl = document.getElementById('save-status');
    const lang = state.profile.language || 'id';
    if (statusEl) {
      statusEl.textContent = window.Planner.I18n.dict[lang].saving;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota edge cases gracefully
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (statusEl) {
        const curLang = state.profile.language || 'id';
        statusEl.textContent = window.Planner.I18n.dict[curLang].saved;
      }
    }, 320);
  }

  function notify(skipSave = false) {
    if (!skipSave) persist();
    // Check level up celebration
    const stats = computeStats();
    if (stats.level > (state.meta.lastLevelNotified || 1)) {
      state.meta.lastLevelNotified = stats.level;
      persist();
      if (window.Planner.App && window.Planner.App.toast) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.levelUp(stats.level));
      }
    }
    listeners.forEach((fn) => fn(state));
  }

  function ensureDay(dateStr) {
    if (!state.days[dateStr]) {
      state.days[dateStr] = {
        priority: null, // { text, done }
        habitChecks: {}, // { [habitId]: true }
        todos: [], // { id, text, done }
        events: [], // { id, title, time, kind, done }
        journal: { text: '', mood: '' },
        health: { sleep: '', water: 0, energy: 3 }
      };
    }
    return state.days[dateStr];
  }

  // Compute daily completion percentage for any given date
  function getDayProgress(dateStr) {
    const day = state.days[dateStr];
    let total = 0;
    let done = 0;

    if (day && day.priority && day.priority.text) {
      total += 1;
      if (day.priority.done) done += 1;
    }

    // Active habits count for every day (only habits created on or before dateStr, or all if none dated)
    state.habits.forEach((h) => {
      if (!h.createdDate || h.createdDate <= dateStr) {
        total += 1;
        if (day && day.habitChecks && day.habitChecks[h.id]) done += 1;
      }
    });

    if (day && Array.isArray(day.todos)) {
      day.todos.forEach((td) => {
        total += 1;
        if (td.done) done += 1;
      });
    }

    if (day && Array.isArray(day.events)) {
      day.events.forEach((ev) => {
        total += 1;
        if (ev.done) done += 1;
      });
    }

    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, pct, isSummit: total > 0 && done === total };
  }

  // Check if a day had at least 1 tick (for streaks & 2027 mountain range)
  function isDayActive(dateStr) {
    const day = state.days[dateStr];
    if (!day) return false;
    if (day.priority && day.priority.done) return true;
    if (day.habitChecks && Object.values(day.habitChecks).some(Boolean)) return true;
    if (day.todos && day.todos.some((t) => t.done)) return true;
    if (day.events && day.events.some((e) => e.done)) return true;
    if (day.journal && day.journal.text && day.journal.text.trim().length > 0) return true;
    return false;
  }

  // Full gamification calculator (single source of truth, impossible to desync!)
  function computeStats() {
    let points = 0;
    let totalTicks = 0;
    let summits = 0;
    let journalCount = 0;
    const activeDates = new Set();

    // Days: priority (+20), habits (+10), todos (+10), summit (+20), workout events
    Object.keys(state.days).forEach((dateStr) => {
      const day = state.days[dateStr];
      let dayTicks = 0;

      if (day.priority && day.priority.done) {
        points += 20;
        dayTicks += 1;
      }

      if (day.habitChecks) {
        Object.keys(day.habitChecks).forEach((hid) => {
          if (day.habitChecks[hid] && state.habits.some((h) => h.id === hid)) {
            points += 10;
            dayTicks += 1;
          }
        });
      }

      if (day.todos) {
        day.todos.forEach((td) => {
          if (td.done) {
            points += 10;
            dayTicks += 1;
          }
        });
      }

      if (day.events) {
        day.events.forEach((ev) => {
          if (ev.done && ev.kind !== 'workout') {
            points += 10;
            dayTicks += 1;
          }
        });
      }

      if (day.journal && day.journal.text && day.journal.text.trim().length > 0) {
        journalCount += 1;
      }

      totalTicks += dayTicks;
      const prog = getDayProgress(dateStr);
      if (prog.isSummit) {
        summits += 1;
        points += 20; // Reaching the top of the day
      }

      if (dayTicks > 0 || (day.journal && day.journal.text && day.journal.text.trim())) {
        activeDates.add(dateStr);
      }
    });

    // Workouts (+15 each)
    state.workouts.forEach((w) => {
      points += 15;
      totalTicks += 1;
      if (w.date) activeDates.add(w.date);
    });

    // Goals: steps (+15), reached (+100)
    let goalsReached = 0;
    state.goals.forEach((g) => {
      if (g.steps) {
        g.steps.forEach((s) => {
          if (s.done) {
            points += 15;
            totalTicks += 1;
          }
        });
      }
      if (g.reached) {
        points += 100;
        goalsReached += 1;
      }
    });

    // Content published (+25 each)
    state.contentCards.forEach((c) => {
      if (c.status === 'posted') {
        points += 25;
      }
    });

    // Monthly resets completed (+50 each)
    let resetsCompleted = 0;
    Object.values(state.resets).forEach((r) => {
      if (r && r.completed) {
        points += 50;
        resetsCompleted += 1;
      }
    });

    // Calculate current streak & longest streak
    const sortedDates = Array.from(activeDates).sort();
    let longestStreak = 0;
    let run = 0;
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0 || shiftISODate(sortedDates[i - 1], 1) === sortedDates[i]) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
    }

    const todayStr = toISODate(new Date());
    const yesterdayStr = shiftISODate(todayStr, -1);
    let currentStreak = 0;
    let cursor = activeDates.has(todayStr) ? todayStr : (activeDates.has(yesterdayStr) ? yesterdayStr : null);
    while (cursor && activeDates.has(cursor)) {
      currentStreak += 1;
      cursor = shiftISODate(cursor, -1);
    }

    // Progressive Level calculation (Level 1 -> 2 needs 50 pts; +50*lv per level)
    let level = 1;
    let remaining = points;
    while (remaining >= level * 50) {
      remaining -= level * 50;
      level += 1;
    }
    const levelCap = level * 50;
    const pointsToNext = levelCap - remaining;
    const levelPct = Math.round((remaining / levelCap) * 100);

    // 12 Milestones matching Journey page verbatim
    const milestones = [
      { id: 'first_tick', current: Math.min(totalTicks, 1), target: 1 },
      { id: 'streak_3', current: Math.min(longestStreak, 3), target: 3 },
      { id: 'streak_7', current: Math.min(longestStreak, 7), target: 7 },
      { id: 'first_summit', current: Math.min(summits, 1), target: 1 },
      { id: 'summits_10', current: Math.min(summits, 10), target: 10 },
      { id: 'ticks_100', current: Math.min(totalTicks, 100), target: 100 },
      { id: 'first_goal', current: Math.min(goalsReached, 1), target: 1 },
      { id: 'first_reset', current: Math.min(resetsCompleted, 1), target: 1 },
      { id: 'points_1000', current: Math.min(points, 1000), target: 1000 },
      { id: 'streak_30', current: Math.min(longestStreak, 30), target: 30 },
      { id: 'summits_50', current: Math.min(summits, 50), target: 50 },
      { id: 'streak_100', current: Math.min(longestStreak, 100), target: 100 }
    ].map((m) => ({ ...m, unlocked: m.current >= m.target }));

    const milestonesUnlocked = milestones.filter((m) => m.unlocked).length;

    // 13-peak mountain range data: Dec of (year - 1) + Jan..Dec of year
    const yr = Number(state.profile.year) || 2027;
    const rangeMonths = [];
    rangeMonths.push({ ym: `${yr - 1}-12`, labelEn: `Dec '${String(yr - 1).slice(-2)}`, labelZh: `Des '${String(yr - 1).slice(-2)}` });
    for (let m = 1; m <= 12; m++) {
      rangeMonths.push({
        ym: `${yr}-${String(m).padStart(2, '0')}`,
        labelEn: window.Planner.I18n.dict.en.monthsShort[m - 1],
        labelZh: window.Planner.I18n.dict.zh.monthsShort[m - 1]
      });
    }
    const currentYM = todayStr.slice(0, 7);
    const rangeData = rangeMonths.map((rm) => {
      let count = 0;
      activeDates.forEach((d) => {
        if (d.startsWith(rm.ym)) count += 1;
      });
      return {
        ...rm,
        activeDays: count,
        isCurrent: rm.ym === currentYM
      };
    });
    // Fallback highlight first peak if currentYM outside range
    if (!rangeData.some((r) => r.isCurrent) && rangeData.length > 0) {
      rangeData[0].isCurrent = true;
    }

    return {
      points,
      level,
      pointsToNext,
      levelPct,
      currentStreak,
      longestStreak,
      summits,
      totalTicks,
      activeDaysCount: activeDates.size,
      journalCount,
      goalsReached,
      resetsCompleted,
      milestones,
      milestonesUnlocked,
      rangeData
    };
  }

  // Helper to show a toast when gaining points or reaching summit
  function checkSummitToast(dateStr, wasSummitBefore) {
    const prog = getDayProgress(dateStr);
    if (!wasSummitBefore && prog.isSummit && window.Planner.App) {
      window.Planner.App.toast(window.Planner.I18n.t().toasts.summit);
      if (window.Planner.Mountain) window.Planner.Mountain.celebrateSummit();
    }
  }

  // Public Store Actions
  const Store = {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    toISODate,
    shiftISODate,
    ensureDay,
    getDayProgress,
    isDayActive,
    computeStats,

    setPage(page) {
      state.ui.activePage = page;
      notify(true);
    },

    setDate(dateStr) {
      state.ui.selectedDate = dateStr;
      state.ui.calendarMonth = dateStr.slice(0, 7);
      notify(true);
    },

    setThemeMode(mode) {
      state.profile.themeMode = mode;
      notify();
    },

    setCompanion(companionId) {
      state.profile.companion = companionId;
      notify();
    },

    updateProfile(patch) {
      state.profile = { ...state.profile, ...patch };
      notify();
    },

    setWordOfYear(word) {
      const clean = word.trim();
      if (!clean) return;
      if (state.profile.language === 'en') {
        state.profile.wordOfYearEn = clean;
      } else {
        state.profile.wordOfYear = clean;
      }
      notify();
    },

    getDisplayWordOfYear() {
      return state.profile.language === 'en'
        ? (state.profile.wordOfYearEn || 'up to you')
        : (state.profile.wordOfYear || 'Tentukan sendiri');
    },

    // Priority
    setPriority(dateStr, text) {
      const clean = text.trim();
      const day = ensureDay(dateStr);
      day.priority = clean ? { text: clean, done: false } : null;
      notify();
    },

    togglePriority(dateStr) {
      const day = ensureDay(dateStr);
      if (!day.priority) return;
      const wasSummit = getDayProgress(dateStr).isSummit;
      day.priority.done = !day.priority.done;
      if (day.priority.done && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(20, window.Planner.I18n.t().today.priorityTitle));
      }
      notify();
      checkSummitToast(dateStr, wasSummit);
    },

    // Habits
    addHabit(title) {
      const clean = title.trim();
      if (!clean) return;
      if (state.habits.some((h) => h.title === clean)) return;
      state.habits.push({
        id: uid(),
        title: clean,
        createdDate: state.ui.selectedDate
      });
      notify();
    },

    toggleHabit(dateStr, habitId) {
      const day = ensureDay(dateStr);
      const wasSummit = getDayProgress(dateStr).isSummit;
      day.habitChecks[habitId] = !day.habitChecks[habitId];
      if (day.habitChecks[habitId] && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(10, window.Planner.I18n.t().today.habitsTitle));
      }
      notify();
      checkSummitToast(dateStr, wasSummit);
    },

    deleteHabit(habitId) {
      state.habits = state.habits.filter((h) => h.id !== habitId);
      notify();
    },

    // To-dos
    addTodo(text, when) {
      const clean = text.trim();
      if (!clean) return;
      const baseDate = state.ui.selectedDate;
      if (when === 'today' || when === 'tomorrow') {
        const target = when === 'today' ? baseDate : shiftISODate(baseDate, 1);
        const day = ensureDay(target);
        day.todos.push({ id: uid(), text: clean, done: false });
      } else {
        state.backlogTodos.push({ id: uid(), text: clean, when, done: false });
      }
      notify();
    },

    toggleTodo(dateStr, todoId) {
      const day = ensureDay(dateStr);
      const item = day.todos.find((t) => t.id === todoId);
      if (!item) return;
      const wasSummit = getDayProgress(dateStr).isSummit;
      item.done = !item.done;
      if (item.done && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(10, window.Planner.I18n.t().today.todosTitle));
      }
      notify();
      checkSummitToast(dateStr, wasSummit);
    },

    deleteTodo(dateStr, todoId) {
      const day = ensureDay(dateStr);
      day.todos = day.todos.filter((t) => t.id !== todoId);
      notify();
    },

    // Events / Happening Today
    addEvent(dateStr, { title, time, kind }) {
      const clean = title.trim();
      if (!clean) return;
      const day = ensureDay(dateStr);
      const id = uid();
      day.events.push({ id, title: clean, time: time || '', kind: kind || 'event', done: kind === 'workout' });
      if (kind === 'workout') {
        state.workouts.unshift({ id: uid(), linkedEventId: id, title: clean, date: dateStr, duration: time || '' });
        if (window.Planner.App) {
          window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(15, window.Planner.I18n.t().health.title));
        }
      }
      notify();
    },

    toggleEvent(dateStr, eventId) {
      const day = ensureDay(dateStr);
      const ev = day.events.find((e) => e.id === eventId);
      if (!ev) return;
      const wasSummit = getDayProgress(dateStr).isSummit;
      ev.done = !ev.done;
      notify();
      checkSummitToast(dateStr, wasSummit);
    },

    deleteEvent(dateStr, eventId) {
      const day = ensureDay(dateStr);
      day.events = day.events.filter((e) => e.id !== eventId);
      state.workouts = state.workouts.filter((w) => w.linkedEventId !== eventId);
      notify();
    },

    // Daily Journal
    updateJournal(dateStr, patch) {
      const day = ensureDay(dateStr);
      day.journal = { ...day.journal, ...patch };
      persist();
      // lightweight update without tearing down textarea focus
      if (patch.mood !== undefined) notify();
    },

    // Daily Health Check-in
    updateDayHealth(dateStr, patch) {
      const day = ensureDay(dateStr);
      day.health = { ...day.health, ...patch };
      notify();
    },

    logWorkout(title, dateStr) {
      const target = dateStr || state.ui.selectedDate;
      const clean = title.trim();
      if (!clean) return;
      const evId = uid();
      const day = ensureDay(target);
      day.events.push({ id: evId, title: clean, time: '', kind: 'workout', done: true });
      state.workouts.unshift({ id: uid(), linkedEventId: evId, title: clean, date: target });
      if (window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(15, clean));
      }
      notify();
    },

    deleteWorkout(workoutId) {
      const w = state.workouts.find((x) => x.id === workoutId);
      state.workouts = state.workouts.filter((x) => x.id !== workoutId);
      if (w && w.linkedEventId && state.days[w.date]) {
        state.days[w.date].events = state.days[w.date].events.filter((e) => e.id !== w.linkedEventId);
      }
      notify();
    },

    // Wins
    addWin(text) {
      const clean = text.trim();
      if (!clean) return;
      state.wins.unshift({ id: uid(), text: clean, date: state.ui.selectedDate });
      notify();
    },

    deleteWin(winId) {
      state.wins = state.wins.filter((w) => w.id !== winId);
      notify();
    },

    // Goals
    addGoal({ title, why, category }) {
      const clean = title.trim();
      if (!clean) return;
      state.goals.unshift({
        id: uid(),
        title: clean,
        why: (why || '').trim(),
        category: category || '',
        steps: [],
        reached: false
      });
      notify();
    },

    addGoalStep(goalId, stepText) {
      const g = state.goals.find((x) => x.id === goalId);
      const clean = stepText.trim();
      if (!g || !clean) return;
      g.steps.push({ id: uid(), text: clean, done: false });
      notify();
    },

    toggleGoalStep(goalId, stepId) {
      const g = state.goals.find((x) => x.id === goalId);
      if (!g) return;
      const st = g.steps.find((s) => s.id === stepId);
      if (!st) return;
      st.done = !st.done;
      if (st.done && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(15, g.title));
      }
      notify();
    },

    toggleGoalReached(goalId) {
      const g = state.goals.find((x) => x.id === goalId);
      if (!g) return;
      g.reached = !g.reached;
      if (g.reached && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(100, g.title));
      }
      notify();
    },

    deleteGoal(goalId) {
      state.goals = state.goals.filter((x) => x.id !== goalId);
      notify();
    },

    // Content Kanban
    addContentCard({ title, platform, notes, status }) {
      const clean = title.trim();
      if (!clean) return;
      state.contentCards.unshift({
        id: uid(),
        title: clean,
        platform: platform || '',
        notes: (notes || '').trim(),
        status: status || 'idea',
        createdAt: state.ui.selectedDate
      });
      notify();
    },

    moveContentCard(cardId, nextStatus) {
      const c = state.contentCards.find((x) => x.id === cardId);
      if (!c) return;
      const prev = c.status;
      c.status = nextStatus;
      if (prev !== 'posted' && nextStatus === 'posted' && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(25, c.title));
      }
      notify();
    },

    deleteContentCard(cardId) {
      state.contentCards = state.contentCards.filter((x) => x.id !== cardId);
      notify();
    },

    // Money
    addMoneyEntry({ type, amount, category, note, date }) {
      const num = parseFloat(amount);
      if (isNaN(num) || num <= 0) return;
      state.moneyEntries.unshift({
        id: uid(),
        type: type === 'income' ? 'income' : 'expense',
        amount: num,
        category: category || '',
        note: (note || '').trim(),
        date: date || state.ui.selectedDate
      });
      notify();
    },

    deleteMoneyEntry(id) {
      state.moneyEntries = state.moneyEntries.filter((x) => x.id !== id);
      notify();
    },

    // Monthly Reset
    setResetMonth(ym) {
      state.ui.resetMonth = ym;
      notify(true);
    },

    updateResetField(ym, field, val) {
      if (!state.resets[ym]) state.resets[ym] = { completed: false };
      state.resets[ym][field] = val;
      persist();
    },

    toggleResetComplete(ym) {
      if (!state.resets[ym]) state.resets[ym] = { completed: false };
      state.resets[ym].completed = !state.resets[ym].completed;
      if (state.resets[ym].completed && window.Planner.App) {
        window.Planner.App.toast(window.Planner.I18n.t().toasts.pts(50, window.Planner.I18n.t().reset.title));
      }
      notify();
    },

    // Quarters
    updateQuarter(idx, val) {
      state.quarters[idx] = val;
      persist();
    },

    // Vision Board
    addVisionTile(tile) {
      state.visionTiles.unshift({ id: uid(), ...tile });
      notify();
    },

    deleteVisionTile(id) {
      state.visionTiles = state.visionTiles.filter((x) => x.id !== id);
      notify();
    },

    // Export / Import / Reset
    exportJSON() {
      return JSON.stringify(state, null, 2);
    },

    importJSON(raw) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
        throw new Error('Invalid');
      }
      const base = createDefaultState();
      state = {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...parsed.profile },
        ui: { ...base.ui, ...(parsed.ui || {}) }
      };
      notify();
    },

    resetAll() {
      state = createDefaultState();
      notify();
    }
  };

  window.Planner.Store = Store;
})();
