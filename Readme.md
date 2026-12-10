# Mosque Prayer Times

[![CI](https://github.com/4msar/mosque-prayer-times/actions/workflows/ci.yml/badge.svg)](https://github.com/4msar/mosque-prayer-times/actions/workflows/ci.yml)

**Live:** [mpt.life](https://mpt.life)

A Progressive Web App (PWA) to find nearby mosques and their jama'ah (iqamah) times, kept up to date by the community. Built with Vite, React 19 and TypeScript, styled with Tailwind CSS v4 and shadcn/ui, backed by Firebase Firestore.

![Mosque Prayer Times](public/og-image.png)

## Features

- 📍 **Nearby mosques**: GPS location with IP and pick-on-map fallbacks, on a Google Map and in a sortable list (default radius 500 m, adjustable)
- ⏱️ **Next jama'ah**: a countdown card and walking-journey line to the nearest mosque
- ✏️ **Community times**: anyone can add or update iqamah times, confirm that times are still correct, or report a problem
- 🧮 **Calculated fallback**: adhan times from the [AlAdhan API](https://aladhan.com/prayer-times-api) when a mosque has no saved times
- 🔖 **Bookmarks** for favourite mosques
- 🔔 **Prayer reminders** via browser notifications
- 📅 **Timetables**: weekly and monthly, printable, with a QR code to the mosque page
- 🔳 **QR code cards**: download, share or print a card linking to a mosque's live times
- 📺 **Display mode**: a full-screen next-jama'ah view for screens inside a mosque
- 🗂️ **Directory** of mosques, filterable by area
- 🌐 English and Bangla, light, dark and system themes
- 📲 Installable PWA with an offline app shell
- 🔎 SEO: Open Graph and Twitter cards, JSON-LD, sitemap and robots.txt

## Prerequisites

- Node.js 22 (CI uses 22; 18+ should work)
- Yarn 4 via Corepack (`corepack enable`)
- A [Firebase](https://firebase.google.com/) project with Firestore and **Anonymous Authentication** enabled
- A [Google Cloud](https://console.cloud.google.com/) API key with these APIs enabled:
  - Maps JavaScript API
  - Places API (New)

## Setup

```bash
corepack enable
yarn install
cp .env.example .env   # fill in Firebase and Google Maps credentials
yarn dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment variables

| Variable                            | Description                  |
| ----------------------------------- | ---------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase API key             |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase auth domain         |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project ID          |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase storage bucket      |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID`              | Firebase app ID              |
| `VITE_GOOGLE_MAPS_API_KEY`          | Google Maps / Places API key |

## Scripts

| Command               | Description                                                |
| --------------------- | ---------------------------------------------------------- |
| `yarn dev`            | Start the development server                               |
| `yarn build`          | Typecheck and build for production                         |
| `yarn preview`        | Preview the production build                               |
| `yarn lint`           | Run ESLint                                                 |
| `yarn format`         | Format with Prettier                                       |
| `yarn preview:worker` | Build and run the site and API in the local Worker runtime |
| `yarn deploy`         | Build and deploy the site and API to Cloudflare Workers    |

## Routes

| Path                         | Page                                 |
| ---------------------------- | ------------------------------------ |
| `/`                          | Map and nearby mosques               |
| `/mosque/:placeId`           | Mosque details and prayer times      |
| `/mosque/:placeId/timetable` | Weekly / monthly printable timetable |
| `/mosque/:placeId/qr`        | QR code card                         |
| `/mosque/:placeId/display`   | Full-screen display mode             |
| `/mosques`, `/mosques/:area` | Mosque directory                     |
| `/bookmarks`                 | Saved mosques                        |
| `/about`, `/support`         | About and support                    |
| `/privacy`, `/terms`         | Legal pages                          |

## Project structure

```
src/
  pages/        route components
  components/   feature components (ui/ holds shadcn primitives)
  hooks/        data and browser hooks (SWR, geolocation, theme)
  services/     Firestore, AlAdhan, reminders, reports
  store/        Zustand stores (settings persisted to localStorage)
  i18n/         en.ts, bn.ts strings and pages.ts long-form copy
  lib/          helpers (dayjs, geo, QR card rendering, schedules)
public/         static assets, og-image.png, sitemap.xml, robots.txt
worker/         Cloudflare Worker: serves dist/ and the /api/* update API
```

## Prayer times model

- **Saved times are iqamah (jama'ah) times** entered by the community and stored in Firestore.
- **Calculated times are adhan times** from AlAdhan, using the calculation method and Asr school chosen in Settings.

## Firestore structure

```
mosques/
  {placeId}/
    name: string
    address: string
    latitude: number
    longitude: number
    prayerTimes: { fajr, dhuhr, asr, maghrib, isha, jummah?, lastUpdated? }  // "H:MM AM/PM"
    adhanTimes?: { fajr?, dhuhr?, asr?, maghrib?, isha?, jummah? }
    lastUpdated: Timestamp     // server time of the latest edit
    updatedBy: string          // uid of the latest editor
    lastConfirmedAt?: Timestamp
    confirmCount?: number
    revisions/{revisionId}     // append-only edit history
      uid, createdAt, oldTimes, newTimes, adhanTimes?

reports/{reportId}             // create-only problem reports
  placeId, name, type, note, uid, createdAt, status
```

## Auth and security rules

Every visitor is signed in with **Firebase Anonymous Authentication**, so edits can be attributed to a uid. Enable it under **Authentication → Sign-in method → Anonymous**.

The rules in [`firestore.rules`](firestore.rules) enforce:

- Public reads for mosques and revisions; reports are write-only.
- Writes need a signed-in user, an allowed set of fields, a matching `uid` / `updatedBy`, and server timestamps.
- Times must use the `H:MM AM/PM` format; Jumu'ah is optional.
- "Times still correct?" may only increment `confirmCount` by one.
- Revisions are append-only, and nothing can be deleted from the client.

```bash
firebase deploy --only firestore:rules
```

Bulk imports via `src/services/import-mosques.ts` do not satisfy these rules; run them against the emulator or with the Admin SDK.

## Mosque API

The site deploys as one Cloudflare Worker ([`wrangler.jsonc`](wrangler.jsonc)). Requests to `/api/*` run the code in [`worker/`](worker); everything else is served from `dist/`.

`GET /api/mosque/{placeId}` returns a mosque's saved times as JSON. `prayerTimes` are the jama'ah (iqamah) times and `adhanTimes` the adhan times; `lastUpdated` and `lastConfirmedAt` are ISO dates or `null`. Responses are cached for 60 seconds, and each IP gets 60 uncached reads per minute.

```bash
curl https://mpt.life/api/mosque/<placeId>
```

```json
{
  "placeId": "ChIJ...",
  "name": "...",
  "address": "...",
  "latitude": 23.81,
  "longitude": 90.41,
  "prayerTimes": {
    "fajr": "5:30 AM",
    "dhuhr": "1:15 PM",
    "asr": "4:45 PM",
    "maghrib": "6:10 PM",
    "isha": "8:00 PM",
    "jummah": "1:30 PM",
    "lastUpdated": "2026-12-10T08:00:00.000Z"
  },
  "adhanTimes": { "fajr": "5:10 AM" },
  "lastUpdated": "2026-12-10T08:00:00.000Z",
  "confirmCount": 0,
  "lastConfirmedAt": null
}
```

`POST /api/mosque/{placeId}` updates jama'ah (iqamah) times. It needs no authentication: the Worker signs in anonymously with the same Firebase web config as the app, so every write is checked by `firestore.rules` and appends a revision, exactly like an edit in the app.

```bash
curl -X POST https://mpt.life/api/mosque/<placeId> \
  -H 'Content-Type: application/json' \
  -d '{"prayerTimes":{"fajr":"5:30 AM","dhuhr":"1:15 PM","asr":"4:45 PM","maghrib":"6:10 PM","isha":"8:00 PM","jummah":"1:30 PM"},"adhanTimes":{"fajr":"5:10 AM"}}'
```

- **Partial updates:** send only the times you want to change, for example `{"prayerTimes":{"fajr":"5:30 AM"}}`. Every time you leave out keeps its saved value, for both `prayerTimes` and `adhanTimes`; send `"jummah": ""` to clear Jumu'ah. If the mosque has no saved value for one of the five daily prayers, that prayer must be included. Each IP gets 10 updates per minute.
- **Responses:** `200` ok, `400` invalid body, `404` unknown mosque, `415` wrong content type, `422` rejected by Firestore rules, `429` rate limited.

The Worker reads the `VITE_FIREBASE_*` values at runtime. Locally, `yarn preview:worker` picks them up from `.env`. In production, add them under the Worker's **Settings → Variables and Secrets** in the Cloudflare dashboard (`keep_vars` in `wrangler.jsonc` keeps them across deploys), or upload them with:

```bash
npx wrangler secret bulk .env
```

## Install as an app

In Chrome or Edge, use the **Install** prompt. On iOS Safari, use **Share → Add to Home Screen**.

## Tech stack

- Vite 7, React 19, TypeScript 6
- Tailwind CSS v4, shadcn/ui, Radix UI, lucide-react
- React Router v7, SWR, Zustand, dayjs
- @vis.gl/react-google-maps (Maps JavaScript + Places API)
- Firebase JS SDK v12 (Firestore, Anonymous Auth)
- vite-plugin-pwa (Workbox)

## Support

The app is free and ad-free. If it's useful to you, consider [supporting it](https://mpt.life/support).
