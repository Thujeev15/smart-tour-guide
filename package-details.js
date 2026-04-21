/* ═══════════════════════════════════════════════════════
   Package Details – SmartTour Sri Lanka
   Fetches package by ID, loads guides, handles booking
   ═══════════════════════════════════════════════════════ */

const API = 'http://localhost:8081/api';

// ── Package data definitions (curated images, itineraries, descriptions) ──
const PACKAGE_DATA = {
  'Golden Coast Escape': {
    images: [
      'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200&q=85',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80',
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80',
      'https://images.unsplash.com/photo-1468413253725-0d5181091f28?w=800&q=80',
    ],
    tags: ['🏖️ Beach', '🌅 Sunset', '🏄 Water Sports', '🐚 Coastal'],
    badge: 'Popular',
    badgeClass: '',
    description: 'Embark on a breathtaking coastal journey through Sri Lanka\'s stunning southern coastline. From the golden sands of Bentota to the charming streets of Galle Fort, this tour blends relaxation with cultural discovery. Witness spectacular sunsets on a private cruise, explore vibrant coral reefs, and savor fresh seafood at beachside restaurants. Perfect for couples and beach lovers seeking a tropical paradise experience.',
    itinerary: [
      { title: 'Arrive in Bentota', desc: 'Airport pickup and transfer to a beachfront resort in Bentota. Evening walk along the golden sand beach as the sun sets over the Indian Ocean.', highlights: ['Airport Transfer', 'Beach Resort', 'Sunset Walk'] },
      { title: 'Bentota Water Sports & River Safari', desc: 'Morning jet-skiing and banana boat rides, followed by a serene Madu River boat safari through mangrove tunnels. Visit a cinnamon island.', highlights: ['Jet Ski', 'River Safari', 'Mangroves'] },
      { title: 'Mirissa Whale Watching', desc: 'Early morning blue whale and dolphin watching expedition. Afternoon relaxation at Mirissa Beach. Evening visit to Coconut Tree Hill for panoramic views.', highlights: ['Whale Watching', 'Dolphins', 'Coconut Hill'] },
      { title: 'Galle Fort & Sunset Cruise', desc: 'Explore the UNESCO-listed Galle Fort with its Dutch colonial architecture. Enjoy a private sunset sailing cruise along the coast back to Bentota.', highlights: ['Galle Fort', 'UNESCO Site', 'Sunset Cruise'] },
    ],
  },
  'Sigiriya Heritage Trail': {
    images: [
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=85',
      'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80',
      'https://images.unsplash.com/photo-1588416936097-41850ab3d86d?w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
    ],
    tags: ['🏛️ Heritage', '🐘 Safari', '🎨 Art', '📸 Photography'],
    badge: 'Hot',
    badgeClass: 'hot',
    description: 'Step back in time with this extraordinary heritage tour that takes you through ancient kingdoms and jungle safaris. Climb the iconic Sigiriya Rock Fortress, explore the stunning cave temples of Dambulla, witness majestic elephants at Minneriya, and immerse yourself in authentic village life. Perfect for history buffs, photographers, and adventure seekers.',
    itinerary: [
      { title: 'Arrive & Dambulla Cave Temple', desc: 'Airport pickup and scenic drive to the Cultural Triangle. Visit the magnificent Dambulla Royal Cave Temple with its stunning Buddhist murals and 153 Buddha statues.', highlights: ['Airport Transfer', 'Cave Temple', 'Buddhist Art'] },
      { title: 'Sigiriya Rock Fortress', desc: 'Early morning climb of the UNESCO Sigiriya Lion Rock. Marvel at the ancient frescoes, mirror wall, and panoramic views from the summit. Afternoon village tour by bullock cart.', highlights: ['Sigiriya Rock', 'Frescoes', 'Village Tour'] },
      { title: 'Minneriya Safari & Departure', desc: 'Morning jeep safari at Minneriya National Park to witness the famous elephant gathering. Spot leopards, deer, and exotic birds before your transfer back.', highlights: ['Elephant Gathering', 'Jeep Safari', 'Wildlife'] },
    ],
  },
  'Hill Country Rail Journey': {
    images: [
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=85',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80',
      'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=800&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    ],
    tags: ['🚂 Train', '🍵 Tea', '⛰️ Mountains', '📸 Scenic'],
    badge: 'Scenic',
    badgeClass: '',
    description: 'Experience one of the world\'s most scenic train journeys through the misty tea plantations of Sri Lanka\'s hill country. From the ancient capital of Kandy to the breathtaking Nine Arch Bridge in Ella, this journey weaves through emerald green valleys, cascading waterfalls, and colonial-era tea estates. Sample world-famous Ceylon Tea and breathe in the fresh mountain air.',
    itinerary: [
      { title: 'Arrive in Kandy', desc: 'Transfer to the hill capital of Kandy. Visit the Temple of the Sacred Tooth Relic. Evening traditional Kandyan dance performance and cultural show.', highlights: ['Temple of Tooth', 'Cultural Show', 'Kandy Lake'] },
      { title: 'Kandy to Nuwara Eliya', desc: 'Scenic drive through lush tea plantations. Visit a working tea factory to see how Ceylon Tea is made. Explore the English colonial charm of "Little England".', highlights: ['Tea Factory', 'Tea Tasting', 'Little England'] },
      { title: 'Famous Train Ride to Ella', desc: 'Board the iconic blue train from Nanu Oya to Ella. Glide through tunnels, bridges, and stunning mountain scenery considered one of the world\'s best rail journeys.', highlights: ['Blue Train', 'Mountain Views', 'Tea Estates'] },
      { title: 'Ella Exploration', desc: 'Early morning hike to Ella Rock for sunrise views. Visit the famous Nine Arch Bridge and Ravana Waterfall. Afternoon at leisure in charming Ella town.', highlights: ['Nine Arch Bridge', 'Ella Rock', 'Ravana Falls'] },
      { title: 'Departure Transfer', desc: 'Final morning in the misty hills. Transfer to Colombo or airport with stops at Rawana Falls and scenic lookout points along the way.', highlights: ['Scenic Drive', 'Waterfalls', 'Airport Transfer'] },
    ],
  },
  'Wildlife & Nature Safari': {
    images: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=85',
      'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=800&q=80',
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
      'https://images.unsplash.com/photo-1557401622-09eaa0ba80c5?w=800&q=80',
    ],
    tags: ['🦁 Wildlife', '🌿 Eco', '🐘 Elephants', '🦚 Birds'],
    badge: 'New',
    badgeClass: 'hot',
    description: 'Discover Sri Lanka\'s incredible biodiversity on this immersive wildlife safari. From the elusive Sri Lankan leopard at Yala to herds of wild elephants at Udawalawe, this tour brings you face-to-face with nature. Stay in eco-friendly lodges surrounded by the jungle, enjoy expert-guided safaris, and contribute to conservation efforts.',
    itinerary: [
      { title: 'Wilpattu National Park', desc: 'Arrive and head to Wilpattu — Sri Lanka\'s largest national park. Afternoon jeep safari to spot leopards, sloth bears, and wild buffalo around pristine lakes (villus).', highlights: ['Leopard Tracking', 'Sloth Bears', 'Pristine Lakes'] },
      { title: 'Transfer to Yala', desc: 'Scenic drive south. Stop at an elephant transit home. Check into a safari eco-lodge. Evening nature walk and star gazing session.', highlights: ['Scenic Drive', 'Eco Lodge', 'Star Gazing'] },
      { title: 'Yala National Park Safari', desc: 'Dawn jeep safari in Yala — the world\'s highest density of leopards. Spot crocodiles, wild boar, and exotic birds. Afternoon visit to Kataragama sacred city.', highlights: ['Leopard Safari', 'Crocodiles', 'Kataragama'] },
      { title: 'Udawalawe & Departure', desc: 'Morning safari at Udawalawe for guaranteed elephant sightings. Visit the Elephant Transit Home. Transfer to airport with memories of a lifetime.', highlights: ['Elephant Herds', 'Transit Home', 'Airport Transfer'] },
    ],
  },
};

