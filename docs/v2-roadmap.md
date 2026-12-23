# Home Service V2

This is the project record for the Surat pilot. The [V1 technical design](v1-technical-design.md) describes the original request flow. The new customer experience starts on the service catalog at `/`.

## Product decisions

- Start in Surat with PIN codes 395001, 395003, 395007, and 395009. The catalog includes Plumbing, Carpentry, Cleaning, and Appliance Repair. Tap repair served as the first booking pilot.
- Let guests browse and check availability. Remember the PIN in the browser for guests and in the account after sign-in. Ask for contact details and the visit address when the customer requests a slot. Preserve their choice through Google or email-code sign-in.
- Give each account one role. Keep separate customer and provider sign-in. Providers complete guided onboarding and publish availability from their dashboard. A provisioned admin reviews providers, offerings, and category suggestions.
- Book one fixed-price package and one visit per checkout. An inspection package covers diagnosis. Quotes and charges for additional work can follow in a later release.
- Match approved providers who serve the job PIN and have the selected slot free. Offer the job to a small group, give them five minutes to respond, and give the customer ten minutes to pay after the first eligible provider accepts. Release an expired hold. Confirm the visit once payment is verified.
- Customers can cancel before payment. Confirmed paid bookings are non-refundable through customer cancellation. A capture that cannot confirm a booking is reconciled and refunded. Provider cancellations, missed visits, and disputes are part of the support workflow.
- Email separate arrival and completion codes. Show customers a progress timeline and show admins timestamps, actors, and reasons for exceptions.
- Use Razorpay Test Mode for payment and refund flows. Show per-job provider earnings and simulate payouts. Hold disputed earnings for admin review. The commission rate and live payout rules are open.
- Keep TanStack Start, Neon PostgreSQL, Better Auth, shadcn, and SSE. Use original SVG service illustrations, a soft lilac storefront, compact role dashboards, semantic status colors, and subtle motion that honors reduced-motion preferences.

## Progress by feature

| Feature | Status | What it delivers |
| --- | --- | --- |
| V1 request and approval flow | Available | Provider onboarding, profile and offering reviews, provider availability, customer-selected requests, visit scheduling, arrival code, notifications, and role dashboards. |
| Customer sign-in | Available | Separate customer and provider entry points. Customers can use Google or email OTP when configured. |
| Surat storefront and saved location | Available | Searchable PostgreSQL catalog, illustrated package cards, dedicated service pages, FAQs, and a saved location. The signed-in PIN migration has been applied to Neon. |
| Catalog package bookings | Available | A shared route uses each package’s category, duration, and Test Mode price. Only approved providers covering the visit PIN and free for long enough receive offers. First acceptance holds the time. |
| Date-first slot picker | Available | A date dropdown shows only that day’s available times, grouped into morning and later slots in IST. |
| Provider request count | Available | Incoming requests shows the number awaiting a response, including direct requests and package offers. The count updates as requests arrive, expire, or are handled. When one provider accepts a shared offer, the remaining providers' queues clear it automatically. |
| Test checkout | Available | Razorpay verifies the quoted test payment and confirms a valid hold. Customer cancellation ends when the booking is paid. A capture after the hold expires queues a refund because the booking could not be confirmed. |
| Customer account and booking history | Available | The storefront account menu opens My bookings and Profile. Booking history is paginated across Active, Completed, and Cancelled cards. |
| Paid booking details | Available | One card shows the provider, visit address, appointment, and four horizontal checkpoints from confirmation through completion. |
| Arrival and completion | Available | The assigned provider emails separate codes to the customer. Arrival verification starts the visit. Completion verification closes it and moves it to the provider’s Completed tab. |
| Service feedback | Available | Customers can leave one rating and comment on a completed visit. Providers read it in Feedback and see Work done on their availability calendar. |
| Visit changes and aftercare | Planned | Rescheduling, provider cancellations, receipts, and support from the booking. |
| Provider earnings | Planned | Earnings per job, payout simulation, and holds for disputes. |
| Admin console | Available | `/admin` has an overview, three searchable approval queues, and read-only booking and payment views with status filters, pagination, and detail drawers. |
| Provider administration | Available | `/admin/providers` has searchable cards and provider profiles. Admins review pending items directly, record rejection reasons, and manage account and service access. Profiles flag confirmed visits for follow-up after an account is disabled. |
| Admin exception handling | Planned | Catalog and coverage controls, booking interventions, dispute decisions, and manual refund actions. |
| Release checks | Planned | Booking concurrency and payment recovery tests, role-based browser flows, Docker, CI/CD, and deployment. |

## Package booking flow

```mermaid
flowchart LR
    A[Choose a time for the visit PIN] --> B[Sign in and confirm contact and address]
    B --> C[Send timed offers to eligible providers]
    C -->|First eligible acceptance| D[Hold one calendar slot]
    C -->|Declined or expired| E[Choose another time]
    D -->|Verified test payment| F[Confirm the visit]
    D -->|Cancelled or expired| E
    D -->|Late capture without a confirmed visit| G[Queue a full refund]
    F -->|Arrival code verified| H[Start service]
    H -->|Completion code verified| I[Complete booking]
```

The booking page shows eligible times within 14 days. Customers choose a date before choosing a time. Each request sends at most three offers. Calendar holds share the same reservation table and constraints as V1. Customers open requests from **Bookings** and providers respond in **Incoming requests**. An accepted offer appears in the provider’s active Bookings tab while the slot is held.

In Test Mode the provider can request the arrival code from 60 minutes before the appointment. Each code is sent to the customer’s verified email, expires after ten minutes, and locks after five incorrect attempts. Resends are allowed after one minute and replace the previous code. The customer should share the arrival code at the door and the completion code after checking the work.

The [browser tests](../tests/tap-repair.spec.ts) use isolated PostgreSQL, a simulated Razorpay gateway, and a test mailbox. They cover date filtering, package-specific pricing, live offer counts, competing holds, resumed checkout, signature checks, duplicate payment events, refunds, and both visit codes.

An ambiguous order creation or failed refund enters admin review. The server checks pending orders and refunds while it is running. The [checkout setup](../README.md#catalog-test-checkout) documents the separate webhook secret for publicly reachable test deployments.

The eight catalog packages start at ₹299 in Test Mode. The package stores its own price, and the booking snapshots the quote and duration when requested. Provider approvals apply at category level. Package-level provider assignments, recurring visits, extra-work quotes, and live payouts are later work. Status tabs on provider Bookings filter the loaded records. Service illustrations below the fold load lazily.

Booking chat, transient notification toasts, and richer reporting can follow the booking and support workflows. The Technosys reference informs slot expiry, payment recovery, and operational queues. The storefront uses the service-first navigation discussed for Urban Company and the restrained type, cards, and motion discussed for Micro1.
