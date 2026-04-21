/* =========================================================
   Smart Tour Sri Lanka – Frontend ↔ Spring Boot Integration
   API base: http://localhost:8080/api
   ========================================================= */

const API = 'http://localhost:8080/api';

// ── DOM refs ──
const revealElements  = document.querySelectorAll('.reveal');
const packageCarousel = document.getElementById('packageCarousel');
const nextPackage     = document.getElementById('nextPackage');
const prevPackage     = document.getElementById('prevPackage');

const chatbotFab  = document.getElementById('chatbotFab');
const chatWindow  = document.getElementById('chatWindow');
const closeChat   = document.getElementById('closeChat');
const chatForm    = document.getElementById('chatForm');
const chatText    = document.getElementById('chatText');
const chatBody    = document.getElementById('chatBody');

const bookingModal = document.getElementById('bookingModal');
const planTripBtn  = document.getElementById('planTripBtn');
const closeModal   = document.getElementById('closeModal');

// ── Auth DOM refs ──
const authOverlay    = document.getElementById('authOverlay');
const authClose      = document.getElementById('authClose');
const loginForm      = document.getElementById('loginForm');
const signupForm     = document.getElementById('signupForm');
const loginError     = document.getElementById('loginError');
const signupError    = document.getElementById('signupError');
const guideForm      = document.getElementById('guideForm');
const guideSignupForm= document.getElementById('guideSignupForm');
const guideError     = document.getElementById('guideError');
const guideSignupError = document.getElementById('guideSignupError');
const navSignIn      = document.getElementById('navSignIn');
const profileDropdown= document.getElementById('profileDropdown');
const profileBtn     = document.getElementById('profileBtn');
const profileAvatar  = document.getElementById('profileAvatar');
const profileName    = document.getElementById('profileName');
const menuName       = document.getElementById('menuName');
const menuEmail      = document.getElementById('menuEmail');
const bookingForm    = document.getElementById('bookingForm');
const bookingError   = document.getElementById('bookingError');

// ══════════════════════════════════════
//  CUSTOMER AUTH – Session (localStorage)
// ══════════════════════════════════════

function getCustomer() {
  const s = localStorage.getItem('smarttour_customer');
  return s ? JSON.parse(s) : null;
}

function setCustomer(c) {
  localStorage.setItem('smarttour_customer', JSON.stringify(c));
  updateAuthUI();
}

function clearCustomer() {
  localStorage.removeItem('smarttour_customer');
  updateAuthUI();
}

function updateAuthUI() {
  const c = getCustomer();
  if (c) {
    navSignIn.style.display = 'none';
    profileDropdown.style.display = 'block';
    profileAvatar.textContent = c.fullName.charAt(0).toUpperCase();
    profileName.textContent = c.fullName.split(' ')[0];
    menuName.textContent = c.fullName;
    menuEmail.textContent = c.email;
  } else {
    navSignIn.style.display = 'inline-flex';
    profileDropdown.style.display = 'none';
  }
}

// ── Open / Close auth modal ──
function openAuthModal(tab = 'login') {
  authOverlay?.classList.add('open');
  switchTab(tab);
}

function closeAuthModal() {
  authOverlay?.classList.remove('open');
  if (loginError) loginError.textContent = '';
  if (signupError) signupError.textContent = '';
  if (guideError) guideError.textContent = '';
  if (guideSignupError) guideSignupError.textContent = '';
  loginForm?.reset();
  signupForm?.reset();
  guideForm?.reset();
  guideSignupForm?.reset();
}

authClose?.addEventListener('click', closeAuthModal);
authOverlay?.addEventListener('click', (e) => {
  if (e.target === authOverlay) closeAuthModal();
});

// ── Tab switching ──
function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
  if (loginForm) loginForm.style.display = tab === 'login' ? 'block' : 'none';
  if (signupForm) signupForm.style.display = tab === 'signup' ? 'block' : 'none';
  if (guideForm) guideForm.style.display = tab === 'guide' ? 'block' : 'none';
  if (guideSignupForm) guideSignupForm.style.display = tab === 'guideSignup' ? 'block' : 'none';
}

