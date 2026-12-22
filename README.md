# Daily Health Check-In & Senior Wellness Companion

A thoughtful, AI-powered health monitoring and daily check-in application tailored for seniors and older adults. Built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Google Gemini** (server-side proxy only), backed by an **Express & SQLite** server.

---

## 🌟 Key Features

- **🗣️ Conversational & Standard Check-In:**
  - Natural daily check-ins supporting voice input (Speech-to-Text) and voice responses (Text-to-Speech) with customizable personas.
  - Multi-step check-in wizard tracking mood, energy, sleep quality, pain levels, weight, and daily notes.

- **🩺 Vitals & Medication Management:**
  - Blood pressure & pulse tracker with automated target range categorization (AHA guidelines).
  - Medication adherence schedule and logs.
  - Interactive charts and health trend graphs powered by **Recharts**.

- **🤖 Multimodal AI Food Scanner & Dining Assistant:**
  - Real-time camera snapshots (including smartphone rear camera via `VITE_HTTPS=true`) and image upload for meal scanning.
  - Server-side Gemini AI analysis of nutritional breakdown, low-sodium suitability, allergens, and senior dietary guidance (your `GEMINI_API_KEY` is never exposed in the frontend bundle).
  - Daily **Sodium, Calorie & Hydration Budget Rings** connected directly to scanned meals and hydration tracking.

- **🚨 Smart Risk Alerts & Clinical Summaries:**
  - Real-time rule-based and AI-driven detection of health anomalies (gradual blood pressure elevation, missed medication clusters, recurring dizziness/fatigue).
  - Daily summaries formatted with clear clinical disclaimers and actionable motivation.

- **🔍 Retrospective AI Q&A Assistant:**
  - Query health history in plain English (e.g., *"When did my fatigue start?"*, *"How has my blood pressure changed this week?"*).

- **🌤️ Senior Weather & Air Quality Health Advisory:**
  - Hyper-local, geolocated weather, temperature (`°C` / `°F` toggle), humidity, UV index, and Air Quality Index (AQI) analysis tailored for senior respiratory and outdoor safety.
  - Auto-refreshes whenever your GPS or Settings location changes.

- **🏃 Physical Activities, Reminders & Global Events:**
  - Low-impact exercise & activity tracker.
  - Reminders & task manager with voice playback ("Task Voicemail Speaker").
  - Geolocated senior-friendly events, accessible gardens, farmers markets, concerts, and low-sodium dining (**55 curated outings across 21 major cities worldwide** spanning North America, Europe, Asia-Pacific, Latin America, Middle East & Africa) with distance sorting (`km` / `mi`), continent filters, an **interactive OpenStreetMap / Leaflet Map view**, and one-tap **Discover Live Local** AI search.
  - Timed local browser **Push Notification Reminders** (gentle on-device alerts for due reminders, medications, hydration, and daily walks).

- **🥗 Healthy & Low-Sodium Recipe Generator:**
  - Heart-healthy meal ideas and customized recipes based on dietary preferences.

- **♿ Accessible, Multilingual & Adaptive Design:**
  - Dynamic Wellbeing Avatar that mirrors real-time health indicators.
  - Multi-language UI support (**English**, **Español**, **Deutsch**, **中文**) including navigation, Global Happenings, Settings, and Emergency Medical ID.
  - Customizable text scaling (`normal`, `large`, `extra-large`) and adaptive system-aware Dark & Light mode.

- **🔒 Local-First Privacy & Security:**
  - Strictly server-side AI proxy (`GEMINI_API_KEY` is never bundled into the client build).
  - Local authentication with **PBKDF2** salted password hashing and client-side **AES-GCM 256-bit** encryption with startup pre-hydration.
  - Scannable offline **Emergency Medical ID QR Code** & printable wallet card (blood type, allergies, conditions, active meds, contacts).
  - Origin-safe CORS middleware (`ALLOWED_ORIGINS` env var for production; localhost/LAN in development).
  - SQLite backend database with automated snapshots and backup support (excluded from Git via `.gitignore`).
  - React `ErrorBoundary` recovery screen, service worker offline caching (`myhealthsafe-v2`), and offline heuristic fallbacks when cloud AI is not connected.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts, Leaflet (OpenStreetMap), QRCode, Canvas Confetti
