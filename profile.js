/* ═══════════════════════════════════════════════════════
   Smart Tour – Modern Dashboard Logic
   Features: Trip cards grid/list, search, sort, filter,
             notifications, reviews, payments, settings
   API base: http://localhost:8081/api
   ═══════════════════════════════════════════════════════ */

const API = 'http://localhost:8081/api';

/* ── Session Helpers ── */
const getCustomer = () => { try { return JSON.parse(localStorage.getItem('smarttour_customer')); } catch { return null; } };
const setCustomer = c => localStorage.setItem('smarttour_customer', JSON.stringify(c));
const clearCustomer = () => localStorage.removeItem('smarttour_customer');

// Auto-login: Create default customer if none exists
if (!getCustomer()) {
  const testCustomer = {
    id: 1,
    fullName: "Test User",
    email: "test@smarttour.lk",
    phone: "+94771234567",
    country: "Sri Lanka",
    address: "Colombo",
    profileImageUrl: null
  };
  setCustomer(testCustomer);
}

/* ── Auth Guard ── */
const customer = getCustomer();
if (!customer) window.location.href = 'index.html';

/* ══════════════════════════════════════
   DESTINATION IMAGE MAP (gradient + emoji)
   ══════════════════════════════════════ */
const destinationThemes = [
  { keys: ['sigiriya', 'rock', 'fortress'], gradient: 'linear-gradient(135deg,#f59e0b 0%,#f97316 100%)', emoji: '🏛️', tag: 'HERITAGE' },
  { keys: ['kandy', 'temple', 'tooth'], gradient: 'linear-gradient(135deg,#a78bfa 0%,#818cf8 100%)', emoji: '🏯', tag: 'CULTURE' },
  { keys: ['galle', 'fort', 'beach', 'coast'], gradient: 'linear-gradient(135deg,#0984e3 0%,#74b9ff 100%)', emoji: '🏖️', tag: 'BEACH' },
  { keys: ['ella', 'train', 'mountain', 'hiking'], gradient: 'linear-gradient(135deg,#00b894 0%,#55efc4 100%)', emoji: '🏔️', tag: 'ADVENTURE' },
  { keys: ['yala', 'safari', 'wildlife', 'leopard'], gradient: 'linear-gradient(135deg,#fdcb6e 0%,#e17055 100%)', emoji: '🦁', tag: 'WILDLIFE' },
  { keys: ['colombo', 'city'], gradient: 'linear-gradient(135deg,#636e72 0%,#b2bec3 100%)', emoji: '🏙️', tag: 'CITY' },
  { keys: ['nuwara', 'eliya', 'tea', 'hill'], gradient: 'linear-gradient(135deg,#a29bfe 0%,#fd79a8 100%)', emoji: '🍃', tag: 'NATURE' },
  { keys: ['mirissa', 'whale', 'ocean', 'dive'], gradient: 'linear-gradient(135deg,#0652DD 0%,#1B9CFC 100%)', emoji: '🐋', tag: 'MARINE' },
  { keys: ['anuradhapura', 'ancient', 'ruins'], gradient: 'linear-gradient(135deg,#cd6133 0%,#e58e26 100%)', emoji: '🏺', tag: 'HISTORY' },
  { keys: ['trincomalee', 'trinco'], gradient: 'linear-gradient(135deg,#38ada9 0%,#78e08f 100%)', emoji: '🌊', tag: 'COASTAL' },
];

const defaultGradients = [
  'linear-gradient(135deg,#0ea5e9 0%,#14b8a6 100%)',
  'linear-gradient(135deg,#a78bfa 0%,#818cf8 100%)',
  'linear-gradient(135deg,#22c55e 0%,#14b8a6 100%)',
  'linear-gradient(135deg,#0284c7 0%,#06b6d4 100%)',
  'linear-gradient(135deg,#f59e0b 0%,#f97316 100%)',
  'linear-gradient(135deg,#ec4899 0%,#a78bfa 100%)',
];

function getTheme(booking) {
  const text = ((booking.packageTitle || '') + ' ' + (booking.destination || '')).toLowerCase();
  for (const t of destinationThemes) {
    if (t.keys.some(k => text.includes(k))) return t;
  }
  const idx = (booking.id || 0) % defaultGradients.length;
  return { gradient: defaultGradients[idx], emoji: '🌴', tag: 'TRAVEL' };
}

/* ══════════════════════════════════════
   POPULATE UI
   ══════════════════════════════════════ */
function populateUser() {
  const c = getCustomer();
  if (!c) return;
  const initial = (c.fullName || 'U').charAt(0).toUpperCase();
  const name = c.fullName || 'User';
  const email = c.email || '';

  // Header
  document.getElementById('headerAvatar').textContent = initial;
  document.getElementById('headerName').textContent = name;
  // Dropdown
  document.getElementById('ddAvatar').textContent = initial;
  document.getElementById('ddName').textContent = name;
  document.getElementById('ddEmail').textContent = email;
  // Sidebar
  document.getElementById('sideAvatar').textContent = initial;
  document.getElementById('sideName').textContent = name;
  document.getElementById('sideEmail').textContent = email;
  // Welcome
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '☀️ Good Morning!' : hour < 17 ? '🌤️ Good Afternoon!' : '🌙 Good Evening!';
  document.querySelector('.db-welcome-badge').textContent = greeting;
  document.getElementById('welcomeMsg').textContent = `Welcome back, ${name.split(' ')[0]}!`;
}
populateUser();

