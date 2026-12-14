# Phase 6 — Accommodation and Transportation

## Features

The trip menu links to the itinerary, accommodation, transportation, settings, trip creation, and Google Sheets. Accommodation and transportation pages support public viewing and authorized editing.

Add, edit, and delete operations update local drafts. Done saves a batch; Cancel discards it. Dates use plain `YYYY-MM-DD` string values and times use `HH:mm`. A leading apostrophe is not stored as part of the date.

Accommodation supports name, city, check-in, check-out, and map URL. Multiple stays are allowed; the check-in night is included and the check-out night excluded.

Transportation supports Flight / Train / Bus / Other, origin, destination, departure and arrival dates/times, carrier, and service number. **BookingURL has been removed from the form and current schema.** New spreadsheets do not create that column; legacy BookingURL cells are left untouched and are not read.

Records exist only in their respective worksheets, not duplicated in Itinerary. Returning to the daily view reloads the four sheets and derives accommodation and multiple/overnight transportation summaries. Map links open supported URLs.

Navigation is disabled during editing where needed to protect drafts. Leaving a dirty page triggers an unsaved-changes warning.

## Security and Synchronization

Both management APIs validate origin, session, authorization, and native `canEdit`, using the current user's token. Before writing, each re-reads its worksheet and compares the content fingerprint. Conflicts are rejected. Only managed `userEnteredValue` fields are updated; formatting and other worksheets remain intact. Old trailing values are cleared and rows expanded when needed.

Validation checks required fields, real dates, intervals, transportation types, links, and size. Blank new records are not saved. Existing formulas block editing. Post-write reads confirm the result before reporting synchronization; retries can recognize an already completed write.

Temporary failures preserve drafts. Authentication, permission, or conflict errors block further editing and offer copying or explicitly discarding and reloading. The concurrency limitation in [itinerary editing](phase5-itinerary-edit.md) also applies here.

## Verification Status

Automated coverage includes CRUD, multiple journeys, native date/time conversion, string storage, date/link validation, blank rows, simulated conflicts and revocation, trailing rows, retries, post-write confirmation, and summary date boundaries.

Core release functionality has been accepted by the project owner. Real sync failure and simultaneous-edit conflict scenarios remain manually unverified.
