# Phase 3 — Trip Creation

## Behavior

The creation page presents a manual Google sign-in button when signed out. A signed-in account with file authorization can complete the form: trip name, subtitle, start and end dates, interface language, and one of four theme colors. The form previews the input immediately.

Submission requires explicit acknowledgement that anyone with the link will be able to view the spreadsheet.

`POST /api/trips` uses the current user's OAuth token to create Settings, Itinerary, Accommodation, and Transportation, including headers and initial settings. Text uses `stringValue`, so a name beginning with `=` is not a formula. Data worksheets initially contain only headers. New Transportation sheets have nine columns and no BookingURL.

Drive permissions are set to `anyone / reader / allowFileDiscovery:false`, then read back for confirmation. Only verified public sharing produces a ready response and navigation to `/{spreadsheetId}`.

If sharing fails, retain the spreadsheet ID and retry through `POST /api/trips/{spreadsheetId}/publish`. The original account and matching creation request are required; the endpoint cannot publish an arbitrary private file. Unexpected existing public permissions are not silently overwritten or downgraded.

## Duplicate Requests and Recovery

A browser-generated `requestKey` identifies one submission and is kept in sessionStorage. Progress can be checked with `GET /api/trips?requestKey=...`. It is not a Trip ID or an itinerary record ID.

Short-lived server state stores the account reference, request key, input hash, spreadsheet ID, step, and expiry, not a copy of trip content. Production uses Redis; development can use process memory. Progress lasts 24 hours. Account isolation and request coordination prevent ordinary duplicate creation retries.

If timeout, network interruption, or a Google server error leaves creation uncertain, stop automatic resubmission and ask the user to inspect Drive. A confirmed rejection can be shown as `create_failed` and retried as a new request. Lost or expired state must not be interpreted as proof that no spreadsheet was created.

## API Protection

Writes check origin, session, and file authorization. Publish retries also check ownership of the creation operation. Input checks include the 8KB JSON limit, lengths, actual calendar dates, date order, color, language, spreadsheet ID, and request key. Responses use `no-store` and never expose tokens, secrets, or raw Google error objects.

## Verification

Automated coverage includes worksheet initialization, string storage, dates, consent, duplicate and concurrent requests, permission retries, account isolation, unknown outcomes, and Google permission responses. Core creation functionality has been accepted by the project owner.

For a new environment, verify the four sheets, settings, public reader permission, spreadsheet-ID URL, anonymous viewing, and retrying public sharing without creating a duplicate file. Real failure recovery remains a separate manual verification task.