/* ══════════════════════════════════════
   TAB SWITCHING
   ══════════════════════════════════════ */
function switchTab(tab) {
  document.querySelectorAll('.db-nav-item').forEach(b => b.classList.remove('active'));
  const navItem = document.querySelector(`.db-nav-item[data-tab="${tab}"]`);
  if (navItem) navItem.classList.add('active');
  document.querySelectorAll('.db-tab').forEach(s => s.classList.remove('active'));
  const tabEl = document.getElementById(`tab-${tab}`);
  if (tabEl) tabEl.classList.add('active');
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.querySelector('.db-overlay')?.classList.remove('show');
  // Update URL
  history.replaceState(null, '', '#' + tab);
}

// Nav click handler
document.querySelectorAll('.db-nav-item[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

/* ══════════════════════════════════════
   SIDEBAR MOBILE TOGGLE
   ══════════════════════════════════════ */
document.getElementById('menuToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
  let overlay = document.querySelector('.db-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'db-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      overlay.classList.remove('show');
    });
  }
  overlay.classList.toggle('show');
});

/* ══════════════════════════════════════
   USER DROPDOWN
   ══════════════════════════════════════ */
document.getElementById('userMenuBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('userDropdown').classList.toggle('open');
  document.getElementById('notifPanel').classList.remove('open');
});

/* ══════════════════════════════════════
   NOTIFICATION PANEL
   ══════════════════════════════════════ */
document.getElementById('notifBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('notifPanel').classList.toggle('open');
  document.getElementById('userDropdown').classList.remove('open');
});
document.getElementById('clearNotifs')?.addEventListener('click', () => {
  document.getElementById('notifList').innerHTML = '<div class="db-notif-empty">No new notifications</div>';
  document.getElementById('notifDot').classList.remove('show');
});

// Close dropdowns on outside click
document.addEventListener('click', () => {
  document.getElementById('userDropdown').classList.remove('open');
  document.getElementById('notifPanel').classList.remove('open');
});

/* ══════════════════════════════════════
   LOGOUT
   ══════════════════════════════════════ */
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  clearCustomer();
  window.location.href = 'index.html';
});

/* ══════════════════════════════════════
   TOAST
   ══════════════════════════════════════ */
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.className = 'db-toast ' + type;
  t.innerHTML = (type === 'success' ? '✅ ' : type === 'error' ? '❌ ' : '') + msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

/* ══════════════════════════════════════
   BOOKINGS DATA
   ══════════════════════════════════════ */
let allBookings = [];
let currentFilter = 'all';
let currentView = 'grid';
let currentSort = 'date-desc';

async function loadBookings() {
  const c = getCustomer();
  if (!c) return;
  try {
    const res = await fetch(`${API}/bookings/email/${encodeURIComponent(c.email)}`);
    if (!res.ok) throw new Error();
    const rawBookings = await res.json();
    // Flatten nested objects for easier access
    allBookings = rawBookings.map(b => ({
      ...b,
      packageId: b.tourPackage?.id || null,
      packageTitle: b.tourPackage?.title || 'Tour Package',
      destination: b.tourPackage?.destinations || '',
      guideId: b.tourGuide?.id || null,
      guideName: b.tourGuide?.name || null,
    }));
  } catch { allBookings = []; }

  renderTripsGrid();
  renderUpcoming();
  renderStats();
  renderPayments();
  renderActivity();
  renderNotifications();
  populateReviewSelect();
  populateComplaintSelect();
  updateBadges();
}
loadBookings();

/* ══════════════════════════════════════
   TRIP CARD RENDERING (Kitmytrip style)
   ══════════════════════════════════════ */
