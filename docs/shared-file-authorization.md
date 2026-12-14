# Shared Spreadsheet Authorization

Native Google Sheets editor permission and the application's `drive.file` grant are separate. A public URL allows public reading; it does not authorize an application to write with a signed-in user's credentials.

## Trip Sign-in Flow

1. Sign in from a trip page and return through the Google OAuth callback.
2. The backend checks `capabilities.canEdit` with the current user's token.
3. If editing is confirmed, return to the original trip or management page without unnecessary file selection.
4. If read-only access is confirmed, return directly with the viewer notice.
5. If Google returns 403 / 404 and file access is not yet established, start target-file selection within sign-in, then check edit capability again.

An authorization failure or unknown capability must not be treated as confirmed read-only access. A confirmed editor must not see stale authorization-failure messages left in the URL. Failed capability checks preserve the login state when possible. Home-page sign-in does not select an arbitrary trip.

## File Selection

The server generates a Google authorization URL requesting only `drive.file`, using `prompt=consent`, `include_granted_scopes=false`, `trigger_onepick=true`, and target `file_ids` / MIME type restrictions. Google returns to the existing `/api/auth/callback`, where the server exchanges the code. Tokens never enter frontend state.

Enable Google Picker API in the same Cloud project. No additional callback URI is required for this flow.

## Security

Validation includes single-use state, an HttpOnly flow cookie, PKCE, the existing session, the exact selected file ID, and matching token audience and Google subject. Missing verifiable identity is rejected rather than bypassed. File authorization does not extend the login lifetime or grant an editor role.

Every write still uses the current user's token and Google edit capability. Do not broaden scopes silently or use the owner's credentials for collaborators.

## Verification

Automated tests cover callback binding and access-state decisions. Core release behavior has been accepted by the project owner; real sync failure and concurrent-edit acceptance scenarios remain unverified. Recheck file selection, cancellation, account matching, and collaboration when changing this flow.

Reference: https://developers.google.com/workspace/drive/picker/guides/desktop-mobile-picker