document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// ── Password toggle ──
function togglePw(btn) {
  const input = btn.parentElement.querySelector('input');
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁️' : '🙈';
}

// ── LOGIN ──
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const fd = new FormData(loginForm);
  const btn = loginForm.querySelector('.auth-submit');
  btn.disabled = true;
  btn.textContent = 'Signing in...';

  try {
    const res = await fetch(`${API}/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') })
    });
    const data = await res.json();
    if (res.ok) {
      setCustomer(data);
      closeAuthModal();
      // If there's a pending booking, open it now
      if (pendingBookingPkg) {
        showBookingModal(pendingBookingPkg);
        pendingBookingPkg = null;
      }
    } else {
      loginError.textContent = data.error || 'Login failed';
    }
  } catch {
    loginError.textContent = 'Unable to connect to server';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
});

// ── SIGNUP ──
signupForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  signupError.textContent = '';
  const fd = new FormData(signupForm);

  if (fd.get('password') !== fd.get('confirmPassword')) {
    signupError.textContent = 'Passwords do not match';
    return;
  }

  const btn = signupForm.querySelector('.auth-submit');
  btn.disabled = true;
  btn.textContent = 'Creating account...';

  try {
    const res = await fetch(`${API}/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: fd.get('fullName'),
        email: fd.get('email'),
        password: fd.get('password'),
        phone: fd.get('phone'),
        country: fd.get('country')
      })
    });
    const data = await res.json();
    if (res.ok) {
      setCustomer(data);
      closeAuthModal();
      if (pendingBookingPkg) {
        showBookingModal(pendingBookingPkg);
        pendingBookingPkg = null;
      }
    } else {
      signupError.textContent = data.error || 'Registration failed';
    }
  } catch {
    signupError.textContent = 'Unable to connect to server';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
});

// ── GUIDE LOGIN ──
guideForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  guideError.textContent = '';
  const fd = new FormData(guideForm);
  const btn = guideForm.querySelector('.auth-submit');
  btn.disabled = true;
  btn.innerHTML = '<span>Signing in...</span>';

  try {
    const res = await fetch(`${API}/guide-auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('smarttour_guide', JSON.stringify(data));
      closeAuthModal();
      window.location.href = 'guide-dashboard.html';
    } else {
      guideError.textContent = data.error || 'Login failed';
    }
  } catch {
    guideError.textContent = 'Unable to connect to server';
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Sign In as Guide</span><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>';
  }
});

// ── GUIDE SIGNUP ──
guideSignupForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  guideSignupError.textContent = '';
  const fd = new FormData(guideSignupForm);

  if (fd.get('password') !== fd.get('confirmPassword')) {
    guideSignupError.textContent = 'Passwords do not match';
    return;
  }

  const btn = guideSignupForm.querySelector('.auth-submit');
  btn.disabled = true;
  btn.innerHTML = '<span>Registering...</span>';

  try {
    const res = await fetch(`${API}/guide-auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fd.get('name'),
        email: fd.get('email'),
        password: fd.get('password'),
        phone: fd.get('phone') || '',
        specialization: fd.get('specialization') || '',
        languages: fd.get('languages') || '',
        location: fd.get('location') || ''
      })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('smarttour_guide', JSON.stringify(data));
      closeAuthModal();
      window.location.href = 'guide-dashboard.html';
    } else {
      guideSignupError.textContent = data.error || 'Registration failed';
    }
  } catch {
    guideSignupError.textContent = 'Unable to connect to server';
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Register as Guide</span><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>';
  }
});

// ── Profile dropdown toggle ──
profileBtn?.addEventListener('click', () => {
  document.getElementById('profileDropdown')?.classList.toggle('open');
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.profile-dropdown')) {
    document.getElementById('profileDropdown')?.classList.remove('open');
  }
});

function logoutCustomer() {
  clearCustomer();
  document.getElementById('profileDropdown')?.classList.remove('open');
}

function openMyBookings() {
  goToProfile('trips');
}

function goToProfile(tab = 'dashboard') {
  const customer = getCustomer();
  if (!customer) { openAuthModal(); return; }
  document.getElementById('profileDropdown')?.classList.remove('open');
  window.location.href = 'profile.html#' + tab;
}

