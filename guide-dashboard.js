/* ═══════════════════════════════════════════════════════
   Tour Guide Dashboard – JavaScript
   API: http://localhost:8081/api
   ═══════════════════════════════════════════════════════ */

const API = 'http://localhost:8081/api';

/* ── Session Helpers ── */
const getGuide = () => { try { return JSON.parse(localStorage.getItem('smarttour_guide')); } catch { return null; } };
const setGuide = g => localStorage.setItem('smarttour_guide', JSON.stringify(g));
const clearGuide = () => localStorage.removeItem('smarttour_guide');

// Auto-login: Create default guide if none exists
if (!getGuide()) {
  const testGuide = {
    id: 1,
    name: "Test Guide",
    email: "guide@smarttour.lk",
    phone: "+94771234567",
    specialization: "Cultural Tours",
    languages: "English, Sinhala, Tamil",
    location: "Colombo",
    rating: 4.8,
    totalReviews: 25,
    available: true,
    active: true,
    imageUrl: null
  };
  setGuide(testGuide);
}

/* ── Auth Guard ── */
const guide = getGuide();
if (!guide) window.location.href = 'index.html';

/* ── State ── */
let allBookings = [];
let currentFilter = 'all';

/* ══════════════════════════════════════
   POPULATE UI
   ══════════════════════════════════════ */
function populateGuide() {
  const g = getGuide();
  if (!g) return;
  const initial = (g.name || 'G').charAt(0).toUpperCase();
  const name = g.name || 'Tour Guide';
  const email = g.email || '';

  // Header
  document.getElementById('headerAvatar').textContent = initial;
  document.getElementById('headerName').textContent = name;
  // Sidebar
  document.getElementById('sideAvatar').textContent = initial;
  document.getElementById('sideName').textContent = name;
  document.getElementById('sideEmail').textContent = email;
  // Welcome
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  document.getElementById('welcomeMsg').textContent = `${greeting}, ${name.split(' ')[0]}!`;
  // Rating
  document.getElementById('sRating').textContent = (g.rating || 0).toFixed(1);
  document.getElementById('ratingBig').textContent = (g.rating || 0).toFixed(1);
  document.getElementById('reviewCount').textContent = g.totalReviews || 0;
  // Availability
  updateAvailabilityUI(g.available !== false);
  // Settings form
  document.getElementById('settingName').value = g.name || '';
  document.getElementById('settingPhone').value = g.phone || '';
  document.getElementById('settingSpecialization').value = g.specialization || '';
  document.getElementById('settingLanguages').value = g.languages || '';
  document.getElementById('settingLocation').value = g.location || '';
}
populateGuide();

function updateAvailabilityUI(available) {
  const btn = document.getElementById('availabilityToggle');
  const text = document.getElementById('availabilityText');
  if (available) {
    btn.classList.remove('unavailable');
    text.textContent = 'Available';
  } else {
    btn.classList.add('unavailable');
    text.textContent = 'Unavailable';
  }
}

/* ══════════════════════════════════════
   TAB SWITCHING
   ══════════════════════════════════════ */
function switchTab(tab) {
  document.querySelectorAll('.gd-nav-item').forEach(b => b.classList.remove('active'));
  const navItem = document.querySelector(`.gd-nav-item[data-tab="${tab}"]`);
  if (navItem) navItem.classList.add('active');
  document.querySelectorAll('.gd-tab').forEach(s => s.classList.remove('active'));
  const tabEl = document.getElementById(`tab-${tab}`);
  if (tabEl) tabEl.classList.add('active');
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.querySelector('.gd-overlay')?.classList.remove('show');
  // Update URL
  history.replaceState(null, '', '#' + tab);
}

// Nav click handler
document.querySelectorAll('.gd-nav-item[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Load tab from URL
const hash = window.location.hash.slice(1);
if (hash) switchTab(hash);

/* ══════════════════════════════════════
   MOBILE SIDEBAR
   ══════════════════════════════════════ */
document.getElementById('hamburger')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.add('open');
  document.querySelector('.gd-overlay')?.classList.add('show');
});

document.getElementById('closeSidebar')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.querySelector('.gd-overlay')?.classList.remove('show');
});

document.querySelector('.gd-overlay')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.querySelector('.gd-overlay')?.classList.remove('show');
});

