/* =============================================
   WedWise Solution — booking.js
   Booking Page UI Logic & Firestore Integration
   ============================================= */

'use strict';

/* ══════════════════════════════════════════════
   STATE
   ══════════════════════════════════════════════ */
let _bookingVendor = null;
let _bookingUser   = null;

/* ══════════════════════════════════════════════
   1. ENTRY POINT
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page !== 'booking.html') return;

  // Set minimum date (tomorrow)
  initDateConstraints();

  // Require login
  if (typeof auth === 'undefined') return;
  auth.onAuthStateChanged(user => {
    if (!user) {
      window.location.href =
        `login.html?redirect=${encodeURIComponent(location.href)}`;
      return;
    }
    _bookingUser = user;

    // Resolve vendor from URL
    const params   = new URLSearchParams(location.search);
    const vendorId = params.get('vendorId');
    _bookingVendor = resolveVendor(vendorId);

    if (!_bookingVendor) {
      window.location.href = 'vendors.html';
      return;
    }

    // Render
    renderBookingSummary(_bookingVendor);
    prefillUserDetails(user);
    initLiveSummary();
    initFormValidation();
    bindSubmit();
  });
});

/* ══════════════════════════════════════════════
   2. RESOLVE VENDOR (from global VENDORS array)
   ══════════════════════════════════════════════ */
function resolveVendor(vendorId) {
  if (!vendorId) return null;
  if (typeof VENDORS !== 'undefined') {
    return VENDORS.find(v => v.id === vendorId) || null;
  }
  return null;
}

/* ══════════════════════════════════════════════
   3. DATE CONSTRAINTS
   ══════════════════════════════════════════════ */
function initDateConstraints() {
  const dateInput = document.getElementById('eventDate');
  if (!dateInput) return;

  // Min: tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = tomorrow.toISOString().split('T')[0];

  // Max: 3 years from now
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() + 3);
  dateInput.max = maxDate.toISOString().split('T')[0];
}

/* ══════════════════════════════════════════════
   4. RENDER BOOKING SUMMARY CARD
   ══════════════════════════════════════════════ */
function renderBookingSummary(vendor) {
  const container = document.getElementById('bookingSummary');
  if (!container) return;

  const categoryEmojis = {
    Venues:          '🏛️',
    Photographers:   '📸',
    Caterers:        '🍽️',
    Decorators:      '🌸',
    'Makeup Artists':'💄',
    Hotels:          '🏨',
  };
  const emoji = vendor.emoji || categoryEmojis[vendor.category] || '💍';

  container.innerHTML = `
    <div class="booking-summary-vendor-img">
      <span style="font-size:64px" aria-hidden="true">${emoji}</span>
    </div>

    <div class="booking-summary-title">${escapeHtml(vendor.name)}</div>
    <div style="display:flex;align-items:center;gap:8px;color:var(--muted);font-size:var(--text-sm);margin-bottom:4px">
      📍 ${escapeHtml(vendor.location)}
    </div>
    <div style="display:flex;align-items:center;gap:8px;color:var(--gold-dark);font-size:var(--text-sm);margin-bottom:var(--space-4)">
      ⭐ ${vendor.rating} &nbsp;·&nbsp;
      <span class="badge badge-champagne">${vendor.category}</span>
    </div>

    <div class="booking-summary-lines">
      <div class="summary-line">
        <span>Starting price</span>
        <span style="color:var(--primary);font-weight:600">${escapeHtml(vendor.priceLabel)}</span>
      </div>
      <div class="summary-line" id="summaryDate">
        <span>Event date</span>
        <span style="color:var(--muted-light)">Not selected</span>
      </div>
      <div class="summary-line" id="summaryGuests">
        <span>Guest count</span>
        <span style="color:var(--muted-light)">Not entered</span>
      </div>
      <div class="summary-line" id="summaryService">
        <span>Service type</span>
        <span style="color:var(--muted-light)">Not selected</span>
      </div>
      <div class="summary-line">
        <span style="font-weight:600;color:var(--primary)">Status</span>
        <span class="badge badge-green">✅ Available</span>
      </div>
    </div>

    <div style="margin-top:var(--space-5);background:var(--champagne);border-radius:var(--radius-md);
                padding:var(--space-4);font-size:var(--text-xs);color:var(--charcoal);line-height:1.6">
      🔒 <strong>Secure booking.</strong> Free cancellation within 48 hours.
      Final pricing confirmed after vendor contact.
    </div>`;
}

/* ══════════════════════════════════════════════
   5. PREFILL USER DETAILS
   ══════════════════════════════════════════════ */
