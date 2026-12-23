# Home Service Management

TanStack Start app for customers requesting home services, providers managing offerings, and an admin reviewing providers and offerings. See the [v1 technical design](docs/v1-technical-design.md).

The [V2 roadmap](docs/v2-roadmap.md) records the Surat storefront decisions, verification, and remaining features.

## Admin console

Sign in at `/admin/login` to open `/admin`. The overview links to provider profile, offering, and category approvals, the booking timeline, and Razorpay Test Mode payment records. Rejections require a reason that the provider can see. Bookings and payments are read-only.

Open **Providers** to search the directory and inspect a provider’s profile, services, bookings, feedback, or activity. Accept a pending profile from its **Profile details** card. Disabling an account or service requires a reason, which is saved in admin activity. Disabling an account revokes its sessions and blocks new work. Confirmed visits stay visible for follow-up. Disabling a service blocks new requests for that offering and keeps the provider’s own availability setting.

## Catalog test checkout

Set `RAZORPAY_KEY_ID` to a Razorpay Test Mode key ID and `RAZORPAY_KEY_SECRET` to its secret in `.env`. Use automatic capture in Razorpay Test Mode. Once a provider accepts, Standard Checkout uses the price saved with the selected package when the customer requested it. The migration seeds the current catalog at ₹299 in Test Mode. Set a package’s `service_package.test_amount` in paise to change its price for new bookings. The customer can check payment status from the booking page. The running server reconciles pending orders and refunds after the first app request.

For a public test deployment, register `payment.captured` at `/api/razorpay/booking-webhook` and set `RAZORPAY_BOOKING_WEBHOOK_SECRET` to the webhook’s separate secret. Local checkout uses the signed browser callback and reconciliation. [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [Webhook setup and signature verification](https://razorpay.com/docs/webhooks/validate-test/)

## Run locally

1. Install dependencies with `bun install`.
2. Set `DATABASE_URL` to your development PostgreSQL or Neon connection string, `BETTER_AUTH_SECRET` to a strong generated secret, and `BETTER_AUTH_URL` to `http://localhost:3000` in `.env`.
3. Run `bun run db:migrate`, then `bun run dev`.
4. Register a fresh account for the admin through `/provider/signup`. Before creating a customer or provider profile, run `bun run db:admin admin@example.com` with that account's email. This creates its admin profile. Then sign in at `/admin/login`.

Providers sign in at `/provider/login` and register at `/provider/signup`. They land on `/provider/overview` unless sign-in was opened from a specific provider page. In Availability, select hourly slots from 8 AM to 8 PM IST, then choose **Save availability** to apply the selection to that date.

### Customer sign-in

Customers can open `/signup` to create an account or `/login` to sign in. Both pages use the same passwordless flow.

#### Email codes with Brevo SMTP

Use Brevo’s **Settings → SMTP & API → SMTP** page to get the SMTP login and generate an SMTP key. Add them to `.env` with a sender authorized in Brevo.

```dotenv
BREVO_SMTP_USER="your Brevo SMTP login"
BREVO_SMTP_KEY="your Brevo SMTP key"
BREVO_SMTP_PORT=587
AUTH_FROM_EMAIL="Home Service <signin@your-verified-domain.com>"
```

Nodemailer connects to `smtp-relay.brevo.com` on `BREVO_SMTP_PORT`. Ports `587` and `2525` use STARTTLS, and `465` uses TLS from the start. Render Free blocks `465` and `587`. Brevo offers `2525` as an alternative, and Render documents HTTPS email APIs as its supported option for Free services. [Brevo SMTP ports](https://help.brevo.com/hc/en-us/articles/10905415650322-Which-SMTP-port-should-I-use-Port-587-465-or-2525) · [Render outbound connections](https://render.com/docs/outbound-connections#blocked-ports)

Authenticate the sender domain and configure the sender in Brevo before trying live delivery.

#### Google sign-in

Create or open a **Web application** OAuth client in Google Cloud Console. Under **Authorized redirect URIs**, add `http://localhost:3000/api/auth/callback/google` for local development. For a deployed app, add the same callback path on the deployed origin. The callback origin must match `BETTER_AUTH_URL`. Use the **External** audience when customers should be able to sign in with their own Google accounts.

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` and restart the server. An existing customer with an unverified email uses an email code first, which preserves their account and removes the old password.

At least one configured sign-in method is required to use the customer portal. Set up Brevo before switching existing V1 customers to V2 so they can verify their existing email. Browser tests capture delivery at the Nodemailer boundary.

### Address map

**Pick on map** uses OpenStreetMap tiles and Photon address lookup without an API key. Click or tap to drop a pin, or use **Use my location** (requires browser permission and HTTPS or localhost). Review the suggested address, choose a nearby match if needed, and select **Add address**. Fill in any missing details in the form. The browser sends map requests and the search text or selected coordinates to these services. Manual address entry is always available.

The public endpoints are suitable for occasional use. For higher traffic, configure an OpenStreetMap-derived tile URL (`VITE_ADDRESS_TILE_URL`, with `{z}/{x}/{y}` placeholders) and a dedicated, browser-accessible Photon service (`VITE_ADDRESS_GEOCODER_URL`).

## V1 workflow

1. A provider saves their profile and service area, submits an offering, and publishes availability slots. The admin approves the profile and offering. Providers can also suggest a new catalog category for admin review.
2. A customer finds an approved offering by service and postal code, then enters contact and job details in the booking form. The form prefills their saved details for later requests. The assigned provider has 24 hours to accept and propose a slot or decline. The proposed slot is held until the earlier of 24 hours after the proposal and the slot start. The customer can confirm or ask for another time.
3. When the provider arrives, the customer shows a one-time start code valid for ten minutes. The provider enters it and marks the visit complete when the work is done. Before the visit starts, the request can be cancelled according to its status. After it starts, either participant can end it early with a reason.
4. Both dashboards receive updates through SSE and keep unread notifications in PostgreSQL. The running TanStack server checks request and hold expiry in the background. Availability and visit times use India Standard Time.

## Checks

- `bun run build` builds the browser and server bundles and generates route types.
- `bun run typecheck` checks types. On a fresh checkout, build first if the generated route tree is missing.
- Install the Playwright browser with `bunx playwright install chromium`. Set `TEST_DATABASE_URL` to an isolated PostgreSQL database, then run `bun run test`. Stop the project's dev server first so Playwright can start its own. The tests apply migrations and create test accounts in the isolated database.