function buildTripCard(b) {
  const theme = getTheme(b);
  const statusCls = (b.status || 'PENDING').toLowerCase();
  const statusLabel = b.status || 'PENDING';
  const guideStatusCls = (b.guideStatus || 'PENDING').toLowerCase();
  const guideStatusLabel = b.guideStatus || 'PENDING';
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—';
  const price = b.totalAmount ? 'LKR ' + Number(b.totalAmount).toLocaleString() : '—';
  const title = b.packageTitle || b.destination || 'Tour Package';
  const guests = b.numberOfGuests || 1;
  const days = b.startDate && b.endDate
    ? Math.max(1, Math.ceil((new Date(b.endDate) - new Date(b.startDate)) / 86400000))
    : '—';

  // Guide badge HTML - only show if guide is assigned
  const guideBadge = b.guideName ? `<span class="trip-card-badge guide-${guideStatusCls}">Guide: ${guideStatusLabel}</span>` : '';

  return `
    <div class="trip-card" data-id="${b.id}" data-status="${b.status}">
      <div class="trip-card-img">
        <div class="trip-bg" style="background:${theme.gradient}"></div>
        <div class="trip-overlay"></div>
        <span class="trip-emoji">${theme.emoji}</span>
        <span class="trip-card-badge ${statusCls}">${statusLabel}</span>
        ${guideBadge}
        <button class="trip-card-fav" onclick="event.stopPropagation()">🤍</button>
      </div>
      <div class="trip-card-body">
        <div class="trip-card-row">
          <span class="trip-card-rating"><span class="star">★</span> ${((Math.random() * 1.5 + 3.5).toFixed(1))}</span>
          <span class="trip-card-price">~${price}</span>
        </div>
        <h3 class="trip-card-title">${title}</h3>
        <p class="trip-card-desc">Explore the beauty of ${b.destination || 'Sri Lanka'} with our curated tour package. An unforgettable experience awaits.</p>
        <div class="trip-card-meta">
          <span>📅 ${days} day${days > 1 ? 's' : ''}</span>
          <span>👥 ${guests} guest${guests > 1 ? 's' : ''}</span>
          <span>🗓️ ${fmtDate(b.startDate)}</span>
        </div>
        <div class="trip-card-footer">
          <div class="trip-tags">
            <span class="trip-tag">${theme.tag}</span>
            ${b.destination ? `<span class="trip-tag purple">${(b.destination || '').toUpperCase().slice(0, 10)}</span>` : ''}
          </div>
          <button class="trip-card-action" onclick='event.stopPropagation();viewDetail(${JSON.stringify(b).replace(/'/g,"&#39;")})'>
            ✏️ Details
          </button>
        </div>
      </div>
    </div>`;
}

function getFilteredSorted() {
  let filtered = allBookings;
  if (currentFilter !== 'all') {
    filtered = filtered.filter(b => b.status === currentFilter);
  }

  // Search
  const q = document.getElementById('globalSearch')?.value?.toLowerCase() || '';
  if (q) {
    filtered = filtered.filter(b =>
      (b.packageTitle || '').toLowerCase().includes(q) ||
      (b.destination || '').toLowerCase().includes(q) ||
      (b.status || '').toLowerCase().includes(q)
    );
  }

  // Sort
  switch (currentSort) {
    case 'date-asc': filtered.sort((a, b) => new Date(a.startDate || 0) - new Date(b.startDate || 0)); break;
    case 'date-desc': filtered.sort((a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0)); break;
    case 'price-asc': filtered.sort((a, b) => (a.totalAmount || 0) - (b.totalAmount || 0)); break;
    case 'price-desc': filtered.sort((a, b) => (b.totalAmount || 0) - (a.totalAmount || 0)); break;
  }
  return filtered;
}

