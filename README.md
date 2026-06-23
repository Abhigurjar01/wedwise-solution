# 💍 WedWise Solution
### Wedding Planning & Vendor Booking Platform
**B.Tech Minor Project — Web Development**

---

## 📁 Project Folder Structure

```
/WedWise
│
├── css/
│   └── style.css              ← All styles (responsive, theme, components)
│
├── js/
│   └── firebase-config.js     ← Firebase config + shared utilities + vendor data
│
├── images/                    ← (Add your own wedding images here)
│
├── index.html                 ← Home Page (Hero, Services, Vendors, About, Testimonials)
├── login.html                 ← Firebase Auth Login
├── signup.html                ← Firebase Auth Sign Up
├── vendors.html               ← Vendor Listing (Search + Filter + Sort)
├── vendor-details.html        ← Vendor Detail (Gallery, Packages, Book Now)
├── booking.html               ← Booking Form (Saves to Firestore)
├── dashboard.html             ← User Dashboard (Bookings, Cancel, Stats)
├── calculator.html            ← Wedding Budget Calculator
├── gallery.html               ← Photo Gallery with Lightbox
├── contact.html               ← Contact Form + FAQ
└── README.md                  ← This file
```

---

## 🔥 Firebase Setup (Step-by-Step)

### Step 1 — Create a Firebase Project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add Project"** → Enter project name: `wedwise-solution`
3. Disable Google Analytics (optional for minor project) → Click **Create Project**

### Step 2 — Enable Authentication
1. In Firebase Console → Click **Authentication** (left sidebar)
2. Click **Get Started**
3. Under **Sign-in method**, enable **Email/Password** → Toggle ON → Save

### Step 3 — Create Firestore Database
1. In Firebase Console → Click **Firestore Database**
2. Click **Create Database**
3. Choose **Start in Test Mode** (for development)
4. Select a server location (e.g., `asia-south1` for India) → Done

### Step 4 — Register Your Web App
1. In Firebase Console → Click the ⚙️ gear icon → **Project Settings**
2. Scroll to **Your Apps** → Click **</>** (Web icon)
3. Enter App Nickname: `WedWise Web` → Click **Register App**
4. **Copy the firebaseConfig object** shown on screen

### Step 5 — Paste Config into Project
Open `js/firebase-config.js` and replace the placeholder config:

```javascript
const firebaseConfig = {
  apiKey:            "AIzaSy...",           // ← Paste your values here
  authDomain:        "wedwise-xxx.firebaseapp.com",
  projectId:         "wedwise-xxx",
  storageBucket:     "wedwise-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123:web:abc123"
};
```

### Step 6 — Firestore Security Rules (for development)
In Firestore → **Rules** tab, set:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;   // Test mode — change before production
    }
  }
}
```

### Step 7 — Create Firestore Index (for Dashboard)
When you first open the Dashboard, Firestore may show a console error asking you to create an index.
Click the link in the browser console — it will auto-create the composite index for:
- Collection: `bookings`
- Fields: `userId` (Ascending) + `createdAt` (Descending)

---

## 🗄️ Firestore Sample Data

Run this in the browser console (after Firebase is configured) to seed sample vendors:

```javascript
const vendors = [
  {
    name: "The Grand Palace Banquet", category: "Venues",
    location: "Bhopal, MP", price: 150000,
    priceLabel: "₹1,50,000 onwards", rating: 4.8, reviews: 124,
    capacity: 500, emoji: "🏛️",
    description: "Majestic banquet hall with 20,000 sq ft.",
    tags: ["Air Conditioned", "Parking", "In-house Catering"]
  },
  {
    name: "Moments by Arjun Photography", category: "Photographers",
    location: "Indore, MP", price: 45000,
    priceLabel: "₹45,000 onwards", rating: 4.9, reviews: 89,
    emoji: "📸",
    description: "Award-winning wedding photographer with 10+ years experience.",
    tags: ["Candid", "Cinematic", "Drone Shots"]
  }
  // Add more as needed
];

vendors.forEach(v => firebase.firestore().collection('vendors').add(v));
console.log('Vendors seeded!');
```

### Firestore Collections Structure:

**`users` collection:**
```
users/{userId}
  ├── name:      "Priya Sharma"
  ├── email:     "priya@gmail.com"
  ├── phone:     "9876543210"
  └── createdAt: Timestamp
```

**`vendors` collection:**
```
vendors/{vendorId}
  ├── name:        "The Grand Palace"
  ├── category:    "Venues"
  ├── location:    "Bhopal, MP"
  ├── price:       150000
  ├── priceLabel:  "₹1,50,000 onwards"
  ├── rating:      4.8
  ├── reviews:     124
  ├── capacity:    500
  ├── emoji:       "🏛️"
  ├── description: "..."
  └── tags:        ["AC", "Parking"]
```

**`bookings` collection:**
```
bookings/{bookingId}
  ├── userId:         "user_uid_here"
  ├── userName:       "Priya Sharma"
  ├── userEmail:      "priya@gmail.com"
  ├── userPhone:      "9876543210"
  ├── vendorId:       "v001"
  ├── vendorName:     "The Grand Palace"
  ├── vendorCategory: "Venues"
  ├── vendorLocation: "Bhopal, MP"
  ├── vendorEmoji:    "🏛️"
  ├── bookingDate:    "2025-12-14"
  ├── guestCount:     300
  ├── serviceType:    "Wedding Ceremony"
  ├── specialRequests:"Need veg menu only"
  ├── status:         "Confirmed"
  └── createdAt:      Timestamp
