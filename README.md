# Pacer — JogTracker

> **A full-stack fitness tracking platform** built with React Native (Expo), Node.js, and an animated marketing video — all in a single monorepo.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Tech Stack](#tech-stack)
5. [Versions](#versions)
6. [Installation](#installation)
7. [Usage](#usage)
8. [Scripts](#scripts)
9. [API Reference](#api-reference)
10. [Warnings & Known Limitations](#warnings--known-limitations)
11. [License](#license)
12. [Disclaimer](#disclaimer)

---

## Overview

**Pacer** is a cross-platform fitness tracking application that lets runners record, analyze, and review their jogging sessions in real time. It uses a combination of GPS location data and hardware pedometer sensors to deliver accurate distance, pace, speed, step count, and calorie estimates — all displayed in a modern Glassmorphism-style UI.

The project is organized as a **pnpm monorepo** and consists of three separate artifacts:

| Artifact | Kind | Description |
|---|---|---|
| `artifacts/jog-tracker` | Mobile App | React Native / Expo app — the main user-facing product |
| `artifacts/api-server` | API Backend | Node.js / Express REST API with Drizzle ORM |
| `artifacts/video-pacer` | Marketing Video | Animated scene-based marketing video built in React |

---

## Features

### JogTracker Mobile App

- **Real-Time Session Tracking**
  - Live duration timer (HH:MM:SS)
  - Live step counter via hardware pedometer
  - Live distance in meters, continuously updated via GPS
  - Live average speed in km/h
  - Live calorie burn estimate

- **Session Controls**
  - Start, Pause, Resume, and Stop a session
  - Haptic feedback on key interactions for a native feel

- **Performance Dashboard**
  - Period filter: Today, This Week, or All Time
  - Analytics grid showing total time, distance, calories, steps, average speed, and total session count
  - Weekly distance bar chart showing running distance per day of the current week
  - Weight Loss Estimator — automatically calculates approximate pounds lost based on distance covered

- **Activity History**
  - Chronological list of all completed runs, grouped by date
  - Expandable entries showing average and maximum speed
  - Swipe or tap to delete individual sessions

- **Sensor Fusion**
  - Combines GPS (`expo-location`) and hardware pedometer (`expo-sensors`) for accuracy
  - Graceful fallback: if GPS is unavailable, distance is estimated from step count using an average stride length of 0.762 m

- **Visual Design**
  - Glassmorphism UI with blur, gradient, and transparency effects
  - Full Light Mode and Dark Mode support
  - Smooth animations powered by `react-native-reanimated`

### API Server

- Health check endpoint (`GET /api/healthz`) confirming backend availability
- Type-safe shared API client auto-generated from an OpenAPI 3.1.0 specification
- Infrastructure ready for cloud session sync, user authentication, and leaderboard features

### Pacer Marketing Video

- Four animated scenes: Intro → Dashboard Showcase → GPS Tracking → Outro call-to-action
- Scene transitions powered by Framer Motion (`AnimatePresence`)
- Background video, glowing orb effects, and 3D perspective transforms
- Fully browser-rendered — no video editing software required

---

## Project Structure

```
workspace/
├── artifacts/
│   ├── jog-tracker/          # React Native / Expo mobile app
│   │   ├── app/
│   │   │   ├── (tabs)/
│   │   │   │   ├── index.tsx       # Main tracking screen
│   │   │   │   ├── dashboard.tsx   # Stats and weekly chart
│   │   │   │   └── history.tsx     # Session history
│   │   │   └── _layout.tsx         # Root layout + QueryClientProvider
│   │   ├── context/
│   │   │   └── JogContext.tsx      # Core session state management
│   │   ├── hooks/
│   │   │   └── useSensors.ts       # GPS + pedometer sensor integration
│   │   └── utils/
│   │       └── stats.ts            # Pace, speed, calorie, weight-loss math
│   │
│   ├── api-server/           # Node.js Express backend
│   │   ├── src/
│   │   │   ├── index.ts            # Server entry point
│   │   │   └── routes/
│   │   │       ├── health.ts       # GET /api/healthz
│   │   │       └── index.ts        # Route aggregator
│   │   └── build.mjs               # esbuild configuration
│   │
│   └── video-pacer/          # Animated marketing video (React + Vite)
│       ├── src/
│       │   ├── App.tsx             # Entry point
│       │   ├── components/
│       │   │   └── video/
│       │   │       └── VideoTemplate.tsx   # Scene timing and switching
│       │   └── scenes/
│       │       ├── Scene0_Intro.tsx
│       │       ├── Scene1_Dashboard.tsx
│       │       ├── Scene2_Map.tsx
│       │       └── Scene3_Outro.tsx
│       └── vite.config.ts
│
├── lib/
│   ├── api-spec/             # OpenAPI 3.1.0 specification (YAML)
│   ├── api-client-react/     # Auto-generated TanStack Query hooks
│   └── api-zod/              # Zod validation schemas shared across packages
│
├── package.json              # Root workspace config (MIT licensed)
├── pnpm-workspace.yaml       # pnpm workspace declaration
└── tsconfig.base.json        # Shared TypeScript base config
```

---

## Tech Stack

### Mobile App (`jog-tracker`)

| Technology | Purpose |
|---|---|
| React Native + Expo SDK 54 | Cross-platform mobile framework |
| Expo Router (file-based) | Navigation between screens/tabs |
| TypeScript | Type-safe development |
| React Context API | Session state management |
| TanStack Query (React Query) | API data fetching and caching |
| `expo-location` | GPS tracking (Haversine distance formula) |
| `expo-sensors` (Pedometer) | Step counting via hardware sensor |
| `@react-native-async-storage` | Local session persistence (offline-first) |
| `react-native-reanimated` | Smooth UI animations |
| `expo-linear-gradient` | Gradient backgrounds |
| `expo-blur` | Glassmorphism blur effects |
| `expo-haptics` | Haptic feedback on interactions |

### API Server (`api-server`)

| Technology | Purpose |
|---|---|
| Node.js + Express 5 | HTTP server and routing |
| TypeScript | Type-safe backend code |
| Drizzle ORM | Database schema and query builder |
| Zod | Runtime request/response validation |
| Pino + pino-http | Structured request logging |
| esbuild | Fast TypeScript bundling for production |
| OpenAPI 3.1.0 | API specification (source of truth for client generation) |
| Orval | Generates TanStack Query hooks from OpenAPI spec |

### Marketing Video (`video-pacer`)

| Technology | Purpose |
|---|---|
| React + Vite | Web app framework and build tool |
| Framer Motion | Scene transitions and component animations |
| GSAP | Complex timeline animations |
| React Spring | Physics-based animations |
| Three.js + @react-three/fiber | 3D rendering capabilities |
| Lottie React | Vector-based Lottie animation support |
| Tailwind CSS | Layout and utility styling |

---

## Versions

| Component | Version |
|---|---|
| Pacer JogTracker | 1.0.0 |
| API Server | 1.0.0 |
| Pacer Marketing Video | 1.0.0 |
| Expo SDK | 54 |
| Node.js | ≥ 18.x recommended |
| pnpm | ≥ 9.x required |
| TypeScript | ~5.9.2 |

> **Version history:**
>
> | Version | Date | Notes |
> |---|---|---|
> | 1.0.0 | March 2026 | Initial release — tracking, dashboard, history, API scaffold, and marketing video |

---

## Installation

### Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** v18 or higher — [nodejs.org](https://nodejs.org)
- **pnpm** v9 or higher — [pnpm.io/installation](https://pnpm.io/installation)
- **Expo CLI** (optional, for running on a physical device) — `npm install -g expo-cli`
- **Expo Go** app on your iOS or Android device (for mobile testing)

> **Warning:** This project uses **pnpm workspaces**. Do **not** use `npm install` or `yarn install` — the `preinstall` script will block any non-pnpm package manager to prevent lockfile conflicts.

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/pacer-jogtracker.git
   cd pacer-jogtracker
   ```

2. **Install all dependencies**

   ```bash
   pnpm install
   ```

   This installs dependencies for all artifacts (`jog-tracker`, `api-server`, `video-pacer`) and all shared libraries in `lib/` simultaneously.

3. **Start the API server** (in one terminal)

   ```bash
   cd artifacts/api-server
   pnpm run dev
   ```

4. **Start the mobile app** (in another terminal)

   ```bash
   cd artifacts/jog-tracker
   pnpm run dev
   ```

   Scan the QR code with the **Expo Go** app on your phone, or press `i` for iOS Simulator / `a` for Android Emulator.

5. **(Optional) Start the marketing video**

   ```bash
   cd artifacts/video-pacer
   pnpm run dev
   ```

   Then open your browser at the URL shown in the terminal.

---

## Usage

### Tracking a Run

1. Open the **Pacer** app on your device.
2. On the **Tracker** tab, tap **Start** to begin a session.
   - The timer, step counter, distance, speed, and calorie counter will update in real time.
3. Tap **Pause** to temporarily suspend tracking (timer and sensors pause).
4. Tap **Resume** to continue.
5. Tap **Stop** to end the session — it is automatically saved to local storage.

### Viewing Your Dashboard

- Switch to the **Dashboard** tab.
- Use the period selector (**Today / This Week / All Time**) to filter your stats.
- The analytics grid shows totals for time, distance, calories, steps, speed, and sessions.
- The weekly bar chart shows your distance output for each day of the current week.
- The **Weight Loss Estimator** shows approximate pounds lost based on distance covered.

### Reviewing History

- Switch to the **History** tab to see all past sessions grouped by date.
- Tap any session to expand it and see average and maximum speed.
- Tap the delete button on a session to permanently remove it.

### Health Check (API)

You can verify the API server is running by calling:

```
GET /api/healthz
```

Expected response:

```json
{ "status": "ok" }
```

---

## Scripts

### Root Workspace

Run these from the repository root:

| Script | Command | Description |
|---|---|---|
| Build all | `pnpm run build` | Runs TypeScript type-checking and builds all artifacts |
| Type-check all | `pnpm run typecheck` | Checks TypeScript across all packages and shared libraries |
| Type-check libs only | `pnpm run typecheck:libs` | Checks only the shared `lib/` packages |

### JogTracker Mobile App (`artifacts/jog-tracker`)

| Script | Command | Description |
|---|---|---|
| Start development | `pnpm run dev` | Starts the Expo development server |
| Build | `pnpm run build` | Builds the app for production distribution |
| Serve (built) | `pnpm run serve` | Serves the built output via Node.js |
| Type-check | `pnpm run typecheck` | Runs TypeScript checks without emitting files |

### API Server (`artifacts/api-server`)

| Script | Command | Description |
|---|---|---|
| Start development | `pnpm run dev` | Builds and starts the server in development mode |
| Build | `pnpm run build` | Bundles the server with esbuild |
| Start production | `pnpm run start` | Runs the built server with source maps enabled |
| Type-check | `pnpm run typecheck` | Runs TypeScript checks without emitting files |

### Marketing Video (`artifacts/video-pacer`)

| Script | Command | Description |
|---|---|---|
| Start development | `pnpm run dev` | Starts Vite dev server on all network interfaces |
| Build | `pnpm run build` | Builds the video app for production |
| Preview built | `pnpm run serve` | Previews the production build locally |
| Type-check | `pnpm run typecheck` | Runs TypeScript checks without emitting files |

---

## API Reference

### Base URL

```
/api
```

### Endpoints

#### `GET /api/healthz`

Returns the current health status of the API server.

**Response**

```json
{
  "status": "ok"
}
```

| Status Code | Meaning |
|---|---|
| `200` | Server is healthy and running |
| `5xx` | Server error — check server logs |

> Additional endpoints for session sync, user management, and leaderboards are planned for a future version.

---

## Warnings & Known Limitations

> **Read these before using or deploying the app.**

### Permissions

- **Location (GPS):** The app requests **Foreground Location** permission to track distance. If you deny this permission, distance will be estimated from step count only (less accurate).
- **Activity Recognition:** Required for the pedometer on Android. Denying this will disable step counting.
- **Permission prompts:** On iOS, permissions are shown the first time the user taps **Start**. On Android, they may appear earlier at app launch.

### Accuracy

- GPS accuracy depends heavily on device hardware, environmental conditions (indoor use, tall buildings, cloud cover), and available satellites. Indoor use will produce inaccurate distance readings.
- Calorie estimates are **approximations only** and should not be used for medical or dietary decision-making. They are based on average metabolic rates and do not account for individual body weight, fitness level, terrain, or elevation.
- The weight loss estimate (`km * 62.1 / 3500`) is a simplified formula and is not medically validated.

### Data Storage

- All session data is stored **locally on the device** using AsyncStorage. There is no cloud backup in the current version.
- Uninstalling the app will permanently delete all session history. Export or backup your data before uninstalling.
- The API server is ready for cloud sync but this feature is not yet connected to the mobile app.

### Platform Support

- Tested on **iOS** and **Android** via Expo Go.
- Web (browser) mode is not officially supported for the JogTracker — GPS and pedometer sensors require a native environment.
- The marketing video (`video-pacer`) is browser-only and is not part of the mobile app.

### Development Environment

- This project is configured for **Replit** as the primary development environment. If running locally, ensure your `PORT` environment variable is set correctly for each artifact.
- The Expo dev server uses specific proxy environment variables (`REPLIT_EXPO_DEV_DOMAIN`, `REPLIT_DEV_DOMAIN`) that are only available inside Replit. For local development outside Replit, you may need to adjust the `dev` script in `artifacts/jog-tracker/package.json`.

### pnpm Only

- **Do not use `npm` or `yarn`** to install dependencies. The root `package.json` includes a `preinstall` guard that will exit with an error if you attempt to use a different package manager.

---

## License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 Pacer / JogTracker Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

> The MIT License was detected in the root `package.json` (`"license": "MIT"`). This license applies to all original source code in this repository. Third-party dependencies included via npm/pnpm retain their own individual licenses.

---

## Disclaimer

**Pacer / JogTracker is provided for informational and personal fitness tracking purposes only.**

- The calorie burn estimates, weight loss projections, pace calculations, and any other health-related metrics produced by this application are **approximations** generated by mathematical formulas. They are **not medically validated** and should **not** be used as a substitute for professional medical, nutritional, or fitness advice.
- Always consult a qualified healthcare professional before starting or modifying a fitness or exercise program, especially if you have a pre-existing medical condition.
- The developers and contributors of Pacer / JogTracker make **no warranties**, express or implied, regarding the accuracy, completeness, or fitness for purpose of any data, metric, or output generated by this application.
- GPS and sensor data accuracy is dependent on device hardware, software, and environmental factors entirely outside the control of this application.
- **Use at your own risk.** The developers are not liable for any injury, loss, or damage — direct or indirect — arising from use of this application.
- This application does not constitute medical advice of any kind.

---

*Built with React Native, Expo, Node.js, and TypeScript. Developed on Replit.*