function renderTripsGrid() {
  const grid = document.getElementById('tripsGrid');
  const filtered = getFilteredSorted();

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="db-empty-state">
        <div class="db-empty-icon">✈️</div>
        <h3>${currentFilter === 'all' ? 'No trips found' : 'No ' + currentFilter.toLowerCase() + ' trips'}</h3>
        <p>Book your first Sri Lanka adventure!</p>
        <a href="index.html#packages" class="db-empty-btn">Browse Packages</a>
      </div>`;
    return;
  }

  grid.className = 'db-card-grid' + (currentView === 'list' ? ' list-view' : '');
  grid.innerHTML = filtered.map(buildTripCard).join('');
}

function renderUpcoming() {
  const grid = document.getElementById('upcomingGrid');
  const upcoming = allBookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED');
  document.getElementById('upcomingCount').textContent = upcoming.length;

  if (!upcoming.length) {
    grid.innerHTML = `
      <div class="db-empty-state">
        <div class="db-empty-icon">🌍</div>
        <h3>No upcoming trips</h3>
        <p>Start exploring Sri Lanka and book your first adventure!</p>
        <a href="index.html#packages" class="db-empty-btn">Browse Packages</a>
      </div>`;
    return;
  }

  grid.innerHTML = upcoming.slice(0, 6).map(buildTripCard).join('');
}

/* ── Filter Tabs ── */
document.getElementById('filterTabs')?.addEventListener('click', e => {
  const btn = e.target.closest('.db-ftab');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  document.querySelectorAll('.db-ftab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTripsGrid();
});

/* ── View Toggle ── */
document.getElementById('gridViewBtn')?.addEventListener('click', () => {
  currentView = 'grid';
  document.getElementById('gridViewBtn').classList.add('active');
  document.getElementById('listViewBtn').classList.remove('active');
  renderTripsGrid();
});
document.getElementById('listViewBtn')?.addEventListener('click', () => {
  currentView = 'list';
  document.getElementById('listViewBtn').classList.add('active');
  document.getElementById('gridViewBtn').classList.remove('active');
  renderTripsGrid();
});

/* ── Sort ── */
document.getElementById('sortSelect')?.addEventListener('change', e => {
  currentSort = e.target.value;
  renderTripsGrid();
});

/* ── Search ── */
document.getElementById('globalSearch')?.addEventListener('input', () => {
  renderTripsGrid();
  renderUpcoming();
});

/* ══════════════════════════════════════
   STATS
   ══════════════════════════════════════ */
function renderStats() {
  document.getElementById('sTotalTrips').textContent = allBookings.length;
  document.getElementById('sConfirmed').textContent = allBookings.filter(b => b.status === 'CONFIRMED').length;
  document.getElementById('sPending').textContent = allBookings.filter(b => b.status === 'PENDING').length;
}

function updateBadges() {
  document.getElementById('tripsBadge').textContent = allBookings.length;
}

/* ══════════════════════════════════════
   BOOKING DETAIL MODAL
   ══════════════════════════════════════ */
const detailModal = document.getElementById('detailModal');
document.getElementById('closeModal')?.addEventListener('click', () => detailModal.classList.remove('open'));
detailModal?.addEventListener('click', e => { if (e.target === detailModal) detailModal.classList.remove('open'); });

let currentEditBooking = null;

function viewDetail(b) {
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '—';
  const price = b.totalAmount ? 'LKR ' + Number(b.totalAmount).toLocaleString() : '—';
  const statusCls = (b.status || 'PENDING').toLowerCase();
  const guideStatusCls = (b.guideStatus || 'PENDING').toLowerCase();
  const theme = getTheme(b);

  document.getElementById('detailTitle').textContent = '📋 Trip Details';
  document.getElementById('detailBody').innerHTML = `
    <div style="background:${theme.gradient};height:100px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:2.5rem;margin-bottom:1.25rem">${theme.emoji}</div>
    <div class="db-detail-row"><span class="db-detail-label">Package</span><span class="db-detail-value">${b.packageTitle || b.destination || 'Tour'}</span></div>
    <div class="db-detail-row"><span class="db-detail-label">Status</span><span class="db-txn-status ${statusCls}">${b.status || 'PENDING'}</span></div>
    ${b.guideName ? `<div class="db-detail-row"><span class="db-detail-label">Guide</span><span class="db-detail-value">${b.guideName}</span></div>` : ''}
    ${b.guideName ? `<div class="db-detail-row"><span class="db-detail-label">Guide Status</span><span class="db-txn-status ${guideStatusCls}">${b.guideStatus || 'PENDING'}</span></div>` : ''}
    <div class="db-detail-row"><span class="db-detail-label">Start Date</span><span class="db-detail-value">${fmtDate(b.startDate)}</span></div>
    <div class="db-detail-row"><span class="db-detail-label">End Date</span><span class="db-detail-value">${fmtDate(b.endDate)}</span></div>
    <div class="db-detail-row"><span class="db-detail-label">Guests</span><span class="db-detail-value">${b.numberOfGuests || 1}</span></div>
    <div class="db-detail-row"><span class="db-detail-label">Total Amount</span><span class="db-detail-value" style="color:var(--primary);font-weight:700">${price}</span></div>
    <div class="db-detail-row"><span class="db-detail-label">Booking ID</span><span class="db-detail-value">#${b.id}</span></div>`;

  // Different actions based on status
  let footerHTML = '';
  if (b.status === 'PENDING') {
    footerHTML = `
      <button class="db-btn ghost" onclick="document.getElementById('detailModal').classList.remove('open')">Close</button>
      <button class="db-btn secondary" onclick="downloadBookingPdf(${b.id})">📄 PDF</button>
      <button class="db-btn primary" onclick='openEditModal(${JSON.stringify(b).replace(/'/g,"&#39;")})'>✏️ Edit</button>
      <button class="db-btn warning" onclick="cancelBooking(${b.id})">❌ Cancel</button>
      <button class="db-btn danger" onclick="openDeleteModal(${b.id})">🗑️ Delete</button>`;
  } else if (b.status === 'CONFIRMED') {
    footerHTML = `
      <button class="db-btn ghost" onclick="document.getElementById('detailModal').classList.remove('open')">Close</button>
      <button class="db-btn secondary" onclick="downloadBookingPdf(${b.id})">📄 PDF</button>
      <button class="db-btn warning" onclick="cancelBooking(${b.id})">❌ Cancel</button>`;
  } else {
    footerHTML = `
      <button class="db-btn ghost" onclick="document.getElementById('detailModal').classList.remove('open')">Close</button>
      <button class="db-btn primary" onclick="downloadBookingPdf(${b.id})">📄 Download PDF</button>
      <button class="db-btn danger" onclick="openDeleteModal(${b.id})">🗑️ Delete</button>`;
  }

  document.getElementById('detailFooter').innerHTML = footerHTML;
  detailModal.classList.add('open');
}

async function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  try {
    const res = await fetch(`${API}/bookings/${id}/cancel`, { method: 'PATCH' });
    if (!res.ok) throw new Error();
    detailModal.classList.remove('open');
    showToast('Booking cancelled successfully');
    loadBookings();
  } catch { showToast('Failed to cancel booking', 'error'); }
}