```

**`contact_messages` collection:**
```
contact_messages/{msgId}
  ├── name:        "Rahul Joshi"
  ├── email:       "rahul@gmail.com"
  ├── phone:       "9876543210"
  ├── subject:     "Vendor Enquiry"
  ├── weddingDate: "2025-11-20"
  ├── message:     "I want to book a venue for..."
  ├── status:      "unread"
  └── createdAt:   Timestamp
```

---

## 🚀 How to Run the Project Locally

### Method 1 — VS Code Live Server (Recommended)
1. Install **VS Code** from [https://code.visualstudio.com](https://code.visualstudio.com)
2. Install extension: **Live Server** by Ritwick Dey
3. Open the `WedWise` folder in VS Code
4. Right-click `index.html` → **"Open with Live Server"**
5. Browser opens at `http://127.0.0.1:5500/index.html`

### Method 2 — Python HTTP Server
```bash
# Navigate to project folder
cd WedWise

# Python 3
python -m http.server 8000

# Open in browser
# http://localhost:8000
```

### Method 3 — Node.js http-server
```bash
npm install -g http-server
cd WedWise
http-server -p 8080
# Open: http://localhost:8080
```

### Method 4 — Firebase Hosting (Deploy Online)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting     # Select your project, set public dir to "."
firebase deploy
# Your site goes live at: https://your-project.web.app
```

> ⚠️ **Important:** Firebase Auth does NOT work with `file://` protocol.
> Always use a local server (Live Server / Python / Node) or Firebase Hosting.

---

## 📱 Pages & Features Overview

| Page | File | Key Features |
|------|------|--------------|
| Home | `index.html` | Hero, Services, Featured Vendors, About, Testimonials, CTA |
| Login | `login.html` | Firebase Auth, Forgot Password, Form Validation |
| Sign Up | `signup.html` | Firebase Auth, Firestore user profile, Validation |
| Vendors | `vendors.html` | Search, Category Filters, Sort (price/rating/reviews) |
| Vendor Details | `vendor-details.html` | Gallery, Packages, Pricing, Book Now |
| Booking | `booking.html` | Auth-protected, Saves to Firestore, Live summary |
| Dashboard | `dashboard.html` | Auth-protected, Stats, Booking table, Cancel, Upcoming |
| Calculator | `calculator.html` | Budget breakdown, Custom sliders, Animated bar |
| Gallery | `gallery.html` | Masonry grid, Category filter, Lightbox + keyboard nav |
| Contact | `contact.html` | Contact form → Firestore, FAQ accordion |

---

## 🛠️ Tech Stack

| Technology | Usage |
|-----------|-------|
| HTML5 | Page structure, Semantic markup |
| CSS3 | Custom properties, Grid, Flexbox, Animations |
| Vanilla JavaScript (ES6+) | DOM manipulation, Event handling, Logic |
| Firebase Authentication | Email/Password Login & Sign Up |
| Firebase Firestore | NoSQL database for users, bookings, messages |
| Google Fonts | Cormorant Garamond (display) + Jost (body) |

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--wine` | `#5C2D4A` | Primary headings, buttons |
| `--deep-rose` | `#8B4F6B` | Hover states, accents |
| `--dusty-rose` | `#C4849A` | Labels, icons |
| `--blush` | `#E8B4B8` | Backgrounds, gradients |
| `--champagne` | `#F5E6D3` | Section backgrounds |
| `--gold` | `#C9A96E` | Ratings, CTA accents |
| Font Display | Cormorant Garamond | Headings, vendor names |
| Font Body | Jost | Body text, labels, UI |

---

## 📋 Viva Questions & Answers

**Q: What database did you use and why?**
A: Firebase Firestore — a NoSQL cloud database. It's real-time, schema-less, scales automatically, and has a generous free tier. Perfect for a wedding booking platform with dynamic data.

**Q: How is authentication implemented?**
A: Firebase Authentication with Email/Password provider. On signup, we create an Auth user AND a Firestore document in the `users` collection to store additional profile data (phone, name).

**Q: How are bookings stored?**
A: Each booking is a document in the `bookings` Firestore collection containing userId, vendorId, event date, guest count, service type, and status. The dashboard queries by userId to show only the logged-in user's bookings.

**Q: How does the budget calculator work?**
A: It takes total budget and guest count as inputs, then applies configurable percentage sliders (Venue: 30%, Catering: 25%, etc.) to calculate category-wise amounts. The remaining amount serves as a contingency buffer.

**Q: How is the project made responsive?**
A: Using CSS Grid and Flexbox with breakpoints at 1024px (tablet) and 768px (mobile). The navbar collapses to a hamburger menu. Cards stack to single column. Auth pages hide the visual panel.

**Q: What security measures are in place?**
A: Route protection on booking and dashboard pages (redirects to login if not authenticated). Firebase security rules restrict Firestore writes. Form validation on all user inputs client-side.

---

## 👥 Project Details

- **Project Type:** B.Tech Minor Project
- **Subject:** Web Development / Full Stack Development
- **Technology:** HTML, CSS, JavaScript, Firebase
- **Platform:** Wedding Planning & Vendor Booking

---

*© 2025 WedWise Solution — B.Tech Minor Project*
