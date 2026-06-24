/* =============================================
   WedWise Solution — dashboard.js
   User Dashboard Rendering & Interaction Logic
   ============================================= */

'use strict';

/* ══════════════════════════════════════════════
   STATE
   ══════════════════════════════════════════════ */
let _allBookings    = [];
let _currentUser    = null;
let _cancelTargetId = null;

/* ══════════════════════════════════════════════
   1. ENTRY POINT
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page !== 'dashboard.html') return;

  // Require authentication
  if (typeof auth === 'undefined') return;

  auth.onAuthStateChanged(async user => {
    if (!user) {
      window.location.href = 'login.html?redirect=dashboard.html';
      return;
    }

    _currentUser = user;
    renderNavUser(user);
    renderWelcome(user);
    renderSkeletonStats();
    renderSkeletonTable();

    await loadBookings(user.uid);
    initCancelModal();
  });
});

/* ══════════════════════════════════════════════
   2. RENDER NAV USER
   ══════════════════════════════════════════════ */
function renderNavUser(user) {
  const displayName = user.displayName || user.email.split('@')[0];
  const initial     = displayName.charAt(0).toUpperCase();

  const authBtns  = document.querySelector('.nav-auth');
  const navUser   = document.querySelector('.nav-user');
  const navAvatar = document.getElementById('navAvatar');
  const navName   = document.getElementById('navUserName');

  if (authBtns) authBtns.style.display = 'none';
  if (navUser)  navUser.style.display  = 'flex';
  if (navAvatar) navAvatar.textContent = initial;
  if (navName)   navName.textContent   = displayName;
}

/* ══════════════════════════════════════════════
   3. RENDER WELCOME
   ══════════════════════════════════════════════ */
