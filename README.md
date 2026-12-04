# ⛴️🌲 Toronto PF&R — Ferry & Parks Portal

A comprehensive, civic-grade web portal built for **Toronto Parks, Forestry & Recreation (PF&R)** and the **Toronto Island Ferry Services**. Built with React and Vite, this application unifies island ferry scheduling, online ticketing, passenger management, park and recreation discovery, event permits, accessibility accommodations, and multi-role operational analytics into a single cohesive platform.

---

## ✨ Key Features

### ⛴️ Island Ferry & Ticketing Operations
* **Ferry Portal (`FerryPortalPage`):** Real-time ferry schedules, terminal information, and route details serving Centre Island, Hanlan's Point, and Ward's Island.
* **Interactive Harbour Map (`TorontoHarbourMap`):** Visual mapping of ferry terminals, island destinations, and points of interest across Toronto Harbour.
* **Online Booking System (`BookingPage`):** Seamless multi-step ferry ticket purchasing and reservation workflow.
* **Passenger Portal (`PassengerPortalPage`):** Dedicated passenger hub for viewing active tickets, managing bookings, and checking boarding statuses.

### 🌲 Parks, Recreation, Permits & Events
* **Parks & Trails Directory (`ParksPage`):** Explore Toronto Island parks, beaches, and landmarks (including Centre Island Park, Hanlan's Point Beach, Ward's Island Trail, and Gibraltar Point Lighthouse).
* **Recreation Programs (`RecreationPage`):** Browse seasonal activities, outdoor facilities, and community recreation offerings.
* **Permits & Applications (`PermitsPage`):** Digital portal for requesting park, picnic, and event permits.
* **Civic Events Calendar (`EventsPage`):** Up-to-date listings of public festivals, park gatherings, and island activities.

### 🔐 Multi-Role Dashboards & Civic Analytics
* **Role-Based Access & Switching (`RoleSwitcherModal`, `DashboardLayout`):** Instant role switching across **Public/Passenger**, **Staff**, and **Administrator** views.
* **Staff Operations Dashboard (`StaffDashboardPage`):** Terminal operations, passenger check-ins, and daily capacity management.
* **Admin Control Center (`AdminDashboardPage`):** Full administrative oversight of fleet schedules, park advisories, permit approvals, and system configurations.
* **Data & Ridership Analytics (`AnalyticsDashboardPage`):** Exploratory data analysis (EDA) and operational metrics covering passenger volume, route utilization, and park engagement.

### 🌐 Accessibility, Localization & Support
* **Accessibility Controls (`AccessibilityModal`):** Built-in UI adjustments for contrast, font scaling, and inclusive civic navigation.
* **Internationalization (`translations.js`):** Multi-language support tailored for Toronto's diverse residents and visitors.
* **Global Search (`GlobalSearchModal`):** Instant cross-portal search across ferry routes, parks, permits, and help articles.
* **Support & Documentation (`SupportPage`, `DocumentationPage`):** Self-service FAQs, passenger guidelines, and system documentation.

---

## 🛠️ Tech Stack

* **Frontend Framework:** React (JSX)
* **Build Tool & Dev Server:** Vite
* **State Management:** React Context API (`AppContext.jsx`) with pre-populated civic datasets (`seedData.js`)
* **Persistence Layer:** Browser LocalStorage Service (`localStorageService.js`)
* **Styling:** Custom Modular CSS (`index.css`)
* **Internationalization & Formatting:** Custom i18n dictionary (`src/i18n/translations.js`) & data formatters (`src/utils/formatters.js`)

---

## 📁 Project Structure

```text
toronto-pfr-ferry-parks-portal/
├── docs/                           # Project & academic documentation
│   ├── DEPLOYMENT_AND_HANDOVER.md  # Deployment instructions and handover notes
│   ├── PROJECT_REPORT.md           # Full internship architecture & system report
│   └── RESEARCH_PAPER_EDA.md       # Exploratory Data Analysis (EDA) & ridership research
├── public/                         # Public static assets
├── src/
│   ├── assets/images/              # High-resolution island & ferry photography
│   ├── components/
│   │   ├── common/                 # GlobalSearchModal, RoleSwitcherModal, AccessibilityModal, ToastContainer, ConfirmDialog, StatusLabel
│   │   ├── layout/                 # PublicLayout & DashboardLayout wrappers
│   │   └── maps/                   # TorontoHarbourMap interactive component
│   ├── context/
│   │   └── AppContext.jsx          # Centralized application state & actions
│   ├── data/seed/
│   │   └── seedData.js             # Seeded ferry schedules, parks, permits, and analytics data
│   ├── i18n/
│   │   └── translations.js         # Multi-language translation strings
│   ├── pages/
│   │   ├── admin/                  # AdminDashboardPage
│   │   ├── analytics/              # AnalyticsDashboardPage
│   │   ├── booking/                # BookingPage
│   │   ├── events/                 # EventsPage
│   │   ├── ferry/                  # FerryPortalPage
│   │   ├── parks/                  # ParksPage
│   │   ├── passenger/              # PassengerPortalPage
│   │   ├── permits/                # PermitsPage
│   │   ├── public/                 # HomePage
│   │   ├── recreation/             # RecreationPage
│   │   ├── staff/                  # StaffDashboardPage
│   │   └── support/                # SupportPage & DocumentationPage
│   ├── services/storage/
│   │   └── localStorageService.js  # Client-side persistence helpers
│   ├── utils/
│   │   └── formatters.js           # Date, currency, and status formatting utilities
│   ├── App.jsx                     # Root component & route definitions
│   ├── index.css                   # Global styles & accessibility themes
│   └── main.jsx                    # Application entry point
├── .env.example                    # Environment configuration template
├── index.html                      # HTML entry template
├── metadata.json                   # Application metadata
├── package.json                    # Dependencies and scripts
└── vite.config.js                  # Vite build configuration
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm** or **yarn**

### Installation & Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/toronto-pfr-ferry-parks-portal.git
   cd toronto-pfr-ferry-parks-portal
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and update any required environment variables:
   ```bash
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **View in browser:**
   Open `http://localhost:5173` (or the local URL displayed in your terminal).

---

## 📜 Available Scripts

* `npm run dev` — Starts the Vite development server with Hot Module Replacement (HMR).
* `npm run build` — Compiles and bundles the application for production into `dist/`.
* `npm run preview` — Serves the production build locally for verification.

---

## 📚 Additional Documentation

Detailed technical reports and research accompanying this project can be found in the `/docs` directory:
* [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md) — System architecture, design decisions, and feature breakdown.
* [`docs/RESEARCH_PAPER_EDA.md`](docs/RESEARCH_PAPER_EDA.md) — Exploratory data analysis on ferry ridership and park utilization.
* [`docs/DEPLOYMENT_AND_HANDOVER.md`](docs/DEPLOYMENT_AND_HANDOVER.md) — Production deployment checklist and maintenance guide.

---

## 🎓 Internship Context

Developed as an internship capstone project simulating a unified municipal digital service portal for the City of Toronto's Parks, Forestry & Recreation division—demonstrating complex state management, multi-role workflows, civic accessibility standards, and interactive data visualization.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).