- **Backend:** Node.js, Express, TSX, SQLite (`better-sqlite3`)
- **AI & Multimodal (Server-Side Only):** `@google/genai` (Google Gemini via Express proxy)
- **Audio & Accessibility:** Web Speech API (SpeechSynthesis & SpeechRecognition)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [npm](https://www.npmjs.com/)
- *(Optional)* [Google Gemini API Key](https://aistudio.google.com/) for cloud multimodal AI features.

---

### Installation

1. **Clone the repository / open the directory:**
   ```bash
   cd "Health App"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
   Add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3005
   # Optional: enable HTTPS locally for live smartphone camera testing
   # VITE_HTTPS=true
   # Optional for production deployments:
   # ALLOWED_ORIGINS=https://your-domain.com
   ```
   > **Note:** If no Gemini API key is provided, the application runs gracefully with local heuristic fallbacks.

---

## 💻 Running the Application

### Development Mode (Frontend + Backend Concurrently)

Run both the Express API server and the Vite dev server with one command:
```bash
npm run dev
```

- **Frontend:** `http://localhost:5173` (or the port indicated by Vite)
- **Backend API:** `http://localhost:3005` (or your configured `PORT`)

### Running Separately

- **Backend Server only:**
  ```bash
  npm run server
  ```
- **Frontend only:**
  ```bash
  npm run dev:frontend
  ```

---

## 📦 Building for Production

To create an optimized production build:
```bash
npm run build
```

To preview the built production output locally:
```bash
npm run preview
```

---

## 🧪 Verification & Testing

Run the automated verification suite (27 checks covering health analytics, daily summary calculations, smart risk alerts, retrospective query heuristics, global geolocation matching, distance math, and weather fallbacks):

```bash
npm test
```

---

## 📂 Project Structure

```text
├── index.html                  # HTML entry point
├── package.json                # Project dependencies and npm scripts
├── vite.config.ts              # Vite configuration & API proxy
├── tailwind.config.js          # Tailwind CSS styling & theme configuration
├── server/                     # Express backend & local SQLite services
│   ├── index.ts                # Express REST API routes
│   ├── geminiService.ts        # Gemini AI multimodal & text integration
│   ├── db.ts                   # SQLite database manager & backups
│   ├── weatherService.ts       # Weather & AQI senior health advisory
│   └── data/                   # SQLite database files & backups
├── src/                        # React Frontend application
│   ├── main.tsx                # Application mounting point
│   ├── App.tsx                 # Core application shell & navigation
│   ├── types/                  # TypeScript data interfaces & types
│   ├── components/
│   │   ├── assistant/          # Voice & Text AI companion
│   │   ├── chat/               # Conversational check-in chat interface
│   │   ├── checkin/            # Wizard & daily summary cards
│   │   ├── timeline/           # BP, medication & vitals history
│   │   ├── foodscanner/        # Multimodal food camera & plate analyzer
│   │   ├── alerts/             # Smart health anomaly risk alerts
│   │   ├── activities/         # Exercise & physical activity tracker
│   │   ├── recipes/            # Heart-healthy meal ideas
│   │   ├── reminders/          # Voice task player & reminders
│   │   ├── happenings/         # Global & geolocated senior-friendly events
│   │   ├── common/             # Avatars, weather cards, error boundary, header
│   │   ├── layout/             # Sidebar, top bar, mobile navigation
│   │   ├── settings/           # Profile preferences, GPS detect & text scaling
│   │   └── auth/               # Secure login & registration
│   ├── data/                   # Global curated senior-friendly outings dataset
│   └── services/               # Analytics, geolocation, encryption, speech, storage
└── scripts/                    # Automated verification and health test scripts
```

---

## 🛡️ Medical Disclaimer

*This application is an assistive health tracking tool and wellness companion. It is **not** a replacement for professional medical advice, clinical diagnosis, or emergency healthcare services. Always consult a qualified physician or healthcare provider for medical concerns.*