// ── Fallback data for packages not in curated list ──
const DEFAULT_DATA = {
  images: [
    'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1200&q=85',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80',
  ],
  tags: ['🌴 Tour', '📸 Explore'],
  badge: 'Tour',
  badgeClass: '',
  description: 'Discover the wonders of Sri Lanka with this professionally curated tour package. Experience the best of the island nation with expert guides, comfortable accommodations, and unforgettable experiences.',
};

// Default guide photos pool (fallback)
const defaultGuidePhotos = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
];

// ═══════════════════════════════════
//  STATE
// ═══════════════════════════════════
let currentPackage = null;
let currentImages = [];
let currentImgIndex = 0;
let selectedGuide = null;
let guestCount = 1;
let guides = [];
let selectedPaymentMethod = null;

// ═══════════════════════════════════
//  AUTH HELPERS
// ═══════════════════════════════════
function getCustomer() {
  const s = localStorage.getItem('smarttour_customer');
  return s ? JSON.parse(s) : null;
}

function updateNavAuth() {
  const c = getCustomer();
  const signIn = document.getElementById('navSignIn');
  const drop = document.getElementById('profileDrop');
  if (c) {
    signIn.style.display = 'none';
    drop.style.display = 'flex';
    document.getElementById('profAvatar').textContent = c.fullName.charAt(0).toUpperCase();
    document.getElementById('profName').textContent = c.fullName.split(' ')[0];
  } else {
    signIn.style.display = 'inline-flex';
    drop.style.display = 'none';
  }
}