// ══════════════════════════════════════
//  BOOKING – Gated behind auth
// ══════════════════════════════════════

let pendingBookingPkg = null;

function openBookingModal(pkg) {
  // Check if customer is logged in
  const customer = getCustomer();
  if (!customer) {
    // Save the package and open auth modal
    pendingBookingPkg = pkg;
    openAuthModal('signup');
    return;
  }
  showBookingModal(pkg);
}

function showBookingModal(pkg) {
  document.getElementById('bookPkgTitle').textContent = pkg.title;
  document.getElementById('bookPkgDays').textContent = pkg.durationDays + ' Days';
  document.getElementById('bookPkgPrice').textContent = 'LKR ' + Number(pkg.price).toLocaleString();
  document.getElementById('bookPkgId').value = pkg.id;

  // Set default dates
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + (pkg.durationDays || 3) - 1);
  bookingForm.querySelector('[name="startDate"]').value = start.toISOString().split('T')[0];
  bookingForm.querySelector('[name="endDate"]').value = end.toISOString().split('T')[0];
  bookingForm.querySelector('[name="numberOfGuests"]').value = 1;
  bookingError.textContent = '';

  // Initialize booking flow at step 2 (Select Guide)
  goToBookingStep(2);
  loadGuidesForBooking();

  bookingModal?.classList.add('open');
}

// ── Booking Step Navigation ──
let currentBookingStep = 2;

function goToBookingStep(step) {
  currentBookingStep = step;

  // Hide all steps
  document.getElementById('step1')?.style && (document.getElementById('step1').style.display = 'none');
  document.getElementById('step2')?.style && (document.getElementById('step2').style.display = 'none');
  document.getElementById('step3')?.style && (document.getElementById('step3').style.display = 'none');

  // Show current step
  const currentStepEl = document.getElementById('step' + step);
  if (currentStepEl) currentStepEl.style.display = 'block';

  // Update progress indicator
  document.querySelectorAll('.progress-step').forEach((el, i) => {
    const stepNum = i + 1;
    el.classList.remove('active', 'completed');

    if (stepNum < step) {
      el.classList.add('completed');
    } else if (stepNum === step) {
      el.classList.add('active');
    }
  });

  // Update progress lines
  document.querySelectorAll('.progress-line').forEach((line, i) => {
    const lineStep = i + 1;
    if (lineStep < step) {
      line.classList.add('completed');
    } else {
      line.classList.remove('completed');
    }
  });
}

function nextBookingStep(step) {
  // Validate current step before proceeding
  if (currentBookingStep === 2) {
    const guideSelect = document.getElementById('guideSelect');
    if (!guideSelect.value) {
      alert('Please select a tour guide');
      return;
    }
    document.getElementById('selectedGuideId').value = guideSelect.value;
  }

  goToBookingStep(step);
}

function prevBookingStep(step) {
  goToBookingStep(step);
}

// Load available guides for booking
async function loadGuidesForBooking() {
  const guideSelect = document.getElementById('guideSelect');
  try {
    const res = await fetch(`${API}/guides/available`);
    const guides = await res.json();

    guideSelect.innerHTML = '<option value="">-- Select a Tour Guide --</option>';
    guides.forEach(g => {
      const option = document.createElement('option');
      option.value = g.id;
      option.textContent = `${g.name} - ${g.specialization} (⭐ ${g.rating.toFixed(1)})`;
      guideSelect.appendChild(option);
    });
  } catch (err) {
    guideSelect.innerHTML = '<option value="">Error loading guides</option>';
    console.error('Failed to load guides:', err);
  }
}

// ── Submit booking ──
bookingForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  bookingError.textContent = '';
  const customer = getCustomer();
  if (!customer) { openAuthModal(); return; }

  const fd = new FormData(bookingForm);
  const btn = bookingForm.querySelector('.btn-glow');
  btn.disabled = true;
  btn.textContent = 'Booking...';

  // Get selected guide ID
  const guideId = document.getElementById('selectedGuideId').value;

  try {
    const res = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: customer.fullName,
        customerEmail: customer.email,
        customerPhone: customer.phone || '',
        tourPackage: { id: +document.getElementById('bookPkgId').value },
        tourGuide: guideId ? { id: +guideId } : null,
        startDate: fd.get('startDate'),
        endDate: fd.get('endDate'),
        numberOfGuests: +fd.get('numberOfGuests'),
        totalAmount: 0
      })
    });

    if (res.ok) {
      bookingModal?.classList.remove('open');
      showSuccessToast('Booking confirmed! Check your email for details. 🎉');
    } else {
      const data = await res.json();
      bookingError.textContent = data.error || 'Booking failed';
    }
  } catch {
    bookingError.textContent = 'Unable to connect to server';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm Booking';
  }
});