/* ══════════════════════════════════════
   LOAD BOOKINGS
   ══════════════════════════════════════ */
async function loadBookings() {
  const g = getGuide();
  if (!g) return;

  try {
    const res = await fetch(`${API}/guide-auth/bookings/${g.id}`);
    if (!res.ok) throw new Error();
    allBookings = await res.json();
    
    renderStats();
    renderPendingRequests();
    renderBookingsList();
    updateBadges();
  } catch (e) {
    console.error('Failed to load bookings:', e);
    showToast('Failed to load bookings', 'error');
  }
}
loadBookings();

/* ══════════════════════════════════════
   RENDER STATS
   ══════════════════════════════════════ */
function renderStats() {
  const total = allBookings.length;
  const pending = allBookings.filter(b => b.guideStatus === 'PENDING').length;
  const accepted = allBookings.filter(b => b.guideStatus === 'ACCEPTED').length;
  
  const totalEl = document.getElementById('sTotalBookings');
  const pendingEl = document.getElementById('sPending');
  const acceptedEl = document.getElementById('sAccepted');
  
  if (totalEl) totalEl.textContent = total;
  if (pendingEl) pendingEl.textContent = pending;
  if (acceptedEl) acceptedEl.textContent = accepted;
}

function updateBadges() {
  const total = allBookings.length;
  const pending = allBookings.filter(b => b.guideStatus === 'PENDING').length;
  document.getElementById('bookingsBadge').textContent = total;
  
  // Notification dot
  const notifDot = document.getElementById('notifDot');
  if (pending > 0) {
    notifDot.classList.add('show');
  } else {
    notifDot.classList.remove('show');
  }
}

/* ══════════════════════════════════════
   RENDER PENDING REQUESTS (Dashboard)
   ══════════════════════════════════════ */
function renderPendingRequests() {
  const grid = document.getElementById('pendingGrid');
  const pending = allBookings.filter(b => b.guideStatus === 'PENDING');

  if (!pending.length) {
    grid.innerHTML = `
      <div class="gd-empty-state">
        <div class="gd-empty-icon">✨</div>
        <p>No pending booking requests</p>
      </div>`;
    return;
  }

  grid.innerHTML = pending.map(b => buildBookingCard(b, true)).join('');
}

function buildBookingCard(b, showActions = false) {
  const statusClass = (b.guideStatus || 'PENDING').toLowerCase();
  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—';
  
  return `
    <div class="gd-booking-card">
      <div class="gd-booking-header">
        <div>
          <div class="gd-booking-title">${esc(b.packageTitle)}</div>
          <div class="gd-booking-id">Booking #${b.id}</div>
        </div>
        <span class="gd-booking-status ${statusClass}">${b.guideStatus || 'PENDING'}</span>
      </div>
      <div class="gd-booking-body">
        <div class="gd-booking-row">
          <span>👤 Customer:</span>
          <span>${esc(b.customerName)}</span>
        </div>
        <div class="gd-booking-row">
          <span>📧 Email:</span>
          <span>${esc(b.customerEmail)}</span>
        </div>
        <div class="gd-booking-row">
          <span>📅 Dates:</span>
          <span>${fmtDate(b.startDate)} → ${fmtDate(b.endDate)}</span>
        </div>
        <div class="gd-booking-row">
          <span>👥 Guests:</span>
          <span>${b.numberOfGuests}</span>
        </div>
        <div class="gd-booking-row">
          <span>💰 Amount:</span>
          <span style="color:var(--primary);font-weight:700">LKR ${Number(b.totalAmount).toLocaleString()}</span>
        </div>
      </div>
      ${showActions && b.guideStatus === 'PENDING' ? `
        <div class="gd-booking-footer">
          <button class="gd-btn reject" onclick="rejectBooking(${b.id})">✕ Reject</button>
          <button class="gd-btn accept" onclick="acceptBooking(${b.id})">✓ Accept</button>
        </div>
      ` : ''}
    </div>`;
}

/* ══════════════════════════════════════
   RENDER BOOKINGS LIST (Bookings Tab)
   ══════════════════════════════════════ */