function openAuth() {
  window.location.href = 'index.html';
}

// ═══════════════════════════════════
//  INIT
// ═══════════════════════════════════
document.addEventListener('DOMContentLoaded', async () => {
  updateNavAuth();

  // Get package ID from URL
  const params = new URLSearchParams(window.location.search);
  const pkgId = params.get('id');

  if (!pkgId) {
    window.location.href = 'index.html#packages';
    return;
  }

  try {
    const res = await fetch(`${API}/packages/${pkgId}`);
    if (!res.ok) throw new Error('Not found');
    currentPackage = await res.json();
  } catch {
    // Fallback: try to load from search params
    try {
      const res = await fetch(`${API}/packages`);
      const pkgs = await res.json();
      currentPackage = pkgs.find(p => p.id == pkgId) || pkgs[0];
    } catch {
      window.location.href = 'index.html#packages';
      return;
    }
  }

  if (!currentPackage) {
    window.location.href = 'index.html#packages';
    return;
  }

  document.title = `${currentPackage.title} – SmartTour Sri Lanka`;
  renderPackage();
  loadGuides();
  setupBookingForm();
  setupPaymentModal();
});

// ═══════════════════════════════════
//  RENDER PACKAGE
// ═══════════════════════════════════
function renderPackage() {
  const pkg = currentPackage;
  const data = PACKAGE_DATA[pkg.title] || DEFAULT_DATA;

  // Hero Images - Use package imageUrl as first image if available
  let images = [...data.images];
  if (pkg.imageUrl) {
    const pkgImg = pkg.imageUrl.startsWith('http') ? pkg.imageUrl : `http://localhost:8081${pkg.imageUrl}`;
    images = [pkgImg, ...images.slice(0, 5)]; // Use package image first, then up to 5 from curated
  }
  currentImages = images;
  renderHeroGallery();

  // Badge
  const badge = document.getElementById('heroBadge');
  badge.textContent = data.badge;
  if (data.badgeClass === 'hot') badge.style.background = 'rgba(245,158,11,.9)';

  // Tags
  const tagsEl = document.getElementById('pdTags');
  tagsEl.innerHTML = data.tags.map(t => `<span>${t}</span>`).join('');

  // Title & Destinations
  document.getElementById('pdTitle').textContent = pkg.title;
  document.getElementById('pdDestinations').textContent = pkg.destinations;

  // Meta
  document.getElementById('pdDuration').textContent = `${pkg.durationDays} Days`;
  const rating = (4.7 + Math.random() * 0.3).toFixed(1);
  document.getElementById('pdRating').textContent = rating;
  const reviewCount = Math.floor(120 + Math.random() * 150);
  document.getElementById('pdReviewCount').textContent = `${reviewCount} reviews`;
  const locations = pkg.destinations ? pkg.destinations.split('•').length : 3;
  document.getElementById('pdLocationCount').textContent = `${locations} locations`;

  // Description
  document.getElementById('pdDescription').textContent = data.description;

  // Itinerary
  const itinEl = document.getElementById('pdItinerary');
  const itinerary = data.itinerary || generateDefaultItinerary(pkg);
  itinEl.innerHTML = itinerary.map((day, i) => `
    <div class="pd-day">
      <div class="pd-day-num">
        <span>Day</span>
        <span>${i + 1}</span>
      </div>
      <div class="pd-day-content">
        <h4>${esc(day.title)}</h4>
        <p>${esc(day.desc)}</p>
        ${day.highlights ? `<div class="pd-day-highlights">${day.highlights.map(h => `<span>${esc(h)}</span>`).join('')}</div>` : ''}
      </div>
    </div>
  `).join('');

  // Gallery Grid
  const galleryEl = document.getElementById('pdGalleryGrid');
  galleryEl.innerHTML = currentImages.slice(0, 6).map(src => 
    `<img src="${src}" alt="Tour photo" loading="lazy" />`
  ).join('');

  // Price
  document.getElementById('pdPrice').textContent = Number(pkg.price).toLocaleString();
  updateSummary();
}

