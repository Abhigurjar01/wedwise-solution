/* =============================================
   WedWise Solution — auth.js
   Authentication UI Logic & Validation
   (Does NOT re-initialize Firebase)
   ============================================= */

'use strict';

/* ══════════════════════════════════════════════
   1. PASSWORD STRENGTH METER
   ══════════════════════════════════════════════ */
function getPasswordStrength(password) {
  let score = 0;
  const checks = {
    length:    password.length >= 8,
    longLength:password.length >= 12,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number:    /\d/.test(password),
    special:   /[^A-Za-z0-9]/.test(password),
  };

  if (checks.length)     score += 1;
  if (checks.longLength) score += 1;
  if (checks.lowercase)  score += 1;
  if (checks.uppercase)  score += 1;
  if (checks.number)     score += 1;
  if (checks.special)    score += 1;

  if (score <= 2) return { level: 'weak',   label: 'Weak',      color: '#c62828', pct: 25  };
  if (score <= 3) return { level: 'fair',   label: 'Fair',      color: '#e65100', pct: 50  };
  if (score <= 4) return { level: 'good',   label: 'Good',      color: '#2e7d32', pct: 75  };
  return              { level: 'strong', label: 'Strong 💪', color: '#1b5e20', pct: 100 };
}

function injectPasswordStrengthUI(passwordInputId) {
  const input = document.getElementById(passwordInputId);
  if (!input) return;

  const wrap = input.closest('.password-toggle-wrap') || input.parentElement;

  // Build strength meter HTML
  const meter = document.createElement('div');
  meter.id = `${passwordInputId}-strength`;
  meter.style.cssText = 'margin-top: 8px;';
  meter.innerHTML = `
    <div style="display:flex; gap:4px; margin-bottom:5px;">
      ${[1,2,3,4].map(i => `
        <div class="strength-seg" data-seg="${i}"
             style="flex:1; height:4px; border-radius:4px; background:var(--border-light);
                    transition: background 0.3s ease;"></div>
      `).join('')}
    </div>
    <div id="${passwordInputId}-strength-label"
         style="font-size:11px; color:var(--muted); font-family:var(--font-body); font-weight:500;
                transition: color 0.3s;">
    </div>`;

  wrap.parentElement.insertBefore(meter, wrap.nextSibling);

  input.addEventListener('input', () => {
    const val = input.value;
    if (!val) {
      meter.querySelectorAll('.strength-seg').forEach(seg => {
        seg.style.background = 'var(--border-light)';
      });
      document.getElementById(`${passwordInputId}-strength-label`).textContent = '';
      return;
    }

    const strength = getPasswordStrength(val);
    const segments = meter.querySelectorAll('.strength-seg');
    const activeCount = Math.ceil(strength.pct / 25);

    segments.forEach((seg, i) => {
      seg.style.background = i < activeCount ? strength.color : 'var(--border-light)';
    });

    const label = document.getElementById(`${passwordInputId}-strength-label`);
    label.textContent = `Password strength: ${strength.label}`;
    label.style.color = strength.color;
  });
}

/* ══════════════════════════════════════════════
   2. REAL-TIME FIELD VALIDATION
   ══════════════════════════════════════════════ */
function initRealTimeValidation(rules) {
  // rules: [{ id, errorId, validate, message }]
  rules.forEach(({ id, errorId, validate, onBlurOnly }) => {
    const input = document.getElementById(id);
    if (!input) return;

    const check = () => {
      const valid = validate(input.value);
      if (!valid) {
        markInvalid(id, errorId);
      } else {
        markValid(id, errorId);
        // Show green checkmark
        showFieldSuccess(input);
      }
    };

    if (!onBlurOnly) {
      input.addEventListener('input', () => {
        // Only validate after user has started typing
        if (input.value.length > 0) check();
      });
    }

    input.addEventListener('blur', () => {
      if (input.value.length > 0) check();
    });
  });
}

function showFieldSuccess(input) {
  // Add a subtle success indicator
  input.style.borderColor = 'var(--success)';
  input.style.boxShadow   = '0 0 0 3px rgba(46,125,50,0.1)';

  input.addEventListener('blur',  () => { input.style.borderColor = ''; input.style.boxShadow = ''; }, { once: true });
  input.addEventListener('input', () => { input.style.borderColor = ''; input.style.boxShadow = ''; }, { once: true });
}