async function prefillUserDetails(user) {
  // Set email from auth
  const emailEl = document.getElementById('email');
  if (emailEl && user.email) emailEl.value = user.email;

  // Set display name
  const nameEl = document.getElementById('fullName');
  if (nameEl && user.displayName) nameEl.value = user.displayName;

  // Try to get phone from Firestore
  try {
    if (typeof db !== 'undefined') {
      const doc = await db.collection('users').doc(user.uid).get();
      if (doc.exists) {
        const data = doc.data();
        const phoneEl = document.getElementById('phone');
        if (phoneEl && data.phone) phoneEl.value = data.phone;
      }
    }
  } catch (err) {
    // Silently fail — phone is optional prefill
  }
}

/* ══════════════════════════════════════════════
   6. LIVE SUMMARY UPDATES
   ══════════════════════════════════════════════ */
function initLiveSummary() {
  const fields = [
    { id: 'eventDate',   summaryId: 'summaryDate',    transform: v => formatDate(v) },
    { id: 'guestCount',  summaryId: 'summaryGuests',  transform: v => `${v} guests` },
    { id: 'serviceType', summaryId: 'summaryService', transform: v => v },
  ];

  fields.forEach(({ id, summaryId, transform }) => {
    const input   = document.getElementById(id);
    const summary = document.getElementById(summaryId);
    if (!input || !summary) return;

    const update = () => {
      const val     = input.value.trim();
      const valSpan = summary.querySelector('span:last-child');
      if (!valSpan) return;
      if (val) {
        valSpan.textContent = transform(val);
        valSpan.style.color = 'var(--charcoal)';
        valSpan.style.fontWeight = '500';
      } else {
        valSpan.textContent = 'Not selected';
        valSpan.style.color = 'var(--muted-light)';
        valSpan.style.fontWeight = '';
      }
    };

    input.addEventListener('change', update);
    input.addEventListener('input',  update);
  });
}

/* ══════════════════════════════════════════════
   7. FORM VALIDATION SETUP
   ══════════════════════════════════════════════ */
function initFormValidation() {
  // Real-time validation rules
  const rules = [
    {
      id: 'fullName', errorId: 'fullNameError',
      validate: v => v.trim().length >= 2,
    },
    {
      id: 'phone', errorId: 'phoneError',
      validate: v => isValidPhone(v),
    },
    {
      id: 'email', errorId: 'emailError',
      validate: v => isValidEmail(v),
    },
    {
      id: 'guestCount', errorId: 'guestCountError',
      validate: v => parseInt(v) >= 10,
    },
  ];

  rules.forEach(({ id, errorId, validate }) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => {
      if (input.value.trim()) {
        validate(input.value) ? markValid(id, errorId) : markInvalid(id, errorId);
      }
    });
  });

  // Phone: digits only
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  // Guest count: positive integer
  const guestInput = document.getElementById('guestCount');
  if (guestInput) {
    guestInput.addEventListener('input', () => {
      const val = parseInt(guestInput.value);
      if (val < 0) guestInput.value = '';
    });
  }
}

/* ══════════════════════════════════════════════
   8. FORM SUBMIT
   ══════════════════════════════════════════════ */
function bindSubmit() {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  form.addEventListener('submit', handleBookingSubmit);
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  if (!_bookingVendor || !_bookingUser) return;

  clearErrors(document.getElementById('bookingForm'));

  // Gather values
  const fullName    = document.getElementById('fullName')?.value.trim()    || '';
  const phone       = document.getElementById('phone')?.value.trim()       || '';
  const email       = document.getElementById('email')?.value.trim()       || '';
  const eventDate   = document.getElementById('eventDate')?.value          || '';
  const guestCount  = parseInt(document.getElementById('guestCount')?.value)  || 0;
  const serviceType = document.getElementById('serviceType')?.value        || '';
  const specialReqs = document.getElementById('specialRequests')?.value.trim() || '';

  // Validate
  let valid = true;
  const today = new Date(); today.setHours(0,0,0,0);

  if (fullName.length < 2)   { markInvalid('fullName',    'fullNameError');    valid = false; }
  if (!isValidPhone(phone))  { markInvalid('phone',       'phoneError');       valid = false; }
  if (!isValidEmail(email))  { markInvalid('email',       'emailError');       valid = false; }

  const selectedDate = eventDate ? new Date(eventDate + 'T00:00:00') : null;
  if (!selectedDate || selectedDate <= today) {
    markInvalid('eventDate', 'eventDateError');
    valid = false;
  }

  if (!guestCount || guestCount < 10) {
    markInvalid('guestCount', 'guestCountError');
    valid = false;
  }
  if (!serviceType) {
    markInvalid('serviceType', 'serviceTypeError');
    valid = false;
  }

  if (!valid) {
    shakeBookingForm();
    showAlertInBox('Please fill in all required fields correctly.', 'error');
    // Scroll to first error
    const firstError = document.querySelector('.form-control.invalid');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Submit
  const btn = document.getElementById('submitBtn');
  setButtonLoading(btn, 'Confirming booking…');

  try {
    const docRef = await db.collection('bookings').add({
      userId:          _bookingUser.uid,
      userName:        fullName,
      userEmail:       email,
      userPhone:       phone,
      vendorId:        _bookingVendor.id,
      vendorName:      _bookingVendor.name,
      vendorCategory:  _bookingVendor.category,
      vendorLocation:  _bookingVendor.location,
      vendorEmoji:     _bookingVendor.emoji || '💍',
      bookingDate:     eventDate,
      guestCount:      guestCount,
      serviceType:     serviceType,
      specialRequests: specialReqs,
      status:          'Confirmed',
      createdAt:       firebase.firestore.FieldValue.serverTimestamp(),
    });

    const shortId = docRef.id.slice(0, 8).toUpperCase();

    showAlertInBox(
      `🎉 Booking confirmed! Your booking ID is <strong>#${shortId}</strong>. Redirecting to dashboard…`,
      'success'
    );

    // Confetti effect
    triggerConfetti();

    // Advance the visual progress indicator to "Confirmation"
    advanceBookingStep();

    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 2600);

  } catch (err) {
    console.error('Booking submit error:', err);
    showAlertInBox(
      'Failed to confirm booking. Please try again or contact support.',
      'error'
    );
    resetButton(btn);
  }
}

