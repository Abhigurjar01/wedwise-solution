/* =============================================
   WedWise Solution — calculator.js
   Wedding Budget Calculator UI Logic
   ============================================= */

'use strict';

/* ══════════════════════════════════════════════
   CONFIGURATION
   ══════════════════════════════════════════════ */
const BUDGET_CATEGORIES = [
  {
    key:     'venue',
    label:   'Venue',
    emoji:   '🏛️',
    slider:  'venueSlider',
    valEl:   'venueVal',
    default: 30,
    min: 10, max: 50,
    tip: 'Book at least 6 months in advance for best rates.',
  },
  {
    key:     'catering',
    label:   'Catering',
    emoji:   '🍽️',
    slider:  'cateringSlider',
    valEl:   'cateringVal',
    default: 25,
    min: 10, max: 45,
    tip: 'Opt for a buffet to serve more guests economically.',
  },
  {
    key:     'decoration',
    label:   'Decoration',
    emoji:   '🌸',
    slider:  'decorSlider',
    valEl:   'decorVal',
    default: 15,
    min: 5, max: 30,
    tip: 'Seasonal flowers can cut floral costs by up to 40%.',
  },
  {
    key:     'photography',
    label:   'Photography',
    emoji:   '📸',
    slider:  'photoSlider',
    valEl:   'photoVal',
    default: 10,
    min: 5, max: 20,
    tip: 'Book early — good photographers fill up fast.',
  },
  {
    key:     'makeup',
    label:   'Makeup & Styling',
    emoji:   '💄',
    slider:  'makeupSlider',
    valEl:   'makeupVal',
    default: 5,
    min: 2, max: 15,
    tip: 'Include a trial session to ensure you love the look.',
  },
];

const MISC_PCT   = 0.05; // fixed 5% misc
const MAX_ALLOC  = 85;   // max allocatable before misc

const STYLE_MULTIPLIERS = {
  budget:   0.78,
  standard: 1.00,
  luxury:   1.35,
};

/* ══════════════════════════════════════════════
   STATE
   ══════════════════════════════════════════════ */
let _calculatorState = {
  totalBudget:  0,
  guestCount:   0,
  style:        'standard',
  venueType:    'banquet',
  percentages:  {},
  result:       null,
};

/* ══════════════════════════════════════════════
   1. ENTRY POINT
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page !== 'calculator.html') return;

  initSliders();
  initBudgetInput();
  initStyleSelect();
  bindCalculateBtn();
  bindResetBtn();
  restoreFromSession();
});

/* ══════════════════════════════════════════════
   2. INIT SLIDERS
   ══════════════════════════════════════════════ */
function initSliders() {
  BUDGET_CATEGORIES.forEach(cat => {
    const slider = document.getElementById(cat.slider);
    const valEl  = document.getElementById(cat.valEl);
    if (!slider || !valEl) return;

    // Set default
    slider.value        = cat.default;
    valEl.textContent   = `${cat.default}%`;
    _calculatorState.percentages[cat.key] = cat.default;

    slider.addEventListener('input', () => {
      const val = parseInt(slider.value);
      valEl.textContent = `${val}%`;
      _calculatorState.percentages[cat.key] = val;
      checkAllocationBalance();
      // Live recalculate if result already shown
      if (_calculatorState.result) debounceCalculate();
    });
  });
}

/* ══════════════════════════════════════════════
   3. BUDGET INPUT — live display
   ══════════════════════════════════════════════ */
function initBudgetInput() {
  const input   = document.getElementById('totalBudget');
  const display = document.getElementById('budgetDisplay');
  if (!input) return;

  input.addEventListener('input', () => {
    const val = parseInt(input.value);
    _calculatorState.totalBudget = val || 0;

    if (display) {
      display.textContent = val >= 1000
        ? `= ${formatCurrency(val)}`
        : '';
    }
    if (_calculatorState.result) debounceCalculate();
  });
}

/* ══════════════════════════════════════════════
   4. STYLE SELECT
   ══════════════════════════════════════════════ */
