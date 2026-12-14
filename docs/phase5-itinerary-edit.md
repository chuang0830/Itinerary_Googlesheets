# Phase 5 — Itinerary Editing

## Manual Saving

The accepted interaction is **Edit / Done / Cancel**, replacing the original autosave proposal. Typing, blur, adding, deleting, dragging, moving between dates, and changing the selected date while editing update only the local React draft. Done sends a PUT request; Cancel restores the editing snapshot. Leaving with a dirty draft triggers an unsaved-changes warning.

Native Google permissions are checked on the backend; there is no shared editing password. dnd-kit uses handles, PointerSensor for mouse/touch, and KeyboardSensor. Input fields do not initiate dragging. Temporary `uiKey` values are not sent to the backend or persisted in Sheets.

## Backend Flow

- Access checks read Drive `capabilities.canEdit` with the current user's OAuth token. Anonymous visitors do not receive an active Edit action.
- The editing snapshot first confirms public visibility, checks edit capability, then reads raw itinerary values and computes a content fingerprint.
- PUT validates origin, session, input format and size, then rechecks capability and the latest fingerprint. Detected conflicts return 409 instead of overwriting that snapshot.
- A stable date sort preserves same-day draft order. One batch updates Date / Activity / MapURL and clears obsolete trailing values, extending rows when needed. Formatting and unrelated columns are preserved.
- Dates, activities, and links use `stringValue`. Existing formulas block editing to avoid silently converting formulas to text.
- A post-write read confirms the result before success. If a previous response was lost but the full expected result already exists, retry confirms it without another write.

Conflicts or permission revocation block further editing while preserving the draft, with options to copy it or explicitly discard and reload. Temporary failures preserve the draft for retry. Blank new activities are not written.

## Concurrency Limitations

Short-lived per-spreadsheet locks serialize writes within a process. They do not cover other Vercel instances or direct Sheets editors. Google Sheets does not provide an atomic conditional read / compare / write transaction for this flow. Changes between comparison and writing can race; post-write verification cannot restore overwritten edits. Zero lost updates cannot be guaranteed.

## Authorization

The scope remains `drive.file`. Native editor permission does not necessarily mean application file access has already been granted. Necessary file selection is integrated into sign-in; see [shared file authorization](shared-file-authorization.md). Another user's edits must never run with the owner's token.

## Verification Status

Automated tests cover non-writing snapshots, stable ordering, duplicate activities, simulated conflicts and revocation, clearing trailing rows, batch expansion, failure/retry, post-write checks, and plain-text storage.

The project owner has accepted core editing behavior, including Done, Cancel, and sheet row ordering. **Real network failure and simultaneous-edit conflict handling have not been manually acceptance-tested.** Simulated tests do not constitute Google end-to-end failure acceptance.
