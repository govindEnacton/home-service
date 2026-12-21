# Home Service V2

This is the project record for the Surat pilot. The [V1 technical design](v1-technical-design.md) describes the original request flow. The new customer experience starts on the service catalog at `/`.

## Product decisions

- Start in Surat with PIN codes 395001, 395003, 395007, and 395009. The catalog includes Plumbing, Carpentry, and Cleaning. The first booking flow is Tap repair.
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
| Tap repair slots and provider offers | Available | Pick a real slot, keep it through sign-in, and send an offer. First acceptance holds the time. Customers can cancel before payment. The booking migration is applied to Neon. |
| Date-first slot picker | In design review | Three interactive layouts show the available times for the selected date. |
| Test checkout | Available | Razorpay verifies the ₹299 test payment and confirms a valid hold. Customer cancellation ends when the booking is paid. A capture after the hold expires queues a refund because the booking could not be confirmed. |
| Customer account and booking history | Available | The storefront account menu opens My bookings and Profile. Booking history is paginated across Active, Completed, and Cancelled cards. |
| Paid booking details | Available | One card shows the provider, visit address, appointment, and four horizontal checkpoints from confirmation through completion. |
| Arrival and completion | Available | The assigned provider emails separate codes to the customer. Arrival verification starts the visit. Completion verification closes it and moves it to the provider’s Completed tab. |
| Service feedback | Available | Customers can leave one rating and comment on a completed Tap repair visit. Providers read it in Feedback and see Work done on their availability calendar. |
| Visit changes and aftercare | Planned | Rescheduling, provider cancellations, receipts, and support from the booking. |
| Provider earnings | Planned | Earnings per job, payout simulation, and holds for disputes. |
| Admin operations | Planned | Catalog and coverage controls, provider reviews, unmatched jobs, payments, refunds, and dispute queues with an audit trail. |
| Release checks | Planned | Booking concurrency and payment recovery tests, role-based browser flows, Docker, CI/CD, and deployment. |

## Tap repair booking flow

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

The booking page lists the next 42 eligible times within 14 days. The first version sends at most three offers. Calendar holds share the same reservation table and constraints as V1. Customers open requests from **Bookings** and providers respond in **Incoming requests**. An accepted offer appears in the provider’s active Bookings tab while the slot is held.

The provider can request the arrival code from 30 minutes before the appointment. Each code is sent to the customer’s verified email, expires after ten minutes, and locks after five incorrect attempts. Resends are allowed after one minute and replace the previous code. The customer should share the arrival code at the door and the completion code after checking the work.

The [browser tests](../tests/tap-repair.spec.ts) use isolated PostgreSQL, a simulated Razorpay gateway, and a test mailbox. They check competing holds, resumed checkout, signature checks, duplicate payment events, full refunds, both visit codes, and live progress updates. The pilot displays times when an approved Plumbing provider publishes availability for a supported PIN.

An ambiguous order creation or failed refund enters admin review. The server checks pending orders and refunds while it is running. The [checkout setup](../README.md#tap-repair-test-checkout) documents the separate webhook secret for publicly reachable test deployments.

Expand the booking flow to Carpentry and Cleaning after the Tap repair flow is proven. Recurring visits, extra-work quotes, and live payouts are later work.

The catalog includes eight packages, including Sofa cleaning and Refrigerator repair. Tap repair is the enabled checkout pilot. The provider approval workflow still assigns categories. Exact package assignments and prices are the next decisions for enabling checkout on more services. Status tabs on provider Bookings filter the loaded records. Service illustrations below the fold load lazily.

Booking chat, transient notification toasts, and richer reporting can follow the booking and support workflows. The Technosys reference informs slot expiry, payment recovery, and operational queues. The storefront uses the service-first navigation discussed for Urban Company and the restrained type, cards, and motion discussed for Micro1.
