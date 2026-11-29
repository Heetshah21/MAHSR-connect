# MAHSR Connect — High-Speed Rail Passenger Experience

An interactive, mobile-first digital passenger platform prototype for India's High-Speed Rail (Bullet Train) corridor (**Mumbai BKC – Ahmedabad**), built for the **NavUtkarsh × Leo Hackathon 2026**.

MAHSR Connect unifies the entire end-to-end passenger journey into one cohesive mobile experience:

**PLAN → BOOK → NAVIGATE → BOARD → TRAVEL → ARRIVE**

> **Prototype Disclaimer:** All train schedules, fares, seat availability, live journey telemetry, delays, food pre-orders, seat exchanges, staff assistance updates, and QR scans in this application use **simulated local data** for demonstration purposes and do not represent live railway operational data.

---

## Key Features

- **Home & Journey Planner (`/`)**: Corridor station selector (11 stations from Mumbai BKC to Ahmedabad), origin/destination swap, date & passenger selection, quick-access shortcuts, and upcoming journey preview.
- **Train Search & Multi-Step Booking (`/search`, `/booking`)**:
  - Filterable train results (`All`, `Fastest`, `Cheapest`) with status badges and class fares.
  - 5-step booking flow: **Class Selection → Passenger Details → Interactive Coach & Seat Map → Fare Summary (try promo code `MAHSR10`) → Confirmation**.
- **Digital QR Ticket (`/ticket/:id`)**: Generates a verifiable QR ticket using `qrcode.react`, with print/download support and QR regeneration.
- **Journey Mode & Smart Delay Indicator (`/journey`)**: Simulated live travel companion showing real-time speed (`~295–320 km/h`), distance/time remaining, next-stop ETA, delay alerts, and an interactive vertical station timeline.
- **2D & 3D-Layered Station Navigation (`/station-map`)**:
  - Interactive 2D SVG station floor plan (`Entrance → Security → Ticket Gates → Concourse → Platforms`) with clickable landmarks, animated route highlighting, and step-by-step directions.
  - Wheelchair / Step-Free accessible routing toggle (routes via elevators) and a 3D-layered level view (`G`, `L1`, `L2`, `PL`).
- **Saarthi — AI Travel Companion (`/assistant`)**: Context-aware local deterministic assistant supporting natural queries about train status, platform directions, food options, accessibility help, seat exchange, and lost luggage (no external API keys required).
- **Smart Luggage — QR-Based Recovery (`/luggage`)**: Register bags, generate printable QR tags, simulate scanning a found bag, and view a privacy-conscious recovery profile (first name and masked contact only).
- **Accessibility Assistance (`/accessibility`)**: Request wheelchair, staff, guided navigation, or entry/exit assistance with a simulated live status timeline, plus global High Contrast mode and Font Size scaling (`Normal`, `Large`, `Extra Large`).
- **Smart Food Discovery (`/food`)**: Browse station and onboard food outlets with `Jain`, `Veg`, `Vegan`, and `Quick Bites` dietary filters and simulated pre-ordering.
- **Seat Exchange (`/seat-exchange`)**: Browse and accept simulated passenger seat-swap requests or submit a new swap request.
- **Multilingual Support & Profile (`/profile`, `/notifications`)**: Instant UI language switching (**English**, **हिंदी**, **ગુજરાતી**, **मराठी**), notification preferences, and categorized alerts.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4
- **Routing:** React Router (`react-router-dom`)
- **State & Persistence:** Zustand (`zustand/middleware` with `localStorage`)
- **Icons & QR:** `lucide-react`, `qrcode.react`

---

## Project Structure

```text
mahsr-connect/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── App.tsx                  # Routes & mobile frame shell
    ├── main.tsx                 # App entry & ToastProvider
    ├── index.css                # Tailwind v4 theme & component styles
    ├── types/index.ts           # TypeScript interfaces
    ├── data/                    # Simulated stations, trains, food & notifications
    ├── store/useAppStore.ts     # Persistent Zustand store
    ├── i18n/translations.ts     # English, Hindi, Gujarati & Marathi translations
    ├── hooks/                   # useTranslation & useJourneySimulation
    ├── utils/helpers.ts         # Formatting, PNR/Booking ID & QR helpers
    ├── components/
    │   ├── layout/              # MobileFrame, BottomNav, PageHeader
    │   └── common/              # Modal, Toast, LoadingSpinner, EmptyState
    └── pages/                   # All 14 passenger journey screens
```

---

## Getting Started (Run Locally)

### Prerequisites
- **Node.js** (v18 or higher)
- **Git**

### 1. Clone the repository
```bash
git clone https://github.com/Heetshah21/MAHSR-connect.git
cd MAHSR-connect
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```

### 4. Open in your browser
Visit the local URL printed in your terminal (typically `http://localhost:5173/`).
- **Desktop:** Renders inside an interactive mobile device frame.
- **Mobile / DevTools Mobile View:** Adapts automatically to full-screen.

### Build for Production
```bash
npm run build
npm run preview
```