function initStyleSelect() {
  const sel = document.getElementById('weddingStyle');
  if (!sel) return;

  sel.addEventListener('change', () => {
    _calculatorState.style = sel.value;
    if (_calculatorState.result) debounceCalculate();
  });

  const venueType = document.getElementById('venueType');
  if (venueType) {
    venueType.addEventListener('change', () => {
      _calculatorState.venueType = venueType.value;
    });
  }
}

/* ══════════════════════════════════════════════
   5. ALLOCATION BALANCE CHECK
   ══════════════════════════════════════════════ */
function checkAllocationBalance() {
  const total = Object.values(_calculatorState.percentages)
    .reduce((s, v) => s + v, 0);

  const warning = document.getElementById('allocationWarning');
  if (warning) {
    if (total > MAX_ALLOC) {
      warning.style.display = 'block';
      warning.textContent   =
        `⚠️ Total allocation is ${total}% (exceeds ${MAX_ALLOC}%). Buffer will be reduced.`;
    } else {
      warning.style.display = 'none';
    }
  }

  // Highlight sliders red if over
  BUDGET_CATEGORIES.forEach(cat => {
    const slider = document.getElementById(cat.slider);
    if (slider) slider.style.accentColor = total > MAX_ALLOC ? '#c62828' : 'var(--primary)';
  });

  return total;
}

/* ══════════════════════════════════════════════
   6. CALCULATE (main logic)
   ══════════════════════════════════════════════ */
function calculateBudget() {
  // Gather inputs
  const totalBudget = parseInt(document.getElementById('totalBudget')?.value) || 0;
  const guestCount  = parseInt(document.getElementById('guestCount')?.value)  || 0;
  const style       = document.getElementById('weddingStyle')?.value || 'standard';

  // Validate
  let valid = true;
  if (!totalBudget || totalBudget < 50000) {
    markInvalid('totalBudget', 'budgetError');
    valid = false;
  } else {
    markValid('totalBudget', 'budgetError');
  }
  if (!guestCount || guestCount < 50) {
    markInvalid('guestCount', 'guestError');
    valid = false;
  } else {
    markValid('guestCount', 'guestError');
  }
  if (!valid) {
    shakeCalculatorForm();
    return;
  }

  const styleMult = STYLE_MULTIPLIERS[style] || 1;

  // Calculate amounts per category
  const amounts = {};
  BUDGET_CATEGORIES.forEach(cat => {
    const pct = (_calculatorState.percentages[cat.key] || cat.default) / 100;
    // Venue and decoration are most affected by style
    const mult = ['venue','decoration'].includes(cat.key) ? styleMult : 1;
    amounts[cat.key] = Math.round(totalBudget * pct * mult);
  });

  const miscAmount     = Math.round(totalBudget * MISC_PCT);
  const totalAllocated = Object.values(amounts).reduce((s, v) => s + v, 0) + miscAmount;
  const remaining      = Math.max(0, totalBudget - totalAllocated);
  const spentPct       = Math.min(100, Math.round((totalAllocated / totalBudget) * 100));
  const perPlate       = guestCount > 0 ? Math.round(amounts.catering / guestCount) : 0;

  // Save result to state
  _calculatorState.result = {
    totalBudget, guestCount, style, amounts,
    miscAmount, totalAllocated, remaining, spentPct, perPlate,
  };
  saveToSession();

  // Render
  renderResult(_calculatorState.result);
}

/* ══════════════════════════════════════════════
   7. RENDER RESULT PANEL
   ══════════════════════════════════════════════ */