/* ── PDF Download ── */
async function downloadBookingPdf(id) {
  try {
    const res = await fetch(`${API}/pdf/booking/${id}`);
    if (!res.ok) throw new Error();
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking_${id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('PDF downloaded successfully!');
  } catch {
    showToast('Failed to download PDF', 'error');
  }
}

/* ══════════════════════════════════════
   PAYMENTS
   ══════════════════════════════════════ */
function renderPayments() {
  const paid = allBookings.filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED');
  const pending = allBookings.filter(b => b.status === 'PENDING');
  const cancelled = allBookings.filter(b => b.status === 'CANCELLED');
  const sum = arr => arr.reduce((s, b) => s + (b.totalAmount || 0), 0);

  document.getElementById('payTotal').textContent = 'LKR ' + sum(paid).toLocaleString();
  document.getElementById('payPending').textContent = 'LKR ' + sum(pending).toLocaleString();
  document.getElementById('payRefunded').textContent = 'LKR ' + sum(cancelled).toLocaleString();

  const el = document.getElementById('txnTable');
  if (!allBookings.length) {
    el.innerHTML = '<div class="db-empty-state sm"><p>No transactions found.</p></div>';
    return;
  }

  el.innerHTML = allBookings.map(b => {
    const statusCls = (b.status || 'PENDING').toLowerCase();
    const date = b.startDate ? new Date(b.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
    const amount = b.totalAmount ? 'LKR ' + Number(b.totalAmount).toLocaleString() : '—';
    const theme = getTheme(b);
    return `
      <div class="db-txn-row">
        <div class="db-txn-icon">${theme.emoji}</div>
        <div class="db-txn-info">
          <span class="db-txn-name">${b.packageTitle || b.destination || 'Tour Package'}</span>
          <span class="db-txn-date">${date}</span>
        </div>
        <span class="db-txn-amount">${amount}</span>
        <span class="db-txn-status ${statusCls}">${b.status || 'PENDING'}</span>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   ACTIVITY FEED
   ══════════════════════════════════════ */
function renderActivity() {
  const el = document.getElementById('activityFeed');
  if (!allBookings.length) {
    el.innerHTML = '<div class="db-empty-state sm"><p>No recent activity yet.</p></div>';
    return;
  }

  el.innerHTML = allBookings.slice(0, 8).map(b => {
    const date = b.startDate ? new Date(b.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const title = b.packageTitle || b.destination || 'Tour';
    let icon = '📋', type = 'booking', text = '';
    switch (b.status) {
      case 'CONFIRMED': icon = '✅'; type = 'confirmed'; text = `Booking <strong>${title}</strong> confirmed`; break;
      case 'COMPLETED': icon = '🏆'; type = 'completed'; text = `Completed trip to <strong>${title}</strong>`; break;
      case 'CANCELLED': icon = '❌'; type = 'cancelled'; text = `Cancelled booking for <strong>${title}</strong>`; break;
      default: icon = '⏳'; type = 'booking'; text = `Booked <strong>${title}</strong> — awaiting confirmation`; break;
    }
    return `
      <div class="db-activity-item">
        <div class="db-activity-icon ${type}">${icon}</div>
        <div class="db-activity-text">
          <p>${text}</p>
        </div>
        <span class="db-activity-time">${date}</span>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   NOTIFICATIONS
   ══════════════════════════════════════ */
function renderNotifications() {
  const list = document.getElementById('notifList');
  const dot = document.getElementById('notifDot');
  const pending = allBookings.filter(b => b.status === 'PENDING');
  const confirmed = allBookings.filter(b => b.status === 'CONFIRMED');

  const notifs = [];
  if (pending.length) {
    notifs.push({ icon: 'booking', emoji: '⏳', title: `${pending.length} booking${pending.length > 1 ? 's' : ''} pending`, time: 'Awaiting confirmation' });
  }
  if (confirmed.length) {
    notifs.push({ icon: 'payment', emoji: '✅', title: `${confirmed.length} trip${confirmed.length > 1 ? 's' : ''} confirmed`, time: 'Ready to travel' });
  }
  notifs.push({ icon: 'review', emoji: '⭐', title: 'Share your experience', time: 'Write a review for your trips' });

  if (notifs.length) {
    dot.classList.add('show');
    list.innerHTML = notifs.map(n => `
      <div class="db-notif-item">
        <div class="icon ${n.icon}">${n.emoji}</div>
        <div class="text">
          <strong>${n.title}</strong>
          <span>${n.time}</span>
        </div>
      </div>`).join('');
  } else {
    dot.classList.remove('show');
    list.innerHTML = '<div class="db-notif-empty">No new notifications</div>';
  }
}

/* ══════════════════════════════════════
   REVIEWS
   ══════════════════════════════════════ */
let selectedRating = 0;

function populateReviewSelect() {
  const sel = document.getElementById('reviewBookingSelect');
  const eligible = allBookings.filter(b => b.status === 'COMPLETED' || b.status === 'CONFIRMED');
  sel.innerHTML = '<option value="">Choose a completed booking...</option>' +
    eligible.map(b => `<option value="${b.id}">${b.packageTitle || b.destination || 'Tour #' + b.id}</option>`).join('');
}

// Star Picker
const starLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

function initStarPicker() {
  const stars = document.querySelectorAll('.db-star');
  if (!stars.length) return;
  
  stars.forEach(star => {
    star.addEventListener('mouseenter', () => {
      const v = parseInt(star.dataset.v);
      stars.forEach(s => s.classList.toggle('hovered', parseInt(s.dataset.v) <= v));
      const label = document.getElementById('starLabel');
      if (label) label.textContent = starLabels[v];
    });
    star.addEventListener('mouseleave', () => {
      stars.forEach(s => s.classList.remove('hovered'));
      const label = document.getElementById('starLabel');
      if (label) label.textContent = selectedRating ? starLabels[selectedRating] : 'Select a rating';
    });
    star.addEventListener('click', () => {
      selectedRating = parseInt(star.dataset.v);
      const ratingInput = document.getElementById('ratingValue');
      if (ratingInput) ratingInput.value = selectedRating;
      stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.v) <= selectedRating));
      const label = document.getElementById('starLabel');
      if (label) label.textContent = starLabels[selectedRating];
    });
  });
}

// Initialize star picker when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStarPicker);
} else {
  initStarPicker();
}

// Submit Review
document.getElementById('reviewForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const c = getCustomer();
  if (!c) return;
  const bookingId = document.getElementById('reviewBookingSelect').value;
  const rating = parseInt(document.getElementById('ratingValue').value);
  const text = document.getElementById('reviewText').value.trim();
  if (!bookingId) { showToast('Please select a booking', 'error'); return; }
  if (rating < 1) { showToast('Please select a rating', 'error'); return; }

  try {
    // Get package info from booking
    const booking = allBookings.find(b => b.id === parseInt(bookingId));
    const res = await fetch(`${API}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: c.fullName,
        customerEmail: c.email,
        rating: rating,
        comment: text,
        packageId: booking?.packageId || null,
        guideId: booking?.guideId || null
      })
    });
    if (!res.ok) throw new Error();
    showToast('Review submitted successfully!');
    document.getElementById('reviewForm').reset();
    selectedRating = 0;
    document.querySelectorAll('.db-star').forEach(s => s.classList.remove('active'));
    document.getElementById('starLabel').textContent = 'Select a rating';
    loadReviews();
  } catch { showToast('Failed to submit review', 'error'); }
});

// Load Reviews
async function loadReviews() {
  const c = getCustomer();
  if (!c) return;
  try {
    const res = await fetch(`${API}/reviews/email/${encodeURIComponent(c.email)}`);
    if (!res.ok) return;
    const mine = await res.json();
    document.getElementById('sReviews').textContent = mine.length;
    renderReviewStats(mine);
    renderReviews(mine);
  } catch { /* silent */ }
}
loadReviews();

function renderReviewStats(reviews) {
  if (!reviews.length) return;
  const avg = (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1);
  document.getElementById('avgRating').textContent = avg;
  document.getElementById('totalReviewCount').textContent = reviews.length + ' review' + (reviews.length > 1 ? 's' : '');
  const filled = Math.round(parseFloat(avg));
  document.getElementById('avgStars').textContent = '★'.repeat(filled) + '☆'.repeat(5 - filled);

  // Rating bars
  const counts = [0, 0, 0, 0, 0];
  reviews.forEach(r => { if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1]++; });
  const bars = document.querySelectorAll('.db-rbar');
  for (let i = 0; i < 5; i++) {
    const bar = bars[4 - i]; // 5 stars first
    const pct = reviews.length ? (counts[i] / reviews.length * 100) : 0;
    bar.querySelector('.db-rbar-fill').style.width = pct + '%';
    bar.querySelectorAll('span')[1].textContent = counts[i];
  }
}

function renderReviews(reviews) {
  const el = document.getElementById('reviewsList');
  if (!reviews.length) {
    el.innerHTML = '<div class="db-empty-state sm"><p>You haven\'t written any reviews yet.</p></div>';
    return;
  }
  el.innerHTML = reviews.map(r => {
    const stars = '★'.repeat(r.rating || 0) + '☆'.repeat(5 - (r.rating || 0));
    const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const title = r.tourPackage?.title || 'Tour Package';
    return `
      <div class="db-review-card">
        <div class="db-review-card-top">
          <h4>${title}</h4>
          <span class="stars">${stars}</span>
        </div>
        <p>${r.comment || ''}</p>
        <span class="date">${date}</span>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   COMPLAINTS
   ══════════════════════════════════════ */

function populateComplaintSelect() {
  const sel = document.getElementById('complaintBookingSelect');
  if (!sel) return;
  sel.innerHTML = '<option value="">Choose a booking...</option>' +
    allBookings.map(b => {
      const guide = b.guideName || 'Assigned Guide';
      return `<option value="${b.id}" data-guide-id="${b.guideId || ''}">${b.packageTitle || b.destination || 'Tour #' + b.id} - Guide: ${guide}</option>`;
    }).join('');
}

// Submit Complaint
document.getElementById('complaintForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const c = getCustomer();
  if (!c) return;
  
  const bookingId = document.getElementById('complaintBookingSelect').value;
  const type = document.getElementById('complaintType').value;
  const message = document.getElementById('complaintMessage').value.trim();
  
  if (!bookingId) { showToast('Please select a booking', 'error'); return; }
  if (!message) { showToast('Please describe the issue', 'error'); return; }
  
  const booking = allBookings.find(b => b.id === parseInt(bookingId));
  
  try {
    const res = await fetch(`${API}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: c.fullName,
        customerEmail: c.email,
        booking: { id: parseInt(bookingId) },
        tourGuide: booking?.guideId ? { id: booking.guideId } : null,
        message: message,
        type: type,
        rating: 1 // Default rating for complaints
      })
    });
    if (!res.ok) throw new Error();
    showToast('Complaint submitted successfully!');
    document.getElementById('complaintForm').reset();
    loadComplaints();
  } catch { showToast('Failed to submit complaint', 'error'); }
});

// Load Customer's Complaints
async function loadComplaints() {
  const c = getCustomer();
  if (!c) return;
  try {
    const res = await fetch(`${API}/complaints/customer/${encodeURIComponent(c.email)}`);
    if (!res.ok) return;
    const mine = await res.json();
    renderComplaints(mine);
  } catch { /* silent */ }
}
loadComplaints();

function renderComplaints(complaints) {
  const el = document.getElementById('complaintsList');
  if (!el) return;
  if (!complaints.length) {
    el.innerHTML = '<div class="db-empty-state sm"><p>No complaints filed.</p></div>';
    return;
  }
  el.innerHTML = complaints.map(c => {
    const date = c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const statusClass = c.status === 'RESOLVED' ? 'success' : c.status === 'RESPONDED' ? 'warning' : 'pending';
    const guide = c.tourGuide?.name || 'N/A';
    return `
      <div class="db-review-card" style="border-left: 3px solid ${c.type === 'COMPLAINT' ? '#ef4444' : '#f59e0b'};">
        <div class="db-review-card-top">
          <h4>${c.type === 'COMPLAINT' ? '⚠️ Complaint' : '💬 Feedback'}</h4>
          <span class="db-badge ${statusClass}">${c.status}</span>
        </div>
        <p><strong>Guide:</strong> ${guide}</p>
        <p>${c.message || ''}</p>
        ${c.adminResponse ? `<p style="margin-top: 0.75rem; padding: 0.75rem; background: #f0fdf4; border-radius: 8px;"><strong>Admin Response:</strong> ${c.adminResponse}</p>` : ''}
        <span class="date">${date}</span>
      </div>`;
  }).join('');
}

/* ══════════════════════════════════════
   PROFILE FORM
   ══════════════════════════════════════ */
function loadProfile() {
  const c = getCustomer();
  if (!c) return;
  document.getElementById('inpFullName').value = c.fullName || '';
  document.getElementById('inpPhone').value = c.phone || '';
  document.getElementById('inpEmail').value = c.email || '';
  document.getElementById('inpCountry').value = c.country || '';
  document.getElementById('inpAddress').value = c.address || '';
  updateProfileProgress(c);
}
loadProfile();

function updateProfileProgress(c) {
  const fields = ['fullName', 'phone', 'email', 'country', 'address'];
  const filled = fields.filter(f => c[f] && c[f].trim()).length;
  const pct = Math.round((filled / fields.length) * 100);
  document.getElementById('profileProgress').style.width = pct + '%';
  document.getElementById('profileProgressLabel').textContent = pct + '%';
}

document.getElementById('profileForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const c = getCustomer();
  if (!c) return;

  const body = {
    fullName: document.getElementById('inpFullName').value.trim(),
    phone: document.getElementById('inpPhone').value.trim(),
    country: document.getElementById('inpCountry').value.trim(),
    address: document.getElementById('inpAddress').value.trim()
  };

  try {
    const res = await fetch(`${API}/customers/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error();
    const updated = await res.json();
    setCustomer(updated);
    populateUser();
    updateProfileProgress(updated);
    showToast('Profile updated successfully!');
  } catch { showToast('Failed to update profile', 'error'); }
});

/* ══════════════════════════════════════
   PASSWORD CHANGE
   ══════════════════════════════════════ */
document.getElementById('passwordForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const c = getCustomer();
  if (!c) return;

  const currentPw = document.getElementById('pwCurrent').value;
  const newPw = document.getElementById('pwNew').value;
  const confirmPw = document.getElementById('pwConfirm').value;

  if (newPw !== confirmPw) { showToast('Passwords do not match', 'error'); return; }
  if (newPw.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }

  try {
    const lr = await fetch(`${API}/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: c.email, password: currentPw })
    });
    if (!lr.ok) { showToast('Current password is incorrect', 'error'); return; }
  } catch { showToast('Failed to verify password', 'error'); return; }

  try {
    const res = await fetch(`${API}/customers/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...c, password: newPw })
    });
    if (!res.ok) throw new Error();
    showToast('Password changed successfully!');
    document.getElementById('passwordForm').reset();
  } catch { showToast('Failed to change password', 'error'); }
});

