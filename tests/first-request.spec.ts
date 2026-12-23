import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { requestCode, submitCode } from "./support/customer-auth";
import { signInAdmin } from "./support/admin-auth";
import { randomInt } from "node:crypto";
import postgres from "postgres";
import { expect as playwrightExpect, test, type APIRequestContext, type Page, type Route } from "@playwright/test";

// Live updates include the remote database write, the next inbox poll, and a dashboard reload.
const expect = playwrightExpect.configure({ timeout: 15_000 });
const password = "a-long-test-password";
const postalCode = "380001";

test.use({ timezoneId: "Asia/Kolkata" });
const scheduleDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
const scheduleTime = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

// Give each simulated device its own address on the loopback-only test server.
const deviceHeaders = () => ({ "x-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });

function futureSlot(day: number, hour: string) {
  return `${scheduleDate.format(Date.now() + day * 86_400_000)}T${hour}`;
}

async function signUpProvider(page: Page, name: string, email: string) {
  await page.setExtraHTTPHeaders(deviceHeaders());
  await page.goto("/provider/signup");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/provider\/overview$/);
}

async function fillBusinessAddress(page: Page, street: string) {
  await page.getByLabel("House number and street").fill(street);
  await page.getByLabel("Area or locality").fill("Navrangpura");
  await page.getByLabel("City", { exact: true }).fill("Ahmedabad");
  await page.getByLabel("State or union territory").fill("Gujarat");
}

function mappedPlace(housenumber: string, postcode: string) {
  return {
    features: [{
      geometry: { coordinates: [72.56, 23.03] },
      properties: { type: "house", street: "Workshop Lane", housenumber, district: "Navrangpura", city: "Ahmedabad", state: "Gujarat", postcode },
    }],
  };
}

async function findAddressOnMap(page: Page) {
  await page.route("https://tile.openstreetmap.org/**", route => route.fulfill({ status: 204 }));
  await page.route("https://photon.komoot.io/api/**", route => route.fulfill({ json: mappedPlace("8", "380009") }));
  await page.getByRole("button", { name: "Pick on map" }).click();
  const picker = page.getByRole("dialog", { name: "Choose an address on the map" });
  const search = picker.getByRole("searchbox", { name: "Search for a place" });
  await search.fill("Workshop Lane");
  await search.press("Enter");
  await picker.getByRole("button", { name: /8 Workshop Lane/ }).click();
  return picker;
}

test("the address map picks the clicked point and lets providers clear or replace the pin", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.context().grantPermissions(["geolocation"]);
  await page.context().setGeolocation({ latitude: 23.03, longitude: 72.56 });
  await page.route("https://tile.openstreetmap.org/**", route => route.fulfill({ status: 204 }));
  const [street] = mappedPlace("10", postalCode).features;
  const landmark = { ...street, properties: { type: "locality", osm_key: "landuse", name: "Bus depot", city: "Nearby town", state: "Gujarat" } };
  const otherStreet = { ...street, properties: { ...street.properties, housenumber: "12", district: null } };
  await page.route("https://photon.komoot.io/reverse/**", route => route.fulfill({ json: { features: [landmark, street, otherStreet] } }));

  await signUpProvider(page, "Map Provider", `map-provider-${Date.now()}@example.test`);
  const setup = page.getByRole("dialog", { name: "Provider setup" });
  const next = setup.getByRole("button", { name: "Continue" });
  await setup.getByLabel("Phone number").fill("9999900000");
  await next.click();
  await setup.getByRole("button", { name: "Cleaning", exact: true }).click();
  await next.click();
  const openMap = setup.getByRole("button", { name: "Pick on map" });
  const picker = page.getByRole("dialog", { name: "Choose an address on the map" });
  await openMap.click();
  await expect(picker.getByRole("button", { name: "Close map" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);
  await expect(openMap).toBeFocused();
  await expect(setup.getByLabel("House number and street")).toHaveValue("");
  await openMap.click();
  await expect(picker.getByRole("searchbox")).toBeEnabled();

  const map = picker.getByRole("region", { name: "Address map" });
  const lookupPin = (act: () => Promise<void>) => Promise.all([
    page.waitForRequest("https://photon.komoot.io/reverse/**", { timeout: 3_000 }),
    act(),
  ]).then(([request]) => new URL(request.url()).searchParams);
  const point = await lookupPin(() => map.click({ position: { x: 235, y: 65 } }));
  expect(Number(point.get("lat"))).toBeGreaterThan(22.2);
  expect(Number(point.get("lon"))).toBeGreaterThan(79.2);
  await expect(map.locator(".leaflet-marker-icon")).toBeVisible();
  await expect(picker.getByRole("status")).toContainText("10 Workshop Lane, Navrangpura");
  expect(point.get("radius")).toBe("0.5");

  const add = picker.getByRole("button", { name: "Add address" });
  await picker.getByRole("button", { name: "Clear pin" }).click();
  await expect(map.locator(".leaflet-marker-icon")).toHaveCount(0);
  await expect(add).toBeDisabled();

  const center = await lookupPin(() => picker.getByRole("button", { name: "Place pin" }).click());
  expect(Number(center.get("lat"))).toBeCloseTo(22);
  expect(Number(center.get("lon"))).toBeCloseTo(79);
  const device = await lookupPin(() => picker.getByRole("button", { name: "Use my location" }).click());
  expect(Number(device.get("lat"))).toBeCloseTo(23.03);
  expect(Number(device.get("lon"))).toBeCloseTo(72.56);
  await add.click();
  await expect(picker).toHaveCount(0);
  await expect(setup.getByLabel("House number and street")).toHaveValue("10 Workshop Lane");
  await expect(setup.getByLabel("Area or locality")).toHaveValue("Navrangpura");
  await openMap.click();
  await lookupPin(() => picker.getByRole("button", { name: "Place pin" }).click());
  await picker.getByLabel("Addresses near the pin").selectOption({ label: "12 Workshop Lane, Ahmedabad, Gujarat, 380001" });
  await add.click();
  await expect(setup.getByLabel("House number and street")).toHaveValue("12 Workshop Lane");
  await expect(setup.getByLabel("Area or locality")).toHaveValue("");
  await expect(setup.getByLabel("City", { exact: true })).toHaveValue("Ahmedabad");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

async function onboardProvider(page: Page, address: string, service: string, firstSlot = false) {
  await expect(page.getByRole("heading", { name: "What’s your contact number?" })).toBeVisible();
  const next = page.getByRole("button", { name: "Continue" });
  await page.getByLabel("Phone number").fill("9999900000");
  await next.click();
  if (firstSlot) {
    await next.click();
    await expect(page.getByRole("alert")).toContainText("Choose a service");
  }
  await page.getByRole("button", { name: service, exact: true }).click();
  await next.click();
  await fillBusinessAddress(page, address);
  await next.click();
  await page.getByLabel("Service PIN codes").fill(postalCode);
  await next.click();
  await expect(page.getByRole("heading", { name: "Review your details" })).toBeVisible();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeFocused();
  if (firstSlot) {
    await page.getByRole("link", { name: "Availability", exact: true }).click();
    await selectScheduleDay(page, 1);
    await scheduleSlot(page, 1, "14:00", "15:00").click();
    await saveSchedule(page);
  }
}

function scheduleSlot(page: Page, day: number, start: string, end: string) {
  const range = [start, end].map(time => scheduleTime.format(new Date(futureSlot(day, time) + "+05:30"))).join(" – ");
  return page.getByRole("button", { name: range, exact: true });
}

async function saveSchedule(page: Page) {
  await page.getByRole("button", { name: "Save availability", exact: true }).click();
  await expect(page.getByText("Availability saved.", { exact: true })).toBeVisible();
}

async function selectScheduleDay(page: Page, daysAhead: number) {
  const date = new Date(futureSlot(daysAhead, "12:00") + "+05:30");
  const name = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  const datePicker = page.getByRole("group", { name: "Select day" });
  await expect(datePicker).toBeVisible();
  const day = datePicker.getByRole("button", { name, exact: true });
  if (await day.count() === 0) await page.getByRole("button", { name: "Next week" }).click();
  await day.click();
  await expect(day).toHaveAttribute("aria-pressed", "true");
}

async function adminQueue(page: Page, queue: "Provider profiles" | "Service offerings" | "Category suggestions") {
  const tabs = page.getByRole("navigation", { name: "Approval queues" });
  if (!(await tabs.isVisible())) await page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Approvals" }).click();
  await tabs.getByRole("link", { name: queue }).click();
  return page.getByRole("table", { name: queue });
}

async function openRejection(page: Page, row: ReturnType<Page["getByRole"]>) {
  await row.getByRole("button", { name: "Reject", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

test("a customer and provider book, start, and complete a visit with live updates", async ({ browser, request }) => {
  test.setTimeout(360_000);
  const suffix = Date.now();
  const providerName = `Plumber ${suffix}`;
  const privateAddress = "14 Test Lane";
  const description = `Leaking kitchen tap ${suffix}`;
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  const customer = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const admin = await browser.newPage();
  await signUpProvider(provider, providerName, `provider-${suffix}@example.test`);
  await onboardProvider(provider, "25 Private Provider Road", "Plumbing", true);
  await selectScheduleDay(provider, 1);
  const grid = provider.getByRole("list", { name: "Hourly availability" });
  await expect(grid.getByRole("listitem")).toHaveCount(12);
  const { user: providerAccount } = await (await provider.request.get("/api/auth/get-session")).json();
  const legacyDatabase = postgres(process.env.TEST_DATABASE_URL!);
  try {
    await legacyDatabase`insert into provider_availability (provider_id, starts_at, ends_at, status) values
      (${providerAccount.id}, ${futureSlot(1, "13:30") + "+05:30"}, ${futureSlot(1, "13:45") + "+05:30"}, 'available'),
      (${providerAccount.id}, ${futureSlot(1, "15:00") + "+05:30"}, ${futureSlot(1, "16:00") + "+05:30"}, 'busy')`;
  } finally {
    await legacyDatabase.end();
  }
  await provider.reload();
  await selectScheduleDay(provider, 1);
  const custom = provider.getByRole("list", { name: "Custom slots" });
  await expect(custom.getByText("Available", { exact: true })).toBeVisible();
  await expect(grid.getByText("Overlaps custom slot", { exact: true })).toBeVisible();
  await expect(scheduleSlot(provider, 1, "15:00", "16:00")).toHaveText(/Unavailable/);
  await expect(provider.getByText("Busy", { exact: true })).toHaveCount(0);
  await scheduleSlot(provider, 1, "13:30", "13:45").click();
  const afternoon = [scheduleSlot(provider, 1, "16:00", "17:00"), scheduleSlot(provider, 1, "17:00", "18:00")];
  for (const slot of afternoon) await slot.click();
  await expect(grid.getByText("Selected", { exact: true })).toHaveCount(2);
  await saveSchedule(provider);
  await expect(custom.getByText("Unavailable", { exact: true })).toBeVisible();
  await provider.reload();
  await selectScheduleDay(provider, 1);
  for (const slot of afternoon) {
    await expect(slot).toHaveAttribute("aria-pressed", "true");
    await slot.click();
  }
  await saveSchedule(provider);
  await provider.getByRole("button", { name: "Select all", exact: true }).click();
  await expect(grid.getByRole("button", { pressed: false })).toHaveCount(0);
  await provider.getByRole("button", { name: "Clear all", exact: true }).click();
  await expect(grid.getByRole("button", { pressed: true })).toHaveCount(0);
  await provider.getByLabel("Select date", { exact: true }).fill(futureSlot(2, "12:00").slice(0, 10));
  await expect(provider.getByRole("button", { name: "Save availability", exact: true })).toBeDisabled();
  await scheduleSlot(provider, 2, "14:00", "15:00").click();
  await saveSchedule(provider);
  await selectScheduleDay(provider, 1);
  await expect(grid.getByRole("button", { pressed: true })).toHaveCount(1);

  await submitCode(customer, await requestCode(customer, `customer-${suffix}@example.test`));
  await customer.goto("/dashboard?view=overview");
  await expect(customer.getByRole("heading", { name: "Find home services" })).toBeVisible();
  await expect(customer.getByRole("heading", { name: "Complete your profile" })).toHaveCount(0);
  await customer.getByRole("button", { name: "Plumbing", exact: true }).click();
  await expect(customer.getByLabel("Job postal code")).toBeFocused();
  await customer.getByLabel("Job postal code").fill(postalCode);
  await customer.getByRole("button", { name: "Find providers" }).click();
  await expect(customer).toHaveURL(/postalCode=(?:%22)?380001(?:%22)?/);
  await expect(customer.getByText(providerName, { exact: true })).toHaveCount(0);

  await signInAdmin(admin, request);
  const profileReview = (await adminQueue(admin, "Provider profiles")).getByRole("row").filter({ hasText: providerName });
  await expect(profileReview.getByRole("button", { name: /Accept/ })).toHaveCount(0);
  await profileReview.getByRole("link", { name: "View profile" }).click();
  await admin.getByRole("button", { name: "Accept profile", exact: true }).click();
  await expect(admin.getByRole("button", { name: "Accept profile", exact: true })).toHaveCount(0);
  await adminQueue(admin, "Provider profiles");
  await expect(profileReview).toHaveCount(0);
  const offeringReview = (await adminQueue(admin, "Service offerings")).getByRole("row").filter({ hasText: providerName });
  await offeringReview.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(offeringReview).toHaveCount(0);

  await customer.reload();
  const match = customer.locator("#discovery li").filter({ hasText: providerName });
  await expect(match).toBeVisible();
  await expect(match.getByText("25 Private Provider Road")).toHaveCount(0);
  await customer.getByRole("button", { name: "Cleaning", exact: true }).click();
  await expect(customer.getByRole("heading", { name: `Cleaning providers in ${postalCode}` })).toBeVisible();
  await expect(match).toHaveCount(0);
  await customer.getByLabel("Job postal code").fill("380999");
  await customer.getByRole("button", { name: "Plumbing", exact: true }).click();
  await expect(customer.getByRole("heading", { name: "Plumbing providers in 380999" })).toBeVisible();
  await expect(match).toHaveCount(0);
  await customer.getByLabel("Job postal code").fill(postalCode);
  await customer.getByRole("button", { name: "Find providers" }).click();
  await expect(match).toBeVisible();
  await customer.setViewportSize({ width: 1440, height: 900 });
  await customer.screenshot({ path: test.info().outputPath("customer-desktop.png"), fullPage: true, animations: "disabled" });
  await customer.setViewportSize({ width: 390, height: 844 });
  await customer.screenshot({ path: test.info().outputPath("customer-mobile.png"), fullPage: true, animations: "disabled" });
  await match.getByRole("button", { name: "Book provider" }).click();
  const booking = customer.getByRole("dialog");
  await expect(booking.getByLabel("Job postal code")).toHaveValue(postalCode);
  const picker = await findAddressOnMap(customer);
  await picker.getByRole("button", { name: "Add address" }).click();
  await expect(booking.getByLabel("Job address")).toHaveValue("8 Workshop Lane, Navrangpura, Ahmedabad, Gujarat");
  await expect(booking.getByLabel("Job postal code")).toHaveValue("380009");
  await expect(booking.getByLabel("Full name")).toHaveValue("");
  await booking.getByLabel("Full name").fill("Test Customer");
  await booking.getByLabel("Phone number").fill("9999900000");
  await booking.getByLabel("Job address").fill(privateAddress);
  await booking.getByLabel("Work description").fill(description);
  await booking.getByLabel("Job postal code").fill("380999");
  await booking.getByRole("button", { name: "Send request" }).click();
  await expect(booking.getByRole("alert")).toContainText("no longer available for that service and postal code");
  await expect(booking.getByLabel("Job address")).toHaveValue(privateAddress);
  await booking.getByLabel("Job postal code").fill(postalCode);
  await customer.screenshot({ path: test.info().outputPath("first-booking-mobile.png"), fullPage: true, animations: "disabled" });

  let bookingResponseLost = false;
  const disconnectOnce = async (route: Route) => {
    if (route.request().method() !== "POST" || bookingResponseLost) return route.continue();
    const response = await route.fetch();
    expect(response.ok()).toBe(true);
    bookingResponseLost = true;
    await route.abort("failed");
  };
  await customer.route("**/_serverFn/**", disconnectOnce);
  await booking.getByRole("button", { name: "Send request" }).click();
  await expect(booking.getByRole("alert")).toBeVisible();
  await booking.getByRole("button", { name: "Send request" }).click();
  await expect(customer.locator("#requests li").filter({ hasText: description })).toHaveCount(1);
  await expect(customer.locator("#requests li").filter({ hasText: description }).getByText("Pending", { exact: true })).toBeVisible();
  await customer.unroute("**/_serverFn/**", disconnectOnce);
  await provider.getByRole("button", { name: /Notifications/ }).click();
  await expect(provider.locator("#inbox").getByText("You received a new service request.", { exact: true })).toHaveCount(1);
  await provider.getByRole("dialog", { name: "Notifications" }).getByRole("button", { name: "Close", exact: true }).click();

  await provider.getByRole("link", { name: `Review ${description}` }).click();
  await expect(provider).toHaveURL(/\/provider\/incoming-requests#request-/);
  const incoming = provider.locator("#requests li").filter({ hasText: description });
  await expect(incoming.getByText("Pending", { exact: true })).toBeVisible();
  await expect(incoming.getByText(postalCode, { exact: true })).toBeVisible();
  expect(await provider.content()).not.toContain(privateAddress);
  const outgoing = customer.locator("#requests li").filter({ hasText: description });
  await expect(incoming.getByLabel("Visit slot").locator("optgroup")).toHaveCount(2);
  await expect(incoming.getByLabel("Visit slot").locator("optgroup option")).toHaveCount(2);
  await incoming.getByLabel("Visit slot").selectOption({ index: 1 });
  await incoming.getByRole("button", { name: "Accept and propose" }).click();
  await expect(provider).toHaveURL(/\/provider\/bookings\?status=active/);
  await expect(outgoing.getByText("Proposed visit", { exact: true })).toBeVisible();
  await expect(incoming.getByText(privateAddress, { exact: false })).toBeVisible();
  await expect(outgoing.getByText("Provider phone", { exact: true })).toBeVisible();
  await outgoing.getByRole("button", { name: "Request a different time" }).click();
  await expect(incoming.getByText("Waiting for a new visit time.", { exact: true })).toBeVisible();
  await incoming.getByLabel("Visit slot").selectOption({ index: 2 });
  await incoming.getByRole("button", { name: "Propose another time" }).click();
  await outgoing.getByRole("button", { name: "Confirm visit" }).click();
  await expect(incoming.getByText("Confirmed visit", { exact: true })).toBeVisible();
  await provider.getByRole("link", { name: "Availability", exact: true }).click();
  await selectScheduleDay(provider, 2);
  await expect(provider.locator("#availability").getByText("Booked", { exact: true })).toBeVisible();
  await provider.setViewportSize({ width: 1280, height: 800 });
  await provider.screenshot({ path: test.info().outputPath("provider-desktop.png"), animations: "disabled", fullPage: true });
  await provider.setViewportSize({ width: 390, height: 844 });
  expect(await provider.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await provider.screenshot({ path: test.info().outputPath("provider-mobile.png"), animations: "disabled", fullPage: true });
  await provider.setViewportSize({ width: 1280, height: 800 });
  await provider.locator("#availability").getByRole("link", { name: description }).click();
  await outgoing.getByRole("button", { name: "Show start code" }).click();
  const codeLabel = outgoing.getByRole("status").getByText(/^\d{6}$/);
  await expect(codeLabel).toBeVisible();
  const code = await codeLabel.innerText();
  await incoming.getByLabel("Start code", { exact: true }).fill(code === "999999" ? "888888" : "999999");
  await incoming.getByRole("button", { name: "Start visit" }).click();
  await expect(incoming.getByText("The start code did not match. Check it with the customer.")).toBeVisible();
  await incoming.getByLabel("Start code", { exact: true }).fill(code);
  await incoming.getByRole("button", { name: "Start visit" }).click();
  await expect(outgoing.getByText("In Progress", { exact: true })).toBeVisible();
  await incoming.getByRole("button", { name: "Mark complete" }).click();
  await expect(outgoing.getByText("Completed", { exact: true })).toBeVisible();
  const bookingStatus = provider.getByRole("navigation", { name: "Booking status" });
  await bookingStatus.evaluate((tabs) => { tabs.dataset.tabProbe = "retained"; });
  await bookingStatus.getByRole("link", { name: "Completed", exact: true }).click();
  await expect(incoming.getByText("Completed", { exact: true })).toBeVisible();
  await bookingStatus.getByRole("link", { name: "Cancelled", exact: true }).click();
  await expect(provider.getByText("Cancelled bookings and visits that ended early will appear here.")).toBeVisible();
  await expect(bookingStatus).toHaveAttribute("data-tab-probe", "retained");
  await provider.getByRole("link", { name: "Feedback", exact: true }).click();
  await expect(provider.getByText("No feedback yet.", { exact: false })).toBeVisible();
  const feedbackDB = postgres(process.env.TEST_DATABASE_URL!);
  try {
    await feedbackDB`insert into service_feedback (request_id, customer_id, rating, comment)
      select id, customer_id, 5, 'Arrived on time and fixed the leak.' from service_request where description = ${description}`;
  } finally { await feedbackDB.end(); }
  await provider.reload();
  await expect(provider.getByText("5 / 5", { exact: true })).toBeVisible();
  await expect(provider.getByText("Arrived on time and fixed the leak.", { exact: true })).toBeVisible();
  await customer.getByRole("button", { name: /Notifications, .* unread/ }).click();
  await expect(customer.locator("#inbox").getByText("Your visit was marked completed.")).toBeVisible();
  await customer.getByRole("link", { name: "Your visit was marked completed." }).click();
  await expect(customer).toHaveURL(/view=(?:%22)?requests/);
  await expect(outgoing.getByText("Completed", { exact: true })).toBeVisible();
  await customer.getByRole("button", { name: /Notifications, .* unread/ }).click();
  await customer.locator("#inbox").getByRole("button", { name: "Mark all as read" }).click();
  await expect(customer.locator("#inbox").getByText("Unread", { exact: true })).toHaveCount(0);
  expect(await customer.locator("#inbox li a").evaluateAll((links) => links.every((link) => link.scrollWidth <= link.clientWidth))).toBe(true);
  await customer.getByRole("dialog", { name: "Notifications" }).getByRole("button", { name: "Close", exact: true }).click();

  const categoryName = `Appliance repair ${suffix}`;
  const categories = await adminQueue(admin, "Category suggestions");
  await provider.goto("/provider/profile#offerings");
  await provider.getByLabel("New category name").fill(categoryName);
  await provider.getByRole("button", { name: "Request new service" }).click();
  const suggestion = categories.getByRole("row").filter({ hasText: categoryName });
  await suggestion.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(provider.locator("#categories").getByText("Approved", { exact: true })).toBeVisible();

  await provider.goto("/provider/requests");
  const sendAnother = async (details: string, address?: string, saveAsDefault = false) => {
    await customer.getByRole("button", { name: "Toggle navigation" }).click();
    await customer.getByRole("link", { name: "Overview", exact: true }).click();
    await match.getByRole("button", { name: "Book provider" }).click();
    const dialog = customer.getByRole("dialog");
    await expect(dialog.getByLabel("Full name")).toHaveValue("Test Customer");
    await expect(dialog.getByLabel("Phone number")).toHaveValue("9999900000");
    await expect(dialog.getByLabel("Job address")).toHaveValue(privateAddress);
    if (address) await dialog.getByLabel("Job address").fill(address);
    if (saveAsDefault) await dialog.getByLabel("Save this as my default address").check();
    await dialog.getByLabel("Job postal code").fill(postalCode);
    await dialog.getByLabel("Work description").fill(details);
    await customer.getByRole("button", { name: "Send request" }).click();
    const row = provider.locator("#requests li").filter({ hasText: details });
    await expect(row.getByText("Pending", { exact: true })).toBeVisible();
    return row;
  };
  const expiryDetails = `Unanswered work ${suffix}`;
  await sendAnother(expiryDetails, "28 One-off Avenue");
  const database = postgres(process.env.TEST_DATABASE_URL!);
  try {
    await database`update service_request set response_deadline = now() - interval '1 minute' where description = ${expiryDetails}`;
    const expired = customer.locator("#requests li").filter({ hasText: expiryDetails });
    await expect(expired.getByText("Expired", { exact: true })).toBeVisible({ timeout: 12_000 });
    await expired.getByRole("button", { name: "Choose another provider" }).click();
    await match.getByRole("button", { name: "Book provider" }).click();
    await expect(customer.getByLabel("Work description")).toHaveValue(expiryDetails);
    await expect(customer.getByLabel("Job address")).toHaveValue("28 One-off Avenue");
    await customer.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(customer).not.toHaveURL(/retry=/);

    const firstDetails = `Competing request A ${suffix}`;
    const secondDetails = `Competing request B ${suffix}`;
    const first = await sendAnother(firstDetails);
    await sendAnother(secondDetails);
    const peer = await providerContext.newPage();
    await peer.goto("/provider/requests");
    const second = peer.locator("#requests li").filter({ hasText: secondDetails });
    await first.getByLabel("Visit slot").selectOption({ index: 1 });
    await second.getByLabel("Visit slot").selectOption({ index: 1 });
    let release = () => {};
    const bothSubmitted = new Promise<void>((resolve) => { release = resolve; });
    let submissions = 0;
    const holdForOtherSubmission = async (route: Route) => {
      if (route.request().method() === "POST") {
        if (++submissions === 2) release();
        await bothSubmitted;
      }
      await route.continue();
    };
    // Keep the first write in flight until both tabs have submitted the same slot.
    await providerContext.route("**/_serverFn/**", holdForOtherSubmission);
    const proposalResponse = (page: Page) => page.waitForResponse((response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname.startsWith("/_serverFn/"));
    await Promise.all([
      proposalResponse(provider), proposalResponse(peer),
      first.getByRole("button", { name: "Accept and propose" }).click(),
      second.getByRole("button", { name: "Accept and propose" }).click(),
    ]);
    await providerContext.unroute("**/_serverFn/**", holdForOtherSubmission);
    await provider.reload();
    const competing = provider.locator("#requests li").filter({ hasText: new RegExp(`Competing request [AB] ${suffix}`) });
    await expect(competing.getByText("Proposed visit", { exact: true })).toHaveCount(1);
    await expect(competing.getByText("Pending", { exact: true })).toHaveCount(1);
    const held = competing.filter({ has: provider.getByText("Proposed visit", { exact: true }) });
    const heldId = (await held.getAttribute("id"))!.slice("request-".length);
    await peer.close();
    await database`update visit set hold_until = now() - interval '1 minute'
      where request_id = ${heldId} and released_at is null and confirmed_at is null`;
    const accepted = provider.locator(`#request-${heldId}`);
    const acceptedByCustomer = customer.locator(`#request-${heldId}`);
    await expect(accepted.getByText("Waiting for a new visit time.")).toBeVisible({ timeout: 12_000 });
    await expect(acceptedByCustomer.getByText("Accepted", { exact: true })).toBeVisible();
    await accepted.getByLabel("Visit slot").selectOption({ index: 1 });
    await accepted.getByRole("button", { name: "Propose another time" }).click();
    await acceptedByCustomer.getByRole("button", { name: "Confirm visit" }).click();
    await acceptedByCustomer.getByRole("button", { name: "Cancel request" }).click();
    await acceptedByCustomer.getByLabel("Reason", { exact: true }).fill("I need a different day.");
    await acceptedByCustomer.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(accepted.getByText("Cancelled", { exact: true })).toBeVisible();
    await expect(accepted.getByText("I need a different day.")).toBeVisible();
    await provider.goto("/provider/bookings?status=cancelled");
    await expect(accepted.getByText("Cancelled", { exact: true })).toBeVisible();
    await expect(accepted.getByText("I need a different day.")).toBeVisible();
    await provider.goto("/provider/requests");

    const pending = competing.filter({ has: provider.getByText("Pending", { exact: true }) });
    await pending.getByRole("button", { name: "Decline request" }).click();
    await expect(customer.locator("#requests li").filter({ hasText: new RegExp(`Competing request [AB] ${suffix}`) })
      .getByText("Declined", { exact: true })).toBeVisible();

    const endedDetails = `Visit stopped early ${suffix}`;
    const stoppedProvider = await sendAnother(endedDetails);
    const stoppedCustomer = customer.locator("#requests li").filter({ hasText: endedDetails });
    await stoppedProvider.getByLabel("Visit slot").selectOption({ index: 1 });
    await stoppedProvider.getByRole("button", { name: "Accept and propose" }).click();
    await stoppedCustomer.getByRole("button", { name: "Confirm visit" }).click();
    await stoppedCustomer.getByRole("button", { name: "Show start code" }).click();
    const startCode = await stoppedCustomer.getByRole("status").getByText(/^\d{6}$/).innerText();
    await stoppedProvider.getByLabel("Start code", { exact: true }).fill(startCode);
    await stoppedProvider.getByRole("button", { name: "Start visit" }).click();
    await stoppedCustomer.getByRole("button", { name: "End visit early" }).click();
    await stoppedCustomer.getByLabel("Reason", { exact: true }).fill("The required part was unavailable.");
    await stoppedCustomer.getByRole("button", { name: "Confirm early ending" }).click();
    await expect(stoppedProvider.getByText("Ended Early", { exact: true })).toBeVisible();
    await provider.getByRole("link", { name: "Availability", exact: true }).click();
    await selectScheduleDay(provider, 1);
    await expect(provider.locator("#availability").getByText("Ended Early", { exact: true })).toBeVisible();
    await selectScheduleDay(provider, 2);
    await expect(provider.getByRole("list", { name: "Hourly availability" }).getByText("Work done", { exact: true })).toBeVisible();
    await provider.goto("/provider/requests");

    const pendingDetails = `Cancelled before response ${suffix}`;
    const pendingProvider = await sendAnother(pendingDetails, "12 New Default Road", true);
    const pendingCustomer = customer.locator("#requests li").filter({ hasText: pendingDetails });
    await pendingCustomer.getByRole("button", { name: "Cancel request" }).click();
    await pendingCustomer.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(pendingProvider.getByText("Cancelled", { exact: true })).toBeVisible();
    expect(await pendingProvider.textContent()).not.toContain("12 New Default Road");
    await customer.getByRole("button", { name: "Toggle navigation" }).click();
    await customer.getByRole("link", { name: "Profile", exact: true }).click();
    await expect(customer.getByLabel("Profile address")).toHaveValue("12 New Default Road");
    await expect(customer.getByLabel("Default postal code")).toHaveValue(postalCode);

    await provider.getByRole("link", { name: "Profile", exact: true }).click();
    await provider.getByRole("button", { name: "Disable Plumbing" }).click();
    await expect(provider.locator("#offerings li").filter({ hasText: "Plumbing" }).getByText("Disabled", { exact: true })).toBeVisible();
    await customer.getByRole("button", { name: "Toggle navigation" }).click();
    await customer.getByRole("link", { name: "Overview", exact: true }).click();
    await customer.reload();
    await expect(match).toHaveCount(0);

  } finally {
    await database.end();
  }
  await provider.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(provider.getByRole("button", { name: "Edit address" })).toBeEnabled();
  await expect(customer.getByRole("heading", { name: "Find home services" })).toBeVisible();
  expect(await customer.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("an open admin dashboard receives submissions and providers can resubmit rejected reviews", async ({ browser, request }) => {
  test.setTimeout(150_000);
  const provider = await browser.newPage();
  const admin = await browser.newPage();
  const id = Date.now();
  const name = `Provider review ${id}`;
  await signInAdmin(admin, request);
  const profiles = await adminQueue(admin, "Provider profiles");
  await signUpProvider(provider, name, `review-${id}@example.test`);
  await onboardProvider(provider, "1 Original Provider Road", "Cleaning");
  await provider.getByRole("link", { name: "Profile", exact: true }).click();

  const profile = profiles.getByRole("row").filter({ hasText: name });
  let review = await openRejection(admin, profile);
  await review.getByLabel("Reason for rejection").fill("   ");
  await review.getByRole("button", { name: "Confirm rejection", exact: true }).click();
  await expect(review.getByText("Enter a reason for rejecting this item.")).toBeVisible();
  await review.getByLabel("Reason for rejection").fill("Update the address to your current office.");
  await review.getByRole("button", { name: "Confirm rejection", exact: true }).click();
  await expect(provider.getByText("Update the address to your current office.")).toBeVisible();
  await provider.getByRole("button", { name: "Edit address" }).click();
  await provider.getByLabel("Profile address").fill("2 Updated Provider Road");
  await provider.getByRole("button", { name: "Save profile" }).click();
  await profile.getByRole("link", { name: "View profile" }).click();
  await expect(admin.getByText("2 Updated Provider Road", { exact: true })).toBeVisible();
  const addressEditor = provider.getByRole("dialog", { name: "Business address and coverage" });
  await expect(addressEditor.getByText("Profile saved.", { exact: true })).toBeVisible();
  await addressEditor.getByRole("button", { name: "Close" }).click();
  await expect(provider.getByText("2 Updated Provider Road", { exact: true })).toBeVisible();
  await admin.getByRole("button", { name: "Accept profile", exact: true }).click();
  await expect(admin.getByRole("button", { name: "Accept profile", exact: true })).toHaveCount(0);
  await adminQueue(admin, "Provider profiles");
  await expect(profile).toHaveCount(0);

  const submitOffering = async () => {
    await provider.locator("#offerings").getByLabel("Service", { exact: true }).selectOption({ label: "Cleaning" });
    await provider.getByRole("button", { name: "Add existing service" }).click();
  };
  await provider.getByRole("link", { name: "Profile", exact: true }).click();
  const offering = (await adminQueue(admin, "Service offerings")).getByRole("row").filter({ hasText: name }).filter({ hasText: "Cleaning" });
  review = await openRejection(admin, offering);
  await review.getByLabel("Reason for rejection").fill("Check the service details before resubmitting.");
  await review.getByRole("button", { name: "Confirm rejection", exact: true }).click();
  await expect(offering).toHaveCount(0);
  const rejectedService = provider.locator("#offerings li").filter({ hasText: "Cleaning" });
  await expect(rejectedService.getByText("Rejected", { exact: true })).toBeVisible();
  await expect(rejectedService.getByText("Reason · Check the service details before resubmitting.")).toBeVisible();
  await submitOffering();
  const cleaning = provider.locator("#offerings li").filter({ hasText: "Cleaning" });
  await expect(cleaning.getByText("Pending", { exact: true })).toBeVisible();
  await expect(offering).toBeVisible();
  await offering.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(offering).toHaveCount(0);
  await expect(cleaning.getByText("Approved", { exact: true })).toBeVisible();
});

test("a provider can submit multiple services and a category suggestion from a phone", async ({ page, browser, request }) => {
  test.setTimeout(65_000);
  await page.setViewportSize({ width: 375, height: 812 });
  const suffix = Date.now();
  await signUpProvider(page, "Test Technician", `technician-${suffix}@example.test`);
  const setup = page.getByRole("dialog", { name: "Provider setup" });
  await expect(setup).toBeVisible();
  await expect(page.getByText("Provider dashboard", { exact: true })).toBeVisible();
  await expect(setup.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
  await page.keyboard.press("Escape");
  await expect(setup).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Continue setup" })).toBeFocused();
  await page.getByRole("button", { name: "Continue setup" }).click();
  const next = setup.getByRole("button", { name: "Continue" });
  await page.getByLabel("Phone number").fill("invalid");
  await next.click();
  await expect(page.getByRole("alert")).toContainText("phone number");
  const { user } = await (await page.request.get("/api/auth/get-session")).json();
  await page.evaluate(id => sessionStorage.setItem(`provider-setup:${id}`, JSON.stringify({
    phone: "9876500000", services: [], suggestion: "", address: "Earlier workshop", codes: "",
  })), user.id);
  await page.getByLabel("Phone number").fill("9876501234");
  await next.click();
  await expect(setup.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
  await page.reload();
  await page.getByRole("button", { name: "Carpentry", exact: true }).click();
  await page.getByRole("button", { name: "Cleaning", exact: true }).click();
  const suggestion = `Furniture restoration ${suffix}`;
  await page.getByLabel("Missing a service?").fill(suggestion);
  await expect(page.getByRole("button", { name: "Carpentry" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.screenshot({ path: test.info().outputPath("provider-onboarding.png"), fullPage: true });
  await next.click();
  await expect(page.getByLabel("House number and street")).toBeVisible();
  const otherDevice = await browser.newPage();
  try {
    await otherDevice.setExtraHTTPHeaders(deviceHeaders());
    await otherDevice.goto("/provider/login");
    await otherDevice.getByLabel("Email", { exact: true }).fill(`technician-${suffix}@example.test`);
    await otherDevice.getByLabel("Password", { exact: true }).fill(password);
    await otherDevice.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(otherDevice.getByLabel("House number and street")).toBeVisible();
    await expect(otherDevice.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
    await otherDevice.screenshot({ path: test.info().outputPath("provider-setup-desktop.png") });
  } finally { await otherDevice.close(); }
  await expect(page.getByLabel("House number and street")).toHaveValue("Earlier workshop");
  await findAddressOnMap(page);
  await page.route("https://photon.komoot.io/reverse/**", route => route.fulfill({ json: mappedPlace("10", postalCode) }));
  const reverse = page.waitForRequest("https://photon.komoot.io/reverse/**");
  await page.getByRole("region", { name: "Address map" }).click({ position: { x: 160, y: 120 } });
  await reverse;
  await page.getByRole("button", { name: "Add address" }).click();
  await expect(page.getByLabel("House number and street")).toHaveValue("10 Workshop Lane");
  await expect(page.getByLabel("Area or locality")).toHaveValue("Navrangpura");
  await expect(page.getByLabel("City", { exact: true })).toHaveValue("Ahmedabad");
  await expect(page.getByLabel("State or union territory")).toHaveValue("Gujarat");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await next.click();
  await page.getByLabel("Service PIN codes").fill("380001, ?");
  await next.click();
  await expect(page.getByRole("alert")).toContainText("valid postal code");
  const pins = page.getByLabel("Service PIN codes");
  await pins.fill("380002");
  await pins.press("Enter");
  await expect(page.getByRole("button", { name: "Remove PIN code 380002" })).toBeVisible();
  await page.getByRole("button", { name: "Remove PIN code 380001" }).click();
  await expect(page.getByRole("button", { name: "Remove PIN code 380001" })).toHaveCount(0);
  await pins.fill("380001, 380002,");
  await expect(page.getByRole("list", { name: "Selected PIN codes" }).getByRole("button")).toHaveCount(2);
  await next.click();
  await page.getByRole("button", { name: "Edit phone number" }).click();
  await expect(page.getByLabel("Phone number")).toHaveValue("9876501234");
  await page.getByLabel("Phone number").fill("9876505678");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("9876505678")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByRole("heading", { name: "Overview", exact: true })).toBeFocused();
  const liveUpdates = page.waitForRequest((request) => new URL(request.url()).pathname === "/api/updates");
  await page.reload();
  await liveUpdates;
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page.locator("#offerings li")).toHaveCount(2);
  await expect(page.locator("#categories").getByText(suggestion)).toBeVisible();
  const admin = await browser.newPage();
  try {
    await signInAdmin(admin, request);
    const row = (await adminQueue(admin, "Category suggestions")).getByRole("row").filter({ hasText: suggestion });
    const review = await openRejection(admin, row);
    await review.getByLabel("Reason for rejection").fill("Describe the category more clearly.");
    await review.getByRole("button", { name: "Confirm rejection", exact: true }).click();
    const rejectedRequest = page.locator("#categories li").filter({ hasText: suggestion });
    await expect(rejectedRequest.getByText("Rejected", { exact: true })).toBeVisible();
    await expect(rejectedRequest.getByText("Reason · Describe the category more clearly.")).toBeVisible();
    await expect(page.locator("#offerings li").filter({ hasText: suggestion })).toHaveCount(0);
    await page.getByLabel("New category name").fill(suggestion);
    await page.getByRole("button", { name: "Request new service" }).click();
    await row.getByRole("button", { name: "Accept", exact: true }).click();
    const offering = page.locator("#offerings li").filter({ hasText: suggestion });
    await expect(offering.getByText("Approved", { exact: true })).toBeVisible();
    await expect((await adminQueue(admin, "Service offerings")).getByRole("row").filter({ hasText: suggestion })).toHaveCount(0);
    await offering.getByRole("button", { name: `Disable ${suggestion}` }).click();
    await expect(offering.getByText("Disabled", { exact: true })).toBeVisible();
    await offering.getByRole("button", { name: `Enable ${suggestion}` }).click();
    await expect(offering.getByText("Disabled", { exact: true })).toHaveCount(0);
    await expect(offering.getByText("Approved", { exact: true })).toBeVisible();
  } finally { await admin.close(); }
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page.getByText("10 Workshop Lane, Navrangpura, Ahmedabad, Gujarat", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit address" }).click();
  const editor = page.getByRole("dialog", { name: "Business address and coverage" });
  await expect(editor.getByLabel("Profile address")).toHaveValue("10 Workshop Lane, Navrangpura, Ahmedabad, Gujarat");
  const profilePins = editor.getByRole("list", { name: "Selected PIN codes" });
  await expect(profilePins.getByRole("listitem")).toHaveText(["380001", "380002"]);
  await profilePins.getByRole("button", { name: "Remove PIN code 380001" }).click();
  await editor.getByRole("textbox", { name: "Service PIN codes" }).fill("380003, 380004, 380005, 380006, 380007,");
  const pinBoxes = profilePins.getByRole("listitem");
  await expect(pinBoxes).toHaveCount(6);
  expect(await pinBoxes.evaluateAll(boxes => new Set(boxes.map(box => box.getBoundingClientRect().top)).size)).toBeGreaterThan(1);
  await editor.getByRole("button", { name: "Save profile" }).click();
  await expect(editor.getByText("Profile saved.", { exact: true })).toBeVisible();
  await editor.getByRole("button", { name: "Close" }).click();
  await page.reload();
  await expect(page.getByRole("list", { name: "Service PIN codes" }).getByRole("listitem")).toHaveText(["380002", "380003", "380004", "380005", "380006", "380007"]);
});

test("provider contact changes verify the new email and revoke other sessions", async ({ page, browser }) => {
  test.setTimeout(65_000);
  const email = `contact-${Date.now()}@example.test`;
  const newEmail = `new-${email}`;
  await signUpProvider(page, "Contact Test", email);
  await onboardProvider(page, "15 Contact Road", "Plumbing");
  await page.goto("/provider/services");
  await expect(page).toHaveURL(/\/provider\/profile#offerings$/);
  await expect(page.getByRole("heading", { name: "Personal details" })).toBeVisible();

  await page.getByLabel("Phone number").fill("9876543210");
  await page.getByRole("button", { name: "Save phone number" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Phone number updated." })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Phone number")).toHaveValue("9876543210");

  const bypass = await page.request.post("/api/auth/change-email", { data: { newEmail } });
  expect(bypass.status()).toBe(404);

  const otherDevice = await browser.newContext({ baseURL: "http://127.0.0.1:4177", extraHTTPHeaders: deviceHeaders() });
  try {
    const signIn = (email: string) => otherDevice.request.post("/api/auth/sign-in/email", {
      headers: { "x-home-service-login-role": "provider" },
      data: { email, password },
    });
    expect((await signIn(email)).ok()).toBe(true);

    const mailbox = join(process.env.PLAYWRIGHT_MAILBOX!, encodeURIComponent(newEmail));
    await page.getByLabel("New email").fill(newEmail);
    await page.getByLabel("Current password").fill("incorrect-password");
    await page.getByRole("button", { name: "Send verification link" }).click();
    await expect(page.getByRole("alert")).toContainText(/password/i);
    await expect(readFile(mailbox, "utf8")).rejects.toMatchObject({ code: "ENOENT" });

    await page.getByLabel("Current password").fill(password);
    await page.getByRole("button", { name: "Send verification link" }).click();
    await expect(page.getByRole("status").filter({ hasText: "verification link will arrive" })).toBeVisible();
    const getSession = async (context: APIRequestContext) => (await context.get("/api/auth/get-session")).json();
    expect((await getSession(page.request)).user.email).toBe(email);
    const message = await readFile(mailbox, "utf8");
    const verifyLink = message.match(/^https?:\/\/[^\s]+/m)?.[0];
    expect(verifyLink).toBeTruthy();
    await page.goto(verifyLink!);
    await expect(page.getByText(newEmail, { exact: true })).toBeVisible();
    expect((await getSession(page.request)).user).toMatchObject({ email: newEmail, emailVerified: true });
    expect(await getSession(otherDevice.request)).toBeNull();
    expect((await signIn(email)).ok()).toBe(false);
    expect((await signIn(newEmail)).ok()).toBe(true);
  } finally {
    await otherDevice.close();
  }
});

test("public signup cannot create an admin account", async ({ request }) => {
  const response = await request.post("/api/auth/sign-up/email", { headers: deviceHeaders(), data: {
    name: "Public signup", email: `public-${Date.now()}@example.test`, password, role: "admin",
  } });
  expect(response.ok()).toBe(false);
});


test("the live notification stream requires a session", async ({ request }) => {
  const response = await request.get("/api/updates");
  expect(response.status()).toBe(401);
});
