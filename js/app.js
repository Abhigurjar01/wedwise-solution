/* =============================================
   WedWise Solution — app.js
   Core UI Logic & Interactions
   ============================================= */

'use strict';

/* ══════════════════════════════════════════════
   1. PAGE LOADER
   ══════════════════════════════════════════════ */
(function initPageLoader() {
  // Inject loader HTML if not present
  if (!document.getElementById('pageLoader')) {
    const loader = document.createElement('div');
    loader.id = 'pageLoader';
    loader.innerHTML = `
      <div class="loader-logo">
        <span>💍</span> WedWise
      </div>
      <div class="loader-bar">
        <div class="loader-bar-fill"></div>
      </div>`;
    document.body.prepend(loader);
  }

  window.addEventListener('load', () => {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.classList.add('page-loaded');
      // Remove from DOM after transition
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, 600);
  });
})();

/* ══════════════════════════════════════════════
   2. SCROLL PROGRESS BAR
   ══════════════════════════════════════════════ */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scrollProgress';
  document.body.prepend(bar);

  const update = () => {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width  = `${Math.min(pct, 100)}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
})();

/* ══════════════════════════════════════════════
   3. STICKY NAVBAR
   ══════════════════════════════════════════════ */
function initNav() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  if (!navbar) return;

  // Scrolled state
  const onScroll = () => {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on init

  // Hamburger toggle
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        closeMobileNav();
      }
    });

    // Close on ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileNav();
    });

    // Close on nav link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  // Active link highlight
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const linkPage = href.split('?')[0].split('/').pop();
    if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
      link.classList.add('active');
    }
  });

  function closeMobileNav() {
    if (mobileNav) mobileNav.classList.remove('open');
    if (hamburger) hamburger.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ══════════════════════════════════════════════
   4. AUTH STATE LISTENER (shared nav)
   ══════════════════════════════════════════════ */
function initAuthListener(onLogin, onLogout) {
  if (typeof auth === 'undefined') return;

  auth.onAuthStateChanged(user => {
    const authBtns  = document.querySelector('.nav-auth');
    const navUser   = document.querySelector('.nav-user');
    const navAvatar = document.getElementById('navAvatar');
    const navName   = document.getElementById('navUserName');

    if (user) {
      const displayName = user.displayName || user.email.split('@')[0];
      const initial     = displayName.charAt(0).toUpperCase();

      if (authBtns) authBtns.style.display = 'none';
      if (navUser)  navUser.style.display  = 'flex';
      if (navAvatar) navAvatar.textContent = initial;
      if (navName)   navName.textContent   = displayName;

      if (typeof onLogin === 'function') onLogin(user);
    } else {
      if (authBtns) authBtns.style.display = 'flex';
      if (navUser)  navUser.style.display  = 'none';

      if (typeof onLogout === 'function') onLogout();
    }
  });
}

/* ══════════════════════════════════════════════
   5. LOGOUT
   ══════════════════════════════════════════════ */
function logout() {
  if (typeof auth === 'undefined') return;
  auth.signOut()
    .then(() => {
      showToast('Logged out successfully', 'success');
      setTimeout(() => { window.location.href = 'index.html'; }, 900);
    })
    .catch(err => showToast('Logout failed. Please try again.', 'error'));
}

/* ══════════════════════════════════════════════
   6. REQUIRE LOGIN
   ══════════════════════════════════════════════ */
function requireLogin() {
  return new Promise((resolve, reject) => {
    if (typeof auth === 'undefined') { reject('No auth'); return; }
    auth.onAuthStateChanged(user => {
      if (user) {
        resolve(user);
      } else {
        const redirect = encodeURIComponent(location.href);
        window.location.href = `login.html?redirect=${redirect}`;
        reject('Not authenticated');
      }
    });
  });
}

/* ══════════════════════════════════════════════
   7. TOAST NOTIFICATION SYSTEM
   ══════════════════════════════════════════════ */
(function initToastContainer() {
  if (!document.getElementById('toastContainer')) {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }
})();

function showToast(message, type = 'default', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: '✅',
    error:   '❌',
    warning: '⚠️',
    info:    'ℹ️',
    default: '💬',
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.default}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" aria-label="Close">✕</button>`;

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  // Close on button
  toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));

  // Auto remove
  const timer = setTimeout(() => removeToast(toast), duration);
  toast.addEventListener('mouseenter', () => clearTimeout(timer));
  toast.addEventListener('mouseleave', () => setTimeout(() => removeToast(toast), 1500));
}

function removeToast(toast) {
  toast.classList.remove('show');
  toast.addEventListener('transitionend', () => toast.remove(), { once: true });
}

