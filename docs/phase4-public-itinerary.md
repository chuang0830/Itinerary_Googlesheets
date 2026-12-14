# Phase 4 — Public Reads and Daily Itinerary

## API Key Setup

The server uses Google Sheets `values.batchGet` to read the four worksheets without user or owner OAuth.

1. Create a standard API key under APIs & Services → Credentials in the Google Cloud project.
2. Restrict the key to Google Sheets API. Do not bind it to a service account or additional IAM identity.
3. Set `GOOGLE_SHEETS_API_KEY` in `.env.local` or the deployment environment. Do not use `NEXT_PUBLIC_`, share it in chat, or commit it.
4. Restart development if the changed environment is not picked up.

The key is sent server-side through `X-Goog-Api-Key`, not a URL or frontend payload. Private or missing files fail instead of being retried using a signed-in account's credentials. Public endpoints return validated trip content only.

Browser HTTP-referrer restrictions are not suitable for this server-side key. Additional source restrictions require deployment-specific configuration. At minimum, restrict the API to Sheets.

## Daily View

The UI preserves the original typography, beige background, themed cards, horizontal date navigation, activity rows, and map icons. Trip details come from Settings, without hard-coded cities, hotels, flights, or activities.

- The inclusive date range uses UTC calendar arithmetic and actual weekdays.
- Same-day activity order follows physical sheet rows, not names, IDs, or Order fields.
- Blank rows are skipped; empty dates have a normal empty state.
- Accommodation applies when `CheckIn <= date < CheckOut` and supports multiple records.
- Transportation supports multiple departures, arrivals, and overnight journeys.
- City labels prefer the night's accommodation city, then available transportation locations; missing data stays blank.
- Only safe HTTP(S) map links are clickable. React escapes displayed text.
- Dates with neither accommodation nor transportation do not display an empty summary card.

## Reloading and Isolation

Server rendering and `GET /api/trips/{spreadsheetId}` avoid long-lived caches. Date switches outside draft editing, refresh, and re-entry retrieve current Sheets data. Obsolete requests are cancelled to prevent slower responses from replacing newer state.

Each spreadsheet ID has independent page state. Read errors remove stale content and offer retry rather than claiming synchronization. Unsaved drafts must not be overwritten by refresh.

Headers, settings, dates, accommodation intervals, and transportation types are validated. Native Sheets date/time serials are converted; text dates use `YYYY-MM-DD`. Format errors identify the sheet and row. Responses larger than 2MB and date spans over 3,660 days are rejected.

## Verification

Automated tests cover interleaved same-day rows, empty dates, month/year boundaries, check-out exclusion, overnight journeys, native dates and times, malformed data, unsafe links, anonymous reads, private file rejection, updates, and size limits. Anonymous public reading and daily navigation have also been exercised with real data during development.

## References

- https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchGet
- https://docs.cloud.google.com/docs/authentication/api-keys-use
- https://docs.cloud.google.com/docs/authentication/api-keys
