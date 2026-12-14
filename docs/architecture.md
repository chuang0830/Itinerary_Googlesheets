# Travel Planner — Architecture

## Original Project and Reuse

The UI reference was the separate `Thailand_Itinerary` project, inspected without modifying its source or production data. It used React 18, Vite 6, Vercel serverless APIs, and an Apps Script proxy that operated as the spreadsheet owner with a shared editing code.

Its main component combined data loading, daily views, forms, sharing, pointer dragging, and saving. The stylesheet provided a beige background, green summary cards, a 760px content width, and a horizontal mobile date selector. The original worksheet used Date / Location / Plan / link rather than the new four-sheet schema.

Reusable ideas included typography, date buttons, summary cards, activity rows, inline fields, drag handles, map icons, and Done / Cancel interactions. Hard-coded hotels, flights, cities, dates, the shared editing password, fixed API endpoint, index-based ordering, and the old development proxy were replaced. Calendar weekdays are calculated from actual dates.

## Current Structure

- `app/`: Next.js pages, spreadsheet-based routes, and backend Route Handlers.
- `components/`: reusable authentication, trip, itinerary, and shared UI components.
- `lib/auth/`: OAuth, sessions, and trip sign-in orchestration.
- `lib/google/`: public reads and authorized Sheets / Drive operations.
- `lib/trip/`: schemas, validation, stable ordering, fingerprints, and localization.
- `tests/`: automated coverage.

Shared trip components include `TripToolbar`, `DateRangeFields`, `LanguageSelector`, `ThemeSelector`, and `SettingsPreview`. Extracting them does not move backend permission enforcement into the UI.

## Authentication and Sessions

Google OAuth uses google-auth-library. Tokens are used only on the server; writes use the current user's authorization. The browser receives an opaque HttpOnly session cookie, with Secure enabled for production HTTPS and SameSite protection.

Development can use an in-memory store. Production uses encrypted Upstash Redis sessions because process memory is not reliable across Vercel instances. Redis stores authentication and temporary creation state, not a second copy of trip content. See the [OAuth guide](google-oauth-setup.md) and [Redis guide](redis-session-setup.md).

The `drive.file` scope does not automatically authorize the application to access every file shared with a user. Necessary file selection is integrated into sign-in. Scope must not be silently broadened, and an owner's credentials must never substitute for another user's credentials.

## Sheets and Drive

One trip uses one spreadsheet containing Settings, Itinerary, Accommodation, and Transportation. The spreadsheet ID is the route identifier; there is no separate Trip ID or travel database.

Public reads use a server API key without user or owner OAuth. Private or inaccessible files are rejected rather than retried with privileged credentials. Responses are validated and not cached long-term.

Creation initializes four worksheets and settings, then grants `anyone:reader` with file discovery disabled and verifies the result. Failed public sharing retains the created spreadsheet ID and supports retrying that step rather than creating another file.

Itinerary has only Date / Activity / MapURL. Temporary UI keys are not persisted. Reading preserves physical same-day row order. Saving re-reads the sheet, compares a content fingerprint, stably sorts by date, writes managed values in a batch, clears obsolete trailing rows, and verifies the result. Dates and text are written as strings, not formulas. Existing formulas block editing to avoid silent conversion.

**Concurrency limitation:** the read / compare step and write are not one atomic Google Sheets transaction. A change made after comparison can still race with the write. Process-local locks do not coordinate every Vercel instance or direct Sheets editor. Post-write verification cannot recover an overwritten update.

## Interaction Rules

Edit creates a local draft. Typing, blur, dragging, moving activities, and adding or deleting records do not write to Sheets. Done saves; Cancel discards. Refreshing must not silently replace an unsaved draft.

Inputs validate dates, supported transportation types, and HTTP(S) links. Accommodation applies when `CheckIn <= date < CheckOut`. Transportation supports multiple and overnight events. Cities are inferred only from available accommodation or transportation data.

## Development Stages

1. Next.js, TypeScript, Tailwind, routes, and reusable UI.
2. Google OAuth, sessions, expiry, refresh, revocation, and secret isolation.
3. Spreadsheet creation, four worksheets, explicit public consent, and retry handling.
4. Public reads, date navigation, row order, summaries, and reloads.
5. Itinerary CRUD, dnd-kit, manual saving, permission and conflict checks.
6. Accommodation and transportation CRUD and daily summaries.
7. Settings, themes, menus, sharing, and cross-trip isolation.
8. Mobile checks, production OAuth, Vercel deployment, and acceptance testing.

The initial local-only session approach was later replaced by optional development Redis and required production Redis. Manual Done / Cancel saving supersedes the original autosave proposal.

## Verification Status

Core release functionality has been accepted by the project owner. Automated tests cover validation, authentication, data operations, simulated failures, conflicts, and permissions. Real-world sync failures and simultaneous-edit conflict handling remain manually unverified; they must not be described as fully acceptance-tested.

## References

- https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate
- https://nextjs.org/docs/app/getting-started/installation
- https://tailwindcss.com/docs/installation/framework-guides/nextjs