function generateDefaultItinerary(pkg) {
  const dests = pkg.destinations ? pkg.destinations.split('•').map(d => d.trim()) : ['Destination'];
  const days = [];
  for (let i = 0; i < pkg.durationDays; i++) {
    const dest = dests[i % dests.length];
    if (i === 0) {
      days.push({ title: `Arrive & Explore ${dest}`, desc: `Airport pickup and transfer. Begin your adventure exploring ${dest} with a guided introduction tour.`, highlights: ['Airport Transfer', 'Guided Tour'] });
    } else if (i === pkg.durationDays - 1) {
      days.push({ title: `Final Day & Departure`, desc: `Last morning to explore. Transfer to airport with beautiful memories of your Sri Lankan adventure.`, highlights: ['Free Time', 'Airport Transfer'] });
    } else {
      days.push({ title: `Discover ${dest}`, desc: `Full day exploring the wonders of ${dest}. Expert guide-led tour with all entrance fees included.`, highlights: [dest, 'Guided Tour', 'Lunch Included'] });
    }
  }
  return days;
}

// ═══════════════════════════════════
//  HERO GALLERY
// ═══════════════════════════════════
function renderHeroGallery() {
  const mainImg = document.getElementById('heroMainImg');
  mainImg.src = currentImages[0];

  const thumbsEl = document.getElementById('heroThumbs');
  thumbsEl.innerHTML = currentImages.map((src, i) => 
    `<img src="${src}" alt="Thumb ${i+1}" class="${i === 0 ? 'active' : ''}" data-index="${i}" />`
  ).join('');

  // Thumb click
  thumbsEl.querySelectorAll('img').forEach(thumb => {
    thumb.addEventListener('click', () => {
      currentImgIndex = parseInt(thumb.dataset.index);
      updateHeroImage();
    });
  });
}

function updateHeroImage() {
  const mainImg = document.getElementById('heroMainImg');
  mainImg.style.opacity = '0';
  setTimeout(() => {
    mainImg.src = currentImages[currentImgIndex];
    mainImg.style.opacity = '1';
    mainImg.style.transition = 'opacity .3s ease';
  }, 150);

  document.querySelectorAll('.pd-hero-thumbs img').forEach((t, i) => {
    t.classList.toggle('active', i === currentImgIndex);
  });
}

document.getElementById('prevImg')?.addEventListener('click', () => {
  currentImgIndex = (currentImgIndex - 1 + currentImages.length) % currentImages.length;
  updateHeroImage();
});

document.getElementById('nextImg')?.addEventListener('click', () => {
  currentImgIndex = (currentImgIndex + 1) % currentImages.length;
  updateHeroImage();
});

// Auto-rotate gallery every 5s
let galleryTimer = setInterval(() => {
  if (currentImages.length > 1) {
    currentImgIndex = (currentImgIndex + 1) % currentImages.length;
    updateHeroImage();
  }
}, 5000);

// Pause on hover
document.querySelector('.pd-hero-main')?.addEventListener('mouseenter', () => clearInterval(galleryTimer));
document.querySelector('.pd-hero-main')?.addEventListener('mouseleave', () => {
  galleryTimer = setInterval(() => {
    currentImgIndex = (currentImgIndex + 1) % currentImages.length;
    updateHeroImage();
  }, 5000);
});