/* ══════════════════════════════════════
   URL HASH ROUTING
   ══════════════════════════════════════ */
const hash = window.location.hash.replace('#', '');
if (['dashboard', 'trips', 'reviews', 'payments', 'settings'].includes(hash)) {
  switchTab(hash);
}

/* ══════════════════════════════════════
   KEYBOARD SHORTCUT (Cmd+K -> Search)
   ══════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('globalSearch')?.focus();
  }
  if (e.key === 'Escape') {
    detailModal.classList.remove('open');
    document.getElementById('editModal')?.classList.remove('open');
    document.getElementById('deleteModal')?.classList.remove('open');
    document.getElementById('userDropdown').classList.remove('open');
    document.getElementById('notifPanel').classList.remove('open');
  }
});

/* ══════════════════════════════════════
   EDIT BOOKING MODAL
   ══════════════════════════════════════ */
const editModal = document.getElementById('editModal');
const deleteModal = document.getElementById('deleteModal');

document.getElementById('closeEditModal')?.addEventListener('click', () => editModal.classList.remove('open'));
editModal?.addEventListener('click', e => { if (e.target === editModal) editModal.classList.remove('open'); });

document.getElementById('closeDeleteModal')?.addEventListener('click', () => deleteModal.classList.remove('open'));
deleteModal?.addEventListener('click', e => { if (e.target === deleteModal) deleteModal.classList.remove('open'); });

