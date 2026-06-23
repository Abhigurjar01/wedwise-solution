// =============================================
// WedWise Solution - Firebase Configuration
// =============================================

// TODO: Replace with your actual Firebase project config
// Get this from Firebase Console > Project Settings > Your Apps
const firebaseConfig = {
  apiKey: "AIzaSyA4jae_rNigasXoSM34Bl-x-4OZnFqD3q0",
  authDomain: "wedwise-53b13.firebaseapp.com",
  projectId: "wedwise-53b13",
  storageBucket: "wedwise-53b13.firebasestorage.app",
  messagingSenderId: "698063952108",
  appId: "1:698063952108:web:d0389d3d401b1980c36dc9"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Export references used across all pages
const auth = firebase.auth();
const db   = firebase.firestore();

// =============================================
// SAMPLE VENDOR DATA  (Firestore seed data)
// =============================================
const VENDORS = [
  {
    id: "v001",
    image: "assets/images/venues/v001.png",
    name: "The Grand Palace Banquet",
    category: "Venues",
    location: "Bhopal, MP",
    price: 150000,
    priceLabel: "₹1,50,000 onwards",
    rating: 4.8,
    reviews: 124,
    capacity: 500,
    description: "A majestic banquet hall spread across 20,000 sq ft with state-of-the-art facilities, in-house catering, and dedicated event management team. Experience royal elegance for your special day.",
    emoji: "🏛️",
    tags: ["Air Conditioned", "Parking", "In-house Catering", "Bridal Suite"],
    packages: [
      { name: "Silver", price: "₹1,50,000", features: "Hall only, 200 guests, 8 hours" },
      { name: "Gold", price: "₹2,50,000", features: "Hall + Decor, 350 guests, 12 hours" },
      { name: "Diamond", price: "₹4,00,000", features: "Full Service, 500 guests, 24 hours" }
    ]
  },
  {
    id: "v002",
    image: "assets/images/photographers/v002-1.png",
    name: "Moments by Arjun Photography",
    category: "Photographers",
    location: "Indore, MP",
    price: 45000,
    priceLabel: "₹45,000 onwards",
    rating: 4.9,
    reviews: 89,
    capacity: null,
    description: "Award-winning wedding photographer with 10+ years of experience. Specializing in candid and traditional photography with cinematic videography.",
    emoji: "📸",
    tags: ["Candid", "Cinematic", "Drone Shots", "Same-day Edit"],
    packages: [
      { name: "Basic", price: "₹45,000", features: "1 Photographer, 8 hours, 300 edited photos" },
      { name: "Premium", price: "₹85,000", features: "2 Photographers + Video, 12 hours" },
      { name: "Luxury", price: "₹1,40,000", features: "Full team, Drone, Album, Highlights Film" }
    ]
  },
  {
    id: "v003",
    image: "assets/images/caterers/v003-1.jpg",
    name: "Spice Route Caterers",
    category: "Caterers",
    location: "Bhopal, MP",
    price: 800,
    priceLabel: "₹800 per plate",
    rating: 4.7,
    reviews: 203,
    capacity: 1000,
    description: "Authentic Indian cuisine with expertise in multi-cuisine buffets. From traditional Madhya Pradesh flavors to continental spreads, we craft unforgettable culinary experiences.",
    emoji: "🍽️",
    tags: ["Veg & Non-veg", "Live Counters", "Hygiene Certified", "Custom Menu"],
    packages: [
      { name: "Standard", price: "₹800/plate", features: "15 dishes, standard setup" },
      { name: "Premium", price: "₹1,200/plate", features: "30 dishes, live counters" },
      { name: "Royal", price: "₹2,000/plate", features: "50+ dishes, international cuisine" }
    ]
  },
  {
    id: "v004",
    image: "assets/images/decorators/v004-1.jpg",
    name: "Dream Décor Studio",
    category: "Decorators",
    location: "Jabalpur, MP",
    price: 80000,
    priceLabel: "₹80,000 onwards",
    rating: 4.8,
    reviews: 76,
    capacity: null,
    description: "Transform your wedding into a visual masterpiece. Our team of creative designers specializes in floral arrangements, thematic setups, and luxurious stage decoration.",
    emoji: "🌸",
    tags: ["Floral Decor", "LED Lighting", "Theme Weddings", "Mandap Setup"],
    packages: [
      { name: "Classic", price: "₹80,000", features: "Stage + Gate + Mandap, standard flowers" },
      { name: "Premium", price: "₹1,50,000", features: "Full venue decor, premium flowers" },
      { name: "Grand", price: "₹3,00,000", features: "Luxury setup, imported flowers, full lighting" }
    ]
  },
  {
    id: "v005",
    image: "assets/images/makeup/v005-1.png",
    name: "Glamour Bridal Studio",
    category: "Makeup Artists",
    location: "Bhopal, MP",
    price: 25000,
    priceLabel: "₹25,000 onwards",
    rating: 4.9,
    reviews: 157,
    capacity: null,
    description: "Professional bridal makeup artists trained in Mumbai and abroad. We specialize in HD makeup, airbrush finishing, and traditional bridal looks that last all day.",
    emoji: "💄",
    tags: ["HD Makeup", "Airbrush", "Saree Draping", "Trial Included"],
    packages: [
      { name: "Essential", price: "₹25,000", features: "Bridal makeup + hair, 1 event" },
      { name: "Bridal", price: "₹45,000", features: "Pre-bridal + D-day, trial included" },
      { name: "Complete", price: "₹80,000", features: "Full package, family makeup" }
    ]
  },
  {
    id: "v006",
    image: "assets/images/hotels/v006.png",
    name: "Royal Orchid Hotel",
    category: "Hotels",
    location: "Bhopal, MP",
    price: 8000,
    priceLabel: "₹8,000/room/night",
    rating: 4.6,
    reviews: 312,
    capacity: 80,
    description: "5-star luxury hotel with dedicated wedding suites, in-house spa, and banquet facilities. Perfect for wedding accommodation and intimate ceremonies.",
    emoji: "🏨",
    tags: ["5-Star", "Wedding Suite", "Spa", "Swimming Pool"],
    packages: [
      { name: "Standard", price: "₹8,000/night", features: "Deluxe room, breakfast included" },
      { name: "Suite", price: "₹15,000/night", features: "Luxury suite, all meals" },
      { name: "Group", price: "₹6,500/night", features: "10+ rooms, wedding discount" }
    ]
  },
  {
    id: "v007",
    image: "assets/images/venues/v007.png",
    name: "Garden of Eden Venue",
    category: "Venues",
    location: "Ujjain, MP",
    price: 90000,
    priceLabel: "₹90,000 onwards",
    rating: 4.7,
    reviews: 68,
    capacity: 300,
    description: "Beautiful open-air garden venue surrounded by lush greenery. Ideal for day and evening ceremonies with a natural, romantic ambiance.",
    emoji: "🌿",
    tags: ["Outdoor", "Garden", "Natural Ambiance", "Catering Available"],
    packages: [
      { name: "Day", price: "₹90,000", features: "6-hour day event, garden setup" },
      { name: "Evening", price: "₹1,10,000", features: "6-hour evening, fairy lights" },
      { name: "Full Day", price: "₹1,80,000", features: "12 hours, full decor" }
    ]
  },
  {
    id: "v008",
    image: "assets/images/photographers/v008-1.png",
    name: "Candid Tales Photography",
    category: "Photographers",
    location: "Bhopal, MP",
    price: 35000,
    priceLabel: "₹35,000 onwards",
    rating: 4.6,
    reviews: 54,
    capacity: null,
    description: "Passionate storytellers capturing your wedding journey through genuine emotions and candid moments. Natural light specialists.",
    emoji: "🎞️",
    tags: ["Candid", "Natural Light", "Photo Album", "Digital Gallery"],
    packages: [
      { name: "Starter", price: "₹35,000", features: "1 shooter, 6 hours, digital photos" },
      { name: "Story", price: "₹65,000", features: "2 shooters, full day + highlight video" },
      { name: "Epic", price: "₹1,10,000", features: "Team of 3, 2 days, cinematic film" }
    ]
  },
  {
    id: "v009",
    image: "assets/images/caterers/v009-1.jpg",
    name: "Zaika Catering Services",
    category: "Caterers",
    location: "Gwalior, MP",
    price: 600,
    priceLabel: "₹600 per plate",
    rating: 4.5,
    reviews: 145,
    capacity: 2000,
    description: "Specializing in Mughlai, Rajasthani, and South Indian cuisines. Famous for our live biryani counter and lavish sweet stations.",
    emoji: "🥘",
    tags: ["Multi-cuisine", "Live Biryani", "Sweets", "Home-style"],
    packages: [
      { name: "Budget", price: "₹600/plate", features: "10 dishes, simple setup" },
      { name: "Family", price: "₹900/plate", features: "20 dishes, live counters" },
      { name: "Grand", price: "₹1,500/plate", features: "40+ dishes, unlimited" }
    ]
  }
];

// =============================================
// SHARED UTILITIES
// =============================================
// NOTE: formatCurrency, formatDate, showToast, isValidEmail,
// isValidPhone, localGet, localSet, initNav, initAuthListener,
// logout, requireLogin, clearErrors, renderStars and
// renderVendorCard are intentionally NOT duplicated here.
// They are defined once in js/app.js (loaded right after this
// file on every page) with enhanced versions — keeping a single
// source of truth avoids silent override bugs. This file keeps
// only the helpers that are unique to it.

// Show loading overlay
function showLoading(text = 'Loading...') {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.id = 'global-loader';
  overlay.innerHTML = `<div class="spinner"></div><p>${text}</p>`;
  document.body.appendChild(overlay);
}

// Hide loading overlay
function hideLoading() {
  const overlay = document.getElementById('global-loader');
  if (overlay) overlay.remove();
}

// =============================================
// FORM VALIDATION HELPER (legacy API, kept for
// compatibility — distinct from app.js's
// markInvalid/markValid which use element IDs)
// =============================================
function validateField(input, condition, errorMsg) {
  const errorEl = input.parentElement.querySelector('.form-error') ||
                  input.nextElementSibling;
  if (!condition) {
    input.classList.add('invalid');
    if (errorEl && errorEl.classList.contains('form-error')) {
      errorEl.textContent = errorMsg;
      errorEl.style.display = 'block';
    }
    return false;
  } else {
    input.classList.remove('invalid');
    if (errorEl && errorEl.classList.contains('form-error')) {
      errorEl.style.display = 'none';
    }
    return true;
  }
}
