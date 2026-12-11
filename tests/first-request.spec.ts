import { execFileSync } from "node:child_process";
import postgres from "postgres";
import { expect, test, type APIRequestContext, type Page, type Route } from "@playwright/test";

const password = "a-long-test-password";
const postalCode = "380001";

test.use({ timezoneId: "Asia/Kolkata" });

function futureSlot(day: number, hour: string) {
  const tomorrow = new Date(Date.now() + day * 86_400_000).toISOString().slice(0, 10);
  return `${tomorrow}T${hour}`;
}

async function signUp(page: Page, name: string, email: string, role: "Customer" | "Provider") {
  await page.goto(role === "Provider" ? "/provider/signup" : "/signup");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

async function setProfile(page: Page, address: string, provider = false) {
  await page.getByLabel("Profile address").fill(address);
  await page.getByLabel("Phone number").fill("9999900000");
  if (provider) await page.getByLabel("Service postal codes").fill(postalCode);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Profile saved." })).toBeVisible();
}

async function signInAdmin(page: Page, request: APIRequestContext) {
  const email = "workspace-admin@example.test";
  await request.post("/api/auth/sign-up/email", { data: { name: "Test Admin", email, password, role: "customer" } });
  execFileSync("bun", ["run", "db:admin", email], {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  });
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Provider approvals" })).toBeVisible({ timeout: 15_000 });
}

test("a customer and provider book, start, and complete a visit with live updates", async ({ browser, request }) => {
  test.setTimeout(180_000);
  const suffix = Date.now();
  const providerName = `Plumber ${suffix}`;
  const privateAddress = "14 Test Lane";
  const description = `Leaking kitchen tap ${suffix}`;
  const providerContext = await browser.newContext();
  const provider = await providerContext.newPage();
  const customer = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const admin = await browser.newPage();
  await signUp(provider, providerName, `provider-${suffix}@example.test`, "Provider");
  await setProfile(provider, "25 Private Provider Road", true);
  await provider.getByLabel("Service", { exact: true }).selectOption({ label: "Plumbing" });
  await provider.getByRole("button", { name: "Submit offering" }).click();
  await expect(provider.locator("#offerings").getByText("Pending", { exact: true })).toBeVisible();
  for (const day of [1, 2]) {
    await provider.getByLabel("Slot start").fill(futureSlot(day, "14:00"));
    await provider.getByLabel("Slot end").fill(futureSlot(day, "16:00"));
    await provider.getByRole("button", { name: "Add slot" }).click();
    await expect(provider.locator("#availability li")).toHaveCount(day);
  }

  await signUp(customer, "Test Customer", `customer-${suffix}@example.test`, "Customer");
  await expect(customer.getByRole("link", { name: "Set up your profile" })).toBeVisible();
  await setProfile(customer, privateAddress);
  await expect(customer.getByRole("link", { name: "Set up your profile" })).toHaveCount(0);
  await customer.getByLabel("Service", { exact: true }).selectOption({ label: "Plumbing" });
  await customer.getByLabel("Job postal code").fill(postalCode);
  await customer.getByRole("button", { name: "Find providers" }).click();
  await expect(customer).toHaveURL(/postalCode=(?:%22)?380001(?:%22)?/);
  await expect(customer.getByText(providerName, { exact: true })).toHaveCount(0);

  await signInAdmin(admin, request);
  await admin.locator("#profiles li").filter({ hasText: providerName }).getByRole("button", { name: "Approve profile" }).click();
  await expect(admin.locator("#profiles").getByText(providerName, { exact: true })).toHaveCount(0);
  await admin.locator("#offerings li").filter({ hasText: providerName }).getByRole("button", { name: "Approve offering" }).click();
  await expect(admin.locator("#offerings").getByText(`Plumbing · ${providerName}`, { exact: true })).toHaveCount(0);

  await customer.reload();
  const match = customer.locator("#discovery li").filter({ hasText: providerName });
  await expect(match).toBeVisible();
  await expect(match.getByText("25 Private Provider Road")).toHaveCount(0);
  await match.getByRole("button", { name: "Request service" }).click();
  await expect(customer.getByLabel("Job address")).toHaveValue(privateAddress);
  await customer.getByLabel("Work description").fill(description);
  await customer.getByRole("button", { name: "Send request" }).click();
  await expect(customer.locator("#requests li").filter({ hasText: description }).getByText("Pending", { exact: true })).toBeVisible();

  const incoming = provider.locator("#requests li").filter({ hasText: description });
  await expect(incoming.getByText("Pending", { exact: true })).toBeVisible();
  await expect(incoming.getByText(postalCode, { exact: true })).toBeVisible();
  expect(await provider.content()).not.toContain(privateAddress);
  const outgoing = customer.locator("#requests li").filter({ hasText: description });
  await incoming.getByLabel("Visit slot").selectOption({ index: 1 });
  await incoming.getByRole("button", { name: "Accept and propose" }).click();
  await expect(outgoing.getByText("Proposed visit", { exact: true })).toBeVisible();
  await expect(incoming.getByText(privateAddress, { exact: false })).toBeVisible();
  await expect(outgoing.getByText("Provider phone", { exact: true })).toBeVisible();
  await outgoing.getByRole("button", { name: "Request a different time" }).click();
  await expect(incoming.getByText("Waiting for a new visit time.", { exact: true })).toBeVisible();
  await incoming.getByLabel("Visit slot").selectOption({ index: 2 });
  await incoming.getByRole("button", { name: "Propose another time" }).click();
  await outgoing.getByRole("button", { name: "Confirm visit" }).click();
  await expect(incoming.getByText("Confirmed visit", { exact: true })).toBeVisible();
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
  await expect(customer.locator("#inbox").getByText("Your visit was marked completed.")).toBeVisible();
  await customer.locator("#inbox").getByRole("button", { name: "Mark all as read" }).click();
  await expect(customer.locator("#inbox").getByText("Unread", { exact: true })).toHaveCount(0);

  const categoryName = `Appliance repair ${suffix}`;
  await provider.getByLabel("New category name").fill(categoryName);
  await provider.getByRole("button", { name: "Suggest category" }).click();
  const suggestion = admin.locator("#categories li").filter({ hasText: categoryName });
  await suggestion.getByRole("button", { name: "Approve category" }).click();
  await expect(provider.locator("#categories").getByText("Approved", { exact: true })).toBeVisible();

  const sendAnother = async (details: string) => {
    await match.getByRole("button", { name: "Request service" }).click();
    await customer.getByLabel("Work description").fill(details);
    await customer.getByRole("button", { name: "Send request" }).click();
    const row = provider.locator("#requests li").filter({ hasText: details });
    await expect(row.getByText("Pending", { exact: true })).toBeVisible();
    return row;
  };
  const expiryDetails = `Unanswered work ${suffix}`;
  await sendAnother(expiryDetails);
  const database = postgres(process.env.TEST_DATABASE_URL!);
  try {
    await database`update service_request set response_deadline = now() - interval '1 minute' where description = ${expiryDetails}`;
    const expired = customer.locator("#requests li").filter({ hasText: expiryDetails });
    await expect(expired.getByText("Expired", { exact: true })).toBeVisible({ timeout: 12_000 });
    await expired.getByRole("button", { name: "Choose another provider" }).click();
    await match.getByRole("button", { name: "Request service" }).click();
    await expect(customer.getByLabel("Work description")).toHaveValue(expiryDetails);
    await customer.getByRole("button", { name: "Cancel", exact: true }).click();

    const firstDetails = `Competing request A ${suffix}`;
    const secondDetails = `Competing request B ${suffix}`;
    const first = await sendAnother(firstDetails);
    await sendAnother(secondDetails);
    const peer = await providerContext.newPage();
    await peer.goto("/dashboard");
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
    await Promise.all([first.getByRole("button", { name: "Accept and propose" }).click(), second.getByRole("button", { name: "Accept and propose" }).click()]);
    const competing = provider.locator("#requests li").filter({ hasText: new RegExp(`Competing request [AB] ${suffix}`) });
    await expect(competing.getByText("Proposed visit", { exact: true })).toHaveCount(1);
    await expect(competing.getByText("Pending", { exact: true })).toHaveCount(1);
    await providerContext.unroute("**/_serverFn/**", holdForOtherSubmission);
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
    await expect(provider.locator("#availability").getByText("Reserved", { exact: true })).toHaveCount(2);

    const pendingDetails = `Cancelled before response ${suffix}`;
    const pendingProvider = await sendAnother(pendingDetails);
    const pendingCustomer = customer.locator("#requests li").filter({ hasText: pendingDetails });
    await pendingCustomer.getByRole("button", { name: "Cancel request" }).click();
    await pendingCustomer.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(pendingProvider.getByText("Cancelled", { exact: true })).toBeVisible();
    expect(await pendingProvider.textContent()).not.toContain(privateAddress);

    await provider.getByRole("button", { name: "Remove Plumbing offering" }).click();
    await expect(provider.locator("#offerings li").getByText("Plumbing", { exact: true })).toHaveCount(0);
    await customer.reload();
    await expect(match).toHaveCount(0);

  } finally {
    await database.end();
  }
  await expect(provider.getByRole("button", { name: "Save profile" })).toBeEnabled();
  await provider.screenshot({ path: test.info().outputPath("provider-desktop.png"), fullPage: true, caret: "initial" });
  await expect(customer.locator("#requests li").filter({ hasText: description })).toBeVisible();
  expect(await customer.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect(await customer.locator("#inbox li a").evaluateAll((links) => links.every((link) => link.scrollWidth <= link.clientWidth))).toBe(true);
  await customer.screenshot({ path: test.info().outputPath("customer-mobile.png"), fullPage: true, caret: "initial" });
});

test("an open admin dashboard receives submissions and providers can resubmit rejected reviews", async ({ browser, request }) => {
  test.setTimeout(60_000);
  const provider = await browser.newPage();
  const admin = await browser.newPage();
  const id = Date.now();
  const name = `Provider review ${id}`;
  await signInAdmin(admin, request);
  await signUp(provider, name, `review-${id}@example.test`, "Provider");
  await setProfile(provider, "1 Original Provider Road", true);

  const profile = admin.locator("#profiles li").filter({ hasText: name });
  await expect(profile).toBeVisible();
  await profile.getByLabel("Reason for rejection").fill("Update the address to your current office.");
  await profile.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(provider.getByText("Update the address to your current office.")).toBeVisible();
  await setProfile(provider, "2 Updated Provider Road", true);
  await expect(profile.getByText("2 Updated Provider Road")).toBeVisible();
  await profile.getByRole("button", { name: "Approve profile" }).click();

  const submitOffering = async () => {
    await provider.locator("#offerings").getByLabel("Service", { exact: true }).selectOption({ label: "Cleaning" });
    await provider.getByRole("button", { name: "Submit offering" }).click();
  };
  await submitOffering();
  const offering = admin.locator("#offerings li").filter({ hasText: `Cleaning · ${name}` });
  await expect(offering).toBeVisible();
  await offering.getByLabel("Reason for rejection").fill("Check the service details before resubmitting.");
  await offering.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(provider.getByText("Check the service details before resubmitting.")).toBeVisible();
  await submitOffering();
  await offering.getByRole("button", { name: "Approve offering" }).click();
  await expect(provider.locator("#offerings li").filter({ hasText: "Cleaning" }).getByText("Approved", { exact: true })).toBeVisible();
});

test("public signup cannot create an admin account", async ({ request }) => {
  const response = await request.post("/api/auth/sign-up/email", { data: {
    name: "Public signup", email: `public-${Date.now()}@example.test`, password, role: "admin",
  } });
  expect(response.ok()).toBe(false);
});


test("the live notification stream requires a session", async ({ request }) => {
  const response = await request.get("/api/updates");
  expect(response.status()).toBe(401);
});