function openEditModal(b) {
  currentEditBooking = b;
  detailModal.classList.remove('open');
  
  document.getElementById('editBookingId').value = b.id;
  document.getElementById('editStartDate').value = b.startDate || '';
  document.getElementById('editEndDate').value = b.endDate || '';
  document.getElementById('editGuests').value = b.numberOfGuests || 1;
  document.getElementById('editAmount').value = b.totalAmount || 0;
  document.getElementById('editPackageName').textContent = b.packageTitle || b.destination || 'Tour Package';
  document.getElementById('editGuideName').textContent = b.guideName || 'No guide assigned';
  
  // Set min date for dates
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('editStartDate').min = today;
  
  editModal.classList.add('open');
}

document.getElementById('saveEditBtn')?.addEventListener('click', async () => {
  const id = document.getElementById('editBookingId').value;
  const startDate = document.getElementById('editStartDate').value;
  const endDate = document.getElementById('editEndDate').value;
  const numberOfGuests = parseInt(document.getElementById('editGuests').value);
  const totalAmount = parseFloat(document.getElementById('editAmount').value);
  
  if (!startDate || !endDate) {
    showToast('Please fill in all dates', 'error');
    return;
  }
  
  if (new Date(endDate) < new Date(startDate)) {
    showToast('End date must be after start date', 'error');
    return;
  }
  
  const btn = document.getElementById('saveEditBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';
  
  try {
    // Build update body - keep existing package and guide
    const updateBody = {
      customerName: currentEditBooking.customerName,
      customerEmail: currentEditBooking.customerEmail,
      customerPhone: currentEditBooking.customerPhone || '',
      startDate: startDate,
      endDate: endDate,
      numberOfGuests: numberOfGuests,
      totalAmount: totalAmount,
      status: currentEditBooking.status,
      guideStatus: currentEditBooking.guideStatus
    };
    
    // Include package if exists
    if (currentEditBooking.packageId) {
      updateBody.tourPackage = { id: currentEditBooking.packageId };
    }
    
    // Include guide if exists
    if (currentEditBooking.guideId) {
      updateBody.tourGuide = { id: currentEditBooking.guideId };
    }
    
    const res = await fetch(`${API}/bookings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateBody)
    });
    
    if (!res.ok) throw new Error();
    
    editModal.classList.remove('open');
    showToast('Booking updated successfully! Changes will reflect in admin & guide dashboards.');
    loadBookings(); // Refresh data
  } catch {
    showToast('Failed to update booking', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '💾 Save Changes';
  }
});

/* ══════════════════════════════════════
   DELETE BOOKING
   ══════════════════════════════════════ */
function openDeleteModal(id) {
  document.getElementById('deleteBookingId').value = id;
  detailModal.classList.remove('open');
  deleteModal.classList.add('open');
}

document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
  const id = document.getElementById('deleteBookingId').value;
  const btn = document.getElementById('confirmDeleteBtn');
  btn.disabled = true;
  btn.textContent = 'Deleting...';
  
  try {
    const res = await fetch(`${API}/bookings/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    
    deleteModal.classList.remove('open');
    showToast('Booking deleted permanently!');
    loadBookings(); // Refresh data
  } catch {
    showToast('Failed to delete booking', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '🗑️ Delete';
  }
});
