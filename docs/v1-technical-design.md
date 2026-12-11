# Home Service Management v1 technical design

The app uses TanStack Start for the dashboards and server operations, Better Auth for accounts, and Drizzle with Neon PostgreSQL. The existing SQL migrations are the database baseline.

## Service request and visit

Request status tracks the outcome of the job. Visit state tracks a proposed or booked time. An Accepted request can be waiting for a new slot after an earlier hold expired.

| Action | Who can do it | Result |
| --- | --- | --- |
| Submit a request | Customer | Create a Pending request for one provider and approved offering. Snapshot the job address and postal code. Set the response deadline to 24 hours after submission and notify the provider. |
| Accept and propose a slot | Assigned provider, before the response deadline | Move to Accepted and hold one available slot in the same transaction. Notify the customer. |
| Decline | Assigned provider, before the response deadline | Move to Declined and notify the customer. |
| Expire an unanswered request | App, at the response deadline | Move Pending to Expired and notify the customer. The customer can start a new request with the original details. |
| Confirm the visit | Customer, before the hold expires | Confirm the held slot and notify the provider. The request stays Accepted. |
| Ask for another time | Customer, while the visit is proposed | Release the slot and notify the provider. The request stays Accepted, and the provider can propose another slot. |
| Expire a hold | App, at the earlier of 24 hours after the proposal and the slot start | Release the slot, notify both participants, and keep the request Accepted. |
| Propose another slot | Assigned provider, while Accepted and waiting for a new slot | Hold the replacement slot and notify the customer. The hold gets a new deadline based on the new proposal and slot start. |
| Cancel before work starts | Customer while Pending, or either participant while Accepted | Move to Cancelled and release any slot reservation. Record the actor and require a reason after acceptance. Notify the other participant. A confirmed visit can be cancelled and rebooked. |
| Start the visit | Assigned provider with the customer's valid start code | Consume the code and record the start time in the same transaction. Move to In Progress. |
| Complete the work | Assigned provider, while In Progress | Move to Completed, record the completion time, and notify the customer. |
| End the visit early | Either participant, while In Progress | Move to Ended Early. Record the actor, reason, and time. Notify the other participant. Follow-up work uses a new request. |

Keep a started visit's slot occupied through its scheduled end, including when the work ends early. The visit record retains the original slot and actual times. Fixed slots belong to the provider's calendar and apply across all their offerings.

At the deadline, a late accept or confirmation fails even if the background expiry check has yet to run. The app processes expiries periodically so notifications can arrive when both participants are away. Reservation writes reclaim expired holds and acquire the slot in one transaction. PostgreSQL enforces one active reservation per slot and one active visit per request.

## Discovery, approvals, and privacy

- Keep public signup limited to Customer and Provider. Provision the single Admin separately. Require both the admin role and an admin profile for admin access.
- Providers enter a private profile address, phone number, service area, and offerings. Customers enter a profile address and phone number. Before sending a request, the customer can select a separate job address.
- Search matches the job postal code to the provider's service area and requires both an approved profile and an approved, active offering. Check those same conditions when creating a request so a stale search result cannot create an invalid request.
- Track review status for profiles, offerings, and category suggestions independently. The admin receives live updates when a submission is ready for review. Record the reviewer, decision time, and any rejection reason, and notify the provider. A provider can resubmit a rejected item. Reviewing a new offering leaves existing approvals in place.
- Before acceptance, the assigned provider sees the job description and postal code. On acceptance, the provider can see the job address and each participant can see the other's phone number. The provider's profile address stays private. Apply these rules in the server response.
- Persist notifications addressed to the intended recipient within the same transaction as the change. Store read state and deliver live updates to open dashboards. The inbox loads persisted unread updates when the user returns or reconnects.

## Migration plan

1. **Accounts and discovery.** Extend the account model for the Admin role. Add provider profile details, service areas, and approval fields. Add category suggestions and seed Carpentry alongside Cleaning and Plumbing.
2. **Request workflow.** Extend request states and timing fields. Replace the existing transition trigger and timing checks together. Record a provider response only on acceptance or decline. Record cancellation and early closure separately, with the actor and reason where required.
3. **Visit reservations and start codes.** Reuse the non-overlapping provider availability slots. Add visit records and rules for active holds, confirmation, release, and start. Require a confirmed visit and verify a short-lived, single-use start code through the assigned provider's authenticated session. Limit attempts and record its use atomically with starting the visit.
4. **Notifications.** Add an inbox with a recipient, event, creation time, and read time. A retried operation must not produce a second notification for the same transition.

Add migrations after the existing history. Verify the full chain on an isolated PostgreSQL database, with both a fresh install and legacy fixtures. A legacy Accepted request with an already booked slot keeps that booking. Preserve historical Completed requests and their recorded times, including rows that predate the start code.

## First build

**Acceptance scenario:** An admin approves a provider profile and its Plumbing offering. A customer in a postal code that provider serves finds the offering and submits a request. The customer's **My Requests** and the provider's **Incoming Requests** show the same Pending request. The provider sees the job description and postal code.

| Test surface | First behavior to verify |
| --- | --- |
| End-to-end browser flow | Complete the approval and request scenario using separate admin, provider, and customer sessions. |
| TanStack server operations with an isolated PostgreSQL database | Verify search and request creation agree on eligibility, a non-admin cannot approve, and unrelated accounts cannot access request details. |
| Unit tests and component tests | Verify public workflow rules, status labels, and which request actions appear for each role. |

After the first scenario passes, add slot proposals and confirmation, expiry and cancellation, then start codes, completion, and early closure. Test concurrent holds against PostgreSQL by attempting to reserve the same slot from two requests. Test live notifications using separate signed-in customer and provider sessions.
