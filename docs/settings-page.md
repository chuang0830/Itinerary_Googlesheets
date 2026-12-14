# Trip Settings

Open Settings from the trip menu to view the trip name, subtitle, start/end dates, interface language, and theme. Accounts with confirmed native edit permission and application file access can choose Edit.

All edits remain local drafts. Four preset themes—Forest Green, Ocean Blue, Berry Purple, and Warm Terracotta—preview immediately without autosaving. Existing custom HEX colors can be retained. Done validates and writes settings; Cancel discards changes and restores the preview.

Dates use plain `YYYY-MM-DD` strings. Shortening the date range does not delete itinerary, accommodation, or transportation records; out-of-range records remain in Sheets but are hidden from the date selector.

## Write Behavior

The backend uses the current user's token and checks origin, session, native `canEdit`, and a fresh Settings fingerprint. A post-write read verifies success. Failures preserve the draft; conflict or revocation blocks further editing with copy and discard/reload options.

Only the supported settings values are updated, preserving existing key positions, unknown keys, and formatting. A missing language entry can be added for legacy trips. Saving does not rename the spreadsheet or modify other worksheets. Existing formulas block editing, and malformed settings must be fixed in Sheets first.

Supported keys are `tripName`, `subtitle`, `startDate`, `endDate`, `themeColor`, and `language`. Shared form components keep creation and settings fields consistent.

## Verification Status

Automated tests cover value updates, unknown keys and row preservation, date/color/language validation, plain-text storage, simulated conflicts and revocation, retries, and post-write verification. Draft preview and Cancel behavior were also exercised in the browser.

Core settings behavior has been accepted by the project owner. Real sync failure and concurrent-edit acceptance testing remains outstanding. The Sheets race limitation described in [itinerary editing](phase5-itinerary-edit.md) applies.
