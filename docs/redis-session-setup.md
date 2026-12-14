# Redis Session Setup

Production uses Upstash Redis for shared authentication state. Development can use the same encrypted store or an in-memory store when all Redis settings are absent. Production sign-in is disabled without the complete Redis configuration.

## Configuration

1. Create or select an Upstash Redis database using a plan appropriate for your usage. Check current service limits and billing settings in your own account before enabling paid resources.
2. In the database REST API connection details, copy the REST URL and a writable REST token, not a read-only token.
3. Set the following locally in `.env.local` and separately in the deployment environment:

   ```dotenv
   UPSTASH_REDIS_REST_URL=
   UPSTASH_REDIS_REST_TOKEN=
   SESSION_ENCRYPTION_KEY=
   ```

4. Generate `SESSION_ENCRYPTION_KEY` as a Base64-encoded random 32-byte key. Keep it private and stable; changing it invalidates existing sessions. Never commit it or paste it into chat.
5. Configure all three values together. Restart development or redeploy production after changes, then sign in again.

Use separate databases and encryption keys for development and production where practical. Cookies remain origin-specific even if the stores are shared.

## Stored Data and Security

Login flows last 10 minutes and sessions last up to 24 hours. Authentication data is encrypted with AES-256-GCM before storage. The encryption key stays on the application server, not in Redis. Redis also stores short-lived creation progress, including hashes, operation state, and a spreadsheet ID; it is not a travel content database.

Login flows use GETDEL for one-time consumption. Token refresh uses a Lua compare-and-replace operation to avoid resurrecting signed-out sessions. Redis failures fail closed instead of falling back to an unreliable production memory store.

## Verification

Real encrypted Redis read/write/delete behavior was checked during development. Automated tests use simulated transport and do not by themselves verify a live Upstash account. For a new environment, check sign-in, sign-out, expiry, and session continuity across server instances or restarts.

See [Vercel deployment](vercel-deployment.md).

Reference: https://upstash.com/docs/redis/features/restapi