function renderResult(r) {
  const card = document.getElementById('resultCard');
  if (!card) return;

  const remainingColor = r.remaining > r.totalBudget * 0.15
    ? 'white'
    : r.remaining > 0 ? '#ffd580' : '#ff8a80';

  card.innerHTML = `
    <h2 style="color:white;margin-bottom:8px">Budget Breakdown</h2>
    <div style="font-size:var(--text-xs);opacity:0.75;margin-bottom:var(--space-6);letter-spacing:0.5px">
      TOTAL: ${formatCurrency(r.totalBudget)} &nbsp;·&nbsp;
      ${r.guestCount} GUESTS &nbsp;·&nbsp;
      ${r.style.charAt(0).toUpperCase() + r.style.slice(1)} Style
    </div>

    ${BUDGET_CATEGORIES.map(cat => `
      <div class="budget-item">
        <div class="budget-item-label">
          <div class="budget-item-icon">${cat.emoji}</div>
          <span>${cat.label}</span>
          ${cat.key === 'catering' && r.perPlate
            ? `<span style="opacity:0.6;font-size:var(--text-xs)">
                (~${formatCurrency(r.perPlate)}/plate)
               </span>`
            : ''}
        </div>
        <div class="budget-item-amount">${formatCurrency(r.amounts[cat.key])}</div>
      </div>`).join('')}

    <div class="budget-item">
      <div class="budget-item-label">
        <div class="budget-item-icon">🎁</div>
        <span>Miscellaneous</span>
      </div>
      <div class="budget-item-amount">${formatCurrency(r.miscAmount)}</div>
    </div>

    <div class="budget-bar-container">
      <div class="budget-bar-label">
        <span>Budget utilised (${r.spentPct}%)</span>
        <span>${formatCurrency(r.totalAllocated)} of ${formatCurrency(r.totalBudget)}</span>
      </div>
      <div class="budget-bar-track">
        <div class="budget-bar-fill" id="budgetBarFill" style="width:0%"></div>
      </div>
    </div>

    <div class="budget-remaining">
      <div>
        <div class="budget-remaining-label">
          ${r.remaining > 0 ? '💚 Remaining Buffer' : '⚠️ Over Budget!'}
        </div>
        <div style="font-size:var(--text-xs);opacity:0.7;margin-top:2px">
          ${r.remaining > 0
            ? 'For contingencies & last-minute items'
            : 'Consider reducing some allocations'}
        </div>
      </div>
      <div class="budget-remaining-amount" style="color:${remainingColor}">
        ${r.remaining > 0 ? formatCurrency(r.remaining) : '— Over —'}
      </div>
    </div>

    ${renderDonutChart(r)}

    <div style="margin-top:var(--space-6);display:flex;flex-direction:column;gap:10px">
      <a href="vendors.html" class="btn btn-gold" style="justify-content:center">
        Find Vendors Within Budget →
      </a>
      <button class="btn btn-ghost btn-sm" onclick="downloadBudgetPDF()"
              style="justify-content:center">
        📄 Download Budget Plan
      </button>
    </div>`;

  // Animate bar
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const fill = document.getElementById('budgetBarFill');
      if (fill) fill.style.width = `${r.spentPct}%`;
    });
  });

  // Toast
  if (typeof showToast === 'function') {
    showToast('Budget calculated! 🎉', 'success');
  }
}

/* ══════════════════════════════════════════════
   8. MINI DONUT CHART (pure SVG)
   ══════════════════════════════════════════════ */
function renderDonutChart(r) {
  const segments = [
    ...BUDGET_CATEGORIES.map(c => ({
      label: c.label,
      value: r.amounts[c.key],
      emoji: c.emoji,
      color: getCategoryColor(c.key),
    })),
    { label: 'Miscellaneous', value: r.miscAmount, emoji: '🎁', color: '#9E9E9E' },
    { label: 'Remaining',     value: r.remaining,  emoji: '💚', color: 'rgba(255,255,255,0.25)' },
  ].filter(s => s.value > 0);

  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (!total) return '';

  // Build SVG arcs
  const cx = 80, cy = 80, r2 = 62, stroke = 24;
  let startAngle = -90;
  const paths = segments.map(seg => {
    const pct   = seg.value / total;
    const angle = pct * 360;
    const path  = describeArc(cx, cy, r2, startAngle, startAngle + angle - 0.5);
    startAngle += angle;
    return `<path d="${path}" fill="none" stroke="${seg.color}" stroke-width="${stroke}"
                  stroke-linecap="butt" opacity="0.9"/>`;
  }).join('');

  const legend = segments.slice(0, 5).map(seg => `
    <div style="display:flex;align-items:center;gap:6px;font-size:10px;opacity:0.85">
      <div style="width:8px;height:8px;border-radius:50%;background:${seg.color};flex-shrink:0"></div>
      <span>${seg.emoji} ${seg.label}</span>
    </div>`).join('');

  return `
    <div style="margin-top:var(--space-6);display:flex;align-items:center;gap:var(--space-4)">
      <svg width="160" height="160" viewBox="0 0 160 160" style="flex-shrink:0">
        ${paths}
        <text x="80" y="76" text-anchor="middle" fill="white"
              font-family="Playfair Display,serif" font-size="13" font-weight="700">
          ${r.spentPct}%
        </text>
        <text x="80" y="92" text-anchor="middle" fill="rgba(255,255,255,0.7)"
              font-family="Poppins,sans-serif" font-size="9">
          utilised
        </text>
      </svg>
      <div style="display:flex;flex-direction:column;gap:7px;flex:1">
        ${legend}
      </div>
    </div>`;
}

