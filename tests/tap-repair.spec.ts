import { createHmac, randomInt, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import postgres from "postgres";
import { signInAdmin } from "./support/admin-auth";
import { receivedCode, requestCode, submitCode } from "./support/customer-auth";

const pin = "395007";
const slotFormatter = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const slotDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

async function requestVisit(page: Page, email: string, startsAt: Date, name: string) {
  const slotLabel = slotFormatter.format(startsAt);
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.71.4.${randomInt(1, 255)}` });
  await page.getByLabel("Visit date").selectOption(slotDate.format(startsAt));
  await page.getByRole("button", { name: slotLabel, exact: true }).click();
  await page.getByRole("link", { name: "Sign in to request this time" }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await page.getByLabel("Sign-in code").fill(await receivedCode(email));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Confirm visit details" })).toBeVisible();
  await expect(page.getByText(slotLabel, { exact: true })).toBeVisible();
  await expect(page.getByLabel("Visit PIN code")).toHaveValue(pin);
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Phone number").fill("9999900000");
  await page.getByLabel("Visit address").fill("14 Workshop Lane, Surat");
  await page.getByRole("button", { name: "Find a provider" }).click();
  await expect(page.getByText("Finding a provider", { exact: true })).toBeVisible();
  return new URL(page.url()).pathname.split("/").at(-1)!;
}

async function openTestCheckout(page: Page, amount = "₹299") {
  await page.route("https://checkout.razorpay.com/v1/checkout.js", (route) => route.fulfill({ contentType: "application/javascript", body: `
    window.Razorpay = class { constructor(options) { window.testCheckout = options; } open() {} };
  ` }));
  await page.getByRole("button", { name: `Pay ${amount} in Test Mode` }).click();
  await page.waitForFunction(() => Boolean(Reflect.get(window, "testCheckout")));
  return page.evaluate(() => String(Reflect.get(window, "testCheckout").order_id));
}

async function captureTestPayment(page: Page, order: string) {
  const payment = order.replace(/^order_/, "pay_");
  const signature = createHmac("sha256", "playwright-razorpay-secret").update(`${order}|${payment}`).digest("hex");
  await page.evaluate((callback) => Reflect.get(window, "testCheckout").handler(callback),
    { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: signature });
  return payment;
}

test("Tap repair prevents competing holds and paid cancellations, and refunds late captures", async ({ browser, request }) => {
  test.setTimeout(90_000);
  const url = process.env.TEST_DATABASE_URL;
  if (!url || url === process.env.DATABASE_URL) throw new Error("Use an isolated test database.");
  const database = postgres(url, { prepare: false });
  const token = randomUUID();
  const providerEmail = `tap-provider-${token}@example.test`;
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + 2);
  start.setUTCHours(4, 30, 0, 0);
  const existing = await database`select a.starts_at from provider_availability a join provider_service_area p using (provider_id)
    where p.postal_code = ${pin} and a.starts_at >= ${start}`;
  const used = new Set(existing.map(({ starts_at }) => new Date(starts_at).getTime()));
  while (used.has(start.getTime())) start.setUTCDate(start.getUTCDate() + 1);
  const end = new Date(start.getTime() + 3_600_000);
  const lateStart = new Date(start.getTime() + 2 * 3_600_000);
  const lateEnd = new Date(lateStart.getTime() + 3_600_000);
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  const first = await browser.newPage();
  const second = await browser.newPage();

  try {
    await provider.goto("/provider/signup");
    await provider.getByLabel("Name", { exact: true }).fill("Pilot plumber");
    await provider.getByLabel("Email", { exact: true }).fill(providerEmail);
    await provider.getByLabel("Password", { exact: true }).fill("pilot-test-password");
    await provider.getByRole("button", { name: "Create account" }).click();
    await expect(provider).toHaveURL(/\/provider\/overview$/);
    const [account] = await database`select id from "user" where email = ${providerEmail}`;
    await database.begin(async (tx) => {
      await tx`insert into service_provider (user_id, approval) values (${account.id}, 'approved')`;
      await tx`insert into provider_service (provider_id, service_id, approval) select ${account.id}, id, 'approved' from service where name = 'Plumbing'`;
      await tx`insert into provider_service_area (provider_id, postal_code) values (${account.id}, ${pin})`;
      await tx`insert into provider_availability (provider_id, starts_at, ends_at) values (${account.id}, ${start}, ${end}), (${account.id}, ${lateStart}, ${lateEnd})`;
    });

    await first.goto(`/?category=plumbing&package=tap-repair`);
    await first.getByRole("button", { name: "Set PIN code" }).click();
    await first.getByLabel("PIN code", { exact: true }).fill(pin);
    await first.getByRole("button", { name: "Save location" }).click();
    await first.getByRole("link", { name: "See available times" }).click();
    await second.goto(`/book/tap-repair?pin=${pin}`);
    const [firstId, secondId] = await Promise.all([
      requestVisit(first, `tap-first-${token}@example.test`, start, "First customer"),
      requestVisit(second, `tap-second-${token}@example.test`, start, "Second customer"),
    ]);

    const otherTab = await providerContext.newPage();
    await Promise.all([provider.goto("/provider/incoming-requests"), otherTab.goto("/provider/incoming-requests")]);
    await expect(provider.getByText("14 Workshop Lane, Surat")).toHaveCount(0);
    await Promise.all([
      provider.locator(`#offer-${firstId}`).getByRole("button", { name: "Accept offer" }).click(),
      otherTab.locator(`#offer-${secondId}`).getByRole("button", { name: "Accept offer" }).click(),
    ]);
    await expect.poll(async () => {
      const [{ count }] = await database`select count(*)::int as count from visit where provider_id = ${account.id} and starts_at = ${start} and released_at is null`;
      return count;
    }).toBe(1);
    const [held] = await database`select b.id, v.confirmed_at from slot_booking b join visit v on v.request_id = b.request_id where v.provider_id = ${account.id} and v.starts_at = ${start}`;
    expect(held.confirmed_at).toBeNull();
    const winner = held.id === firstId ? first : second;
    const loser = held.id === firstId ? second : first;
    await expect(winner.getByText("Awaiting payment", { exact: true })).toBeVisible();
    await expect(winner.getByText("Confirmed bookings are non-refundable after payment.")).toBeVisible();
    await expect(loser.getByText("Finding a provider", { exact: true })).toBeVisible();
    const order = await openTestCheckout(winner);
    await winner.evaluate(() => {
      Reflect.get(window, "testCheckout").modal.ondismiss();
      Reflect.deleteProperty(window, "testCheckout");
    });
    expect(await openTestCheckout(winner)).toBe(order);
    const payment = await captureTestPayment(winner, order);
    await expect(winner.getByText("Visit confirmed", { exact: true })).toBeVisible();
    await expect(winner.getByRole("heading", { name: "Booking progress" })).toBeVisible();
    await expect(winner.getByText("14 Workshop Lane, Surat")).toBeVisible();
    await winner.getByRole("link", { name: "My bookings" }).click();
    await expect(winner.getByText("Visit confirmed", { exact: true })).toBeVisible();
    await winner.getByRole("link", { name: "View booking" }).click();
    await expect(winner.getByRole("heading", { name: "Booking progress" })).toBeVisible();
    const event = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: payment, order_id: order } } } });
    const signature = createHmac("sha256", "playwright-razorpay-webhook-secret").update(event).digest("hex");
    const invalid = await request.post("/api/razorpay/booking-webhook", { data: event, headers: { "x-razorpay-signature": "invalid" } });
    expect(invalid.status()).toBe(401);
    const duplicate = await request.post("/api/razorpay/booking-webhook", { data: event, headers: { "x-razorpay-signature": signature } });
    expect(duplicate.status()).toBe(204);
    const [record] = await database`select status, order_id, payment_id from booking_payment where booking_id = ${held.id}`;
    expect(record).toEqual({ status: "paid", order_id: order, payment_id: payment });

    await expect(winner.getByRole("button", { name: /^Cancel/ })).toHaveCount(0);
    await loser.getByRole("button", { name: "Cancel request" }).click();
    await expect(loser.getByText("Cancelled", { exact: true })).toBeVisible();
    await loser.getByRole("link", { name: "My bookings" }).click();
    await expect(loser).toHaveURL(/\/bookings\?status=cancelled/);
    await expect(loser.getByText("Cancelled", { exact: true }).and(loser.locator("[data-slot=badge]"))).toBeVisible();
    await loser.goto(`/book/tap-repair?pin=${pin}&slot=${encodeURIComponent(lateStart.toISOString())}`);
    await loser.getByRole("button", { name: "Find a provider" }).click();
    await expect(loser.getByText("Finding a provider", { exact: true })).toBeVisible();
    const lateId = new URL(loser.url()).pathname.split("/").at(-1)!;
    await provider.goto("/provider/incoming-requests");
    await provider.locator(`#offer-${lateId}`).getByRole("button", { name: "Accept offer" }).click();
    await expect(loser.getByText("Awaiting payment", { exact: true })).toBeVisible();
    const lateOrder = await openTestCheckout(loser);
    await database`update visit set hold_until = now() - interval '1 second'
      where request_id = (select request_id from slot_booking where id = ${lateId})`;
    await captureTestPayment(loser, lateOrder);
    await expect(loser.getByText("Slot hold expired", { exact: true })).toBeVisible();
    await expect(loser.getByText("A full refund of ₹299 is pending.").or(loser.getByText("The full test payment was refunded."))).toBeVisible();
    if (await loser.getByRole("button", { name: "Check refund" }).isVisible()) await loser.getByRole("button", { name: "Check refund" }).click();
    await expect(loser.getByText("The full test payment was refunded.")).toBeVisible();
    await expect(loser.getByText("Visit confirmed", { exact: true })).toHaveCount(0);
  } finally {
    await Promise.all([first.close(), second.close(), providerContext.close()]);
    await database.end({ timeout: 2 });
  }
});

