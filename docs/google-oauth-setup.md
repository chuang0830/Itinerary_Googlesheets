# Google OAuth Setup

## Session Modes

Local development supports in-memory sessions when Redis is not configured. Restarting the process clears those sessions. Production fails closed unless the shared Redis store and encryption key are configured. See [Redis sessions](redis-session-setup.md).

Google tokens never appear in browser cookies, HTML, localStorage, or the session API. The browser holds a random session ID. Cookies are HttpOnly, SameSite=Lax, and scoped to `/`; production HTTPS uses Secure cookies.

Sessions last up to 24 hours and login requests up to 10 minutes. The local store removes expired entries during operations and caps each category at 1,000 entries. It stores no travel content.

## Google Cloud Configuration

1. Enable Google Sheets API and Google Drive API in your own project. Enable Google Picker API for file selection.
2. Configure Branding, Audience, and Data Access in Google Auth Platform. While the app is in testing, add the accounts that will sign in as test users.
3. Create an OAuth client of type **Web application**.
4. Add `http://localhost:3000/api/auth/callback` as an authorized redirect URI. The origin, port, and callback must match `AUTH_URL`.
5. Copy `.env.example` to `.env.local` and enter your client ID and client secret locally. Do not share secrets in chat, commit them, or use the `NEXT_PUBLIC_` prefix.
6. Run `yarn dev`, open `http://localhost:3000`, and sign in. Restart after changing environment settings if needed.

Changing the local hostname or port requires matching application and OAuth configuration. Production needs its own HTTPS callback; see [deployment](vercel-deployment.md). Deploying to Vercel does not automatically publish or verify the Google OAuth app.

## Scopes and Flow

The requested scopes are `openid`, `email`, `profile`, and `drive.file`. Authorization code flow uses state, PKCE S256, and nonce. The Google library handles code exchange and ID token signature, issuer, audience, and expiry validation; application checks also validate nonce and verified email.

`drive.file` permits access to files authorized for the application, not every spreadsheet the user can access in Google Drive. Native editor permission and application file authorization are separate. See [shared file authorization](shared-file-authorization.md).

Granular consent can allow sign-in without granting file access. Signed-in status alone is never an editing permission. Expired or revoked grants may require signing in again.

## Endpoints and Safeguards

- `POST /api/auth/signin`: same-origin form submission creates short-lived state, nonce, and PKCE verifier and redirects to Google.
- `GET /api/auth/callback`: checks browser-bound, single-use state and creates a new random session, invalidating the previous session. Raw Google errors are not exposed.
- `GET /api/auth/session`: returns only the allowed account fields and file-grant state, with `no-store`; never returns tokens, client secrets, Google subject, or PKCE verifier.
- `POST /api/auth/signout`: checks origin and deletes the session and cookie. Trip sign-out returns to the same trip. It does not revoke the entire Google application grant.
- `currentGoogleAccessToken()`: server-only token retrieval and refresh. Revocation clears the session; temporary network failures preserve it for retry. There is no public token endpoint.

Sign-in and sign-out require POST and origin validation. The GET callback is protected by the flow cookie and one-time server record. Return destinations must be local relative paths. Google error objects may contain secrets and must not be logged or returned directly.

## Verification

Automated coverage includes state binding, expiry, denial, replay, session rotation, public response allowlisting, refresh, revocation, network errors, logout races, cross-origin requests, and return-path restrictions.

For a deployment, verify real sign-in, cancellation, token isolation, sign-out, session expiry, revocation, and account switching using your own OAuth client. A local memory-store restart requires a new sign-in; Redis-backed sessions follow their stored lifetime.

## References

- https://developers.google.com/identity/protocols/oauth2/web-server
- https://developers.google.com/identity/openid-connect/openid-connect
- https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- https://github.com/googleapis/google-cloud-node/tree/main/core/packages/google-auth-library-nodejs