function getCategoryColor(key) {
  const map = {
    venue:       '#E8B4B8',
    catering:    '#C48A8A',
    decoration:  '#D4AF37',
    photography: '#8B7355',
    makeup:      '#F7E7CE',
  };
  return map[key] || '#9E9E9E';
}

// SVG arc helper
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}
function describeArc(cx, cy, r, startAngle, endAngle) {
  const s    = polarToCartesian(cx, cy, r, startAngle);
  const e    = polarToCartesian(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

/* ══════════════════════════════════════════════
   9. DOWNLOAD BUDGET AS TEXT (simple fallback)
   ══════════════════════════════════════════════ */
function downloadBudgetPDF() {
  const r = _calculatorState.result;
  if (!r) { showToast('Calculate a budget first!', 'warning'); return; }

  const lines = [
    'WedWise Solution — Wedding Budget Plan',
    '========================================',
    '',
    `Total Budget : ${formatCurrency(r.totalBudget)}`,
    `Guest Count  : ${r.guestCount}`,
    `Style        : ${r.style}`,
    '',
    'BREAKDOWN',
    '---------',
    ...BUDGET_CATEGORIES.map(c =>
      `${c.emoji} ${c.label.padEnd(20)} ${formatCurrency(r.amounts[c.key])}`
    ),
    `🎁 Miscellaneous          ${formatCurrency(r.miscAmount)}`,
    '',
    `Total Allocated : ${formatCurrency(r.totalAllocated)} (${r.spentPct}%)`,
    `Remaining Buffer: ${formatCurrency(r.remaining)}`,
    '',
    `Catering per plate : ${formatCurrency(r.perPlate)}`,
    '',
    '========================================',
    'Generated by WedWise Solution',
    `Date: ${new Date().toLocaleDateString('en-IN')}`,
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'WedWise-Budget-Plan.txt';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Budget plan downloaded!', 'success');
}

/* ══════════════════════════════════════════════
   10. RESET
   ══════════════════════════════════════════════ */
function resetCalculator() {
  // Reset inputs
  const inputs = ['totalBudget', 'guestCount'];
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  const display = document.getElementById('budgetDisplay');
  if (display) display.textContent = '';

  // Reset selects
  const style = document.getElementById('weddingStyle');
  if (style) style.value = 'standard';
  const venueType = document.getElementById('venueType');
  if (venueType) venueType.value = 'banquet';

  // Reset sliders
  BUDGET_CATEGORIES.forEach(cat => {
    const slider = document.getElementById(cat.slider);
    const valEl  = document.getElementById(cat.valEl);
    if (slider) slider.value = cat.default;
    if (valEl)  valEl.textContent = `${cat.default}%`;
    _calculatorState.percentages[cat.key] = cat.default;
  });

  // Reset allocation warning
  const warning = document.getElementById('allocationWarning');
  if (warning) warning.style.display = 'none';

  // Clear validation states
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('invalid');
  });

  // Reset result panel
  const card = document.getElementById('resultCard');
  if (card) {
    card.innerHTML = `
      <div class="placeholder-result">
        <div class="icon">💰</div>
        <h3>Your Budget Plan</h3>
        <p>Fill in your details and click Calculate to see your personalised wedding budget breakdown.</p>
      </div>`;
  }

  _calculatorState.result = null;
  sessionStorage.removeItem('ww_calculator');
  showToast('Calculator reset', 'info');
}

/* ══════════════════════════════════════════════
   11. BUTTON BINDINGS
   ══════════════════════════════════════════════ */
function bindCalculateBtn() {
  // Support both the old inline onclick and a direct binding
  const btn = document.querySelector('[onclick="calculateBudget()"]') ||
              document.getElementById('calculateBtn');

  // Also handle via event delegation
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[onclick]');
    if (!target) return;
    const fn = target.getAttribute('onclick');
    if (fn === 'calculateBudget()') {
      e.preventDefault();
      calculateBudget();
    }
  });
}