/* ══════════════════════════════════════════════
   8. BACK TO TOP BUTTON
   ══════════════════════════════════════════════ */
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.id          = 'backToTop';
  btn.innerHTML   = '↑';
  btn.title       = 'Back to top';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ══════════════════════════════════════════════
   9. SCROLL REVEAL (Intersection Observer)
   ══════════════════════════════════════════════ */
function initScrollReveal() {
  // Auto-add reveal class to key elements
  const autoRevealSelectors = [
    '.service-card',
    '.vendor-card',
    '.testimonial-card',
    '.stat-card',
    '.about-feature',
    '.package-card',
    '.gallery-item',
    '.upcoming-card',
    '.card',
  ];

  autoRevealSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.classList.contains('reveal') &&
          !el.classList.contains('reveal-left') &&
          !el.classList.contains('reveal-right') &&
          !el.classList.contains('reveal-scale')) {
        el.classList.add('reveal');
        // Stagger delay for grid items
        if (i % 3 === 1) el.classList.add('delay-2');
        if (i % 3 === 2) el.classList.add('delay-3');
      }
    });
  });

  // Observe all reveal elements
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
    .forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════
   10. ANIMATED COUNTERS
   ══════════════════════════════════════════════ */
function animateCounter(el, target, duration = 1800) {
  const start    = performance.now();
  const isFloat  = target % 1 !== 0;
  const suffix   = el.dataset.suffix || '';

  const update = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = eased * target;

    el.textContent = (isFloat ? current.toFixed(1) : Math.round(current)) + suffix;

    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + suffix;
  };

  requestAnimationFrame(update);
}