/* ══════════════════════════════════════════════
   3. PASSWORD TOGGLE
   ══════════════════════════════════════════════ */
function initPasswordToggle(inputId, toggleId) {
  const input  = document.getElementById(inputId);
  const toggle = document.getElementById(toggleId);
  if (!input || !toggle) return;

  toggle.addEventListener('click', () => {
    const isText    = input.type === 'text';
    input.type      = isText ? 'password' : 'text';
    toggle.textContent = isText ? '👁️' : '🙈';
    toggle.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
    input.focus();
  });
}

/* ══════════════════════════════════════════════
   4. CONFIRM PASSWORD MATCH CHECK
   ══════════════════════════════════════════════ */
function initConfirmPasswordCheck(pwdId, confirmId, confirmErrorId) {
  const pwd     = document.getElementById(pwdId);
  const confirm = document.getElementById(confirmId);
  if (!pwd || !confirm) return;

  const check = () => {
    if (!confirm.value) return;
    if (confirm.value !== pwd.value) {
      markInvalid(confirmId, confirmErrorId);
    } else {
      markValid(confirmId, confirmErrorId);
      showFieldSuccess(confirm);
    }
  };

  confirm.addEventListener('input', check);
  pwd.addEventListener('input', () => {
    if (confirm.value.length > 0) check();
  });
}

/* ══════════════════════════════════════════════
   5. LOGIN PAGE INIT
   ══════════════════════════════════════════════ */
function initLoginPage() {
  const form    = document.getElementById('loginForm');
  if (!form) return;

  // Password toggle
  initPasswordToggle('password', 'passToggle');

  // Real-time validation
  initRealTimeValidation([
    {
      id: 'email', errorId: 'emailError',
      validate: v => isValidEmail(v),
    },
    {
      id: 'password', errorId: 'passwordError',
      validate: v => v.length >= 6,
    },
  ]);

  // Forgot password
  const forgotLink = document.getElementById('forgotLink');
  if (forgotLink) {
    forgotLink.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();

      if (!email || !isValidEmail(email)) {
        showToast('Enter your email address first', 'warning');
        document.getElementById('email').focus();
        return;
      }

      try {
        await auth.sendPasswordResetEmail(email);
        showAlertBox('alertBox',
          `📧 Password reset email sent to <strong>${email}</strong>. Check your inbox.`,
          'success');
      } catch (err) {
        showAlertBox('alertBox', getFirebaseError(err.code), 'error');
      }
    });
  }

  // Form submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors(form);

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    let valid = true;

    if (!isValidEmail(email)) {
      markInvalid('email', 'emailError');
      valid = false;
    }
    if (password.length < 6) {
      markInvalid('password', 'passwordError');
      valid = false;
    }
    if (!valid) {
      shakeForm(form);
      return;
    }

    const btn = document.getElementById('loginBtn');
    setButtonLoading(btn, 'Signing in…');

    try {
      await auth.signInWithEmailAndPassword(email, password);
      showAlertBox('alertBox', '✅ Login successful! Redirecting…', 'success');

      const params   = new URLSearchParams(location.search);
      const redirect = params.get('redirect') || 'dashboard.html';
      setTimeout(() => { window.location.href = redirect; }, 1000);

    } catch (err) {
      showAlertBox('alertBox', getFirebaseError(err.code), 'error');
      resetButton(btn);
      shakeForm(form);
    }
  });
}

/* ══════════════════════════════════════════════
   6. SIGNUP PAGE INIT
   ══════════════════════════════════════════════ */