// ═══════════════════════════════════
//  LOAD GUIDES
// ═══════════════════════════════════
async function loadGuides() {
  const container = document.getElementById('pdGuideList');
  try {
    const res = await fetch(`${API}/guides/available`);
    guides = await res.json();

    if (!guides.length) {
      container.innerHTML = '<div class="pd-guide-loading">No guides available at the moment</div>';
      return;
    }

    container.innerHTML = guides.map((g, i) => {
      const guideImg = g.imageUrl ? (g.imageUrl.startsWith('http') ? g.imageUrl : `http://localhost:8081${g.imageUrl}`) : defaultGuidePhotos[i % defaultGuidePhotos.length];
      return `
      <div class="pd-guide-option" data-id="${g.id}" data-index="${i}">
        <img src="${guideImg}" alt="${esc(g.name)}" onerror="this.src='${defaultGuidePhotos[i % defaultGuidePhotos.length]}'"/>
        <div class="pd-guide-info">
          <h5>${esc(g.name)}</h5>
          <p>${esc(g.specialization || 'Tour Guide')} · ${esc(g.languages || 'English')}</p>
        </div>
        <div class="pd-guide-meta">⭐ ${g.rating.toFixed(1)}</div>
        <div class="pd-guide-check">✓</div>
      </div>
    `;}).join('');

    // Guide selection
    container.querySelectorAll('.pd-guide-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const wasSelected = opt.classList.contains('selected');

        // Deselect all
        container.querySelectorAll('.pd-guide-option').forEach(o => o.classList.remove('selected'));

        if (wasSelected) {
          selectedGuide = null;
          document.getElementById('selectedGuideCard').style.display = 'none';
          document.getElementById('guideRow').style.display = 'none';
        } else {
          opt.classList.add('selected');
          const idx = parseInt(opt.dataset.index);
          selectedGuide = guides[idx];
          showSelectedGuide(idx);
          document.getElementById('guideRow').style.display = 'flex';
        }
        updateSummary();
      });
    });
  } catch {
    container.innerHTML = '<div class="pd-guide-loading">Unable to load guides. You can still book without a guide.</div>';
  }
}

function showSelectedGuide(idx) {
  const g = guides[idx];
  const card = document.getElementById('selectedGuideCard');
  card.style.display = 'block';
  const guideImg = g.imageUrl ? (g.imageUrl.startsWith('http') ? g.imageUrl : `http://localhost:8081${g.imageUrl}`) : defaultGuidePhotos[idx % defaultGuidePhotos.length];
  document.getElementById('sgPhoto').src = guideImg;
  document.getElementById('sgName').textContent = g.name;
  document.getElementById('sgSpec').textContent = g.specialization || 'Tour Guide';
  document.getElementById('sgRating').textContent = g.rating.toFixed(1);
  document.getElementById('sgReviews').textContent = g.totalReviews;
  document.getElementById('sgLangs').textContent = g.languages || 'English';
}

// ═══════════════════════════════════
//  BOOKING FORM
// ═══════════════════════════════════
function setupBookingForm() {
  const pkg = currentPackage;

  // Set default dates
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + (pkg.durationDays || 3) - 1);

  document.getElementById('bookStartDate').value = formatDate(start);
  document.getElementById('bookEndDate').value = formatDate(end);
  document.getElementById('bookStartDate').min = formatDate(today);

  // Auto-update end date when start changes
  document.getElementById('bookStartDate').addEventListener('change', (e) => {
    const s = new Date(e.target.value);
    const newEnd = new Date(s);
    newEnd.setDate(newEnd.getDate() + (pkg.durationDays || 3) - 1);
    document.getElementById('bookEndDate').value = formatDate(newEnd);
    document.getElementById('bookEndDate').min = e.target.value;
  });

  // Guest controls
  document.getElementById('guestMinus').addEventListener('click', () => {
    if (guestCount > 1) {
      guestCount--;
      document.getElementById('guestCount').textContent = guestCount;
      updateSummary();
    }
  });

  document.getElementById('guestPlus').addEventListener('click', () => {
    if (guestCount < 12) {
      guestCount++;
      document.getElementById('guestCount').textContent = guestCount;
      updateSummary();
    }
  });

  // Book Now button
  document.getElementById('bookNowBtn').addEventListener('click', handleBooking);
}

function updateSummary() {
  if (!currentPackage) return;
  const base = currentPackage.price * guestCount;
  const guideFee = selectedGuide ? 5000 : 0;
  const total = base + guideFee;

  document.getElementById('sumGuests').textContent = guestCount;
  document.getElementById('sumBase').textContent = `LKR ${base.toLocaleString()}`;
  document.getElementById('sumGuide').textContent = `LKR ${guideFee.toLocaleString()}`;
  document.getElementById('sumTotal').textContent = `LKR ${total.toLocaleString()}`;
}