function renderBookingsList() {
  const list = document.getElementById('bookingsList');
  let filtered = allBookings;
  
  if (currentFilter !== 'all') {
    filtered = allBookings.filter(b => b.guideStatus === currentFilter);
  }

  if (!filtered.length) {
    list.innerHTML = `
      <div class="gd-empty-state">
        <div class="gd-empty-icon">📋</div>
        <p>No bookings found</p>
      </div>`;
    return;
  }

  list.innerHTML = filtered.map(b => {
    const statusClass = (b.guideStatus || 'PENDING').toLowerCase();
    const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
    
    return `
      <div class="gd-booking-row-item">
        <div class="gd-booking-info">
          <h4>${esc(b.packageTitle)}</h4>
          <div class="gd-booking-meta">
            <span>👤 ${esc(b.customerName)}</span>
            <span>📅 ${fmtDate(b.startDate)}</span>
            <span>👥 ${b.numberOfGuests} guests</span>
          </div>
        </div>
        <span class="gd-booking-status ${statusClass}">${b.guideStatus || 'PENDING'}</span>
        <div style="display:flex;gap:0.5rem">
          ${b.guideStatus === 'PENDING' ? `
            <button class="gd-btn reject" onclick="rejectBooking(${b.id})" style="flex:none;padding:0.5rem 1rem">Reject</button>
            <button class="gd-btn accept" onclick="acceptBooking(${b.id})" style="flex:none;padding:0.5rem 1rem">Accept</button>
          ` : `<button class="gd-btn ghost" onclick="viewBookingDetail(${b.id})" style="flex:none;padding:0.5rem 1rem">View</button>`}
        </div>
      </div>`;
  }).join('');
}