function initCounters() {
  const counterEls = document.querySelectorAll('.hero-stat-num, .stat-num, [data-counter]');
  if (!counterEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el   = entry.target;
      const text = el.textContent.trim();

      // Parse numeric value and suffix
      const match = text.match(/^([\d.]+)(.*)$/);
      if (!match) return;

      const target  = parseFloat(match[1]);
      const suffix  = match[2] || '';
      el.dataset.suffix = suffix;

      animateCounter(el, target);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════
   11. SMOOTH SCROLL for anchor links
   ══════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════════════════════
   12. RIPPLE EFFECT on buttons
   ══════════════════════════════════════════════ */
function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const ripple = document.createElement('span');
    const rect   = btn.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height) * 1.5;
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;

    ripple.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      left:${x}px; top:${y}px;
      border-radius:50%;
      background:rgba(255,255,255,0.25);
      transform:scale(0);
      animation:rippleAnim 0.55s ease-out forwards;
      pointer-events:none;
    `;

    // Inject keyframe once
    if (!document.getElementById('rippleStyle')) {
      const style = document.createElement('style');
      style.id = 'rippleStyle';
      style.textContent = `
        @keyframes rippleAnim {
          to { transform: scale(1); opacity: 0; }
        }`;
      document.head.appendChild(style);
    }

    btn.style.position = btn.style.position || 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

/* ══════════════════════════════════════════════
   13. LAZY LOADING IMAGES
   ══════════════════════════════════════════════ */
function initLazyLoad() {
  const lazyImages = document.querySelectorAll('img[loading="lazy"], img[data-src]');
  if (!lazyImages.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        img.classList.add('loaded');
        observer.unobserve(img);
      });
    }, { rootMargin: '100px' });

    lazyImages.forEach(img => observer.observe(img));
  } else {
    // Fallback
    lazyImages.forEach(img => {
      if (img.dataset.src) img.src = img.dataset.src;
    });
  }
}

/* ══════════════════════════════════════════════
   14. FORM UTILITIES (shared)
   ══════════════════════════════════════════════ */
function clearErrors(form) {
  if (!form) return;
  form.querySelectorAll('.form-control.invalid').forEach(el => el.classList.remove('invalid'));
  form.querySelectorAll('.form-error').forEach(el => el.style.display = 'none');
}

function markInvalid(inputId, errorId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) input.classList.add('invalid');
  if (error) error.style.display = 'flex';
}

function markValid(inputId, errorId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) input.classList.remove('invalid');
  if (error) error.style.display = 'none';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function isValidPhone(phone) {
  return /^[6-9]\d{9}$/.test(String(phone).replace(/[\s\-()]/g, ''));
}

/* ══════════════════════════════════════════════
   15. CURRENCY FORMATTER
   ══════════════════════════════════════════════ */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style:                 'currency',
    currency:              'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function formatDateRelative(dateStr) {
  if (!dateStr) return '';
  const now   = new Date(); now.setHours(0,0,0,0);
  const date  = new Date(dateStr + 'T00:00:00');
  const diff  = Math.ceil((date - now) / 86400000);
  if (diff < 0)  return 'Past';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7)  return `In ${diff} days`;
  if (diff < 30) return `In ${Math.floor(diff/7)} week${diff >= 14 ? 's' : ''}`;
  if (diff < 365) return `In ${Math.floor(diff/30)} month${diff >= 60 ? 's' : ''}`;
  return `In ${Math.floor(diff/365)} year${diff >= 730 ? 's' : ''}`;
}

/* ══════════════════════════════════════════════
   16. IMAGE-WITH-FALLBACK RENDERER
   ══════════════════════════════════════════════
   Renders a real <img> when vendor.image / item.image is provided
   (e.g. "assets/images/vendors/v001.jpg"). If the image is missing,
   fails to load, or simply isn't supplied yet, it gracefully falls
   back to the emoji placeholder already used across the site —
   so the layout never breaks while real photos are added later. */
function renderMediaBox(imagePath, emoji, altText, fontSize) {
  const safeAlt   = (altText || '').replace(/"/g, '&quot;');
  const safeEmoji = emoji || '💍';
  const size      = fontSize || 72;

  if (imagePath) {
    return `
      <img src="${imagePath}" alt="${safeAlt}" loading="lazy"
           onerror="this.outerHTML='<span style=&quot;font-size:${size}px&quot; aria-hidden=&quot;true&quot;>${safeEmoji}</span>'"/>`;
  }
  return `<span style="font-size:${size}px" aria-hidden="true">${safeEmoji}</span>`;
}

/* ══════════════════════════════════════════════
   17. VENDOR CARD RENDERER
   ══════════════════════════════════════════════ */
function renderVendorCard(vendor) {
  const tags = (vendor.tags || []).slice(0, 3).map(t =>
    `<span class="badge badge-champagne">${t}</span>`
  ).join('');

  const isFeatured = vendor.rating >= 4.8;

  return `
    <div class="card vendor-card reveal" 
         onclick="window.location.href='vendor-details.html?id=${vendor.id}'"
         role="button" tabindex="0"
         onkeydown="if(event.key==='Enter')window.location.href='vendor-details.html?id=${vendor.id}'"
         aria-label="View ${vendor.name}">
      <div class="vendor-card-img">
        ${renderMediaBox(vendor.image, vendor.emoji, vendor.name, 72)}
        ${isFeatured ? '<span class="vendor-featured-badge">★ Featured</span>' : ''}
        <span class="vendor-card-view-badge">View Details →</span>
      </div>
      <div class="vendor-card-body">
        <div class="vendor-card-cat">${vendor.category}</div>
        <div class="vendor-card-name">${vendor.name}</div>
        <div class="vendor-card-loc">📍 ${vendor.location}</div>
        <div class="vendor-card-tags">${tags}</div>
        <div class="vendor-card-footer">
          <div class="vendor-price">${vendor.priceLabel}</div>
          <div class="vendor-rating">⭐ ${vendor.rating}
            <span style="color:var(--muted-light);font-size:var(--text-xs)">(${vendor.reviews})</span>
          </div>
        </div>
        <div class="vendor-card-actions">
          <button class="btn btn-outline btn-sm" style="flex:1;justify-content:center"
                  onclick="event.stopPropagation(); window.location.href='vendor-details.html?id=${vendor.id}'">
            View Details
          </button>
          <button class="btn btn-primary btn-sm" style="flex:1;justify-content:center"
                  onclick="event.stopPropagation(); window.location.href='vendor-details.html?id=${vendor.id}#book'">
            Book Now
          </button>
        </div>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════
   17. MODAL SYSTEM
   ══════════════════════════════════════════════ */
function showModal({ icon, title, body, confirmText, cancelText, onConfirm, isDanger }) {
  // Remove any existing modal
  const existing = document.querySelector('.modal-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <span class="modal-icon" aria-hidden="true">${icon || '❓'}</span>
      <h3 class="modal-title" id="modalTitle">${title || 'Are you sure?'}</h3>
      <p class="modal-body">${body || ''}</p>
      <div class="modal-actions">
        <button class="btn btn-outline" id="modalCancel">${cancelText || 'Cancel'}</button>
        <button class="btn ${isDanger ? 'btn-danger' : 'btn-primary'}" id="modalConfirm">
          ${confirmText || 'Confirm'}
        </button>
      </div>
    </div>`;

  document.body.appendChild(overlay);

  // Open animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => overlay.classList.add('open'));
  });

  const close = () => {
    overlay.classList.remove('open');
    overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
    document.body.style.overflow = '';
  };

  overlay.getElementById = (id) => overlay.querySelector(`#${id}`);

  document.body.style.overflow = 'hidden';

  overlay.querySelector('#modalCancel').addEventListener('click', close);
  overlay.querySelector('#modalConfirm').addEventListener('click', () => {
    close();
    if (typeof onConfirm === 'function') onConfirm();
  });

  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // ESC to close
  const onEsc = (e) => {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onEsc); }
  };
  document.addEventListener('keydown', onEsc);

  // Focus confirm button
  setTimeout(() => overlay.querySelector('#modalConfirm').focus(), 100);

  return { close };
}