async function handleBooking() {
  const customer = getCustomer();
  if (!customer) {
    // Redirect to main page for auth, come back after
    localStorage.setItem('smarttour_pending_package', currentPackage.id);
    window.location.href = 'index.html';
    return;
  }

  const startDate = document.getElementById('bookStartDate').value;
  const endDate = document.getElementById('bookEndDate').value;

  if (!startDate || !endDate) {
    showToast('Please select start and end dates', 'error');
    return;
  }

  // Show payment modal instead of booking directly
  showPaymentModal();
}

// ═══════════════════════════════════
//  PAYMENT MODAL
// ═══════════════════════════════════
const CARD_LOGOS = {
  visa: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg',
  mastercard: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg',
  amex: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg',
  discover: 'https://upload.wikimedia.org/wikipedia/commons/5/57/Discover_Card_logo.svg'
};

function showPaymentModal() {
  const modal = document.getElementById('paymentModal');
  selectedPaymentMethod = 'card'; // Default to card
  
  // Reset to card tab
  document.querySelectorAll('.payment-tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.payment-tab[data-method="card"]').classList.add('active');
  
  // Show card form, hide others
  document.getElementById('cardForm').classList.remove('hidden');
  document.getElementById('onlineForm').classList.add('hidden');
  document.getElementById('cashForm').classList.add('hidden');
  
  // Reset card inputs
  document.getElementById('cardNumber').value = '';
  document.getElementById('cardHolder').value = '';
  document.getElementById('cardExpiry').value = '';
  document.getElementById('cardCvv').value = '';
  document.getElementById('cardNumberPreview').textContent = '•••• •••• •••• ••••';
  document.getElementById('cardHolderPreview').textContent = 'YOUR NAME';
  document.getElementById('cardExpiryPreview').textContent = 'MM/YY';
  
  // Reset card type to visa
  document.querySelectorAll('input[name="cardType"]').forEach(r => r.checked = r.value === 'visa');
  updateCardBrandLogo('visa');
  
  // Reset online payment selection
  document.querySelectorAll('input[name="onlineMethod"]').forEach(r => r.checked = r.value === 'paypal');

  // Show summary
  const total = currentPackage.price * guestCount + (selectedGuide ? 5000 : 0);
  const summaryEl = document.getElementById('paymentSummary');
  summaryEl.innerHTML = `
    <div class="payment-summary-row"><span>Package</span><span>${esc(currentPackage.title)}</span></div>
    <div class="payment-summary-row"><span>Guests</span><span>${guestCount}</span></div>
    ${selectedGuide ? `<div class="payment-summary-row"><span>Guide</span><span>${esc(selectedGuide.name)}</span></div>` : ''}
    <div class="payment-summary-row total"><span>Total</span><span>LKR ${total.toLocaleString()}</span></div>
  `;
  
  // Update submit button amount
  document.getElementById('submitAmount').textContent = `LKR ${total.toLocaleString()}`;
  document.getElementById('confirmPaymentBtn').disabled = false;

  modal.classList.add('open');
}

function updateCardBrandLogo(cardType) {
  const brandLogo = document.getElementById('brandLogoImg');
  const cardTypeIcon = document.querySelector('#cardTypeIcon img');
  if (brandLogo) brandLogo.src = CARD_LOGOS[cardType] || CARD_LOGOS.visa;
  if (cardTypeIcon) cardTypeIcon.src = CARD_LOGOS[cardType] || CARD_LOGOS.visa;
}