// ── Success toast ──
function showSuccessToast(msg) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
    padding: 1rem 2rem; border-radius: 16px;
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    color: #fff; font-weight: 600; font-size: 0.95rem;
    box-shadow: 0 10px 30px rgba(14,165,233,0.4);
    z-index: 300; animation: fadeInUp 0.3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.4s'; }, 3000);
  setTimeout(() => toast.remove(), 3500);
}

// ── Reveal on scroll ──
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('show'); });
  },
  { threshold: 0.15 }
);
revealElements.forEach((el) => observer.observe(el));

// ── Carousel controls ──
nextPackage?.addEventListener('click', () => {
  packageCarousel?.scrollBy({ left: 280, behavior: 'smooth' });
});
prevPackage?.addEventListener('click', () => {
  packageCarousel?.scrollBy({ left: -280, behavior: 'smooth' });
});

// ── Parallax on hero video ──
const heroVideo = document.querySelector('.hero-video');
const mainBgVideo = document.querySelector('.main-bg-video');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (heroVideo) heroVideo.style.transform = `translateY(${y * 0.15}px) scale(1.02)`;
  if (mainBgVideo) mainBgVideo.style.transform = `translateY(${y * 0.08}px) scale(1.05)`;
});

// ── Chatbot toggle ──
chatbotFab?.addEventListener('click', () => chatWindow?.classList.toggle('open'));
closeChat?.addEventListener('click', () => chatWindow?.classList.remove('open'));

// ── Clear chat ──
const clearChat = document.getElementById('clearChat');
clearChat?.addEventListener('click', () => {
  chatBody.innerHTML = `
    <div class="chat-welcome">
      <div class="welcome-icon">🌴</div>
      <h4>Welcome to SmartTour AI</h4>
      <p>Your personal Sri Lanka travel assistant. Ask me anything about destinations, packages, bookings, or guides!</p>
    </div>
    <div class="bubble bot">
      <div class="bot-avatar">🤖</div>
      <div class="bubble-content">
        <p>Chat cleared! How can I help you? 😊</p>
        <span class="bubble-time">${getTime()}</span>
      </div>
    </div>`;
});

// ── Quick action chips ──
document.querySelectorAll('.quick-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const msg = chip.getAttribute('data-msg');
    if (msg) {
      chatText.value = msg;
      chatForm.dispatchEvent(new Event('submit'));
    }
  });
});

