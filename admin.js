/* ══════════════════════════════════════════════════════════
   Admin Dashboard – Full CRUD + Analytics (Spring Boot API)
   ══════════════════════════════════════════════════════════ */

const API = 'http://localhost:8081/api';

// ══════════════════════════
//  ADMIN AUTH
// ══════════════════════════

const loginOverlay = document.getElementById('loginOverlay');
const adminLoginForm = document.getElementById('adminLoginForm');
const loginError = document.getElementById('loginError');

function getAdmin() {
  const a = localStorage.getItem('smarttour_admin');
  return a ? JSON.parse(a) : null;
}

function setAdmin(admin) {
  localStorage.setItem('smarttour_admin', JSON.stringify(admin));
  loginOverlay.classList.add('hidden');
  document.getElementById('adminName').textContent = admin.fullName.split(' ')[0];
}

function logoutAdmin() {
  localStorage.removeItem('smarttour_admin');
  loginOverlay.classList.remove('hidden');
}

function checkAuth() {
  let admin = getAdmin();

  // Auto-login: Create default admin if none exists
  if (!admin) {
    admin = {
      id: 1,
      fullName: "Test Admin",
      email: "admin@smarttour.lk",
      phone: "+94771234567",
      role: "SUPER_ADMIN",
      active: true
    };
    localStorage.setItem('smarttour_admin', JSON.stringify(admin));
  }

  // Now proceed with normal auth flow
  if (admin) {
    loginOverlay.classList.add('hidden');
    document.getElementById('adminName').textContent = admin.fullName.split(' ')[0];
  } else {
    loginOverlay.classList.remove('hidden');
  }
}

adminLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const fd = new FormData(adminLoginForm);
  try {
    const res = await fetch(`${API}/admin-auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') })
    });
    const data = await res.json();
    if (res.ok) {
      setAdmin(data);
      loadOverview();
    } else {
      loginError.textContent = data.error || 'Login failed';
    }
  } catch {
    loginError.textContent = 'Unable to connect to server';
  }
});

// ── Navigation ──
const navItems   = document.querySelectorAll('.nav-item[data-section]');
const sections   = document.querySelectorAll('.content-section');
const pageTitle  = document.getElementById('pageTitle');
const menuToggle = document.getElementById('menuToggle');
const sidebar    = document.getElementById('sidebar');

navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    navItems.forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    const sec = item.dataset.section;
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById('sec-' + sec).classList.add('active');
    pageTitle.textContent = item.textContent.trim();
    sidebar.classList.remove('open');
    loadSection(sec);
  });
});

menuToggle?.addEventListener('click', () => sidebar.classList.toggle('open'));

// ── Modal ──
const overlay   = document.getElementById('modalOverlay');
const modalForm = document.getElementById('modalForm');
const modalTitle= document.getElementById('modalTitle');

function closeModal() { overlay.classList.remove('open'); modalForm.innerHTML = ''; }
overlay?.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

function openModal(title) {
  modalTitle.textContent = title;
  overlay.classList.add('open');
}

// ── Helpers ──
function esc(s) { const d = document.createElement('div'); d.textContent = s ?? ''; return d.innerHTML; }
function fmt(n) { return Number(n).toLocaleString(); }
function statusBadge(s) { return `<span class="status status-${(s||'').toLowerCase()}">${esc(s)}</span>`; }

async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok && res.status !== 204) {
    const errText = await res.text();
    throw new Error(errText || `HTTP ${res.status}`);
  }
  if (opts.method === 'DELETE' && res.status === 204) return null;
  if (res.headers.get('content-type')?.includes('application/pdf')) return res.blob();
  return res.json();
}

// ══════════════════════════
//  Section Loaders
// ══════════════════════════

function loadSection(sec) {
  switch (sec) {
    case 'overview':   loadOverview(); break;
    case 'packages':   loadPackages(); break;
    case 'bookings':   loadBookings(); break;
    case 'payments':   loadPayments(); break;
    case 'customers':  loadCustomers(); break;
    case 'guides':     loadGuides();   break;
    case 'guide-orders': loadGuideOrders(); break;
    case 'reviews':    loadReviews();  break;
    case 'complaints': loadComplaints(); break;
  }
}

// ── init ──
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadOverview();
});

// ══════════════════════════
//  OVERVIEW
// ══════════════════════════

async function loadOverview() {
  try {
    const s = await api('/admin/stats');
    document.getElementById('statBookings').textContent  = fmt(s.totalBookings);
    document.getElementById('statRevenue').textContent   = 'LKR ' + fmt(s.monthlyRevenue);
    document.getElementById('statGuides').textContent    = s.activeGuides;
    document.getElementById('statRating').textContent    = Number(s.averageRating).toFixed(1) + ' ⭐';
    document.getElementById('statConfirmed').textContent = fmt(s.confirmedBookings);
    document.getElementById('statMonth').textContent     = fmt(s.bookingsThisMonth);

    // popularity chart
    const pkgs = await api('/packages');
    const chart = document.getElementById('popularityChart');
    chart.innerHTML = '';
    const heights = [48, 70, 55, 86, 63]; // simulated until we have booking-per-package analytics
    pkgs.forEach((p, i) => {
      const h = heights[i % heights.length];
      chart.innerHTML += `<div class="bar-wrapper"><div class="bar" style="height:${h}%"></div><div class="bar-label">${esc(p.title.split(' ')[0])}</div></div>`;
    });

    // recent bookings
    const bookings = await api('/bookings');
    const tbody = document.querySelector('#recentBookingsTable tbody');
    tbody.innerHTML = '';
    bookings.slice(0, 5).forEach(b => {
      tbody.innerHTML += `<tr><td>${esc(b.customerName)}</td><td>${esc(b.tourPackage?.title || '—')}</td><td>${statusBadge(b.status)}</td></tr>`;
    });
  } catch(e) { console.error('Overview load failed', e); }
}

// ══════════════════════════
//  TOUR PACKAGES – CRUD
// ══════════════════════════

let pendingImageUrl = '';

async function loadPackages() {
  const tbody = document.querySelector('#packagesTable tbody');
  tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  try {
    const pkgs = await api('/packages/all');
    tbody.innerHTML = '';
    pkgs.forEach(p => {
      const imgSrc = p.imageUrl
        ? (p.imageUrl.startsWith('http') ? p.imageUrl : API.replace('/api','') + p.imageUrl)
        : '';
      const imgCell = imgSrc
        ? `<img src="${imgSrc}" class="pkg-thumb" alt="">`
        : `<span class="no-img">No image</span>`;
      tbody.innerHTML += `<tr>
        <td>${p.id}</td>
        <td class="img-cell">${imgCell}</td>
        <td>${esc(p.title)}</td>
        <td>${esc(p.destinations)}</td>
        <td>${p.durationDays}</td>
        <td>${fmt(p.price)}</td>
        <td>${p.active ? '✅' : '❌'}</td>
        <td class="action-btns">
          <button class="btn-sm btn-edit" onclick="editPackage(${p.id})">Edit</button>
          <button class="btn-sm btn-delete" onclick="deletePackage(${p.id})">Delete</button>
        </td>
      </tr>`;
    });
  } catch(e) { tbody.innerHTML = '<tr><td colspan="8">Failed to load</td></tr>'; }
}

function packageFormHTML(p = {}) {
  const existingImg = p.imageUrl
    ? (p.imageUrl.startsWith('http') ? p.imageUrl : API.replace('/api','') + p.imageUrl)
    : '';
  return `
    <div class="form-group"><label>Title</label><input name="title" value="${esc(p.title)}" required></div>
    <div class="form-group"><label>Description</label><textarea name="description">${esc(p.description)}</textarea></div>
    <div class="form-group"><label>Destinations (comma-separated)</label><input name="destinations" value="${esc(p.destinations)}" required></div>
    <div class="form-row">
      <div class="form-group"><label>Duration (Days)</label><input name="durationDays" type="number" min="1" value="${p.durationDays || ''}" required></div>
      <div class="form-group"><label>Price (LKR)</label><input name="price" type="number" min="0" step="100" value="${p.price || ''}" required></div>
    </div>
    <div class="form-group">
      <label>Package Image</label>
      <input type="hidden" name="imageUrl" value="${esc(p.imageUrl)}">
      <div class="image-upload-area" id="dropZone">
        ${existingImg ? `
          <div class="upload-preview" id="uploadPreview">
            <img src="${existingImg}" alt="preview">
            <button type="button" class="remove-img-btn" onclick="removeImage()">✕</button>
          </div>
        ` : `
          <div class="upload-placeholder" id="uploadPlaceholder">
            <span class="upload-icon">📷</span>
            <p>Drag & drop an image here</p>
            <label class="upload-browse-btn">Browse Files
              <input type="file" accept="image/*" id="imgFileInput" hidden>
            </label>
            <span class="upload-hint">JPG, PNG, WEBP — Max 5 MB</span>
          </div>
        `}
      </div>
      <div class="upload-progress" id="uploadProgress" style="display:none">
        <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
        <span class="progress-text" id="progressText">0%</span>
      </div>
    </div>
    <div class="form-actions">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn-primary">${p.id ? 'Update' : 'Create'}</button>
    </div>`;
}

function setupImageUpload() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('imgFileInput');
  if (!dropZone) return;

  ['dragenter','dragover'].forEach(evt => dropZone.addEventListener(evt, e => { e.preventDefault(); dropZone.classList.add('drag-over'); }));
  ['dragleave','drop'].forEach(evt => dropZone.addEventListener(evt, e => { e.preventDefault(); dropZone.classList.remove('drag-over'); }));

  dropZone.addEventListener('drop', e => {
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) uploadImage(file);
  });

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) uploadImage(fileInput.files[0]);
    });
  }
}

async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) { alert('File too large (max 5 MB)'); return; }

  const progressWrap = document.getElementById('uploadProgress');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  progressWrap.style.display = 'flex';

  // Simulated progress
  let pct = 0;
  const interval = setInterval(() => {
    pct = Math.min(pct + Math.random() * 20, 90);
    progressFill.style.width = pct + '%';
    progressText.textContent = Math.round(pct) + '%';
  }, 150);

  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(API.replace('/api','') + '/api/upload', { method: 'POST', body: fd });
    const data = await res.json();

    clearInterval(interval);
    progressFill.style.width = '100%';
    progressText.textContent = '100%';

    if (data.url) {
      pendingImageUrl = data.url;
      document.querySelector('input[name="imageUrl"]').value = data.url;
      // Show preview
      const dropZone = document.getElementById('dropZone');
      const imgSrc = API.replace('/api','') + data.url;
      dropZone.innerHTML = `<div class="upload-preview" id="uploadPreview">
        <img src="${imgSrc}" alt="preview">
        <button type="button" class="remove-img-btn" onclick="removeImage()">✕</button>
      </div>`;
    }

    setTimeout(() => { progressWrap.style.display = 'none'; }, 600);
  } catch(err) {
    clearInterval(interval);
    progressWrap.style.display = 'none';
    alert('Upload failed: ' + err.message);
  }
}

function removeImage() {
  pendingImageUrl = '';
  document.querySelector('input[name="imageUrl"]').value = '';
  const dropZone = document.getElementById('dropZone');
  dropZone.innerHTML = `
    <div class="upload-placeholder" id="uploadPlaceholder">
      <span class="upload-icon">📷</span>
      <p>Drag & drop an image here</p>
      <label class="upload-browse-btn">Browse Files
        <input type="file" accept="image/*" id="imgFileInput" hidden>
      </label>
      <span class="upload-hint">JPG, PNG, WEBP — Max 5 MB</span>
    </div>`;
  setupImageUpload();
}

function openPackageForm() {
  pendingImageUrl = '';
  modalForm.innerHTML = packageFormHTML();
  openModal('Add Tour Package');
  setupImageUpload();
  modalForm.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    await api('/packages', { method: 'POST', body: JSON.stringify({
      title: fd.get('title'), description: fd.get('description'), destinations: fd.get('destinations'),
      durationDays: +fd.get('durationDays'), price: +fd.get('price'), imageUrl: fd.get('imageUrl') || pendingImageUrl, active: true
    })});
    closeModal(); loadPackages();
  };
}

async function editPackage(id) {
  const p = await api('/packages/' + id);
  pendingImageUrl = p.imageUrl || '';
  modalForm.innerHTML = packageFormHTML(p);
  openModal('Edit Package #' + id);
  setupImageUpload();
  modalForm.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    await api('/packages/' + id, { method: 'PUT', body: JSON.stringify({
      title: fd.get('title'), description: fd.get('description'), destinations: fd.get('destinations'),
      durationDays: +fd.get('durationDays'), price: +fd.get('price'), imageUrl: fd.get('imageUrl') || pendingImageUrl, active: p.active
    })});
    closeModal(); loadPackages();
  };
}

async function deletePackage(id) {
  if (!confirm('Deactivate package #' + id + '?')) return;
  await api('/packages/' + id, { method: 'DELETE' });
  loadPackages();
}

// ══════════════════════════
//  BOOKINGS – CRUD (Real-World Logic)
// ══════════════════════════

let allBookings = [];

// Generate booking reference: ST-YYYY-XXXXX
function genBookingRef(id, createdAt) {
  const year = createdAt ? new Date(createdAt).getFullYear() : new Date().getFullYear();
  return `ST-${year}-${String(id).padStart(5, '0')}`;
}

async function loadBookings() {
  const tbody = document.querySelector('#bookingsTable tbody');
  const footer = document.getElementById('bookingsFooter');
  tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  
  try {
    allBookings = await api('/bookings');
    renderBookings();
    
    // Setup search/filter listeners (only once)
    const searchInput = document.getElementById('bookingSearch');
    const statusFilter = document.getElementById('bookingStatusFilter');
    if (!searchInput.dataset.init) {
      searchInput.addEventListener('input', renderBookings);
      statusFilter.addEventListener('change', renderBookings);
      searchInput.dataset.init = '1';
    }
  } catch(e) { 
    tbody.innerHTML = '<tr><td colspan="10">Failed to load</td></tr>'; 
  }
}

function renderBookings() {
  const tbody = document.querySelector('#bookingsTable tbody');
  const footer = document.getElementById('bookingsFooter');
  const search = document.getElementById('bookingSearch').value.toLowerCase();
  const statusVal = document.getElementById('bookingStatusFilter').value;
  
  // Filter bookings
  let filtered = allBookings.filter(b => {
    const matchSearch = !search || 
      b.customerName?.toLowerCase().includes(search) ||
      b.customerEmail?.toLowerCase().includes(search) ||
      b.tourPackage?.title?.toLowerCase().includes(search) ||
      genBookingRef(b.id, b.createdAt).toLowerCase().includes(search);
    const matchStatus = !statusVal || b.status === statusVal;
    return matchSearch && matchStatus;
  });
  
  // Calculate stats
  const totalAmount = filtered.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const pendingCount = filtered.filter(b => b.status === 'PENDING').length;
  const confirmedCount = filtered.filter(b => b.status === 'CONFIRMED').length;
  
  tbody.innerHTML = '';
  filtered.forEach((b, idx) => {
    const ref = genBookingRef(b.id, b.createdAt);
    tbody.innerHTML += `<tr>
      <td>${idx + 1}</td>
      <td><span class="booking-ref">${ref}</span></td>
      <td>${esc(b.customerName)}</td>
      <td>${esc(b.tourPackage?.title || '—')}</td>
      <td>${esc(b.tourGuide?.name || '—')}</td>
      <td>${b.startDate || '—'} → ${b.endDate || '—'}</td>
      <td>${b.numberOfGuests}</td>
      <td>LKR ${fmt(b.totalAmount)}</td>
      <td>${statusBadge(b.status)}</td>
      <td class="action-btns">
        <button class="btn-sm btn-edit" onclick="editBooking(${b.id})">Edit</button>
        ${b.status === 'PENDING' ? `<button class="btn-sm btn-action" onclick="confirmBooking(${b.id})">Confirm</button>` : ''}
        ${b.status !== 'CANCELLED' && b.status !== 'COMPLETED' ? `<button class="btn-sm btn-warn" onclick="cancelBooking(${b.id})">Cancel</button>` : ''}
        ${b.status === 'CONFIRMED' ? `<button class="btn-sm btn-action" onclick="completeBooking(${b.id})">Complete</button>` : ''}
        <button class="btn-sm btn-pdf" onclick="downloadBookingPdf(${b.id})">PDF</button>
        <button class="btn-sm btn-delete" onclick="deleteBooking(${b.id})">Del</button>
      </td>
    </tr>`;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--muted)">No bookings found</td></tr>';
  }
  
  // Render footer summary
  footer.innerHTML = `
    <div class="summary">
      <span>Showing <span class="count-badge">${filtered.length}</span> of ${allBookings.length} bookings</span>
      <span>Pending: <strong>${pendingCount}</strong></span>
      <span>Confirmed: <strong>${confirmedCount}</strong></span>
    </div>
    <div>Total Value: <strong>LKR ${fmt(totalAmount)}</strong></div>
  `;
}

async function openBookingForm() {
  const [pkgs, guides] = await Promise.all([api('/packages'), api('/guides')]);
  modalForm.innerHTML = bookingFormHTML({}, pkgs, guides);
  openModal('New Booking');
  setupBookingFormLogic(pkgs);
  modalForm.onsubmit = async e => {
    e.preventDefault();
    if (!validateBookingForm()) return;
    const fd = new FormData(modalForm);
    await api('/bookings', { method: 'POST', body: JSON.stringify({
      customerName: fd.get('customerName'), customerEmail: fd.get('customerEmail'), customerPhone: fd.get('customerPhone'),
      tourPackage: { id: +fd.get('packageId') }, tourGuide: fd.get('guideId') ? { id: +fd.get('guideId') } : null,
      startDate: fd.get('startDate'), endDate: fd.get('endDate'),
      numberOfGuests: +fd.get('numberOfGuests'), totalAmount: +fd.get('totalAmount')
    })});
    closeModal(); loadBookings();
  };
}

function bookingFormHTML(b = {}, pkgs = [], guides = []) {
  const pkgOpts = pkgs.map(p => `<option value="${p.id}" data-price="${p.price}" data-days="${p.durationDays}" ${p.id == b.tourPackage?.id ? 'selected' : ''}>${esc(p.title)} — LKR ${fmt(p.price)}</option>`).join('');
  const guideOpts = guides.map(g => `<option value="${g.id}" ${g.id == b.tourGuide?.id ? 'selected' : ''}>${esc(g.name)} (${g.available ? '✓ Available' : '✗ Busy'})</option>`).join('');
  const today = new Date().toISOString().split('T')[0];
  return `
    <div class="form-validation-msg" id="formValidationMsg"></div>
    <div class="form-row">
      <div class="form-group"><label>Customer Name *</label><input name="customerName" value="${esc(b.customerName)}" required></div>
      <div class="form-group"><label>Email *</label><input name="customerEmail" type="email" value="${esc(b.customerEmail)}" required></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Phone</label><input name="customerPhone" value="${esc(b.customerPhone)}" placeholder="+94 77 123 4567"></div>
      <div class="form-group"><label>Number of Guests *</label><input id="guestsInput" name="numberOfGuests" type="number" min="1" max="50" value="${b.numberOfGuests || 1}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Package *</label><select id="packageSelect" name="packageId" required><option value="">— Select Package —</option>${pkgOpts}</select></div>
      <div class="form-group"><label>Tour Guide</label><select name="guideId"><option value="">— Auto-assign Later —</option>${guideOpts}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Start Date *</label><input id="startDateInput" name="startDate" type="date" min="${today}" value="${b.startDate || ''}" required></div>
      <div class="form-group"><label>End Date *</label><input id="endDateInput" name="endDate" type="date" min="${today}" value="${b.endDate || ''}" required></div>
    </div>
    <div class="form-group">
      <label>Total Amount (LKR) <span class="auto-calc-hint">Auto-calculated: Package × Guests</span></label>
      <input id="totalAmountInput" name="totalAmount" type="number" min="0" value="${b.totalAmount || ''}" readonly>
    </div>
    <div class="price-breakdown" id="priceBreakdown"></div>
    <div class="form-actions">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn-primary">${b.id ? 'Update Booking' : 'Create Booking'}</button>
    </div>`;
}

// Real-world: Auto-calculate price based on package and guests
function setupBookingFormLogic(pkgs) {
  const pkgSelect = document.getElementById('packageSelect');
  const guestsInput = document.getElementById('guestsInput');
  const startInput = document.getElementById('startDateInput');
  const endInput = document.getElementById('endDateInput');
  const totalInput = document.getElementById('totalAmountInput');
  const breakdown = document.getElementById('priceBreakdown');
  
  function calculatePrice() {
    const pkgId = pkgSelect.value;
    const guests = parseInt(guestsInput.value) || 1;
    const pkg = pkgs.find(p => p.id == pkgId);
    
    if (pkg) {
      const basePrice = pkg.price || 0;
      const total = basePrice * guests;
      totalInput.value = total;
      breakdown.innerHTML = `<small>💰 ${pkg.title}: LKR ${fmt(basePrice)} × ${guests} guest(s) = <strong>LKR ${fmt(total)}</strong></small>`;
      
      // Auto-set end date based on package duration
      if (startInput.value && pkg.durationDays) {
        const start = new Date(startInput.value);
        const end = new Date(start);
        end.setDate(end.getDate() + pkg.durationDays - 1);
        endInput.value = end.toISOString().split('T')[0];
      }
    } else {
      totalInput.value = '';
      breakdown.innerHTML = '';
    }
  }
  
  pkgSelect.addEventListener('change', calculatePrice);
  guestsInput.addEventListener('input', calculatePrice);
  startInput.addEventListener('change', calculatePrice);
  
  // Initialize if editing
  if (pkgSelect.value) calculatePrice();
}

// Real-world: Validate booking form with business rules
function validateBookingForm() {
  const msg = document.getElementById('formValidationMsg');
  const startDate = new Date(document.getElementById('startDateInput').value);
  const endDate = new Date(document.getElementById('endDateInput').value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const guests = parseInt(document.getElementById('guestsInput').value) || 0;
  const pkgId = document.getElementById('packageSelect').value;
  
  msg.innerHTML = '';
  msg.style.display = 'none';
  
  // Validation rules
  const errors = [];
  
  if (!pkgId) errors.push('Please select a tour package');
  if (startDate < today) errors.push('Start date cannot be in the past');
  if (endDate < startDate) errors.push('End date must be after start date');
  if (guests < 1 || guests > 50) errors.push('Number of guests must be between 1 and 50');
  
  // Business rule: Booking must be at least 2 days in advance
  const daysDiff = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));
  if (daysDiff < 2) errors.push('Bookings must be made at least 2 days in advance');
  
  if (errors.length > 0) {
    msg.innerHTML = errors.map(e => `⚠️ ${e}`).join('<br>');
    msg.style.display = 'block';
    return false;
  }
  
  return true;
}

async function editBooking(id) {
  const [b, pkgs, guides] = await Promise.all([api('/bookings/' + id), api('/packages'), api('/guides')]);
  modalForm.innerHTML = bookingFormHTML(b, pkgs, guides);
  openModal('Edit Booking ' + genBookingRef(id, b.createdAt));
  setupBookingFormLogic(pkgs);
  modalForm.onsubmit = async e => {
    e.preventDefault();
    if (!validateBookingForm()) return;
    const fd = new FormData(modalForm);
    await api('/bookings/' + id, { method: 'PUT', body: JSON.stringify({
      customerName: fd.get('customerName'), customerEmail: fd.get('customerEmail'), customerPhone: fd.get('customerPhone'),
      tourPackage: { id: +fd.get('packageId') }, tourGuide: fd.get('guideId') ? { id: +fd.get('guideId') } : null,
      startDate: fd.get('startDate'), endDate: fd.get('endDate'),
      numberOfGuests: +fd.get('numberOfGuests'), totalAmount: +fd.get('totalAmount')
    })});
    closeModal(); loadBookings();
  };
}

async function confirmBooking(id)  { await api('/bookings/' + id + '/confirm', { method: 'PATCH' }); loadBookings(); }
async function cancelBooking(id)   { if (confirm('Cancel booking #' + id + '?')) { await api('/bookings/' + id + '/cancel', { method: 'PATCH' }); loadBookings(); } }
async function completeBooking(id) { await api('/bookings/' + id + '/complete', { method: 'PATCH' }); loadBookings(); }
async function deleteBooking(id)   { if (confirm('Delete booking #' + id + '?')) { await api('/bookings/' + id, { method: 'DELETE' }); loadBookings(); } }

async function downloadBookingPdf(id) {
  const blob = await fetch(API + '/pdf/booking/' + id).then(r => r.blob());
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'booking_' + id + '.pdf'; a.click();
  URL.revokeObjectURL(url);
}

// ══════════════════════════
//  PAYMENTS (Real-World with Search)
// ══════════════════════════

let allPayments = [];

// Generate payment reference: PAY-YYYY-XXXXX
function genPaymentRef(id, paidAt) {
  const year = paidAt ? new Date(paidAt).getFullYear() : new Date().getFullYear();
  return `PAY-${year}-${String(id).padStart(5, '0')}`;
}

async function loadPayments() {
  const tbody = document.querySelector('#paymentsTable tbody');
  const footer = document.getElementById('paymentsFooter');
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  
  try {
    allPayments = await api('/payments');
    renderPayments();
    
    // Setup search/filter listeners (only once)
    const searchInput = document.getElementById('paymentSearch');
    const statusFilter = document.getElementById('paymentStatusFilter');
    if (!searchInput.dataset.init) {
      searchInput.addEventListener('input', renderPayments);
      statusFilter.addEventListener('change', renderPayments);
      searchInput.dataset.init = '1';
    }
  } catch(e) { 
    tbody.innerHTML = '<tr><td colspan="9">Failed to load</td></tr>'; 
  }
}

function renderPayments() {
  const tbody = document.querySelector('#paymentsTable tbody');
  const footer = document.getElementById('paymentsFooter');
  const search = document.getElementById('paymentSearch').value.toLowerCase();
  const statusVal = document.getElementById('paymentStatusFilter').value;
  
  // Filter payments
  let filtered = allPayments.filter(p => {
    const matchSearch = !search || 
      p.booking?.customerName?.toLowerCase().includes(search) ||
      genPaymentRef(p.id, p.paidAt).toLowerCase().includes(search) ||
      p.transactionRef?.toLowerCase().includes(search);
    const matchStatus = !statusVal || p.status === statusVal;
    return matchSearch && matchStatus;
  });
  
  // Calculate stats
  const totalCompleted = filtered.filter(p => p.status === 'COMPLETED').reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingCount = filtered.filter(p => p.status === 'PENDING').length;
  
  tbody.innerHTML = '';
  filtered.forEach((p, idx) => {
    const ref = genPaymentRef(p.id, p.paidAt);
    const bookingRef = p.booking?.id ? genBookingRef(p.booking.id, p.booking.createdAt) : '—';
    
    // Status change dropdown options based on current status
    let statusOptions = '';
    if (p.status === 'PENDING') {
      statusOptions = `
        <button class="btn-sm btn-action" onclick="changePaymentStatus(${p.id}, 'COMPLETED')">✓ Complete</button>
        <button class="btn-sm btn-warn" onclick="changePaymentStatus(${p.id}, 'FAILED')">✗ Failed</button>
      `;
    } else if (p.status === 'COMPLETED') {
      statusOptions = `<button class="btn-sm btn-warn" onclick="changePaymentStatus(${p.id}, 'REFUNDED')">↩ Refund</button>`;
    } else if (p.status === 'FAILED') {
      statusOptions = `<button class="btn-sm btn-action" onclick="changePaymentStatus(${p.id}, 'PENDING')">↺ Retry</button>`;
    }
    
    tbody.innerHTML += `<tr>
      <td>${idx + 1}</td>
      <td><span class="booking-ref">${ref}</span></td>
      <td>${bookingRef}</td>
      <td>${esc(p.booking?.customerName || '—')}</td>
      <td>LKR ${fmt(p.amount)}</td>
      <td>${esc(p.method)}</td>
      <td>${statusBadge(p.status)}</td>
      <td>${p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}</td>
      <td class="action-btns">
        ${statusOptions}
        <button class="btn-sm btn-pdf" onclick="downloadPaymentPdf(${p.id})">PDF</button>
        <button class="btn-sm btn-delete" onclick="deletePayment(${p.id})">Delete</button>
      </td>
    </tr>`;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">No payments found</td></tr>';
  }
  
  // Render footer summary
  footer.innerHTML = `
    <div class="summary">
      <span>Showing <span class="count-badge">${filtered.length}</span> of ${allPayments.length} payments</span>
      <span>Pending: <strong>${pendingCount}</strong></span>
    </div>
    <div>Total Collected: <strong>LKR ${fmt(totalCompleted)}</strong></div>
  `;
}

async function changePaymentStatus(id, newStatus) {
  try {
    if (!confirm(`Change payment status to ${newStatus}?`)) return;
    await api('/payments/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
    loadPayments();
  } catch (e) {
    console.error('Failed to change payment status:', e);
    alert('Failed to change payment status: ' + e.message);
  }
}

async function deletePayment(id) {
  if (!confirm('Are you sure you want to delete this payment record? This action cannot be undone.')) return;
  await api('/payments/' + id, { method: 'DELETE' });
  loadPayments();
}

async function completePayment(id) {
  const ref = prompt('Transaction Reference:');
  if (ref === null) return;
  await api('/payments/' + id + '/complete', { method: 'PATCH', body: JSON.stringify({ transactionRef: ref }) });
  loadPayments();
}

async function refundPayment(id) {
  if (!confirm('Refund payment #' + id + '?')) return;
  await api('/payments/' + id + '/refund', { method: 'PATCH' });
  loadPayments();
}

async function downloadPaymentPdf(id) {
  const blob = await fetch(API + '/pdf/payment/' + id).then(r => r.blob());
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'payment_' + id + '.pdf'; a.click();
  URL.revokeObjectURL(url);
}

// ══════════════════════════
//  TOUR GUIDES – CRUD (Real-World with Search)
// ══════════════════════════

let allGuides = [];

async function loadGuides() {
  const tbody = document.querySelector('#guidesTable tbody');
  const footer = document.getElementById('guidesFooter');
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  
  try {
    const [guides, bookings] = await Promise.all([
      api('/guides'),
      api('/bookings')
    ]);
    
    allGuides = guides;
    
    // Calculate active tours per guide
    const guideActiveTours = {};
    bookings.forEach(b => {
      if (b.tourGuide && (b.status === 'CONFIRMED' || b.status === 'PENDING')) {
        guideActiveTours[b.tourGuide.id] = (guideActiveTours[b.tourGuide.id] || 0) + 1;
      }
    });
    allGuides.forEach(g => {
      g.activeTours = guideActiveTours[g.id] || 0;
    });
    
    renderGuides();
    
    // Setup search listener (only once)
    const searchInput = document.getElementById('guideSearch');
    if (!searchInput.dataset.init) {
      searchInput.addEventListener('input', renderGuides);
      searchInput.dataset.init = '1';
    }
  } catch(e) { 
    tbody.innerHTML = '<tr><td colspan="9">Failed to load</td></tr>'; 
  }
}

function renderGuides() {
  const tbody = document.querySelector('#guidesTable tbody');
  const footer = document.getElementById('guidesFooter');
  const search = document.getElementById('guideSearch').value.toLowerCase();
  
  // Filter guides
  let filtered = allGuides.filter(g => {
    return !search || 
      g.name?.toLowerCase().includes(search) ||
      g.specialization?.toLowerCase().includes(search) ||
      g.languages?.toLowerCase().includes(search) ||
      g.location?.toLowerCase().includes(search);
  });
  
  // Calculate stats
  const availableCount = filtered.filter(g => g.available).length;
  const avgRating = filtered.length > 0 
    ? (filtered.reduce((sum, g) => sum + (g.rating || 0), 0) / filtered.length).toFixed(1)
    : '0.0';
  
  tbody.innerHTML = '';
  filtered.forEach((g, idx) => {
    const imgSrc = g.imageUrl
      ? (g.imageUrl.startsWith('http') ? g.imageUrl : API.replace('/api','') + g.imageUrl)
      : '';
    const imgCell = imgSrc
      ? `<img src="${imgSrc}" class="guide-thumb" alt="">`
      : `<span class="no-img">No photo</span>`;
    
    tbody.innerHTML += `<tr>
      <td>${idx + 1}</td>
      <td class="img-cell">${imgCell}</td>
      <td>${esc(g.name)}</td>
      <td>${esc(g.specialization)}</td>
      <td>${esc(g.languages)}</td>
      <td>${esc(g.location)}</td>
      <td>⭐ ${g.rating.toFixed(1)} (${g.totalReviews})</td>
      <td><span class="count-badge">${g.activeTours}</span></td>
      <td>${g.available ? '<span class="status status-completed">Available</span>' : '<span class="status status-cancelled">Busy</span>'}</td>
      <td class="action-btns">
        <button class="btn-sm btn-edit" onclick="editGuide(${g.id})">Edit</button>
        <button class="btn-sm btn-action" onclick="toggleGuide(${g.id})">${g.available ? 'Unavail' : 'Avail'}</button>
        <button class="btn-sm btn-delete" onclick="deleteGuide(${g.id})">Remove</button>
      </td>
    </tr>`;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--muted)">No guides found</td></tr>';
  }
  
  // Render footer summary
  footer.innerHTML = `
    <div class="summary">
      <span>Showing <span class="count-badge">${filtered.length}</span> of ${allGuides.length} guides</span>
      <span>Available: <strong>${availableCount}</strong></span>
    </div>
    <div>Avg Rating: <strong>⭐ ${avgRating}</strong></div>
  `;
}

function guideFormHTML(g = {}) {
  const existingImg = g.imageUrl
    ? (g.imageUrl.startsWith('http') ? g.imageUrl : API.replace('/api','') + g.imageUrl)
    : '';
  return `
    <div class="form-row">
      <div class="form-group"><label>Name</label><input name="name" value="${esc(g.name)}" required></div>
      <div class="form-group"><label>Email</label><input name="email" type="email" value="${esc(g.email)}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Phone</label><input name="phone" value="${esc(g.phone)}"></div>
      <div class="form-group"><label>Password</label><input name="password" type="password" placeholder="${g.id ? '(unchanged)' : 'Enter password'}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Location</label><input name="location" value="${esc(g.location)}"></div>
      <div class="form-group"><label>Specialization</label>
        <select name="specialization">
          <option value="Wildlife" ${g.specialization==='Wildlife'?'selected':''}>Wildlife</option>
          <option value="Culture & History" ${g.specialization==='Culture & History'?'selected':''}>Culture & History</option>
          <option value="Adventure" ${g.specialization==='Adventure'?'selected':''}>Adventure</option>
          <option value="Luxury Tours" ${g.specialization==='Luxury Tours'?'selected':''}>Luxury Tours</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>Languages (comma-sep)</label><input name="languages" value="${esc(g.languages)}"></div>
    <div class="form-group">
      <label>Guide Photo</label>
      <input type="hidden" name="imageUrl" value="${esc(g.imageUrl)}">
      <div class="image-upload-area" id="dropZone">
        ${existingImg ? `
          <div class="upload-preview" id="uploadPreview">
            <img src="${existingImg}" alt="preview">
            <button type="button" class="remove-img-btn" onclick="removeImage()">✕</button>
          </div>
        ` : `
          <div class="upload-placeholder" id="uploadPlaceholder">
            <span class="upload-icon">👤</span>
            <p>Drag & drop guide photo here</p>
            <label class="upload-browse-btn">Browse Files
              <input type="file" accept="image/*" id="imgFileInput" hidden>
            </label>
            <span class="upload-hint">JPG, PNG, WEBP — Max 5 MB</span>
          </div>
        `}
      </div>
      <div class="upload-progress" id="uploadProgress" style="display:none">
        <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
        <span class="progress-text" id="progressText">0%</span>
      </div>
    </div>
    <div class="form-actions">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn-primary">${g.id ? 'Update' : 'Create'}</button>
    </div>`;
}

function openGuideForm() {
  modalForm.innerHTML = guideFormHTML();
  openModal('Add Tour Guide');
  setupImageUpload();
  modalForm.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    await api('/guides', { method: 'POST', body: JSON.stringify({
      name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'),
      password: fd.get('password') || 'guide123',
      specialization: fd.get('specialization'), languages: fd.get('languages'),
      location: fd.get('location'), imageUrl: fd.get('imageUrl'),
      available: true, active: true, rating: 0, totalReviews: 0
    })});
    closeModal(); loadGuides();
  };
}

async function editGuide(id) {
  const g = await api('/guides/' + id);
  modalForm.innerHTML = guideFormHTML(g);
  openModal('Edit Guide #' + id);
  setupImageUpload();
  modalForm.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    const body = {
      name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'),
      specialization: fd.get('specialization'), languages: fd.get('languages'),
      location: fd.get('location'), imageUrl: fd.get('imageUrl'),
      available: g.available
    };
    if (fd.get('password')) body.password = fd.get('password');
    await api('/guides/' + id, { method: 'PUT', body: JSON.stringify(body)});
    closeModal(); loadGuides();
  };
}

async function toggleGuide(id) {
  await api('/guides/' + id + '/toggle-availability', { method: 'PATCH' });
  loadGuides();
}

async function deleteGuide(id) {
  if (!confirm('Remove guide #' + id + '?')) return;
  await api('/guides/' + id, { method: 'DELETE' });
  loadGuides();
}

// ══════════════════════════
//  CUSTOMERS (Real-World with Stats)
// ══════════════════════════

let allCustomers = [];
let customerStats = {}; // { customerId: { bookings: 0, totalSpent: 0 } }

async function loadCustomers() {
  const tbody = document.querySelector('#customersTable tbody');
  const footer = document.getElementById('customersFooter');
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  
  try {
    // Fetch customers and all bookings to calculate stats
    const [customers, bookings] = await Promise.all([
      api('/admin-auth/customers'),
      api('/bookings')
    ]);
    
    allCustomers = customers;
    
    // Calculate per-customer stats
    customerStats = {};
    bookings.forEach(b => {
      const email = b.customerEmail?.toLowerCase();
      if (!customerStats[email]) {
        customerStats[email] = { bookings: 0, totalSpent: 0 };
      }
      customerStats[email].bookings++;
      if (b.status !== 'CANCELLED') {
        customerStats[email].totalSpent += b.totalAmount || 0;
      }
    });
    
    renderCustomers();
    
    // Setup search listener (only once)
    const searchInput = document.getElementById('customerSearch');
    if (!searchInput.dataset.init) {
      searchInput.addEventListener('input', renderCustomers);
      searchInput.dataset.init = '1';
    }
  } catch(e) { 
    tbody.innerHTML = '<tr><td colspan="9">Failed to load customers</td></tr>'; 
  }
}

function renderCustomers() {
  const tbody = document.querySelector('#customersTable tbody');
  const footer = document.getElementById('customersFooter');
  const search = document.getElementById('customerSearch').value.toLowerCase();
  
  // Filter customers
  let filtered = allCustomers.filter(c => {
    return !search || 
      c.fullName?.toLowerCase().includes(search) ||
      c.email?.toLowerCase().includes(search) ||
      c.phone?.toLowerCase().includes(search) ||
      c.country?.toLowerCase().includes(search);
  });
  
  // Calculate totals
  const totalCustomerSpent = filtered.reduce((sum, c) => {
    const stats = customerStats[c.email?.toLowerCase()] || { totalSpent: 0 };
    return sum + stats.totalSpent;
  }, 0);
  
  tbody.innerHTML = '';
  filtered.forEach((c, idx) => {
    const stats = customerStats[c.email?.toLowerCase()] || { bookings: 0, totalSpent: 0 };
    tbody.innerHTML += `<tr>
      <td>${idx + 1}</td>
      <td>${esc(c.fullName)}</td>
      <td>${esc(c.email)}</td>
      <td>${esc(c.phone || '—')}</td>
      <td>${esc(c.country || '—')}</td>
      <td><span class="count-badge">${stats.bookings}</span></td>
      <td>LKR ${fmt(stats.totalSpent)}</td>
      <td>${c.createdAt ? c.createdAt.substring(0, 10) : '—'}</td>
      <td class="action-btns">
        <button class="btn-sm btn-edit" onclick="editCustomer(${c.id})">Edit</button>
        <button class="btn-sm btn-delete" onclick="deleteCustomer(${c.id})">Delete</button>
      </td>
    </tr>`;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">No customers found</td></tr>';
  }
  
  // Render footer summary
  footer.innerHTML = `
    <div class="summary">
      <span>Showing <span class="count-badge">${filtered.length}</span> of ${allCustomers.length} customers</span>
    </div>
    <div>Total Revenue: <strong>LKR ${fmt(totalCustomerSpent)}</strong></div>
  `;
}

function customerFormHTML(c = {}) {
  return `
    <div class="form-row">
      <div class="form-group"><label>Full Name</label><input name="fullName" value="${esc(c.fullName)}" required></div>
      <div class="form-group"><label>Email</label><input name="email" type="email" value="${esc(c.email)}" required></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Phone</label><input name="phone" value="${esc(c.phone)}"></div>
      <div class="form-group"><label>Country</label><input name="country" value="${esc(c.country)}"></div>
    </div>
    <div class="form-group"><label>New Password</label><input name="password" type="password" placeholder="${c.id ? '(leave blank to keep unchanged)' : 'Enter password'}"></div>
    <div class="form-actions">
      <button type="button" class="btn-cancel" onclick="closeModal()">Cancel</button>
      <button type="submit" class="btn-primary">${c.id ? 'Update' : 'Create'}</button>
    </div>`;
}

async function editCustomer(id) {
  const c = await api('/admin-auth/customers/' + id);
  modalForm.innerHTML = customerFormHTML(c);
  openModal('Edit Customer #' + id);
  modalForm.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    const body = {
      fullName: fd.get('fullName'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      country: fd.get('country')
    };
    if (fd.get('password')) body.password = fd.get('password');
    await api('/admin-auth/customers/' + id, { method: 'PUT', body: JSON.stringify(body) });
    closeModal();
    loadCustomers();
  };
}

async function deleteCustomer(id) {
  if (!confirm('Delete customer #' + id + '? This will remove all their bookings too.')) return;
  await api('/admin-auth/customers/' + id, { method: 'DELETE' });
  loadCustomers();
}

// ══════════════════════════
//  CUSTOMER REVIEWS
// ══════════════════════════

async function loadReviews() {
  const tbody = document.querySelector('#reviewsTable tbody');
  tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  try {
    const list = await api('/reviews');
    tbody.innerHTML = '';
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted)">No reviews yet</td></tr>';
      return;
    }
    list.forEach(r => {
      const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
      const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—';
      const pkg = r.tourPackage ? esc(r.tourPackage.title) : '—';
      const status = r.approved 
        ? '<span class="badge confirmed">Approved</span>' 
        : '<span class="badge pending">Hidden</span>';
      const comment = r.comment.length > 60 ? esc(r.comment.slice(0, 60)) + '...' : esc(r.comment);
      
      tbody.innerHTML += `<tr>
        <td>${r.id}</td>
        <td>${esc(r.customerName)}</td>
        <td>${pkg}</td>
        <td style="color:#f59e0b">${stars}</td>
        <td title="${esc(r.comment)}">${comment}</td>
        <td>${date}</td>
        <td>${status}</td>
        <td class="action-cell">
          ${r.approved 
            ? `<button class="btn-sm danger" onclick="hideReview(${r.id})">Hide</button>` 
            : `<button class="btn-sm success" onclick="approveReview(${r.id})">Show</button>`
          }
          <button class="btn-sm danger" onclick="deleteReview(${r.id})">Delete</button>
        </td>
      </tr>`;
    });
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="8" style="color:#e74c3c">Failed to load reviews</td></tr>';
    console.error(e);
  }
}

async function approveReview(id) {
  await api('/reviews/' + id + '/approve', { method: 'PATCH' });
  loadReviews();
}

async function hideReview(id) {
  await api('/reviews/' + id + '/reject', { method: 'PATCH' });
  loadReviews();
}

async function deleteReview(id) {
  if (!confirm('Delete this review permanently?')) return;
  await api('/reviews/' + id, { method: 'DELETE' });
  loadReviews();
}

// ══════════════════════════
//  COMPLAINTS & FEEDBACK
// ══════════════════════════

async function loadComplaints() {
  const tbody = document.querySelector('#complaintsTable tbody');
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  try {
    const list = await api('/complaints');
    tbody.innerHTML = '';
    list.forEach(c => {
      tbody.innerHTML += `<tr>
        <td>${c.id}</td>
        <td>${esc(c.customerName)}</td>
        <td>${esc(c.tourGuide?.name || '—')}</td>
        <td>${statusBadge(c.type)}</td>
        <td>${'⭐'.repeat(c.rating)}</td>
        <td title="${esc(c.message)}">${esc(c.message?.substring(0, 50))}${c.message?.length > 50 ? '…' : ''}</td>
        <td>${statusBadge(c.status)}</td>
        <td title="${esc(c.adminResponse)}">${esc(c.adminResponse?.substring(0, 30) || '—')}</td>
        <td class="action-btns">
          ${c.status === 'OPEN' ? `<button class="btn-sm btn-action" onclick="respondComplaint(${c.id})">Respond</button>` : ''}
          ${c.status === 'RESPONDED' ? `<button class="btn-sm btn-action" onclick="resolveComplaint(${c.id})">Resolve</button>` : ''}
          <button class="btn-sm btn-delete" onclick="removeComplaint(${c.id})">Remove</button>
        </td>
      </tr>`;
    });
  } catch(e) { tbody.innerHTML = '<tr><td colspan="9">Failed to load</td></tr>'; }
}

async function respondComplaint(id) {
  const resp = prompt('Enter your response:');
  if (!resp) return;
  await api('/complaints/' + id + '/respond', { method: 'PATCH', body: JSON.stringify({ response: resp }) });
  loadComplaints();
}

async function resolveComplaint(id) {
  await api('/complaints/' + id + '/resolve', { method: 'PATCH' });
  loadComplaints();
}

async function removeComplaint(id) {
  if (!confirm('Remove this feedback/complaint?')) return;
  await api('/complaints/' + id, { method: 'DELETE' });
  loadComplaints();
}

// ══════════════════════════
//  GUIDE ORDERS MANAGEMENT
// ══════════════════════════

let allGuideOrders = [];

async function loadGuideOrders() {
  const tbody = document.querySelector('#guideOrdersTable tbody');
  const footer = document.getElementById('guideOrdersFooter');
  tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--muted)">Loading...</td></tr>';
  
  try {
    const stats = await api('/admin/guide-orders');
    allGuideOrders = stats;
    
    // Update summary cards
    const totalGuides = stats.length;
    const totalAccepted = stats.reduce((sum, g) => sum + (g.acceptedOrders || 0), 0);
    const totalRejected = stats.reduce((sum, g) => sum + (g.rejectedOrders || 0), 0);
    const totalPending = stats.reduce((sum, g) => sum + (g.pendingOrders || 0), 0);
    
    document.getElementById('totalGuidesCount').textContent = totalGuides;
    document.getElementById('totalAcceptedCount').textContent = totalAccepted;
    document.getElementById('totalRejectedCount').textContent = totalRejected;
    document.getElementById('totalPendingCount').textContent = totalPending;
    
    renderGuideOrders();
    
    // Setup search
    const search = document.getElementById('guideOrderSearch');
    if (!search.dataset.init) {
      search.addEventListener('input', renderGuideOrders);
      search.dataset.init = '1';
    }
  } catch(e) {
    console.error('Failed to load guide orders:', e);
    tbody.innerHTML = '<tr><td colspan="11">Failed to load guide orders</td></tr>';
  }
}

function renderGuideOrders() {
  const tbody = document.querySelector('#guideOrdersTable tbody');
  const footer = document.getElementById('guideOrdersFooter');
  const searchVal = document.getElementById('guideOrderSearch').value.toLowerCase();
  
  let filtered = allGuideOrders.filter(g => {
    return !searchVal || 
      g.guideName?.toLowerCase().includes(searchVal) ||
      g.guideEmail?.toLowerCase().includes(searchVal) ||
      g.specialization?.toLowerCase().includes(searchVal);
  });
  
  tbody.innerHTML = '';
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--muted)">No guides found</td></tr>';
    footer.innerHTML = '';
    return;
  }
  
  filtered.forEach((g, idx) => {
    const imgSrc = g.imageUrl
      ? (g.imageUrl.startsWith('http') ? g.imageUrl : API.replace('/api','') + g.imageUrl)
      : '';
    const imgCell = imgSrc
      ? `<img src="${imgSrc}" class="guide-avatar" alt="">`
      : `<span style="width:36px;height:36px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:600;">${(g.guideName || 'G').charAt(0).toUpperCase()}</span>`;
    
    // Determine rate bar class
    let rateClass = 'low';
    if (g.acceptanceRate >= 75) rateClass = 'high';
    else if (g.acceptanceRate >= 40) rateClass = 'medium';
    
    tbody.innerHTML += `<tr>
      <td>${idx + 1}</td>
      <td>
        <div class="guide-cell">
          ${imgCell}
          <div class="guide-info">
            <span class="guide-name">${esc(g.guideName)}</span>
            <span class="guide-email">${esc(g.guideEmail || '')}</span>
          </div>
        </div>
      </td>
      <td>${esc(g.specialization || '—')}</td>
      <td><span class="order-stat total">${g.totalOrders}</span></td>
      <td><span class="order-stat accepted">${g.acceptedOrders}</span></td>
      <td><span class="order-stat rejected">${g.rejectedOrders}</span></td>
      <td><span class="order-stat pending">${g.pendingOrders}</span></td>
      <td><span class="order-stat completed">${g.completedOrders}</span></td>
      <td>
        <div class="acceptance-rate">
          <div class="rate-bar">
            <div class="rate-fill ${rateClass}" style="width: ${g.acceptanceRate}%"></div>
          </div>
          <span class="rate-percent">${g.acceptanceRate}%</span>
        </div>
      </td>
      <td><span class="earnings-amount">LKR ${fmt(g.totalEarnings || 0)}</span></td>
      <td><span class="guide-status ${g.available ? 'available' : 'busy'}">${g.available ? 'Available' : 'Busy'}</span></td>
    </tr>`;
  });
  
  // Calculate totals
  const totalOrders = filtered.reduce((sum, g) => sum + (g.totalOrders || 0), 0);
  const totalEarnings = filtered.reduce((sum, g) => sum + (g.totalEarnings || 0), 0);
  const availableCount = filtered.filter(g => g.available).length;
  const avgRate = filtered.length > 0 
    ? Math.round(filtered.reduce((sum, g) => sum + (g.acceptanceRate || 0), 0) / filtered.length)
    : 0;
  
  footer.innerHTML = `
    <div class="summary">
      <span>Showing <span class="count-badge">${filtered.length}</span> guides</span>
      <span>Total Orders: <strong>${totalOrders}</strong></span>
      <span>Available: <strong>${availableCount}</strong></span>
    </div>
    <div>
      <span>Avg Acceptance: <strong>${avgRate}%</strong></span>
      <span style="margin-left:1rem;">Total Earnings: <strong class="earnings-amount">LKR ${fmt(totalEarnings)}</strong></span>
    </div>
  `;
}