function setupPaymentModal() {
  const tabs = document.querySelectorAll('.payment-tab');
  const confirmBtn = document.getElementById('confirmPaymentBtn');
  const cancelBtn = document.getElementById('cancelPaymentBtn');

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const method = tab.dataset.method;
      selectedPaymentMethod = method;
      
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Show corresponding form
      document.getElementById('cardForm').classList.toggle('hidden', method !== 'card');
      document.getElementById('onlineForm').classList.toggle('hidden', method !== 'online');
      document.getElementById('cashForm').classList.toggle('hidden', method !== 'cash');
      
      // Update button text
      const btnText = confirmBtn.querySelector('.btn-text');
      if (btnText) {
        btnText.textContent = method === 'cash' ? 'Confirm Booking' : 'Complete Payment';
      }
    });
  });

  // Card type selection
  document.querySelectorAll('input[name="cardType"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      updateCardBrandLogo(e.target.value);
    });
  });

  // Card number formatting and preview
  const cardNumberInput = document.getElementById('cardNumber');
  cardNumberInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 16);
    val = val.replace(/(.{4})/g, '$1 ').trim();
    e.target.value = val;
    
    // Build preview string
    const raw = val.replace(/\s/g, '');
    let preview = '';
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) preview += ' ';
      preview += raw[i] || '•';
    }
    document.getElementById('cardNumberPreview').textContent = preview;
  });

  // Card holder preview
  const cardHolderInput = document.getElementById('cardHolder');
  cardHolderInput.addEventListener('input', (e) => {
    document.getElementById('cardHolderPreview').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
  });

  // Expiry formatting and preview
  const cardExpiryInput = document.getElementById('cardExpiry');
  cardExpiryInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      val = val.substring(0, 2) + '/' + val.substring(2);
    }
    e.target.value = val;
    document.getElementById('cardExpiryPreview').textContent = val || 'MM/YY';
  });

  confirmBtn.addEventListener('click', processPaymentAndBook);
  
  cancelBtn.addEventListener('click', () => {
    document.getElementById('paymentModal').classList.remove('open');
  });
}

async function processPaymentAndBook() {
  const customer = getCustomer();
  const confirmBtn = document.getElementById('confirmPaymentBtn');
  const startDate = document.getElementById('bookStartDate').value;
  const endDate = document.getElementById('bookEndDate').value;

  confirmBtn.disabled = true;
  confirmBtn.textContent = 'Processing...';

  try {
    const body = {
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPhone: customer.phone || '',
      tourPackage: { id: currentPackage.id },
      startDate: startDate,
      endDate: endDate,
      numberOfGuests: guestCount,
      totalAmount: currentPackage.price * guestCount + (selectedGuide ? 5000 : 0),
      paymentMethod: selectedPaymentMethod,
    };

    // Add guide if selected
    if (selectedGuide) {
      body.tourGuide = { id: selectedGuide.id };
    }

    const res = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      // Close payment modal
      document.getElementById('paymentModal').classList.remove('open');
      // Show success modal
      showSuccessModal(startDate, endDate);
    } else {
      const data = await res.json();
      showToast(data.error || 'Booking failed. Please try again.', 'error');
    }
  } catch {
    showToast('Unable to connect to server. Please try again.', 'error');
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Confirm & Pay';
  }
}

function showSuccessModal(start, end) {
  const modal = document.getElementById('successModal');
  const details = document.getElementById('modalDetails');
  const paymentLabels = { card: 'Credit/Debit Card', online: 'Online Banking', cash: 'Cash on Arrival' };
  details.innerHTML = `
    <div><span>Package</span><span>${esc(currentPackage.title)}</span></div>
    <div><span>Dates</span><span>${start} → ${end}</span></div>
    <div><span>Guests</span><span>${guestCount}</span></div>
    ${selectedGuide ? `<div><span>Guide</span><span>${esc(selectedGuide.name)}</span></div>` : ''}
    <div><span>Payment</span><span>${paymentLabels[selectedPaymentMethod] || selectedPaymentMethod}</span></div>
    <div><span>Total</span><span>LKR ${(currentPackage.price * guestCount + (selectedGuide ? 5000 : 0)).toLocaleString()}</span></div>
  `;
  modal.classList.add('open');
}

// ═══════════════════════════════════
//  HELPERS
// ═══════════════════════════════════
function formatDate(d) {
  return d.toISOString().split('T')[0];
}

function esc(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  const bg = type === 'error'
    ? 'linear-gradient(135deg,#ef4444,#dc2626)'
    : 'linear-gradient(135deg,#0ea5e9,#14b8a6)';
  toast.style.cssText = `
    position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);
    padding:1rem 2rem;border-radius:14px;background:${bg};
    color:#fff;font-weight:600;font-size:.9rem;
    box-shadow:0 10px 30px rgba(0,0,0,.3);z-index:300;
    animation:fadeInUp .3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity .4s'; }, 3000);
  setTimeout(() => toast.remove(), 3500);
}