// ── Time helper ──
function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ── Chatbot – call Spring Boot /api/chatbot ──
chatForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = chatText.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  chatText.value = '';

  // Show typing indicator
  const typing = document.createElement('div');
  typing.className = 'typing-indicator';
  typing.innerHTML = `
    <div class="bot-avatar">🤖</div>
    <div class="typing-dots"><span></span><span></span><span></span></div>
  `;
  chatBody.appendChild(typing);
  chatBody.scrollTop = chatBody.scrollHeight;

  try {
    const res = await fetch(`${API}/chatbot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });
    const data = await res.json();
    
    // Simulate natural delay
    await new Promise(r => setTimeout(r, 600 + Math.random() * 800));
    typing.remove();

    // Build rich reply with optional action buttons
    const actions = getContextActions(text);
    appendMessage(data.botReply, 'bot', actions);
  } catch {
    typing.remove();
    appendMessage('Sorry, I couldn\'t connect to the server. Please try again! 🔄', 'bot');
  }
});

function appendMessage(text, who, actions = []) {
  const div = document.createElement('div');
  div.className = `bubble ${who}`;

  if (who === 'bot') {
    let actionsHtml = '';
    if (actions.length) {
      actionsHtml = `<div class="bubble-actions">${actions.map(a => 
        `<button class="bubble-action" data-msg="${a.msg}">${a.label}</button>`
      ).join('')}</div>`;
    }
    div.innerHTML = `
      <div class="bot-avatar">🤖</div>
      <div class="bubble-content">
        <p>${text}</p>
        ${actionsHtml}
        <span class="bubble-time">${getTime()}</span>
      </div>
    `;
  } else {
    div.innerHTML = `
      <div class="bubble-content">
        <p>${esc(text)}</p>
        <span class="bubble-time">${getTime()}</span>
      </div>
    `;
  }

  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;

  // Attach action button listeners
  div.querySelectorAll('.bubble-action').forEach(btn => {
    btn.addEventListener('click', () => {
      chatText.value = btn.getAttribute('data-msg');
      chatForm.dispatchEvent(new Event('submit'));
    });
  });
}

// ── Context-aware follow-up actions ──
function getContextActions(msg) {
  const m = msg.toLowerCase();
  if (m.includes('beach') || m.includes('coast') || m.includes('galle'))
    return [{ label: '📋 View Package', msg: 'Show Golden Coast Escape details' }, { label: '💰 Check Price', msg: 'What is the price of beach package?' }];
  if (m.includes('sigiriya') || m.includes('heritage') || m.includes('culture'))
    return [{ label: '📋 View Package', msg: 'Show Sigiriya Heritage Trail details' }, { label: '🧭 Find Guide', msg: 'Find me a history guide' }];
  if (m.includes('safari') || m.includes('wildlife') || m.includes('elephant'))
    return [{ label: '📋 View Package', msg: 'Show Wildlife Safari details' }, { label: '🧭 Find Guide', msg: 'Find me a wildlife guide' }];
  if (m.includes('train') || m.includes('ella') || m.includes('hill') || m.includes('kandy'))
    return [{ label: '📋 View Package', msg: 'Show Hill Country Rail Journey details' }, { label: '📸 See Photos', msg: 'Show me hill country photos' }];
  if (m.includes('guide'))
    return [{ label: '⭐ Top Rated', msg: 'Show top rated guides' }, { label: '🗣️ Languages', msg: 'Guides who speak English' }];
  if (m.includes('book') || m.includes('reserve'))
    return [{ label: '📦 All Packages', msg: 'Show all available packages' }, { label: '💳 Payment Info', msg: 'How do I pay?' }];
  if (m.includes('budget') || m.includes('cheap') || m.includes('price'))
    return [{ label: '📦 Cheapest', msg: 'Show cheapest package' }, { label: '🏖️ Beach Budget', msg: 'Budget beach options' }];
  return [];
}

function appendBubble(text, who) {
  appendMessage(text, who);
}

// ══════════════════════════════════════════════
//  Load real data from Spring Boot on page load
// ══════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  // Auto-login feature - automatically log in without username/password
  autoLogin();

  loadPackages();
  loadGuides();
  loadDashboard();
});

// Auto-login function - bypasses login requirement
function autoLogin() {
  // Check if already logged in
  if (getCustomer()) {
    return; // Already logged in, skip auto-login
  }

  // Create a default test customer
  const testCustomer = {
    id: 1,
    fullName: "Test User",
    email: "test@smarttour.lk",
    phone: "+94771234567",
    country: "Sri Lanka",
    address: "Colombo",
    profileImageUrl: null
  };

  // Automatically log in
  setCustomer(testCustomer);
  console.log('Auto-login successful: Logged in as Test User');
}

// ── Tour Packages ──
const badgeStyles = ['', 'hot', '', 'hot'];
const badgeLabels = ['Popular', 'Hot', 'Scenic', 'New'];
const tagSets = [['🏖️ Beach', '🌅 Sunset'], ['🏛️ Heritage', '🐘 Safari'], ['🚂 Train', '🍵 Tea'], ['🦁 Wildlife', '🌿 Eco']];
// Default fallback images if no image URL provided
const defaultPkgImages = [
  'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=600&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&q=80',
];

async function loadPackages() {
  try {
    const res = await fetch(`${API}/packages`);
    const pkgs = await res.json();
    if (!pkgs.length) return;

    packageCarousel.innerHTML = '';
    pkgs.forEach((p, i) => {
      const card = document.createElement('article');
      card.className = 'pkg-card';
      const idx = i % 4;
      
      // Use actual image from database, or fallback to default
      let imgSrc = defaultPkgImages[idx];
      if (p.imageUrl) {
        imgSrc = p.imageUrl.startsWith('http') ? p.imageUrl : `http://localhost:8081${p.imageUrl}`;
      }
      
      card.innerHTML = `
        <div class="pkg-img">
          <img src="${imgSrc}" alt="${esc(p.title)}" loading="lazy" onerror="this.src='${defaultPkgImages[idx]}'" />
          <span class="pkg-badge ${badgeStyles[idx]}">${badgeLabels[idx]}</span>
        </div>
        <div class="pkg-body">
          <div class="pkg-tags">${tagSets[idx].map(t => `<span>${t}</span>`).join('')}</div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.destinations)}</p>
          <div class="pkg-footer">
            <div class="pkg-meta"><span>📅 ${p.durationDays} Days</span><span>⭐ ${(4.7 + Math.random() * 0.3).toFixed(1)}</span></div>
            <div class="pkg-price">LKR ${Number(p.price).toLocaleString()}</div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        window.location.href = `package-details.html?id=${p.id}`;
      });
      card.style.cursor = 'pointer';
      packageCarousel.appendChild(card);
    });
  } catch { /* keep static cards */ }
}

// ── Tour Guides ──
// Default fallback photos if no image URL provided
const defaultGuidePhotos = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80',
];

async function loadGuides() {
  const grid = document.querySelector('.guide-grid');
  try {
    const res = await fetch(`${API}/guides`);
    const guides = await res.json();
    if (!guides.length) return;

    grid.innerHTML = '';
    guides.forEach((g, i) => {
      const card = document.createElement('article');
      card.className = 'gd-card';
      const online = g.available; // Use actual availability from database
      const idx = i % defaultGuidePhotos.length;
      
      // Use actual image from database, or fallback to default
      let imgSrc = defaultGuidePhotos[idx];
      if (g.imageUrl) {
        imgSrc = g.imageUrl.startsWith('http') ? g.imageUrl : `http://localhost:8081${g.imageUrl}`;
      }
      
      card.innerHTML = `
        <div class="gd-img">
          <img src="${imgSrc}" alt="${esc(g.name)}" loading="lazy" onerror="this.src='${defaultGuidePhotos[idx]}'" />
          <span class="gd-status ${online ? 'online' : ''}"></span>
        </div>
        <div class="gd-body">
          <h3>${esc(g.name)}</h3>
          <p class="gd-spec">${esc(g.specialization || '')}</p>
          <p class="gd-lang">${esc(g.languages || '')}</p>
          <div class="gd-footer">
            <div class="gd-rating">⭐ ${g.rating.toFixed(1)} <span>(${g.totalReviews} reviews)</span></div>
            <button class="gd-book" onclick="document.getElementById('chatbotFab').click()">Book</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  } catch { /* keep static cards */ }
}

// ── Dashboard (no longer on main page) ──
async function loadDashboard() { /* removed from main page UI */ }

// ── Smart Search → Booking Modal ──
planTripBtn?.addEventListener('click', async () => {
  const location = document.querySelector('.search-grid input:nth-of-type(1)')?.value.trim();
  const duration = document.querySelector('.search-grid input:nth-of-type(2)')?.value.trim();
  const budget   = document.querySelector('.search-grid input:nth-of-type(3)')?.value.trim();

  let match = null;
  try {
    let url = `${API}/packages/search?`;
    if (location) url += `destination=${encodeURIComponent(location)}&`;
    if (budget)   url += `maxBudget=${parseFloat(budget.replace(/[^\d.]/g, ''))}&`;
    if (duration) url += `maxDays=${parseInt(duration)}&`;
    const res = await fetch(url);
    const results = await res.json();
    if (results.length) match = results[0];
  } catch { /* ignore */ }

  if (match) {
    openBookingModal(match);
  }
});

closeModal?.addEventListener('click', () => bookingModal?.classList.remove('open'));
bookingModal?.addEventListener('click', (e) => {
  if (e.target === bookingModal) bookingModal.classList.remove('open');
});

// ── Init auth UI on page load ──
updateAuthUI();

// ══════════════════════════════════════════════
//  CUSTOMER REVIEWS
// ══════════════════════════════════════════════

async function loadReviews() {
  const container = document.getElementById('reviewsContainer');
  if (!container) return;
  
  try {
    const res = await fetch(`${API}/reviews/approved`);
    const reviews = await res.json();
    
    if (!reviews.length) {
      container.innerHTML = '<div class="no-reviews">No reviews yet. Be the first to share your experience!</div>';
      return;
    }
    
    container.innerHTML = reviews.map(r => {
      const initials = (r.customerName || 'U').split(' ').map(n => n[0]).join('').toUpperCase();
      const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
      const date = r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
      const packageInfo = r.tourPackage ? `<div class="review-package">📍 ${r.tourPackage.title}</div>` : '';
      
      return `
        <div class="review-card">
          <div class="review-header">
            <div class="review-avatar">
              ${r.customerPhoto ? `<img src="${r.customerPhoto}" alt="${r.customerName}">` : initials}
            </div>
            <div class="review-info">
              <h4>${esc(r.customerName)}</h4>
              <span class="review-date">${date}</span>
            </div>
          </div>
          <div class="review-stars">${stars}</div>
          <p class="review-comment">${esc(r.comment)}</p>
          ${packageInfo}
        </div>
      `;
    }).join('');
  } catch (e) {
    container.innerHTML = '<div class="no-reviews">Unable to load reviews</div>';
  }
}

function setupReviewForm() {
  const customer = JSON.parse(localStorage.getItem('customer') || 'null');
  const formWrapper = document.getElementById('reviewFormWrapper');
  const loginPrompt = document.getElementById('reviewLoginPrompt');
  
  if (customer) {
    if (formWrapper) formWrapper.style.display = 'block';
    if (loginPrompt) loginPrompt.style.display = 'none';
    
    // Pre-fill name
    const nameInput = document.getElementById('reviewName');
    if (nameInput && customer.fullName) nameInput.value = customer.fullName;
  } else {
    if (formWrapper) formWrapper.style.display = 'none';
    if (loginPrompt) loginPrompt.style.display = 'block';
  }
  
  // Star rating interaction
  const starRating = document.getElementById('starRating');
  const ratingInput = document.getElementById('reviewRating');
  if (starRating) {
    const stars = starRating.querySelectorAll('span');
    stars.forEach((star, idx) => {
      star.addEventListener('click', () => {
        const value = idx + 1;
        ratingInput.value = value;
        stars.forEach((s, i) => s.classList.toggle('active', i < value));
      });
      star.addEventListener('mouseenter', () => {
        stars.forEach((s, i) => s.style.color = i <= idx ? '#fbbf24' : '#ddd');
      });
    });
    starRating.addEventListener('mouseleave', () => {
      const current = parseInt(ratingInput.value);
      stars.forEach((s, i) => s.style.color = i < current ? '#fbbf24' : '#ddd');
    });
    // Initialize stars
    stars.forEach((s, i) => s.classList.toggle('active', i < 5));
  }
  
  // Form submission
  const form = document.getElementById('reviewForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const customer = JSON.parse(localStorage.getItem('customer') || 'null');
      if (!customer) return alert('Please login to submit a review');
      
      const data = {
        customerName: document.getElementById('reviewName').value,
        customerEmail: customer.email,
        rating: parseInt(document.getElementById('reviewRating').value),
        comment: document.getElementById('reviewComment').value
      };
      
      try {
        const res = await fetch(`${API}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        
        if (res.ok) {
          alert('Thank you for your review!');
          document.getElementById('reviewComment').value = '';
          loadReviews();
        } else {
          throw new Error('Failed to submit review');
        }
      } catch (e) {
        alert('Error submitting review. Please try again.');
      }
    });
  }
}

// Load reviews on page load
document.addEventListener('DOMContentLoaded', () => {
  loadReviews();
  setupReviewForm();
});

// ── Utility ──
function esc(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}
