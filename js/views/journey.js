/* ============================================================
   JOURNEY View
   Exact recreation of Level ring, How points work table,
   13-peak Your 2027 range SVG, 12 Milestones grid & Wins log
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  function renderRangeSVG(rangeData, lang) {
    const W = 860;
    const baseY = 124;
    const stepX = W / rangeData.length;

    const peaks = rangeData.map((rm, idx) => {
      const cx = (idx + 0.5) * stepX;
      const halfW = stepX * 0.62;
      // Peak height grows cleanly with activeDays (min 34px, up to 96px)
      const baseH = rm.isCurrent ? 44 : 34;
      const h = Math.min(96, baseH + rm.activeDays * 3.2);
      const topY = baseY - h;

      const litFill = rm.isCurrent ? '#df87b9' : 'rgba(222, 186, 214, 0.56)';
      const shadeFill = rm.isCurrent ? '#c25d95' : 'rgba(198, 162, 198, 0.45)';
      const label = lang === 'en' ? rm.labelEn : rm.labelZh;

      const flag = rm.isCurrent ? `
        <g transform="translate(${cx.toFixed(1)}, ${topY.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="-26" stroke="#854569" stroke-width="1.8" stroke-linecap="round" />
          <polygon points="0.8,-25.5 18,-19.5 0.8,-13.5" fill="var(--flag-crimson)" />
        </g>
      ` : '';

      return `
        <g class="range-peak">
          <title>${label}: ${rm.activeDays} active day(s)</title>
          <polygon points="${(cx - halfW).toFixed(1)},${baseY} ${cx.toFixed(1)},${topY.toFixed(1)} ${(cx + halfW).toFixed(1)},${baseY}" fill="${litFill}" />
          <polygon points="${cx.toFixed(1)},${topY.toFixed(1)} ${(cx + halfW).toFixed(1)},${baseY} ${(cx + halfW * 0.08).toFixed(1)},${baseY}" fill="${shadeFill}" />
          ${flag}
          <text
            x="${cx.toFixed(1)}"
            y="${baseY + 22}"
            text-anchor="middle"
            font-family="Plus Jakarta Sans, sans-serif"
            font-size="12"
            font-weight="${rm.isCurrent ? '700' : '500'}"
            fill="currentColor"
            opacity="${rm.isCurrent ? '0.95' : '0.68'}"
          >${label}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="range-svg" viewBox="0 0 ${W} 156" preserveAspectRatio="xMidYMid meet">
        ${peaks}
        <line x1="6" y1="${baseY}" x2="${W - 6}" y2="${baseY}" stroke="currentColor" stroke-opacity="0.34" stroke-width="1.4" stroke-linecap="round" />
      </svg>
    `;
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

    const circ = 2 * Math.PI * 35;
    const dashOffset = circ * (1 - stats.levelPct / 100);

    container.innerHTML = `
      <div class="page-view journey-view">
        <header class="page-header">
          <div>
            <h1 class="page-title">${esc(T.journey.title)}</h1>
            <p class="page-subtitle">${esc(T.journey.sub)}</p>
          </div>
          <div class="page-header-right">
            ${renderStatusPills(stats, T)}
          </div>
        </header>

        <section class="stack-16">
          <!-- Level Card + How Points Work -->
          <div class="grid-2">
            <div class="glass-card">
              <div class="level-card-inner">
                <div class="level-badge-ring">
                  <svg viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="35" fill="rgba(255,255,255,0.42)" stroke="rgba(120,125,107,0.18)" stroke-width="3.5" />
                    <circle cx="40" cy="40" r="35" fill="none" stroke="var(--accent-dark)" stroke-width="3.5" stroke-linecap="round"
                      stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" />
                  </svg>
                  <div class="level-badge-num">${stats.level}</div>
                </div>
                <div>
                  <div class="level-heading">${esc(T.journey.levelTitle(stats.level))}</div>
                  <div class="level-next">${esc(T.journey.pointsToNext(stats.pointsToNext, stats.level + 1))}</div>
                  <div class="level-stats-row">
                    <span><strong>${stats.currentStreak}</strong> ${esc(T.journey.dayStreak)}</span>
                    <span><strong>${stats.longestStreak}</strong> ${esc(T.journey.longest)}</span>
                    <span><strong>${stats.summits}</strong> ${esc(T.journey.summits)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="glass-card">
              <div class="card-title">${esc(T.journey.howPointsWork)}</div>
              <div class="points-ledger">
                ${T.journey.rules.map(([label, pts]) => `
                  <div class="points-ledger-row">
                    <span>${esc(label)}</span>
                    <strong>${pts}</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Your 2027 Range (13-peak mountain chart) -->
          <div class="glass-card">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div class="card-title">${esc(T.journey.yourRange(state.profile.year))}</div>
              <div class="card-subtitle" style="margin-top:0;">${esc(T.journey.rangeSub)}</div>
            </div>
            <div class="range-svg-wrap">
              ${renderRangeSVG(stats.rangeData, lang)}
            </div>
          </div>

          <!-- 12 Milestones Grid -->
          <div class="glass-card">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
              <div class="card-title">${esc(T.journey.milestones)}</div>
              <div class="card-subtitle" style="margin-top:0;">${esc(T.journey.ofCount(stats.milestonesUnlocked, stats.milestones.length))}</div>
            </div>
            <div class="milestones-grid">
              ${stats.milestones.map((m) => `
                <div class="milestone-item ${m.unlocked ? 'unlocked' : ''}">
                  ${Icons.renderMilestoneFlag(m.unlocked)}
                  <div>
                    <div class="milestone-title">${esc(T.journey.milestoneNames[m.id] || m.id)}</div>
                    <div class="milestone-progress">${esc(T.journey.ofCount(m.current.toLocaleString(), m.target.toLocaleString()))}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Wins Card -->
          <div class="glass-card">
            <div class="card-title">${esc(T.journey.winsTitle)}</div>
            <form class="inline-form" id="win-add-form">
              <input class="glass-input" id="win-input" type="text" placeholder="${esc(T.journey.winsPlaceholder)}" />
              <button class="btn-dark" type="submit">${esc(T.today.add)}</button>
            </form>
            <div class="card-subtitle" style="margin-top: 10px;">${esc(T.journey.winsSub)}</div>

            ${state.wins.length > 0 ? `
              <div class="stack-16" style="gap: 8px; margin-top: 14px;">
                ${state.wins.map((w) => `
                  <div class="check-row">
                    <span style="font-size:15px;">✦</span>
                    <span class="check-label">${esc(w.text)}</span>
                    <span class="card-subtitle" style="margin:0;font-size:12px;">${esc(w.date)}</span>
                    <button class="btn-icon danger" data-del-win="${esc(w.id)}" aria-label="Delete win">${Icons.get('trash')}</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#win-add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#win-input');
      if (inp.value.trim()) Store.addWin(inp.value);
    });
    container.querySelectorAll('[data-del-win]').forEach((btn) => {
      btn.addEventListener('click', () => Store.deleteWin(btn.dataset.delWin));
    });
  }

  window.Planner.Views = window.Planner.Views || {};
  window.Planner.Views.journey = { render };
})();
