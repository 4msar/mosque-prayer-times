# AGENTS.md

Guidance for AI coding agents working on this repository. See [Readme.md](Readme.md) for product features, setup and the Firestore schema.

## Project

Mosque Prayer Times ([mpt.life](https://mpt.life)): a client-only React PWA for finding nearby mosques and their community-updated jama'ah times. There is no custom backend; data lives in Firebase Firestore, mosque data comes from Google Places, and calculated times come from the AlAdhan API.

## Commands

```bash
corepack enable && yarn install
yarn dev        # Vite dev server
yarn lint       # ESLint, must pass
yarn build      # tsc -b + vite build, must pass (this is what CI runs)
yarn format     # Prettier
```

There is no test suite. Verify UI changes in the browser and run `yarn lint` and `yarn build` before finishing.

## Layout

- `src/pages/`: route components, PascalCase (`TimetablePage.tsx`). Routes are declared in `src/App.tsx`.
- `src/components/`: feature components, kebab-case files with named exports. `components/ui/` holds shadcn/ui primitives; prefer them over new base components.
- `src/hooks/`: `use-*.ts` hooks; remote data goes through SWR.
- `src/services/`: Firestore, AlAdhan, reminders and reports. Firestore writes call `ensureSignedIn()` first.
- `src/store/`: Zustand stores; `settings-store.ts` is persisted to localStorage as `mpt-settings`.
- `src/i18n/`: `en.ts` and `bn.ts` key/value strings, `pages.ts` for long-form page copy (help, about, support, legal).
- `src/lib/`: pure helpers (`dayjs`, geo, prayer schedule, QR card canvas rendering).
- `public/`: static assets, `og-image.png`, `sitemap.xml`, `robots.txt`.

## Conventions

- TypeScript strict; import via the `@/` alias for `src/`.
- Prettier: single quotes, semicolons, 2 spaces, 100-column width, trailing commas (es5). Tailwind classes are sorted by `prettier-plugin-tailwindcss`.
- Styling is Tailwind CSS v4 with theme tokens (`bg-background`, `text-muted-foreground`, `text-primary`). Don't hard-code colours; keep dark mode and `print:` styles working on printable pages.
- **Every user-facing string goes through i18n.** Add keys to both `en.ts` and `bn.ts` (or both locales in `pages.ts`) and read them with `useI18n()` / `usePageContent()`. Format times and dates with the i18n helpers (`formatTimeString`, `date`, `formatNumber`) so Bangla numerals work.
- Keep code self-explanatory; avoid comments that restate the code.

## Domain rules

- **Saved Firestore `prayerTimes` are iqamah (jama'ah) times.** AlAdhan times are calculated **adhan** times. Never label one as the other.
- Times are stored as `H:MM AM/PM` strings. `firestore.rules` validates this format and the exact field set, so any schema change must update `src/types.ts`, the writing service and `firestore.rules` together.
- Mosques are keyed by Google Places `placeId`.
- Revisions are append-only and reports are create-only; clients never delete.

## SEO and PWA

- Static meta, Open Graph, Twitter card and JSON-LD tags live in `index.html`. Pages set `document.title` at runtime.
- When adding a public, crawlable route, add it to `public/sitemap.xml`.
- The PWA manifest and Workbox settings are in `vite.config.ts`. Large assets that are not needed offline (such as `og-image.png`) belong in `globIgnores`.

## Environment

Secrets come from `.env` (see `.env.example`); all are `VITE_*` and end up in the client bundle. Never commit `.env` or real keys.

## Git

Don't commit or push unless the maintainer asks. Keep changes scoped to the task.
