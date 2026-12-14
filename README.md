# Travel Planner 🌍

**English** | [繁體中文](README.zh-TW.md)

A travel itinerary website powered by Google Sheets as the single source of truth. Create a trip, share its public URL, and collaborate using native Google Sheets permissions.

**One trip = one Google Spreadsheet = one independent URL.**

[Live website](https://itinerary-googlesheet.vercel.app/)

## Features

- **Trip creation:** automatically create four worksheets and enable anyone-with-the-link viewing after explicit consent.
- **Daily itineraries:** browse dates, add, edit, delete, reorder activities, and move them between dates.
- **Accommodation and transportation:** manage multiple records and display relevant information in daily summary cards.
- **Trip settings:** edit the name, subtitle, date range, four theme colors, and English or Traditional Chinese interface.
- **Collaboration:** use Google Sheets permissions and each editor's own Google authorization.
- **Public sharing:** view without signing in; share through the system share sheet or copy a link.
- **Two-way data access:** save website changes to Sheets and reload changes made directly in Sheets.

Editing follows **Edit → Done to save / Cancel to discard**. Changes are not saved automatically. Failed writes are never reported as successfully synced.

## Tech Stack

| Layer                | Technology                            | Purpose                                                            |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| Frontend             | React, TypeScript                     | Interactive pages and typed UI logic                               |
| Styling              | CSS, Tailwind CSS                     | Responsive layouts and trip themes                                 |
| Full-stack framework | Next.js App Router                    | Server-rendered pages and backend Route Handlers                   |
| Authentication       | Google OAuth 2.0, google-auth-library | Sign-in, token verification, and refresh                           |
| Travel data          | Google Sheets API                     | Read and write the four trip worksheets                            |
| File permissions     | Google Drive API                      | Public sharing and native edit capability checks                   |
| File authorization   | Google Picker                         | Grant the application access to a selected spreadsheet when needed |
| Session storage      | Upstash Redis                         | Encrypted login flows, sessions, and short-lived creation progress |
| Drag and drop        | dnd-kit                               | Pointer, touch, and keyboard itinerary reordering                  |
| Hosting              | Vercel                                | Production Next.js deployment                                      |
| Version control      | Git, GitHub                           | Source history and deployment integration                          |
| Tooling              | Yarn 1.22.22, Prettier                | Dependency management and consistent formatting                    |

There is no separate travel database. Redis supports authentication and temporary operation state; Google Sheets remains the only source of persistent trip content.

## Architecture Overview

```mermaid
flowchart TD
    Browser[Browser: React interface] -->|Public reads or authenticated requests| Server[Next.js server on Vercel]
    Server -->|Sign-in and token exchange| OAuth[Google OAuth 2.0]
    Server -->|Public reads: server API key / Writes: current user's OAuth| Sheets[Google Sheets API: trip data]
    Server -->|Sharing and edit capability checks| Drive[Google Drive API]
    Server -->|Encrypted authentication and temporary state| Redis[Upstash Redis]
    Browser -->|File selection when required| Picker[Google file authorization flow]
    Picker -->|Authorization callback| Server
```

Public reads do not use an owner's credentials. Writes run on the server with the current user's OAuth authorization. Google tokens and client secrets stay on the server; the browser holds an opaque session identifier.

## Local Development

Requirements: Node.js 20.9 or newer and Yarn 1.22.22.

```sh
git clone https://github.com/chuang0830/Itinerary_Googlesheets.git
cd Itinerary_Googlesheets
yarn install --frozen-lockfile
cp .env.example .env.local
```

Configure your own Google Cloud credentials, then start the development server:

```sh
yarn dev
```

Open [http://localhost:3000](http://localhost:3000). See the [Google OAuth setup guide](docs/google-oauth-setup.md).

The development server accepts local network connections. A phone on the same Wi-Fi can view public trips at `http://YOUR_LAN_IP:3000/{spreadsheetId}`. The current localhost OAuth configuration does not support signing in through a LAN IP; use localhost or the production HTTPS site for authentication.

### Environment Variables

| Variable                   | Purpose                                                                           |
| -------------------------- | --------------------------------------------------------------------------------- |
| `AUTH_URL`                 | Site origin: `http://localhost:3000` locally or the fixed production HTTPS origin |
| `GOOGLE_CLIENT_ID`         | Google OAuth web application client ID                                            |
| `GOOGLE_CLIENT_SECRET`     | Google OAuth client secret                                                        |
| `GOOGLE_SHEETS_API_KEY`    | Server API key for public reads; restrict it to the Sheets API                    |
| `UPSTASH_REDIS_REST_URL`   | Redis REST endpoint                                                               |
| `UPSTASH_REDIS_REST_TOKEN` | Writable Redis REST token                                                         |
| `SESSION_ENCRYPTION_KEY`   | Base64-encoded random 32-byte encryption key                                      |

Enable Google Sheets API, Google Drive API, and Google Picker API for the file selection flow. Set the OAuth redirect URI to `{AUTH_URL}/api/auth/callback`.

Redis is optional for local development. Without it, sessions use process memory and are lost when the server restarts. Production sign-in requires all three Redis/encryption variables. Never commit `.env.local` or prefix server secrets with `NEXT_PUBLIC_`.

## Spreadsheet Schema

| Worksheet        | Columns or settings                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `Settings`       | `Key`, `Value`; includes `tripName`, `subtitle`, `startDate`, `endDate`, `themeColor`, `language`         |
| `Itinerary`      | `Date`, `Activity`, `MapURL`                                                                              |
| `Accommodation`  | `Name`, `City`, `CheckIn`, `CheckOut`, `MapURL`                                                           |
| `Transportation` | `Type`, `From`, `To`, `DepartureDate`, `DepartureTime`, `ArrivalDate`, `ArrivalTime`, `Carrier`, `Number` |

Dates are written as plain `YYYY-MM-DD` strings. Transportation has separate time fields. New spreadsheets do not include `BookingURL`; the legacy column is no longer read or written.

Itinerary records have no persistent ID, UUID, Order, or time field. **Physical row order determines the order of activities within a date.** Website saves sort dates ascending while preserving the user's order within each date. Accommodation includes the check-in night and excludes the check-out night.

## Authentication and Permissions

1. Visitors can view supported public spreadsheets without signing in.
2. Google OAuth signs users in; `drive.file` may require selecting the target file before the application can access it.
3. The backend checks the current account's edit capability and uses that account's credentials for every write.
4. Confirmed viewers cannot edit. Add or remove editors through native Google Sheets sharing settings.

Selecting a file does not grant Google Sheets editor permissions. Failure to read a member list does not by itself prove that an account is a viewer.

Production sessions are encrypted before storage in Redis. Public spreadsheets are readable by anyone with the link, so do not store sensitive personal information in them. Google OAuth publishing and verification are separate from Vercel deployment.

## Project Structure

```text
app/                    Pages, API routes, and global styles
  [spreadsheetId]/       Itinerary, accommodation, transportation, and settings
  api/                   Authentication, creation, and read/write endpoints
components/
  auth/                  Sign-in state and account avatar
  itinerary/             Activity lists and editing interactions
  shared/                Shared icons and sync status
  trip/                  Toolbar, date fields, selectors, previews, and trip pages
  privacy/               Privacy policy interface
lib/
  auth/                  OAuth, sessions, and sign-in flows
  google/                Sheets and Drive integration
  trip/                  Validation, ordering, conflict checks, and localization
    locales/             en.ts and zh-TW.ts
 tests/                  Automated tests
 docs/                   Architecture and feature guides
```

Localization uses stable English keys such as `t('tripName')`. User-entered trip content is not automatically translated.

## Commands

| Command             | Purpose                           |
| ------------------- | --------------------------------- |
| `yarn dev`          | Start development with LAN access |
| `yarn test`         | Run automated tests               |
| `yarn typecheck`    | Check TypeScript types            |
| `yarn format`       | Format with Prettier              |
| `yarn format:check` | Check formatting                  |
| `yarn build`        | Build for production              |
| `yarn start`        | Serve a production build          |

VS Code format-on-save settings are included. Install the recommended Prettier extension to use them.

## Deployment

Import the GitHub repository into Vercel. Install with `yarn install --frozen-lockfile` and build with `yarn build`. Configure production environment variables and the production Google OAuth callback separately.

See [Vercel deployment](docs/vercel-deployment.md) and [Redis sessions](docs/redis-session-setup.md).

## Release Status and Limitations

The first release's core features are implemented and have been accepted by the project owner. **Real-world sync failure and concurrent-edit conflict scenarios have not been manually acceptance-tested.** Automated failure tests do not replace that verification.

- No real-time collaborative editing or WebSocket updates; reload to see direct Sheets changes.
- Writes check a freshly read content fingerprint. Sheets does not provide an atomic compare-and-swap transaction for this flow, so concurrent updates still have a race window.
- Google controls whether member information is available to an account.
- No trip dashboard, budgeting, or AI itinerary generation.
- Cloning the repository does not provide service credentials. Deployers must configure their own services and manage quotas, costs, and traffic controls.

## Documentation

- [Architecture](docs/architecture.md)
- [Google OAuth setup](docs/google-oauth-setup.md)
- [Shared file authorization](docs/shared-file-authorization.md)
- [Trip creation](docs/phase3-create-trip.md)
- [Public itinerary reads](docs/phase4-public-itinerary.md)
- [Itinerary editing](docs/phase5-itinerary-edit.md)
- [Accommodation and transportation](docs/phase6-accommodation-transportation.md)
- [Settings](docs/settings-page.md)
- [Sharing](docs/sharing.md)
- [Interface language](docs/trip-language.md)
