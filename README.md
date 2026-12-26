<div align="center">

# 🩺 MyHealthSafe

### Senior Wellness, Vitals & Global Health Companion

A local-first, voice-friendly health and wellness platform built with **React 18**, **TypeScript**, **Express**, **SQLite**, and server-side **Google Gemini AI** — designed for clarity, accessibility, and privacy.

<p>
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=0f172a" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-5-0f172a?style=flat-square&logo=express&logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-WAL-003B57?style=flat-square&logo=sqlite&logoColor=white" />
  <img alt="Gemini AI" src="https://img.shields.io/badge/Gemini_AI-Server--Side_Proxy-4285F4?style=flat-square&logo=google&logoColor=white" />
  <a href="https://github.com/Chrisztopher-dot/Health-App/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Chrisztopher-dot/Health-App/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Tests" src="https://img.shields.io/badge/Tests-27%2F27_passing-10b981?style=flat-square" />
  <a href="https://myhealthsafe.onrender.com"><img alt="Live on Render" src="https://img.shields.io/badge/Live-Render_HTTPS-46E3B7?style=flat-square&logo=render&logoColor=0f172a" /></a>
</p>

<p>
  <a href="https://myhealthsafe.onrender.com"><strong>🌐 Live App</strong></a> •
  <a href="#-capabilities">Capabilities</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-engineering-workflow--outcomes">Workflow</a> •
  <a href="#-security--privacy">Security</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-project-structure">Structure</a>
</p>

</div>

---

## ✨ Overview

| Area | Details |
| :--- | :--- |
| **Experience** | Voice-first daily check-ins, dynamic wellbeing avatar, large-text scaling, system dark/light mode |
| **Global Reach** | **55 curated outings across 21 major cities** on 5 continents, interactive **OpenStreetMap / Leaflet** view, `km`/`mi` & `°C`/`°F` toggles |
| **Languages** | **English** · **Español** · **Deutsch** · **中文** (navigation, Happenings, Settings, QR Medical ID) |
| **AI & Vision** | Server-side `@google/genai` proxy for food scanning, pill labels, check-ins, history Q&A, and live local discovery |
| **Privacy** | Local-first **AES-GCM 256-bit** encryption, **PBKDF2** password hashing, offline service worker (`myhealthsafe-v2`) |

---

## 🧩 Capabilities

| Module | What It Does |
| :--- | :--- |
| **🗣️ Daily Check-In** | Express one-tap or full conversational voice check-in (mood, energy, sleep, pain, BP, hydration, notes) with Speech-to-Text & Text-to-Speech. |
| **🩺 Vitals & Medications** | Blood pressure & pulse tracking (AHA ranges), glucose log, refill alerts, food–drug interaction checks, printable **Doctor Visit Prep** report, and **Recharts** trend visualizations. |
| **📸 AI Food Scanner & Nutrition** | Live smartphone rear camera (`VITE_HTTPS=true`) & photo upload analyzed via backend `/api/scan-food`, feeding daily **Sodium, Calorie & Hydration Budget Rings**. |
| **🚨 Smart Alerts & Q&A** | Rule-based anomaly detection (missed meds, rising BP, recurring dizziness) and plain-English retrospective history Q&A. |
| **🌍 Global & Local Happenings** | Geolocated accessible gardens, farmers markets, concerts, and low-sodium dining with distance sorting, **Map / Grid toggle**, and one-tap **Discover Live Local** AI search. |
| **🌤️ Weather & AQI Advisory** | Real-time **Open-Meteo** weather, humidity, UV, and air quality tailored for outdoor walking windows (`°C`/`°F` toggle, auto-syncs with GPS/Settings). |
| **🔔 Reminders & Push Alerts** | Task & appointment manager with voice playback and a timed local browser **Push Notification** scheduler. |
| **🆘 Emergency Medical ID** | High-contrast responder modal with an offline-scannable **QR Code** and printable wallet card (blood type, allergies, active meds, contacts, directives). |
| **🥗 Healthy Recipes** | Heart-healthy, low-sodium recipe catalog and generator aligned with daily nutrition targets. |