/* ══════════════════════════════════════════════
   18. LOADING STATE helpers
   ══════════════════════════════════════════════ */
function setButtonLoading(btn, loadingText = '') {
  if (!btn) return;
  btn._originalHTML = btn.innerHTML;
  btn._originalDisabled = btn.disabled;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span>${loadingText ? ` ${loadingText}` : ''}`;
}

function resetButton(btn) {
  if (!btn || !btn._originalHTML) return;
  btn.disabled = btn._originalDisabled || false;
  btn.innerHTML = btn._originalHTML;
}

/* ══════════════════════════════════════════════
   19. FLOATING ACTION BUTTON (quick book)
   ══════════════════════════════════════════════ */
function initFloatingBtn() {
  // Only on home and vendor listing pages
  const page = location.pathname.split('/').pop();
  if (!['index.html', 'vendors.html', ''].includes(page)) return;

  const fab = document.createElement('a');
  fab.href      = 'vendors.html';
  fab.className = 'fab';
  fab.setAttribute('aria-label', 'Browse vendors');
  fab.innerHTML = '💍';

  // FAB style
  const style = document.createElement('style');
  style.textContent = `
    .fab {
      position: fixed;
      bottom: 96px; right: 32px;
      width: 56px; height: 56px;
      background: linear-gradient(135deg, var(--gold), var(--gold-dark));
      color: white;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 24px;
      box-shadow: 0 6px 20px rgba(212,175,55,0.4);
      z-index: 899;
      transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1);
      text-decoration: none;
      opacity: 0;
      transform: translateY(20px) scale(0.8);
    }
    .fab.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    .fab:hover {
      transform: translateY(-4px) scale(1.1);
      box-shadow: 0 10px 28px rgba(212,175,55,0.5);
    }
    @media (max-width: 768px) {
      .fab { display: none; }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(fab);

  window.addEventListener('scroll', () => {
    fab.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });
}

/* ══════════════════════════════════════════════
   20. ACTIVE NAV SECTION (highlight on scroll)
   ══════════════════════════════════════════════ */
function initActiveSectionNav() {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${id}` || href === `index.html#${id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ══════════════════════════════════════════════
   21. LOCAL STORAGE HELPERS
   ══════════════════════════════════════════════ */
function localGet(key, fallback = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch { return fallback; }
}

function localSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function localRemove(key) {
  try { localStorage.removeItem(key); } catch {}
}

/* ══════════════════════════════════════════════
   22. STAR RATING RENDERER
   ══════════════════════════════════════════════ */
function renderStars(rating, max = 5) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = max - full - (half ? 1 : 0);
  return '⭐'.repeat(full) + (half ? '✨' : '') + '☆'.repeat(empty);
}

/* ══════════════════════════════════════════════
   23. COPY TO CLIPBOARD
   ══════════════════════════════════════════════ */
function copyToClipboard(text, successMsg = 'Copied!') {
  navigator.clipboard.writeText(text)
    .then(() => showToast(successMsg, 'success'))
    .catch(() => showToast('Could not copy text', 'error'));
}

/* ══════════════════════════════════════════════
   24. SKELETON LOADER HELPERS
   ══════════════════════════════════════════════ */
function renderSkeletonCards(container, count = 6) {
  if (!container) return;
  container.innerHTML = Array(count).fill('').map(() => `
    <div class="skeleton skeleton-card"></div>
  `).join('');
}

function renderSkeletonRows(container, count = 4) {
  if (!container) return;
  container.innerHTML = Array(count).fill('').map(() => `
    <tr>
      ${Array(6).fill('').map(() =>
        `<td><div class="skeleton skeleton-line" style="height:14px;width:${60 + Math.random()*30}%"></div></td>`
      ).join('')}
    </tr>
  `).join('');
}

/* ══════════════════════════════════════════════
   25. FIREBASE ERROR MESSAGES
   ══════════════════════════════════════════════ */
