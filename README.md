# Home Service Management

TanStack Start app for customers requesting home services, providers managing offerings, and an admin reviewing providers and offerings. See the [v1 technical design](docs/v1-technical-design.md).

## Run locally

1. Install dependencies with `bun install`.
2. Set `DATABASE_URL` to your development PostgreSQL or Neon connection string, `BETTER_AUTH_SECRET` to a strong generated secret, and `BETTER_AUTH_URL` to `http://localhost:3000` in `.env`.
3. Run `bun run db:migrate`, then `bun run dev`.
4. Register a fresh account for the admin through `/provider/signup`. Before creating a customer or provider profile, run `bun run db:admin admin@example.com` with that account's email. This creates its admin profile. Then sign in at `/admin/login`.

Providers sign in at `/provider/login` and register at `/provider/signup`.

### Customer sign-in

Set `RESEND_API_KEY` and `AUTH_FROM_EMAIL` in `.env` to enable email sign-in codes. Use a sender on a domain authenticated in Resend, such as `Home Service <signin@example.com>`. Customers can open `/signup` to create an account or `/login` to sign in. Both pages use the same passwordless flow.

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to add **Continue with Google**. Register `http://localhost:3000/api/auth/callback/google` in the Google OAuth client for local development and register the matching callback on your deployed origin. An existing customer with an unverified email uses an email code first, which preserves their account and removes the old password.

At least one configured sign-in method is required to use the customer portal. Set up Resend before switching existing V1 customers to V2 so they can verify their existing email. Browser tests capture delivery at the Resend API boundary.

## V1 workflow

1. A provider saves their profile and service area, submits an offering, and publishes availability slots. The admin approves the profile and offering. Providers can also suggest a new catalog category for admin review.
2. A customer finds an approved offering by service and postal code, then enters contact and job details in the booking form. The form prefills their saved details for later requests. The assigned provider has 24 hours to accept and propose a slot or decline. The proposed slot is held until the earlier of 24 hours after the proposal and the slot start. The customer can confirm or ask for another time.
3. When the provider arrives, the customer shows a one-time start code valid for ten minutes. The provider enters it and marks the visit complete when the work is done. Before the visit starts, the request can be cancelled according to its status. After it starts, either participant can end it early with a reason.
4. Both dashboards receive updates through SSE and keep unread notifications in PostgreSQL. The running TanStack server checks request and hold expiry in the background. Slot labels show India Standard Time, and the availability form interprets inputs in the device timezone.

## Checks

- `bun run build` builds the browser and server bundles and generates route types.
- `bun run typecheck` checks types. On a fresh checkout, build first if the generated route tree is missing.
- Install the Playwright browser with `bunx playwright install chromium`. Set `TEST_DATABASE_URL` to an isolated PostgreSQL database, then run `bun run test`. Stop the project's dev server first so Playwright can start its own. The tests apply migrations and create test accounts in the isolated database.