---

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Client["React 18 PWA Client (Browser)"]
    UI["Adaptive UI & Leaflet Map"]
    Crypto["Web Crypto AES-GCM 256-bit\n(Local Encryption)"]
    SW["Offline Service Worker\n(myhealthsafe-v2)"]
  end

  subgraph Hosting["Render HTTPS Hosting (Single Service: dist/ + /api/*)"]
    Static["Static Assets\n(dist/ built with Vite)"]
    subgraph API["Express 5 REST API (:3005)"]
      Guard["Security Headers, CORS,\nValidation & AI Rate Limiting"]
      Health["/api/health-check\n(Status, Uptime & DB Ping)"]
      GeminiProxy["Google Gemini AI Proxy\n(Server-Side Key Only)"]
      WeatherSvc["Weather & AQI Service"]
    end
    DB[("SQLite (WAL) Database\n& Backup Snapshots")]
  end

  subgraph External["External Services"]
    GeminiAPI["Google Gemini API"]
    OpenMeteo["Open-Meteo Weather & AQI"]
  end

  UI --> Crypto
  UI --> SW
  Static -- "Serves SPA" --> Client
  UI -- "HTTPS /api/*" --> Guard
  Guard --> Health
  Guard --> GeminiProxy
  Guard --> WeatherSvc
  Guard --> DB
  Health -- "SELECT 1" --> DB
  GeminiProxy -- "REST (API key on server)" --> GeminiAPI
  WeatherSvc -- "HTTPS" --> OpenMeteo