test("A paid Tap repair visit advances through emailed arrival and completion codes", async ({ browser, request }, testInfo) => {
  test.setTimeout(75_000);
  const url = process.env.TEST_DATABASE_URL;
  if (!url || url === process.env.DATABASE_URL) throw new Error("Use an isolated test database.");
  const database = postgres(url, { prepare: false });
  const token = randomUUID();
  const customerEmail = `visit-customer-${token}@example.test`;
  const providerEmail = `visit-provider-${token}@example.test`;
  const mailbox = join(process.env.PLAYWRIGHT_MAILBOX!, encodeURIComponent(customerEmail));
  const provider = await browser.newPage();
  const customer = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const admin = await browser.newPage();
  const startsAt = new Date(Date.now() + 10 * 60_000);
  const endsAt = new Date(startsAt.getTime() + 60 * 60_000);
  const booking = randomUUID();
  const requestId = randomUUID();

  try {
    await customer.setExtraHTTPHeaders({ "x-forwarded-for": "10.71.5.1" });
    await provider.setExtraHTTPHeaders({ "x-forwarded-for": "10.71.5.2" });
    await provider.emulateMedia({ reducedMotion: "no-preference" });
    await submitCode(customer, await requestCode(customer, customerEmail));
    await provider.goto("/provider/signup");
    await provider.getByLabel("Name", { exact: true }).fill("Visit plumber");
    await provider.getByLabel("Email", { exact: true }).fill(providerEmail);
    await provider.getByLabel("Password", { exact: true }).fill("pilot-test-password");
    await provider.getByRole("button", { name: "Create account" }).click();
    await expect(provider).toHaveURL(/\/provider\/overview$/);
    const [customerAccount] = await database`select id from "user" where email = ${customerEmail}`;
    const [providerAccount] = await database`select id from "user" where email = ${providerEmail}`;
    const [plumbing] = await database`select id from service where name = 'Plumbing'`;
    await database.begin(async (tx) => {
      await tx`insert into customer_profile (user_id, address, postal_code) values (${customerAccount.id}, '14 Workshop Lane, Surat', ${pin})
        on conflict (user_id) do update set address = excluded.address, postal_code = excluded.postal_code`;
      await tx`insert into service_provider (user_id, approval) values (${providerAccount.id}, 'approved')`;
      await tx`insert into provider_service (provider_id, service_id, approval) values (${providerAccount.id}, ${plumbing.id}, 'approved')`;
      await tx`insert into provider_availability (provider_id, starts_at, ends_at) values (${providerAccount.id}, ${startsAt}, ${endsAt})`;
      await tx`insert into service_request (id, customer_id, provider_id, service_id, address, postal_code, description)
        values (${requestId}, ${customerAccount.id}, ${providerAccount.id}, ${plumbing.id}, '14 Workshop Lane, Surat', ${pin}, 'Tap repair')`;
      await tx`update service_request set status = 'accepted' where id = ${requestId}`;
      await tx`insert into visit (request_id, provider_id, starts_at, ends_at, hold_until, confirmed_at)
        values (${requestId}, ${providerAccount.id}, ${startsAt}, ${endsAt}, ${startsAt}, now())`;
      await tx`insert into slot_booking (id, customer_id, service_id, package_slug, quoted_amount, duration_minutes, postal_code, address, starts_at, response_deadline, request_id)
        values (${booking}, ${customerAccount.id}, ${plumbing.id}, 'tap-repair', 29900, 45, ${pin}, '14 Workshop Lane, Surat', ${startsAt}, now(), ${requestId})`;
      await tx`insert into slot_booking_offer (booking_id, provider_id) values (${booking}, ${providerAccount.id})`;
      await tx`insert into booking_payment (booking_id, amount, status, order_id, payment_id)
        values (${booking}, 29900, 'paid', ${`order_${token}`}, ${`pay_${token}`})`;
    });

    await Promise.all([customer.goto(`/book/${booking}`), provider.goto("/provider/bookings")]);
    const rail = customer.getByRole("list", { name: "Booking progress" });
    const checkpoints = rail.getByRole("listitem");
    await expect(checkpoints).toHaveCount(4);
    expect((await checkpoints.first().boundingBox())?.y).toBe((await checkpoints.last().boundingBox())?.y);
    await expect(rail.locator('[aria-current="step"]')).toContainText("Confirmed");
    await customer.screenshot({ path: testInfo.outputPath("checkpoint-rail-mobile.png") });
    const offer = provider.locator(`#offer-${booking}`);
    await offer.getByRole("button", { name: "Email arrival code" }).click();
    await expect(offer.getByText("The arrival code was emailed to the customer.")).toBeVisible();
    await expect(rail.locator('[aria-current="step"]')).toContainText("Arrival");
    expect(await readFile(mailbox, "utf8")).toContain("Confirm your provider’s arrival");
    const firstCode = await receivedCode(customerEmail);
    const arrivalWait = offer.getByRole("button", { name: /Resend arrival code in [01]:\d\d/ });
    await expect(arrivalWait).toBeDisabled();
    await expect(arrivalWait.locator('[aria-hidden="true"]')).toHaveCSS("animation-name", "resend-code-fill");
    await provider.reload();
    await expect(arrivalWait).toBeDisabled();
    await expect(offer.getByRole("button", { name: "Verify arrival", exact: true })).toBeEnabled();
    await offer.getByLabel("Arrival code", { exact: true }).fill(firstCode === "000000" ? "111111" : "000000");
    await offer.getByRole("button", { name: "Verify arrival", exact: true }).click();
    await expect(offer.getByText(/The code didn’t match/)).toBeVisible();
    const [attempts] = await database`select code_attempts from visit where request_id = ${requestId}`;
    expect(attempts.code_attempts).toBe(1);
    await database`update visit set code_expires_at = now() - interval '1 second' where request_id = ${requestId}`;
    await offer.getByLabel("Arrival code", { exact: true }).fill(firstCode);
    await offer.getByRole("button", { name: "Verify arrival", exact: true }).click();
    await expect(offer.getByText("Request a new code to continue.")).toBeVisible();
    await provider.reload();
    const resendArrival = offer.getByRole("button", { name: "Resend arrival code", exact: true });
    await expect(resendArrival).toBeEnabled();
    await resendArrival.click();
    await expect(offer.getByText("The arrival code was emailed to the customer.")).toBeVisible();
    await expect(arrivalWait).toBeDisabled();
    await offer.getByLabel("Arrival code", { exact: true }).fill(await receivedCode(customerEmail));
    await offer.getByRole("button", { name: "Verify arrival", exact: true }).click();
    await expect(rail.locator('[aria-current="step"]')).toContainText("In service");
    await expect(customer.getByRole("button", { name: "Cancel and request full refund" })).toHaveCount(0);

    await offer.getByRole("button", { name: "Email completion code" }).click();
    await expect(offer.getByText("The completion code was emailed to the customer.")).toBeVisible();
    const completionWait = offer.getByRole("button", { name: /Resend completion code in [01]:\d\d/ });
    await expect(completionWait).toBeDisabled();
    await provider.emulateMedia({ reducedMotion: "reduce" });
    await expect(completionWait.locator('[aria-hidden="true"]')).toBeHidden();
    await expect(completionWait).toBeVisible();
    await expect(customer.getByText(/Check your email for the completion code/)).toBeVisible();
    expect(await readFile(mailbox, "utf8")).toContain("Confirm your service is finished");
    await offer.getByLabel("Completion code", { exact: true }).fill(await receivedCode(customerEmail));
    await offer.getByRole("button", { name: "Verify completion", exact: true }).click();
    await expect(provider).toHaveURL(/status=completed/);
    await expect(offer.getByText(/Completion verified at/)).toBeVisible();
    await expect(rail.locator('[aria-current="step"]')).toContainText("Completed");
    await expect(rail.locator('[data-state="done"]')).toHaveCount(4);
    const [result] = await database`select r.status, v.started_at, v.ended_at, v.code_nonce from service_request r join visit v on v.request_id = r.id where r.id = ${requestId}`;
    expect(result).toMatchObject({ status: "completed", started_at: expect.any(Date), ended_at: expect.any(Date), code_nonce: null });
    await provider.getByRole("link", { name: "Availability", exact: true }).click();
    const legend = provider.getByRole("list", { name: "Slot status legend" });
    await expect(legend.getByRole("listitem")).toHaveCount(3);
    await expect(provider.getByRole("list", { name: "Custom slots" }).getByText("Work done", { exact: true })).toBeVisible();
    const feedback = customer.getByRole("region", { name: "How was your service?" });
    const stars = feedback.getByRole("radio");
    const sendFeedback = feedback.getByRole("button", { name: "Send feedback" });
    await expect(stars).toHaveCount(5);
    await expect(feedback.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(sendFeedback).toBeDisabled();
    await customer.getByRole("link", { name: "My bookings" }).click();
    await expect(customer).toHaveURL(/\/bookings\?status=completed$/);
    await customer.goto(`/book/${booking}`);

    await expect(stars.first()).toBeEnabled();
    await stars.first().focus();
    await customer.keyboard.down("ArrowRight");
    try { await expect(feedback.getByRole("radio", { name: "2 out of 5 stars" })).toBeChecked(); }
    finally { await customer.keyboard.up("ArrowRight"); }
    await expect(sendFeedback).toBeEnabled();
    await feedback.getByRole("button", { name: "Clear rating" }).click();
    await expect(sendFeedback).toBeDisabled();
    await feedback.screenshot({ path: testInfo.outputPath("booking-feedback-mobile.png") });

    await customer.getByLabel("Comment (optional)").fill("The drip is fixed.");
    await sendFeedback.click();
    await expect(customer.getByRole("region", { name: "Your feedback" }).getByText("The drip is fixed.")).toBeVisible();
    const [commentOnly] = await database`select rating, comment from service_feedback where request_id = ${requestId}`;
    expect(commentOnly).toEqual({ rating: null, comment: "The drip is fixed." });
    await provider.getByRole("link", { name: "Feedback", exact: true }).click();
    const providerReviews = provider.getByRole("list", { name: "Customer feedback" });
    await expect(providerReviews.getByText("The drip is fixed.")).toBeVisible();
    await expect(providerReviews.getByText(/out of 5|\/ 5/)).toHaveCount(0);
    await provider.setViewportSize({ width: 390, height: 844 });
    expect(await provider.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await provider.screenshot({ path: testInfo.outputPath("provider-feedback-mobile.png"), fullPage: true });

    await signInAdmin(admin, request);
    await admin.goto(`/admin/providers/${providerAccount.id}?tab=feedback`);
    const adminReviews = admin.getByRole("list", { name: "Customer feedback" });
    await expect(adminReviews.getByText("The drip is fixed.")).toBeVisible();
    await expect(adminReviews.getByText(/out of 5|\/ 5/)).toHaveCount(0);

    await database`delete from service_feedback where request_id = ${requestId}`;
    await customer.reload();
    await customer.setViewportSize({ width: 1280, height: 800 });
    await feedback.getByRole("radio", { name: "5 out of 5 stars" }).click();
    await feedback.screenshot({ path: testInfo.outputPath("booking-feedback-desktop.png") });
    await sendFeedback.click();
    await expect(customer.getByText("Your rating · 5 / 5")).toBeVisible();
    const [ratingOnly] = await database`select rating, comment from service_feedback where request_id = ${requestId}`;
    expect(ratingOnly).toEqual({ rating: 5, comment: null });
    await admin.reload();
    await expect(adminReviews.getByText("5 / 5", { exact: true })).toBeVisible();
    await admin.screenshot({ path: testInfo.outputPath("admin-provider-feedback.png"), fullPage: true });

    await customer.getByRole("link", { name: "My bookings" }).click();
    await customer.getByRole("button", { name: /^Notifications/ }).click();
    await customer.getByRole("link", { name: "Your Tap repair visit is complete." }).click();
    await expect(customer).toHaveURL(new RegExp(`/book/${booking}$`));
    await customer.setViewportSize({ width: 1280, height: 800 });
    await customer.screenshot({ path: testInfo.outputPath("checkpoint-rail-desktop.png") });
    await database`insert into slot_booking (id, customer_id, service_id, package_slug, quoted_amount, duration_minutes, postal_code, address, starts_at, response_deadline)
      select gen_random_uuid(), ${customerAccount.id}, ${plumbing.id}, 'tap-repair', 29900, 45, ${pin}, '14 Workshop Lane, Surat', ${startsAt}, now() + interval '5 minutes'
      from generate_series(1, 7)`;
    await customer.goto("/");
    await customer.getByRole("button", { name: "Account menu" }).click();
    await customer.getByRole("menuitem", { name: "My bookings" }).click();
    await expect(customer.getByRole("link", { name: "View booking" })).toHaveCount(6);
    await customer.getByRole("link", { name: "Next" }).click();
    await expect(customer.getByText("Page 2")).toBeVisible();
    await expect(customer.getByRole("link", { name: "View booking" })).toHaveCount(1);
    await customer.getByRole("navigation", { name: "Booking status" }).getByRole("link", { name: "Completed" }).click();
    await expect(customer).toHaveURL(/\/bookings\?status=completed$/);
    await expect(customer.getByRole("link", { name: "View booking" })).toHaveCount(1);
  } finally {
    await Promise.all([customer.close(), provider.close(), admin.close()]);
    await database.end({ timeout: 2 });
  }
});

test("catalog packages match eligible providers and admins can manage provider access", async ({ browser, request }, testInfo) => {
  test.setTimeout(120_000);
  const url = process.env.TEST_DATABASE_URL;
  if (!url || url === process.env.DATABASE_URL) throw new Error("Use an isolated test database.");
  const database = postgres(url, { prepare: false });
  const token = randomUUID();
  const slug = `cleaning-test-${token}`;
  const providerEmail = `clean-provider-${token}@example.test`;
  const otherEmail = `clean-other-${token}@example.test`;
  const startsAt = new Date(Date.now() + 3 * 86_400_000);
  startsAt.setUTCHours(4, 30, 0, 0);
  const usedDays = new Set((await database`select distinct (a.starts_at at time zone 'Asia/Kolkata')::date::text as day
    from provider_availability a join provider_service_area p using (provider_id)
    join provider_service ps using (provider_id) join service s on s.id = ps.service_id
    where p.postal_code = ${pin} and s.name = 'Cleaning' and a.starts_at >= ${startsAt}`).map(({ day }) => day));
  while ([0, 1, 2].some(days => usedDays.has(slotDate.format(startsAt.getTime() + days * 86_400_000)))) {
    startsAt.setUTCDate(startsAt.getUTCDate() + 1);
  }
  const secondDay = new Date(startsAt.getTime() + 2 * 86_400_000);
  const closedDay = new Date(startsAt.getTime() + 86_400_000);
  const shortSlot = new Date(startsAt.getTime() + 2 * 3_600_000);
  const endsAt = (start: Date, duration: number) => new Date(start.getTime() + duration * 60_000);
  const provider = await browser.newPage();
  const other = await browser.newPage();
  const customer = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const admin = await browser.newPage();

  try {
    await Promise.all([provider, other].map(async (page, index) => {
      await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.71.5.${index + 3}` });
      await page.goto("/provider/signup");
      await page.getByLabel("Name", { exact: true }).fill(`Cleaning provider ${index + 1}`);
      await page.getByLabel("Email", { exact: true }).fill(index ? otherEmail : providerEmail);
      await page.getByLabel("Password", { exact: true }).fill("pilot-test-password");
      await page.getByRole("button", { name: "Create account" }).click();
      await expect(page).toHaveURL(/\/provider\/overview$/);
    }));
    const [account] = await database`select id from "user" where email = ${providerEmail}`;
    const [otherAccount] = await database`select id from "user" where email = ${otherEmail}`;
    await database.begin(async (tx) => {
      const [cleaning] = await tx`select id from service where name = 'Cleaning'`;
      await tx`insert into service_package (slug, service_id, name, description, minutes, test_amount)
        values (${slug}, ${cleaning.id}, 'Test upholstery cleaning', 'Clean one fabric chair.', 60, 54900)`;
      await tx`insert into service_provider (user_id, approval) values (${account.id}, 'approved'), (${otherAccount.id}, 'approved')`;
      await tx`insert into provider_service (provider_id, service_id, approval)
        values (${account.id}, ${cleaning.id}, 'approved'), (${otherAccount.id}, ${cleaning.id}, 'approved')`;
      await tx`insert into provider_service_area (provider_id, postal_code) values (${account.id}, ${pin}), (${otherAccount.id}, ${pin})`;
      await tx`insert into provider_availability (provider_id, starts_at, ends_at) values
        (${account.id}, ${startsAt}, ${endsAt(startsAt, 60)}),
        (${account.id}, ${shortSlot}, ${endsAt(shortSlot, 45)}),
        (${account.id}, ${secondDay}, ${endsAt(secondDay, 60)}),
        (${otherAccount.id}, ${startsAt}, ${endsAt(startsAt, 60)})`;
    });
    await provider.goto("/provider/feedback");
    await other.goto("/provider/incoming-requests");
    const incoming = provider.getByRole("navigation", { name: "Provider navigation" }).getByRole("link", { name: "Incoming requests", exact: true });
    const otherIncoming = other.getByRole("navigation", { name: "Provider navigation" }).getByRole("link", { name: "Incoming requests", exact: true });
    await expect(incoming.getByText("1", { exact: true })).toHaveCount(0);
    await customer.goto(`/book/service/${slug}?pin=${pin}`);
    await expect(customer.getByRole("heading", { name: "Book Test upholstery cleaning" })).toBeVisible();
    const date = customer.getByLabel("Visit date");
    await date.selectOption(slotDate.format(startsAt));
    await expect(customer.getByRole("button", { name: slotFormatter.format(shortSlot), exact: true })).toHaveCount(0);
    await expect(customer.getByRole("button", { name: slotFormatter.format(secondDay), exact: true })).toHaveCount(0);
    await date.selectOption(slotDate.format(closedDay));
    await expect(customer.getByText("No times available. Choose another date.")).toBeVisible();
    await date.selectOption(slotDate.format(secondDay));
    await expect(customer.getByRole("button", { name: slotFormatter.format(secondDay), exact: true })).toBeVisible();
    await customer.screenshot({ path: testInfo.outputPath("date-dropdown-mobile.png") });
    const id = await requestVisit(customer, `clean-customer-${token}@example.test`, startsAt, "Cleaning customer");
    await database`update service_package set test_amount = 64900 where slug = ${slug}`;
    await expect(incoming.getByText("1", { exact: true })).toBeVisible();
    await incoming.click();
    const offer = provider.locator(`#offer-${id}`);
    const otherOffer = other.locator(`#offer-${id}`);
    await expect(offer.getByRole("heading", { name: "Test upholstery cleaning" })).toBeVisible();
    await expect(otherOffer).toBeVisible();
    await expect(otherIncoming.getByText("1", { exact: true })).toBeVisible();
    await offer.getByRole("button", { name: "Accept offer" }).click();
    await expect(incoming.getByText("1", { exact: true })).toHaveCount(0);
    await expect(otherOffer).toHaveCount(0);
    await expect(otherIncoming.getByText("1", { exact: true })).toHaveCount(0);
    await expect(other).toHaveURL(/\/provider\/incoming-requests$/);
    const order = await openTestCheckout(customer, "₹549");
    await captureTestPayment(customer, order);
    await expect(customer.getByText("Visit confirmed", { exact: true })).toBeVisible();
    const [booking] = await database`select b.package_slug, b.duration_minutes, p.amount, p.status, r.provider_id
      from slot_booking b join booking_payment p on p.booking_id = b.id join service_request r on r.id = b.request_id where b.id = ${id}`;
    expect(booking).toEqual({ package_slug: slug, duration_minutes: 60, amount: 54900, status: "paid", provider_id: account.id });
    await customer.getByRole("link", { name: "My bookings" }).click();
    await expect(customer.getByRole("heading", { name: "Test upholstery cleaning", exact: true })).toBeVisible();
    await customer.goto("/admin/payments");
    await expect(customer).toHaveURL(/\/$/);
    await expect(customer.getByRole("table", { name: "Payments" })).toHaveCount(0);
    await admin.goto("/admin/payments");
    await expect(admin).toHaveURL(/\/admin\/login$/);
    await signInAdmin(admin, request);
    await expect(admin.getByRole("heading", { name: "Booking status distribution" })).toBeVisible();
    await expect(admin.getByRole("heading", { name: "Collections and refunds" })).toBeVisible();
    const performance = admin.getByRole("table").filter({ has: admin.getByRole("columnheader", { name: "Confirmed", exact: true }) });
    await expect(performance.getByRole("link", { name: "Cleaning provider 1" })).toBeVisible();
    await admin.screenshot({ path: testInfo.outputPath("admin-overview.png"), fullPage: true });
    const ranges = admin.getByRole("navigation", { name: "Overview date range" });
    await ranges.getByRole("link", { name: "7 days", exact: true }).click();
    await expect(ranges.getByRole("link", { name: "7 days", exact: true })).toHaveAttribute("data-variant", "default");
    await admin.getByText("Custom date range", { exact: true }).click();
    await admin.getByLabel("From", { exact: true }).fill("2000-01-01");
    await admin.getByLabel("To", { exact: true }).fill("2000-01-01");
    await admin.getByRole("button", { name: "Apply range" }).click();
    await expect(admin.getByText("No booking requests in this date range.")).toBeVisible();
    await expect(admin.getByText("No verified collections or processed refunds in this range.")).toBeVisible();
    await ranges.getByRole("link", { name: "30 days", exact: true }).click();
    await expect(performance.getByRole("link", { name: "Cleaning provider 1" })).toBeVisible();
    await admin.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Payments" }).click();
    await admin.getByLabel("Status", { exact: true }).selectOption("paid");
    await admin.getByRole("searchbox").fill(order);
    await admin.getByRole("button", { name: "Search", exact: true }).click();
    const transaction = admin.getByRole("row").filter({ hasText: order });
    await expect(transaction.getByText("Paid", { exact: true })).toBeVisible();
    await transaction.getByRole("link", { name: "View", exact: true }).click();
    let details = admin.getByRole("dialog", { name: "Test upholstery cleaning" });
    await expect(details.getByText("₹549", { exact: true })).toBeVisible();
    await details.getByRole("link", { name: "View booking" }).click();
    details = admin.getByRole("dialog", { name: "Test upholstery cleaning" });
    await expect(details.getByText("Cleaning provider 1", { exact: true })).toBeVisible();
    await expect(details.getByText("14 Workshop Lane, Surat", { exact: true })).toBeVisible();
    await admin.screenshot({ path: testInfo.outputPath("admin-booking.png") });
    await admin.setViewportSize({ width: 360, height: 800 });
    await details.getByRole("button", { name: "Close", exact: true }).click();
    await admin.getByRole("button", { name: "Toggle admin navigation" }).click();
    await admin.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Overview" }).click();
    await expect(admin.getByRole("heading", { name: "Overview" })).toBeVisible();
    expect(await admin.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await admin.screenshot({ path: testInfo.outputPath("admin-overview-mobile.png"), fullPage: true });
    await admin.getByRole("button", { name: "Toggle admin navigation" }).click();
    await admin.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Providers" }).click();
    await admin.getByRole("searchbox").fill(providerEmail);
    await admin.getByRole("button", { name: "Search", exact: true }).click();
    const card = admin.getByRole("list", { name: "Providers" }).getByRole("listitem").filter({ hasText: providerEmail });
    await expect(card.getByRole("heading", { name: "Cleaning provider 1" })).toBeVisible();
    expect(await admin.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await admin.screenshot({ path: testInfo.outputPath("admin-provider-cards-mobile.png"), animations: "disabled" });
    await card.getByRole("link", { name: "View profile" }).click();
    await expect(admin.getByRole("heading", { name: "Cleaning provider 1", level: 1 })).toBeVisible();
    await expect(admin.getByText(pin, { exact: true })).toBeVisible();
    await admin.setViewportSize({ width: 1280, height: 820 });
    await admin.screenshot({ path: testInfo.outputPath("admin-provider-profile.png"), animations: "disabled" });
    const sections = admin.getByRole("navigation", { name: "Provider profile sections" });
    await expect(sections.getByRole("link", { name: "Availability" })).toHaveCount(0);
    await sections.getByRole("link", { name: "Feedback" }).click();
    await expect(admin.getByText("No feedback", { exact: true })).toBeVisible();
    await sections.getByRole("link", { name: "Services" }).click();
    const service = admin.getByRole("listitem").filter({ has: admin.getByRole("heading", { name: "Cleaning", exact: true }) });
    await service.getByRole("button", { name: "Disable service" }).click();
    const disableService = admin.getByRole("dialog", { name: "Disable Cleaning?" });
    await disableService.getByLabel("Reason for disabling").fill("   ");
    await disableService.getByRole("button", { name: "Disable service" }).click();
    await expect(disableService.getByText("Enter a reason for disabling access.")).toBeVisible();
    await disableService.getByLabel("Reason for disabling").fill("Service documents need an update.");
    await disableService.getByRole("button", { name: "Disable service" }).click();
    await expect(service.getByText("Disabled by admin")).toBeVisible();
    await provider.goto("/provider/profile#offerings");
    await expect(provider.getByText("Disabled by admin", { exact: true })).toBeVisible();
    await expect(provider.getByRole("button", { name: "Enable Cleaning" })).toHaveCount(0);
    await customer.goto(`/book/service/${slug}?pin=${pin}`);
    await expect(customer.getByRole("heading", { name: "Book Test upholstery cleaning" })).toBeVisible();
    await expect(customer.getByLabel("Visit date").locator(`option[value="${slotDate.format(secondDay)}"]`)).toHaveCount(0);
    await service.getByRole("button", { name: "Enable service" }).click();
    await admin.getByRole("dialog").getByRole("button", { name: "Enable service" }).click();
    await expect(service.getByRole("button", { name: "Disable service" })).toBeEnabled();
    await customer.reload();
    await customer.getByLabel("Visit date").selectOption(slotDate.format(secondDay));
    await expect(customer.getByRole("button", { name: slotFormatter.format(secondDay), exact: true })).toBeVisible();
    await admin.getByRole("button", { name: "Disable account" }).click();
    const suspend = admin.getByRole("dialog", { name: "Disable Cleaning provider 1?" });
    await expect(suspend.getByText(/1 confirmed or in-progress visit will need follow-up/)).toBeVisible();
    await suspend.getByLabel("Reason for disabling").fill("Account verification is overdue.");
    await suspend.getByRole("button", { name: "Disable account" }).click();
    await expect(admin.getByText("Account disabled")).toBeVisible();
    await provider.goto("/provider/overview");
    await expect(provider).toHaveURL(/\/provider\/login/);
    await provider.getByLabel("Email", { exact: true }).fill(providerEmail);
    await provider.getByLabel("Password", { exact: true }).fill("pilot-test-password");
    await provider.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(provider.getByText(/Your provider account is disabled/)).toBeVisible();
    await sections.getByRole("link", { name: "Bookings" }).click();
    await expect(admin.getByRole("list", { name: "Provider bookings" }).getByText("Visit confirmed")).toBeVisible();
    const disabledEvents = await database`select service_name, reason from provider_access_event where provider_id = ${account.id} and not enabled`;
    expect(Array.from(disabledEvents)).toEqual(expect.arrayContaining([
      { service_name: "Cleaning", reason: "Service documents need an update." },
      { service_name: null, reason: "Account verification is overdue." },
    ]));
    await admin.getByRole("button", { name: "Enable account" }).click();
    await admin.getByRole("dialog").getByRole("button", { name: "Enable account" }).click();
    await expect(admin.getByRole("button", { name: "Disable account" })).toBeVisible({ timeout: 15_000 });
    const [enabledEvent] = await database`select enabled from provider_access_event where provider_id = ${account.id} and service_name is null order by created_at desc limit 1`;
    expect(enabledEvent).toEqual({ enabled: true });
    await provider.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(provider).toHaveURL(/\/provider\/overview$/);
  } finally {
    await Promise.all([provider.close(), other.close(), customer.close(), admin.close()]);
    await database.end({ timeout: 2 });
  }
});
