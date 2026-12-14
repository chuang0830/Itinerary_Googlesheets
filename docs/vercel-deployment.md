# Vercel Deployment

The application supports production HTTPS and Redis-backed sessions. Public reads do not use OAuth. `vercel.json` selects Singapore (`sin1`) for Functions, matching the existing Redis deployment region.

## Setup

1. Import the GitHub repository into Vercel and choose Next.js with the repository root as the root directory.
2. Use `yarn install --frozen-lockfile` for installation and `yarn build` for the build. Check your account's current plan and limits before enabling paid services.
3. Configure Production environment variables without the `NEXT_PUBLIC_` prefix:
   - `AUTH_URL`: fixed production HTTPS origin, without a subpath or localhost.
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: web application OAuth credentials.
   - `GOOGLE_SHEETS_API_KEY`: server key restricted to Sheets API.
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Redis endpoint and writable token.
   - `SESSION_ENCRYPTION_KEY`: stable Base64-encoded random 32-byte key.
4. In Google Auth Platform → Clients, configure the production origin and `{AUTH_URL}/api/auth/callback`. Retain the localhost callback for local development. Enable the required Google APIs, including Picker for file selection.
5. Deploy or redeploy after changing environment variables. A successful build alone does not verify Google sign-in.
6. Verify anonymous trip viewing, sign-in, creation, Done / Cancel, sign-out returning to the trip, and collaborator permissions.

OAuth testing mode limits who can sign in. Google app publishing and any required verification must be handled separately from Vercel deployment.

## State and Limitations

Redis contains encrypted authentication state and temporary creation progress, not a second copy of trip content. Creation request coordination uses Redis NX to avoid ordinary duplicate processing across instances. If Google processed a request but its response was lost, inspect Drive rather than automatically creating another spreadsheet. Expired operation state is not proof that creation failed.

Fingerprint conflict checks cannot make the separate Sheets read and write atomic. Process-local locks do not provide a global lock across Vercel instances or direct Sheets edits.

Keep production and development secrets separate where practical. Do not paste connection values into chat, documentation, or Git. Changing encryption keys invalidates sessions. Deployers are responsible for service quotas, billing settings, and traffic controls.

## Release Verification

The production website is deployed and the project owner has accepted core functionality. Real sync failure and concurrent-edit conflict scenarios have not been manually acceptance-tested. Do not mark those scenarios as passed based solely on automated tests or a Ready deployment status.