function bindResetBtn() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[onclick]');
    if (!target) return;
    const fn = target.getAttribute('onclick');
    if (fn === 'resetCalculator()') {
      e.preventDefault();
      resetCalculator();
    }
    if (fn === 'downloadBudgetPDF()') {
      e.preventDefault();
      downloadBudgetPDF();
    }
  });
}

/* ══════════════════════════════════════════════
   12. DEBOUNCE
   ══════════════════════════════════════════════ */
let _calcTimer;
function debounceCalculate() {
  clearTimeout(_calcTimer);
  _calcTimer = setTimeout(calculateBudget, 400);
}

/* ══════════════════════════════════════════════
   13. SESSION SAVE / RESTORE
   ══════════════════════════════════════════════ */
function saveToSession() {
  try {
    sessionStorage.setItem('ww_calculator', JSON.stringify({
      totalBudget: document.getElementById('totalBudget')?.value,
      guestCount:  document.getElementById('guestCount')?.value,
      style:       document.getElementById('weddingStyle')?.value,
      percentages: _calculatorState.percentages,
    }));
  } catch {}
}

function restoreFromSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('ww_calculator'));
    if (!saved) return;

    if (saved.totalBudget) {
      const el = document.getElementById('totalBudget');
      if (el) { el.value = saved.totalBudget; el.dispatchEvent(new Event('input')); }
    }
    if (saved.guestCount) {
      const el = document.getElementById('guestCount');
      if (el) el.value = saved.guestCount;
    }
    if (saved.style) {
      const el = document.getElementById('weddingStyle');
      if (el) el.value = saved.style;
    }
    if (saved.percentages) {
      BUDGET_CATEGORIES.forEach(cat => {
        if (saved.percentages[cat.key] != null) {
          const slider = document.getElementById(cat.slider);
          const valEl  = document.getElementById(cat.valEl);
          if (slider) slider.value = saved.percentages[cat.key];
          if (valEl)  valEl.textContent = `${saved.percentages[cat.key]}%`;
          _calculatorState.percentages[cat.key] = saved.percentages[cat.key];
        }
      });
    }

    // Auto-recalculate
    if (saved.totalBudget && saved.guestCount) {
      setTimeout(calculateBudget, 200);
    }
  } catch {}
}

/* ══════════════════════════════════════════════
   14. SHAKE ANIMATION
   ══════════════════════════════════════════════ */
function shakeCalculatorForm() {
  const form = document.querySelector('.calculator-form-card');
  if (!form) return;
  if (!document.getElementById('calcShakeStyle')) {
    const style = document.createElement('style');
    style.id = 'calcShakeStyle';
    style.textContent = `
      @keyframes calcShake {
        0%,100%{transform:translateX(0)}
        20%{transform:translateX(-6px)}
        40%{transform:translateX(6px)}
        60%{transform:translateX(-4px)}
        80%{transform:translateX(4px)}
      }`;
    document.head.appendChild(style);
  }
  form.style.animation = 'none';
  requestAnimationFrame(() => {
    form.style.animation = 'calcShake 0.4s ease';
    form.addEventListener('animationend', () => { form.style.animation = ''; }, { once: true });
  });
}

/* Expose for inline onclick */
window.calculateBudget   = calculateBudget;
window.resetCalculator   = resetCalculator;
window.downloadBudgetPDF = downloadBudgetPDF;