/* ══════════════════════════════════════════════
   9. ALERT BOX HELPER
   ══════════════════════════════════════════════ */
function showAlertInBox(message, type) {
  const box = document.getElementById('alertBox');
  if (!box) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  box.innerHTML = `
    <div class="alert alert-${type}" role="alert">
      <span>${icons[type] || ''}</span>
      <span>${message}</span>
    </div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ══════════════════════════════════════════════
   10. SHAKE ANIMATION
   ══════════════════════════════════════════════ */
function shakeBookingForm() {
  const card = document.querySelector('.booking-form-card');
  if (!card) return;

  if (!document.getElementById('bookingShakeStyle')) {
    const s = document.createElement('style');
    s.id = 'bookingShakeStyle';
    s.textContent = `
      @keyframes bookingShake {
        0%,100%{transform:translateX(0)}
        20%{transform:translateX(-6px)}
        40%{transform:translateX(6px)}
        60%{transform:translateX(-4px)}
        80%{transform:translateX(4px)}
      }`;
    document.head.appendChild(s);
  }

  card.style.animation = 'none';
  requestAnimationFrame(() => {
    card.style.animation = 'bookingShake 0.4s ease';
    card.addEventListener('animationend', () => { card.style.animation = ''; }, { once: true });
  });
}

/* ══════════════════════════════════════════════
   11. CONFETTI CELEBRATION
   ══════════════════════════════════════════════ */
function triggerConfetti() {
  const emojis = ['🎊', '🎉', '💍', '🌸', '✨', '💐', '🥂', '❤️'];
  const colors = ['#8B1E3F','#D4AF37','#C48A8A','#F7E7CE','#E8B4B8'];

  // Inject style once
  if (!document.getElementById('confettiStyle')) {
    const s = document.createElement('style');
    s.id = 'confettiStyle';
    s.textContent = `
      .confetti-piece {
        position: fixed;
        top: -20px;
        font-size: 24px;
        z-index: 99999;
        pointer-events: none;
        animation: confettiFall linear forwards;
      }
      @keyframes confettiFall {
        0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
      }`;
    document.head.appendChild(s);
  }

  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left     = `${Math.random() * 100}vw`;
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      piece.style.animationDelay   = `${Math.random() * 0.5}s`;
      document.body.appendChild(piece);
      piece.addEventListener('animationend', () => piece.remove());
    }, i * 80);
  }
}

/* ══════════════════════════════════════════════
   11.5. PROGRESS STEP INDICATOR (visual only)
   ══════════════════════════════════════════════ */
function advanceBookingStep() {
  const details = document.getElementById('stepDetails');
  const confirm = document.getElementById('stepConfirm');
  if (details) {
    details.classList.remove('active');
    details.classList.add('completed');
    const circle = details.querySelector('.booking-step-circle');
    if (circle) circle.textContent = '✓';
  }
  if (confirm) { confirm.classList.add('active'); }
}

/* ══════════════════════════════════════════════
   12. UTILITY: XSS safe
   ══════════════════════════════════════════════ */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;');
}

/* Expose for any inline HTML event handlers */
window.handleBookingSubmit = handleBookingSubmit;