```

---

## 🧪 Engineering Workflow & Outcomes

Built and iterated using a production-minded workflow focused on **security**, **performance**, and **maintainability**:

| Focus | Decision & Measurable Result |
| :--- | :--- |
| **Security Hardening** | Audited repo & bundle → moved `@google/genai` strictly server-side (`0` API keys in `dist/`), added origin-safe CORS (`ALLOWED_ORIGINS`), input range validation, and AES-GCM startup pre-hydration. |
| **Bundle Optimization** | Removed SDK from client + split chunks (`recharts`, `lucide-react`, global data, lazy Leaflet map) → `foodScannerService` **518 kB → 26 kB (-95%)**, main `index` **790 kB → 277 kB (-65%)**. |
| **Global Refactor** | Replaced single-region hardcoded data with a geolocated **21-city / 5-continent** architecture, Haversine distance sorting, word-boundary city matching, `°C`/`°F` & `km`/`mi` toggles, and 4 languages (`en`/`es`/`de`/`zh`). |
| **Reliability & QA** | Fixed async decryption race conditions, falsy-zero weather metrics, and compact mobile layout truncations; added React `ErrorBoundary` and **`npm test` (27/27 passing)**. |
| **CI-Ready Deployment** | Single-service Express build serving `dist/` + `/api/*` via [render.yaml](render.yaml) with automatic HTTPS and `/api/health-check` monitoring. |

> **Recruiter Note:** The live demo runs on Render's free tier, so the first request after inactivity may take ~20–30 seconds to wake up. All core features also work locally via `npm run dev` with or without a Gemini API key.

---

## 🔐 Security & Privacy

> **What is encrypted where:** In the browser (`localStorage`), your profile, daily check-ins (mood, vitals, symptoms, notes), medication logs, activity logs, reminders, cached happenings, and saved recipes are encrypted at rest with **Web Crypto AES-GCM 256-bit** (plus optional passphrase-encrypted JSON backup exports). When synced or registered with the server, **SQLite** stores structured records (`user_profiles`, `check_ins` + FTS5 index, `reminders`, `activity_logs`, `backup_snapshots`, and `users` with PBKDF2-salted password hashes) as server-side columns/JSON rather than client-side AES-GCM ciphertext.

| Layer | Protection |
| :--- | :--- |
| **API Keys** | `GEMINI_API_KEY` stays **strictly server-side** — zero keys in the frontend `dist/` bundle, tracked files, or Git history. |
| **Deployment** | Live public **HTTPS** via [Render](https://myhealthsafe.onrender.com) (`render.yaml` blueprint, single service serving `dist/` + `/api/*`, healthcheck at `/api/health-check`). |
| **Local Data** | Sensitive client records are encrypted at rest with **Web Crypto AES-GCM 256-bit** and pre-hydrated before first render. |
| **Authentication** | Local account protection using **PBKDF2** salted password hashing. |
| **Network** | Origin-safe **CORS** middleware (localhost/LAN in dev; explicit `ALLOWED_ORIGINS` in production), HTTP security headers (`HSTS`, `nosniff`, `X-Frame-Options`, `Permissions-Policy`), per-IP **rate limiting** on AI endpoints (`20 req / 15 min`), and validated payloads/query parameters. |
| **Access Control** | Unauthenticated shared SQLite routes (`/api/sync`, `/api/backup`, `/api/backups`, `/api/restore`, `/api/auth/register`) and cross-user FTS5 lookups are **disabled in production** by default (opt-in via `ALLOW_UNAUTH_SERVER_SYNC=true` for trusted single-user setups); `GET /api/auth/users` requires `ADMIN_API_KEY`. |
| **Repository** | `.env`, `server/data/*.sqlite*`, `server/data/backups/`, and `dist/` are excluded via `.gitignore`. |
| **Resilience** | React `ErrorBoundary` recovery UI and offline heuristic fallbacks when cloud AI is unconfigured. |

<sub>**Security Note:** This portfolio demo ships with a seeded local demo login and stores its browser encryption seed (`health_app_device_seed`) in `localStorage` for seamless senior UX. For multi-user clinical or production deployments, replace local auth with server-side session/JWT authentication, per-user database isolation, and remove seeded demo credentials.</sub>

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 22` and **npm**
- *(Optional)* **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/) — without it, the app runs seamlessly with local heuristic fallbacks.

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start frontend (:5173) + backend (:3005) together
npm run dev
```

> **Fastest test without an API key:** Skip creating `.env` completely and just run `npm install && npm run dev` — the app starts immediately in local heuristic fallback mode with all core tracking, analytics, weather, and map features working.

### Run with Docker

```bash
# Build and start the production container on http://localhost:3005 (persists SQLite via named volume)
docker compose up --build
```

### Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | *(empty)* | Enables server-side Gemini AI (food scans, pill labels, chat, local discovery). |
| `PORT` | `3005` | Express backend port. |
| `VITE_HTTPS` | `false` | Set `true` to enable local HTTPS for live smartphone rear-camera scanning. |
| `ALLOWED_ORIGINS` | *(localhost/LAN)* | Comma-separated origins allowed by CORS in production. |
| `ALLOW_UNAUTH_SERVER_SYNC` | `false` *(prod)* / `true` *(dev)* | Opt-in for unauthenticated shared SQLite sync/backup routes in production (kept off by default on public hosts). |
| `ADMIN_API_KEY` | *(empty)* | Optional bearer token required to access admin-only `GET /api/auth/users`. |

> **Smartphone Live Camera:** Mobile browsers require HTTPS for `getUserMedia`. Add `VITE_HTTPS=true` to `.env`, restart `npm run dev`, and open `https://<your-local-ip>:5173` on your phone.

---

## 🛠️ Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Run Vite frontend (`:5173`) and Express backend (`:3005`) concurrently |
| `npm run dev:frontend` | Run frontend dev server only |
| `npm run server` | Run Express + SQLite backend only |
| `npm run build` | Type-check (`tsc -b`) and create optimized production build |
| `npm test` | Run **27 automated checks** (analytics, alerts, Q&A, geolocation, weather, global catalog) |
| `npm run preview` | Preview production build locally |
| `docker compose up --build` | Build and run production container (Express serving `dist/` + `/api/*` with SQLite volume) |

---

## 📂 Project Structure

```text
├── .github/
│   ├── workflows/ci.yml        # GitHub Actions CI (Node 22: npm ci, build, test)
│   └── dependabot.yml          # Weekly grouped npm dependency updates
├── Dockerfile                  # Multi-stage node:22-alpine image (non-root user)
├── docker-compose.yml          # Local container setup with SQLite volume & healthcheck
├── render.yaml                 # Render HTTPS blueprint (single service)
├── public/                     # PWA manifest, icons & service worker (myhealthsafe-v2)
├── scripts/
│   └── verify-health-system.ts # Automated QA suite (npm test)
├── server/
│   ├── index.ts                # Express REST API, security headers, CORS, rate limiting & validation
│   ├── geminiService.ts        # Server-side @google/genai multimodal & text service
│   ├── db.ts                   # SQLite (WAL) persistence & backups
│   └── weatherService.ts       # Open-Meteo weather & AQI advisory engine
└── src/
    ├── App.tsx                 # App shell, routing & reminder scheduler
    ├── main.tsx                # Async encrypted hydration + ErrorBoundary root
    ├── data/
    │   └── globalHappenings.ts # Curated global outings across 21 major cities
    ├── types/                  # Shared TypeScript interfaces
    ├── services/               # Encryption, auth, geolocation, i18n, notifications, analytics
    └── components/
        ├── activities/         # Physical activity tracker
        ├── alerts/             # Smart health risk alerts
        ├── assistant/          # Voice & text AI companion
        ├── auth/               # Local login & registration
        ├── chat/               # Conversational check-in
        ├── checkin/            # Express wizard, daily summary & nutrition rings
        ├── common/             # Weather card, avatar, header & ErrorBoundary
        ├── emergency/          # Scannable QR Medical ID & print card
        ├── foodscanner/        # Live camera & photo meal analyzer
        ├── happenings/         # Global Happenings & Leaflet interactive map
        ├── layout/             # Sidebar, TopBar & mobile navigation
        ├── medicine/           # Pill bottle scanner & schedule
        ├── recipes/            # Low-sodium healthy recipe explorer
        ├── reminders/          # Reminders & voice playback
        ├── settings/           # Profile, Detect GPS, push alerts & i18n
        └── timeline/           # BP/glucose trends, appointments & doctor visit prep
```

---

<div align="center">

<sub>**Medical Disclaimer:** MyHealthSafe is an assistive wellness companion and is **not** a substitute for professional medical advice, diagnosis, or emergency care. Always consult a qualified healthcare provider for medical concerns.</sub>

</div>