function getFirebaseError(code) {
  const map = {
    'auth/user-not-found':        'No account found with this email address.',
    'auth/wrong-password':        'Incorrect password. Please try again.',
    'auth/invalid-email':         'Please enter a valid email address.',
    'auth/too-many-requests':     'Too many attempts. Please try again later.',
    'auth/user-disabled':         'This account has been disabled.',
    'auth/invalid-credential':    'Invalid email or password. Please try again.',
    'auth/email-already-in-use':  'An account with this email already exists.',
    'auth/weak-password':         'Password is too weak. Please use at least 6 characters.',
    'auth/network-request-failed':'Network error. Check your connection and retry.',
    'auth/popup-closed-by-user':  'Sign-in was cancelled.',
    'permission-denied':          'Permission denied. Please log in again.',
    'unavailable':                'Service temporarily unavailable. Please try again.',
  };
  return map[code] || `Something went wrong (${code || 'unknown'}). Please try again.`;
}

/* ══════════════════════════════════════════════
   26. TOOLTIP SYSTEM (lightweight)
   ══════════════════════════════════════════════ */
function initTooltips() {
  const style = document.createElement('style');
  style.textContent = `
    [data-tooltip] { position: relative; cursor: help; }
    [data-tooltip]::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: calc(100% + 8px);
      left: 50%; transform: translateX(-50%);
      background: var(--charcoal);
      color: white;
      font-size: 11px;
      font-family: var(--font-body);
      padding: 5px 10px;
      border-radius: 5px;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s;
      z-index: 100;
    }
    [data-tooltip]:hover::after { opacity: 1; }
  `;
  document.head.appendChild(style);
}

/* ══════════════════════════════════════════════
   27. IMAGE FALLBACK
   ══════════════════════════════════════════════ */
function initImageFallbacks() {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function() {
      this.style.display = 'none';
    });
  });
}

/* ══════════════════════════════════════════════
   28. INTERSECTION OBSERVER — SECTION FADE
   ══════════════════════════════════════════════ */
function initSectionAnimations() {
  // Add reveal class to section headers
  document.querySelectorAll('.section-label, .section-title, .section-sub').forEach((el, i) => {
    if (!el.closest('.reveal') && !el.classList.contains('reveal')) {
      el.classList.add('reveal');
      if (i % 3 === 1) el.classList.add('delay-1');
      if (i % 3 === 2) el.classList.add('delay-2');
    }
  });
}

/* ══════════════════════════════════════════════
   29. KEYBOARD NAVIGATION
   ══════════════════════════════════════════════ */
function initKeyboardNav() {
  // Skip to content link
  const skip = document.createElement('a');
  skip.href      = '#main-content';
  skip.textContent = 'Skip to content';
  skip.style.cssText = `
    position:fixed; top:-100%; left:16px; z-index:99999;
    background:var(--primary); color:white;
    padding:8px 16px; border-radius:0 0 8px 8px;
    font-size:14px; font-family:var(--font-body);
    transition:top 0.2s;
  `;
  skip.addEventListener('focus', () => { skip.style.top = '0'; });
  skip.addEventListener('blur',  () => { skip.style.top = '-100%'; });
  document.body.prepend(skip);
}

/* ══════════════════════════════════════════════
   30. DOMContentLoaded — INIT ALL
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initAuthListener();
  initSmoothScroll();
  initRipple();
  initLazyLoad();
  initTooltips();
  initImageFallbacks();
  initKeyboardNav();

  // Deferred — wait for layout
  requestAnimationFrame(() => {
    initScrollReveal();
    initSectionAnimations();
    initCounters();
    initActiveSectionNav();
    initFloatingBtn();
  });
});

/* Expose globals needed by inline HTML scripts */
window.showToast       = showToast;
window.showModal       = showModal;
window.setButtonLoading = setButtonLoading;
window.resetButton     = resetButton;
window.clearErrors     = clearErrors;
window.markInvalid     = markInvalid;
window.markValid       = markValid;
window.isValidEmail    = isValidEmail;
window.isValidPhone    = isValidPhone;
window.formatCurrency  = formatCurrency;
window.formatDate      = formatDate;
window.formatDateRelative = formatDateRelative;
window.renderVendorCard = renderVendorCard;
window.renderMediaBox  = renderMediaBox;
window.getFirebaseError = getFirebaseError;
window.renderSkeletonCards = renderSkeletonCards;
window.renderSkeletonRows  = renderSkeletonRows;
window.requireLogin    = requireLogin;
window.logout          = logout;
window.initNav         = initNav;
window.initAuthListener = initAuthListener;
window.localGet        = localGet;
window.localSet        = localSet;
window.localRemove     = localRemove;
window.copyToClipboard = copyToClipboard;
window.renderStars     = renderStars;