function renderWelcome(user) {
  const name = user.displayName || user.email.split('@')[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' :
    hour < 17 ? 'Good afternoon' : 'Good evening';

  const welcomeMsg = document.getElementById('welcomeMsg');
  const welcomeSub = document.getElementById('welcomeSub');

  if (welcomeMsg) welcomeMsg.textContent = `${greeting}, ${name}! 👋`;
  if (welcomeSub) welcomeSub.textContent =
    "Here's an overview of your wedding bookings.";
}

/* ══════════════════════════════════════════════
   4. SKELETON LOADERS
   ══════════════════════════════════════════════ */
function renderSkeletonStats() {
  const container = document.getElementById('dashboardStats');
  if (!container) return;
  container.innerHTML = Array(4).fill('').map(() => `
    <div class="stat-card">
      <div class="skeleton" style="width:52px;height:52px;border-radius:var(--radius-md)"></div>
      <div style="flex:1">
        <div class="skeleton skeleton-line" style="width:60%;height:28px;margin-bottom:8px"></div>
        <div class="skeleton skeleton-line short" style="height:12px"></div>
      </div>
    </div>`).join('');
}

function renderSkeletonTable() {
  const container = document.getElementById('bookingsContainer');
  if (!container) return;
  container.innerHTML = `
    <div class="bookings-table-wrap">
      <table class="bookings-table">
        <thead>
          <tr>
            ${['Vendor','Service','Event Date','Guests','Status','Actions']
              .map(h => `<th>${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${Array(4).fill('').map(() => `
            <tr>
              ${Array(6).fill('').map(() => `
                <td><div class="skeleton skeleton-line"
                         style="height:14px;width:${55+Math.random()*35}%"></div></td>
              `).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

/* ══════════════════════════════════════════════
   5. LOAD BOOKINGS FROM FIRESTORE
   ══════════════════════════════════════════════ */
async function loadBookings(userId) {
  try {
    // Try ordered query (requires Firestore index)
    let snapshot;
    try {
      snapshot = await db.collection('bookings')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();
    } catch (indexErr) {
      // Fallback: unordered query, sort client-side
      snapshot = await db.collection('bookings')
        .where('userId', '==', userId)
        .get();
    }

    _allBookings = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Client-side sort fallback
    _allBookings.sort((a, b) => {
      const ta = a.createdAt?.seconds || 0;
      const tb = b.createdAt?.seconds || 0;
      return tb - ta;
    });

    renderStats();
    renderBookingsTable();
    renderUpcomingEvents();

  } catch (err) {
    console.error('Dashboard load error:', err);
    showDashboardError();
  }
}

/* ══════════════════════════════════════════════
   6. RENDER STATS CARDS
   ══════════════════════════════════════════════ */
function renderStats() {
  const container = document.getElementById('dashboardStats');
  if (!container) return;

  const today     = new Date(); today.setHours(0,0,0,0);
  const total     = _allBookings.length;
  const confirmed = _allBookings.filter(b => b.status === 'Confirmed').length;
  const cancelled = _allBookings.filter(b => b.status === 'Cancelled').length;
  const upcoming  = _allBookings.filter(b =>
    b.status !== 'Cancelled' && new Date(b.bookingDate) >= today
  ).length;

  const stats = [
    { icon: '📋', label: 'Total Bookings', value: total,     iconClass: 'rose'  },
    { icon: '✅', label: 'Confirmed',       value: confirmed, iconClass: 'green' },
    { icon: '📅', label: 'Upcoming',        value: upcoming,  iconClass: 'gold'  },
    { icon: '❌', label: 'Cancelled',       value: cancelled, iconClass: 'blue'  },
  ];

  container.innerHTML = stats.map(s => `
    <div class="stat-card reveal">
      <div class="stat-icon ${s.iconClass}">${s.icon}</div>
      <div>
        <div class="stat-num" data-counter>${s.value}</div>
        <div class="stat-label">${s.label}</div>
      </div>
    </div>`).join('');

  // Trigger counter animation
  if (typeof initCounters === 'function') initCounters();
  if (typeof initScrollReveal === 'function') initScrollReveal();
}

/* ══════════════════════════════════════════════
   7. RENDER BOOKINGS TABLE
   ══════════════════════════════════════════════ */
function renderBookingsTable() {
  const container = document.getElementById('bookingsContainer');
  if (!container) return;

  if (!_allBookings.length) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon">📋</span>
        <h3>No Bookings Yet</h3>
        <p>You haven't made any bookings yet. Start planning your dream wedding!</p>
        <a href="vendors.html" class="btn btn-primary" style="margin-top:var(--space-5)">
          Browse Vendors →
        </a>
      </div>`;
    return;
  }

  const today = new Date(); today.setHours(0,0,0,0);

  const rows = _allBookings.map(b => {
    const statusMap = {
      'Confirmed': `<span class="badge badge-green">✅ Confirmed</span>`,
      'Pending':   `<span class="badge badge-gold">⏳ Pending</span>`,
      'Cancelled': `<span class="badge badge-red">❌ Cancelled</span>`,
    };
    const statusBadge = statusMap[b.status] ||
      `<span class="badge badge-gray">${b.status}</span>`;

    const eventDate = new Date(b.bookingDate + 'T00:00:00');
    const isPast    = eventDate < today;
    const canCancel = b.status !== 'Cancelled' && !isPast;
    const isUpcoming = !isPast && b.status !== 'Cancelled';
    const daysLeft  = isPast ? 0 :
      Math.ceil((eventDate - today) / 86400000);

    return `
      <tr>
        <td data-label="Vendor">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:28px;line-height:1">${b.vendorEmoji || '💍'}</span>
            <div>
              <div style="font-weight:600;color:var(--primary);font-family:var(--font-display)">
                ${escapeHtml(b.vendorName || '—')}
              </div>
              <div style="font-size:var(--text-xs);color:var(--muted)">
                ${escapeHtml(b.vendorCategory || '')}
              </div>
            </div>
          </div>
        </td>
        <td data-label="Service">
          <div style="font-size:var(--text-sm)">${escapeHtml(b.serviceType || '—')}</div>
        </td>
        <td data-label="Event Date">
          <div style="font-size:var(--text-sm);font-weight:500">${formatDate(b.bookingDate)}</div>
          <div style="font-size:var(--text-xs);margin-top:2px">
            ${isPast
              ? '<span style="color:var(--muted)">⬛ Past event</span>'
              : isUpcoming
                ? `<span style="color:var(--success)">🔜 In ${daysLeft} day${daysLeft !== 1 ? 's' : ''}</span>`
                : ''
            }
          </div>
        </td>
        <td data-label="Guests">
          <span style="font-size:var(--text-sm);font-weight:500">
            👥 ${b.guestCount || '—'}
          </span>
        </td>
        <td data-label="Status">${statusBadge}</td>
        <td data-label="Actions">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <a href="vendor-details.html?id=${encodeURIComponent(b.vendorId || '')}"
               class="btn btn-light btn-xs"
               data-tooltip="View vendor">View</a>
            ${canCancel
              ? `<button class="btn btn-danger btn-xs"
                         onclick="openCancelModal('${b.id}')"
                         data-tooltip="Cancel booking">
                   Cancel
                 </button>`
              : ''
            }
          </div>
        </td>
      </tr>`;
  }).join('');

  container.innerHTML = `
    <div class="bookings-table-wrap">
      <table class="bookings-table">
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Service</th>
            <th>Event Date</th>
            <th>Guests</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

/* ══════════════════════════════════════════════
   8. RENDER UPCOMING EVENTS
   ══════════════════════════════════════════════ */
function renderUpcomingEvents() {
  const section   = document.getElementById('upcomingSection');
  const container = document.getElementById('upcomingContainer');
  if (!container) return;

  const today    = new Date(); today.setHours(0,0,0,0);
  const upcoming = _allBookings
    .filter(b => b.status !== 'Cancelled' && new Date(b.bookingDate + 'T00:00:00') >= today)
    .sort((a, b) => new Date(a.bookingDate) - new Date(b.bookingDate))
    .slice(0, 3);

  if (!upcoming.length) {
    if (section) section.style.display = 'none';
    return;
  }

  if (section) section.style.display = 'block';

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px">
      ${upcoming.map(b => renderUpcomingCard(b, today)).join('')}
    </div>`;

  // Trigger scroll reveal on new elements
  if (typeof initScrollReveal === 'function') initScrollReveal();
}

function renderUpcomingCard(b, today) {
  const eventDate = new Date(b.bookingDate + 'T00:00:00');
  const daysLeft  = Math.ceil((eventDate - today) / 86400000);
  const urgency   = daysLeft <= 7  ? 'var(--error)'   :
                    daysLeft <= 30 ? 'var(--warning)'  :
                                     'var(--primary)';

  return `
    <div class="upcoming-card reveal">
      <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px">
        <span style="font-size:40px;line-height:1">${b.vendorEmoji || '💍'}</span>
        <div>
          <div style="font-family:var(--font-display);font-size:var(--text-xl);
                      color:var(--primary);font-weight:600;margin-bottom:2px">
            ${escapeHtml(b.vendorName || '—')}
          </div>
          <div style="font-size:var(--text-xs);color:var(--muted)">
            ${escapeHtml(b.vendorCategory || '')}
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:8px;font-size:var(--text-sm)">
        <div>📅 <strong>${formatDate(b.bookingDate)}</strong></div>
        <div>👥 ${b.guestCount || '—'} guests</div>
        <div>🎉 ${escapeHtml(b.serviceType || '—')}</div>
        ${b.vendorLocation
          ? `<div>📍 ${escapeHtml(b.vendorLocation)}</div>` : ''}
      </div>

      <div class="countdown-badge" style="margin-top:16px">
        <div class="countdown-num" style="color:${urgency}">${daysLeft}</div>
        <div class="countdown-label">
          ${daysLeft === 1 ? 'day to go' : 'days to go'}
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px">
        <a href="vendor-details.html?id=${encodeURIComponent(b.vendorId || '')}"
           class="btn btn-outline btn-sm" style="flex:1;justify-content:center">
          View Vendor
        </a>
        <button class="btn btn-danger btn-sm"
                onclick="openCancelModal('${b.id}')">
          Cancel
        </button>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════
   9. CANCEL MODAL
   ══════════════════════════════════════════════ */
function initCancelModal() {
  // Build modal if not already in HTML
  let modal = document.getElementById('cancelModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cancelModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true">
        <span class="modal-icon">⚠️</span>
        <h3 class="modal-title">Cancel Booking?</h3>
        <p class="modal-body">
          Are you sure you want to cancel this booking?
          This action cannot be undone.
        </p>
        <div class="modal-actions">
          <button class="btn btn-outline" id="cancelModalDismiss">Keep Booking</button>
          <button class="btn btn-danger"  id="cancelModalConfirm">
            Yes, Cancel It
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }

  // Events
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCancelModal();
  });

  document.getElementById('cancelModalDismiss')?.addEventListener('click', closeCancelModal);
  document.getElementById('cancelModalConfirm')?.addEventListener('click', confirmCancel);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeCancelModal();
  });
}

function openCancelModal(bookingId) {
  _cancelTargetId = bookingId;
  const modal = document.getElementById('cancelModal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => modal.querySelector('#cancelModalConfirm')?.focus(), 100);
}

function closeCancelModal() {
  const modal = document.getElementById('cancelModal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  _cancelTargetId = null;
}

async function confirmCancel() {
  if (!_cancelTargetId) return;

  const btn = document.getElementById('cancelModalConfirm');
  setButtonLoading(btn, 'Cancelling…');

  try {
    await db.collection('bookings').doc(_cancelTargetId).update({
      status:     'Cancelled',
      cancelledAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    showToast('Booking cancelled successfully', 'success');
    closeCancelModal();

    // Reload bookings
    if (_currentUser) await loadBookings(_currentUser.uid);

  } catch (err) {
    console.error('Cancel error:', err);
    showToast('Failed to cancel booking. Please try again.', 'error');
    resetButton(btn);
  }
}

/* ══════════════════════════════════════════════
   10. ERROR STATE
   ══════════════════════════════════════════════ */
function showDashboardError() {
  const container = document.getElementById('bookingsContainer');
  const stats     = document.getElementById('dashboardStats');

  if (stats) stats.innerHTML = '';
  if (container) {
    container.innerHTML = `
      <div class="alert alert-error" style="margin:0">
        <span>❌</span>
        <div>
          <strong>Failed to load bookings.</strong><br>
          <span style="font-size:var(--text-xs)">
            Please refresh the page or
            <a href="contact.html" style="color:var(--error);text-decoration:underline">
              contact support
            </a>.
          </span>
        </div>
        <button class="btn btn-outline btn-sm" style="margin-left:auto"
                onclick="window.location.reload()">
          Retry
        </button>
      </div>`;
  }
}

/* ══════════════════════════════════════════════
   11. UTILITY: XSS safe escape
   ══════════════════════════════════════════════ */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ══════════════════════════════════════════════
   12. EXPOSE for inline HTML onclick attrs
   ══════════════════════════════════════════════ */
window.openCancelModal  = openCancelModal;
window.closeCancelModal = closeCancelModal;
window.confirmCancel    = confirmCancel;
