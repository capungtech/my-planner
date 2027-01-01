/* ============================================================
   Minimalist Stroke Icons & Dot-Matrix Year Logo Renderer
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  const SVG_ATTR = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

  const icons = {
    today: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>`,
    journey: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><circle cx="6" cy="19" r="2.2"/><path d="M8.5 19h5.8a2.7 2.7 0 0 0 0-5.4H10a2.7 2.7 0 0 1 0-5.4h6.5"/><circle cx="18" cy="5.5" r="2.2"/></svg>`,
    goals: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M5 21V4"/><path d="M5 5h12l-2.6 4L17 13H5"/></svg>`,
    content: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><rect x="3" y="4.5" width="18" height="15" rx="3"/><polygon points="10,9.2 15.5,12 10,14.8" fill="currentColor" stroke="none"/></svg>`,
    health: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M19.5 12.6L12 20l-7.5-7.4A5 5 0 0 1 12 6.2a5 5 0 0 1 7.5 6.4Z"/><path d="M8 12h2l1.2-2.2L13 14l1.2-2H16"/></svg>`,
    reset: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>`,
    year: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><rect x="4" y="4" width="4" height="4" rx="1"/><rect x="10" y="4" width="4" height="4" rx="1"/><rect x="16" y="4" width="4" height="4" rx="1"/><rect x="4" y="10" width="4" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="16" y="10" width="4" height="4" rx="1"/><rect x="4" y="16" width="4" height="4" rx="1"/><rect x="10" y="16" width="4" height="4" rx="1"/><rect x="16" y="16" width="4" height="4" rx="1"/></svg>`,
    vision: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.5"/><path d="M20.5 15.5l-4.5-4.5-5 5-2.5-2.5L4 18"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>`,
    pencil: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M16.5 4.5l3 3L8 19l-4 1 1-4L16.5 4.5z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M12 5v14M5 12h14"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/></svg>`,
    chevLeft: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><polyline points="15 18 9 12 15 6"/></svg>`,
    chevRight: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><polyline points="9 18 15 12 9 6"/></svg>`,
    dawn: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M12 3v3M5.6 8.6l2.1 2.1M18.4 8.6l-2.1 2.1M3 16h18"/><path d="M7.5 16a4.5 4.5 0 0 1 9 0"/><path d="M6 20h12"/></svg>`,
    day: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,
    dusk: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M12 10V6M5.8 11.2l1.8 1.6M18.2 11.2l-1.8 1.6M3 17h18"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/><path d="M7 20.5h10"/></svg>`,
    night: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" ${SVG_ATTR}><path d="M19 12H5M11 18l-6-6 6-6"/></svg>`
  };

  // Crisp 5x7 dot-matrix glyphs for the signature "2027" sidebar header
  const DOT_DIGITS = {
    '0': [
      '01110',
      '10001',
      '10001',
      '10001',
      '10001',
      '10001',
      '01110'
    ],
    '1': [
      '00100',
      '01100',
      '00100',
      '00100',
      '00100',
      '00100',
      '01110'
    ],
    '2': [
      '01110',
      '10001',
      '00001',
      '00110',
      '01000',
      '10000',
      '11111'
    ],
    '3': [
      '01110',
      '10001',
      '00001',
      '00110',
      '00001',
      '10001',
      '01110'
    ],
    '4': [
      '00010',
      '00110',
      '01010',
      '10010',
      '11111',
      '00010',
      '00010'
    ],
    '5': [
      '11111',
      '10000',
      '11110',
      '00001',
      '00001',
      '10001',
      '01110'
    ],
    '6': [
      '01110',
      '10000',
      '11110',
      '10001',
      '10001',
      '10001',
      '01110'
    ],
    '7': [
      '11111',
      '00001',
      '00010',
      '00100',
      '01000',
      '01000',
      '01000'
    ],
    '8': [
      '01110',
      '10001',
      '10001',
      '01110',
      '10001',
      '10001',
      '01110'
    ],
    '9': [
      '01110',
      '10001',
      '10001',
      '01111',
      '00001',
      '00010',
      '01100'
    ]
  };

  function renderDotMatrixYear(yearStr, scale = 1) {
    const chars = String(yearStr || '2027').split('');
    const step = 3.6 * scale;
    const r = 1.05 * scale;
    const digitGap = 6.2 * scale;
    const digitWidth = 5 * step;
    const totalW = chars.length * digitWidth + (chars.length - 1) * digitGap;
    const totalH = 7 * step;
    let circles = '';

    chars.forEach((ch, idx) => {
      const grid = DOT_DIGITS[ch] || DOT_DIGITS['0'];
      const offsetX = idx * (digitWidth + digitGap);
      for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
          if (grid[row][col] === '1') {
            const cx = (offsetX + col * step + r).toFixed(2);
            const cy = (row * step + r).toFixed(2);
            circles += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="currentColor" />`;
          }
        }
      }
    });

    return `<svg width="${Math.ceil(totalW)}" height="${Math.ceil(totalH)}" viewBox="0 0 ${totalW.toFixed(1)} ${totalH.toFixed(1)}" aria-label="${yearStr}">${circles}</svg>`;
  }

  function renderMilestoneFlag(unlocked) {
    const flagFill = unlocked ? 'var(--flag-crimson)' : 'rgba(255, 250, 253, 0.92)';
    const poleStroke = unlocked ? 'var(--accent-dark)' : 'rgba(139, 114, 134, 0.62)';
    return `
      <svg class="milestone-flag-svg" viewBox="0 0 20 24" fill="none">
        <line x1="3.5" y1="2.5" x2="3.5" y2="22" stroke="${poleStroke}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M4.2 3.2 L17.5 6.8 L4.2 11.2 Z" fill="${flagFill}" stroke="${poleStroke}" stroke-width="0.7" stroke-linejoin="round"/>
      </svg>
    `;
  }

  window.Planner.Icons = {
    get: (name) => icons[name] || '',
    renderDotMatrixYear,
    renderMilestoneFlag
  };
})();