/* ── Filter Tabs ── */
document.getElementById('filterTabs')?.addEventListener('click', e => {
  const btn = e.target.closest('.gd-ftab');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  document.querySelectorAll('.gd-ftab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderBookingsList();
});

/* ══════════════════════════════════════
   ACCEPT / REJECT BOOKING
   ══════════════════════════════════════ */
async function acceptBooking(id) {
  try {
    const res = await fetch(`${API}/guide-auth/bookings/${id}/accept`, { method: 'PATCH' });
    if (!res.ok) throw new Error();
    showToast('Booking accepted! Customer will be notified.');
    loadBookings();
  } catch {
    showToast('Failed to accept booking', 'error');
  }
}

async function rejectBooking(id) {
  if (!confirm('Are you sure you want to reject this booking?')) return;
  try {
    const res = await fetch(`${API}/guide-auth/bookings/${id}/reject`, { method: 'PATCH' });
    if (!res.ok) throw new Error();
    showToast('Booking rejected.');
    loadBookings();
  } catch {
    showToast('Failed to reject booking', 'error');
  }
}

/* ══════════════════════════════════════
   VIEW BOOKING DETAIL
   ══════════════════════════════════════ */
function viewBookingDetail(id) {
  const b = allBookings.find(x => x.id === id);
  if (!b) return;

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '—';
  const statusClass = (b.guideStatus || 'PENDING').toLowerCase();

  document.getElementById('detailTitle').textContent = '📋 Booking Details';
  document.getElementById('detailBody').innerHTML = `
    <div class="gd-detail-row"><span class="gd-detail-label">Package</span><span>${esc(b.packageTitle)}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Customer</span><span>${esc(b.customerName)}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Email</span><span>${esc(b.customerEmail)}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Phone</span><span>${esc(b.customerPhone || '—')}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Start Date</span><span>${fmtDate(b.startDate)}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">End Date</span><span>${fmtDate(b.endDate)}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Guests</span><span>${b.numberOfGuests}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Total Amount</span><span style="color:var(--primary);font-weight:700">LKR ${Number(b.totalAmount).toLocaleString()}</span></div>
    <div class="gd-detail-row"><span class="gd-detail-label">Status</span><span class="gd-booking-status ${statusClass}">${b.guideStatus || 'PENDING'}</span></div>
  `;
  document.getElementById('detailFooter').innerHTML = `<button class="gd-btn primary" onclick="closeModal()">Close</button>`;
  document.getElementById('detailModal').classList.add('open');
}

function closeModal() {
  document.getElementById('detailModal').classList.remove('open');
}

document.getElementById('closeModal')?.addEventListener('click', closeModal);
document.getElementById('detailModal')?.addEventListener('click', e => {
  if (e.target.id === 'detailModal') closeModal();
});

/* ══════════════════════════════════════
   AVAILABILITY TOGGLE
   ══════════════════════════════════════ */
document.getElementById('availabilityToggle')?.addEventListener('click', async () => {
  const g = getGuide();
  if (!g) return;

  try {
    const res = await fetch(`${API}/guide-auth/availability/${g.id}`, { method: 'PATCH' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    
    // Update local storage
    g.available = data.available;
    setGuide(g);
    
    updateAvailabilityUI(data.available);
    showToast(data.message);
  } catch {
    showToast('Failed to update availability', 'error');
  }
});

/* ══════════════════════════════════════
   SETTINGS FORM
   ══════════════════════════════════════ */
document.getElementById('settingsForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const g = getGuide();
  if (!g) return;

  const body = {
    name: document.getElementById('settingName').value,
    phone: document.getElementById('settingPhone').value,
    specialization: document.getElementById('settingSpecialization').value,
    languages: document.getElementById('settingLanguages').value,
    location: document.getElementById('settingLocation').value,
  };

  try {
    const res = await fetch(`${API}/guide-auth/profile/${g.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error();
    const data = await res.json();
    
    // Update local storage
    Object.assign(g, data);
    setGuide(g);
    
    populateGuide();
    showToast('Profile updated successfully!');
  } catch {
    showToast('Failed to update profile', 'error');
  }
});

/* ══════════════════════════════════════
   LOGOUT
   ══════════════════════════════════════ */
document.getElementById('logoutBtn')?.addEventListener('click', e => {
  e.preventDefault();
  clearGuide();
  window.location.href = 'index.html';
});

/* ══════════════════════════════════════
   REVIEWS - Load and display guide reviews
   ══════════════════════════════════════ */
async function loadReviews() {
  const g = getGuide();
  if (!g) return;
  
  try {
    const res = await fetch(`${API}/reviews/guide/${g.id}`);
    if (!res.ok) return;
    const reviews = await res.json();
    
    // Update review count and recalculate rating
    const totalReviews = reviews.length;
    let avgRating = 0;
    if (totalReviews > 0) {
      avgRating = reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / totalReviews;
    }
    
    // Update guide object with latest stats
    g.rating = avgRating;
    g.totalReviews = totalReviews;
    setGuide(g);
    
    // Update UI
    document.getElementById('sRating').textContent = avgRating.toFixed(1);
    document.getElementById('ratingBig').textContent = avgRating.toFixed(1);
    document.getElementById('reviewCount').textContent = totalReviews;
    
    // Render reviews list
    renderReviews(reviews);
  } catch (e) {
    console.error('Failed to load reviews:', e);
  }
}

function renderReviews(reviews) {
  const el = document.getElementById('reviewsList');
  if (!el) return;
  
  if (!reviews.length) {
    el.innerHTML = `
      <div class="gd-empty-state">
        <div class="gd-empty-icon">⭐</div>
        <p>No reviews yet. Complete tours to receive reviews!</p>
      </div>`;
    return;
  }
  
  el.innerHTML = reviews.map(r => {
    const stars = '★'.repeat(r.rating || 0) + '☆'.repeat(5 - (r.rating || 0));
    const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const initial = (r.customerName || 'U').charAt(0).toUpperCase();
    const packageTitle = r.tourPackage?.title || 'Tour';
    
    return `
      <div class="gd-review-card">
        <div class="gd-review-header">
          <div class="gd-review-avatar">${initial}</div>
          <div class="gd-review-info">
            <h4>${esc(r.customerName)}</h4>
            <span class="gd-review-package">${esc(packageTitle)}</span>
          </div>
          <div class="gd-review-rating">
            <span class="gd-review-stars">${stars}</span>
            <span class="gd-review-date">${date}</span>
          </div>
        </div>
        <p class="gd-review-comment">${esc(r.comment)}</p>
      </div>`;
  }).join('');
}

// Load reviews on page load
loadReviews();

/* ══════════════════════════════════════
   HELPERS
   ══════════════════════════════════════ */
function esc(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'gd-toast show' + (type === 'error' ? ' error' : '');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Make functions globally accessible
window.acceptBooking = acceptBooking;
window.rejectBooking = rejectBooking;
window.viewBookingDetail = viewBookingDetail;
window.closeModal = closeModal;