function initSignupPage() {
  const form = document.getElementById('signupForm');
  if (!form) return;

  // Password toggle & strength
  initPasswordToggle('password', 'passToggle');
  injectPasswordStrengthUI('password');

  // Confirm password check
  initConfirmPasswordCheck('password', 'confirmPassword', 'confirmPasswordError');

  // Real-time validation
  initRealTimeValidation([
    { id: 'firstName', errorId: 'firstNameError', validate: v => v.trim().length >= 2 },
    { id: 'lastName',  errorId: 'lastNameError',  validate: v => v.trim().length >= 2 },
    { id: 'email',     errorId: 'emailError',     validate: v => isValidEmail(v) },
    { id: 'phone',     errorId: 'phoneError',     validate: v => isValidPhone(v) },
    { id: 'password',  errorId: 'passwordError',  validate: v => v.length >= 6 },
  ]);

  // Phone number auto-format
  const phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      // Strip non-digits
      let val = phoneInput.value.replace(/\D/g, '').slice(0, 10);
      phoneInput.value = val;
    });
  }

  // Form submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors(form);

    const firstName   = document.getElementById('firstName').value.trim();
    const lastName    = document.getElementById('lastName').value.trim();
    const email       = document.getElementById('email').value.trim();
    const phone       = document.getElementById('phone').value.trim();
    const password    = document.getElementById('password').value;
    const confirmPwd  = document.getElementById('confirmPassword').value;
    const termsChecked = document.getElementById('terms').checked;

    let valid = true;

    if (firstName.length < 2) { markInvalid('firstName', 'firstNameError'); valid = false; }
    if (lastName.length  < 2) { markInvalid('lastName',  'lastNameError');  valid = false; }
    if (!isValidEmail(email)) { markInvalid('email',     'emailError');     valid = false; }
    if (!isValidPhone(phone)) { markInvalid('phone',     'phoneError');     valid = false; }
    if (password.length  < 6) { markInvalid('password',  'passwordError');  valid = false; }
    if (password !== confirmPwd) {
      markInvalid('confirmPassword', 'confirmPasswordError');
      valid = false;
    }
    if (!termsChecked) {
      showToast('Please accept the Terms of Service to continue.', 'warning');
      valid = false;
    }
    if (!valid) { shakeForm(form); return; }

    const btn = document.getElementById('signupBtn');
    setButtonLoading(btn, 'Creating account…');

    try {
      // 1. Create Auth user
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      const user = cred.user;

      // 2. Set display name
      await user.updateProfile({ displayName: `${firstName} ${lastName}` });

      // 3. Save to Firestore
      await db.collection('users').doc(user.uid).set({
        name:      `${firstName} ${lastName}`,
        email:     email,
        phone:     phone,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      showAlertBox('alertBox', '🎉 Account created! Redirecting to your dashboard…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);

    } catch (err) {
      showAlertBox('alertBox', getFirebaseError(err.code), 'error');
      resetButton(btn);
      shakeForm(form);
    }
  });
}

/* ══════════════════════════════════════════════
   7. UI HELPERS
   ══════════════════════════════════════════════ */
function showAlertBox(boxId, message, type) {
  const box = document.getElementById(boxId);
  if (!box) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  box.innerHTML = `
    <div class="alert alert-${type}" role="alert">
      <span>${icons[type] || ''}</span>
      <span>${message}</span>
    </div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function shakeForm(form) {
  if (!form) return;
  const style = document.createElement('style');
  style.textContent = `
    @keyframes authShake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-8px); }
      40%       { transform: translateX(8px); }
      60%       { transform: translateX(-5px); }
      80%       { transform: translateX(5px); }
    }`;
  if (!document.getElementById('shakeStyle')) {
    style.id = 'shakeStyle';
    document.head.appendChild(style);
  }
  form.style.animation = 'none';
  requestAnimationFrame(() => {
    form.style.animation = 'authShake 0.4s ease';
    form.addEventListener('animationend', () => {
      form.style.animation = '';
    }, { once: true });
  });
}

/* ══════════════════════════════════════════════
   8. AUTO-DETECT PAGE & INIT
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();

  // Redirect already-logged-in users away from auth pages
  if (typeof auth !== 'undefined') {
    auth.onAuthStateChanged(user => {
      if (user && (page === 'login.html' || page === 'signup.html')) {
        const params   = new URLSearchParams(location.search);
        const redirect = params.get('redirect') || 'dashboard.html';
        window.location.href = redirect;
      }
    });
  }

  if (page === 'login.html')  initLoginPage();
  if (page === 'signup.html') initSignupPage();
});
