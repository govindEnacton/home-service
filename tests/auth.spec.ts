import { receivedCode, requestCode, submitCode } from "./support/customer-auth";
import { randomInt, randomUUID } from "node:crypto";
import postgres from "postgres";
import { expect, test } from "@playwright/test";
import { authRoutes } from "../lib/auth-routes";

const password = "a-long-test-password";

test.beforeEach(async ({ context }) => {
  // The isolated test server would otherwise count every browser as localhost.
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });
});

test("providers sign in through their own page", async ({ page, request }) => {
  test.setTimeout(60_000);
  const { login, signup } = authRoutes.provider;
  const otherLogin = authRoutes.admin.login;
  const email = `signin-provider-${Date.now()}@example.test`;
  const registration = await request.post("/api/auth/sign-up/email", {
    data: { name: "Test account", email, password, role: "provider" },
  });
  expect(registration.ok()).toBe(true);

  for (const path of [otherLogin, login]) {
    await page.goto(path);
    await expect(page.getByRole("radio")).toHaveCount(0);
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();

    if (path === otherLogin) {
      await expect(page.getByRole("alert")).toContainText(`Use ${login} to sign in`);
      await page.goto("/dashboard");
      await expect(page).toHaveURL(/\/login$/);
    } else {
      await expect(page).toHaveURL(/\/provider\/overview$/);
      await expect(page.getByRole("heading", { name: "What’s your contact number?" })).toBeVisible();
    }
  }

  await page.goBack();
  await expect(page).toHaveURL(/\/provider\/overview$/);

  for (const path of Object.values(authRoutes).flatMap((routes) => Object.values(routes))) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/provider\/overview$/);
  }

  await page.getByRole("dialog", { name: "Provider setup" }).getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(new RegExp(`${login}$`));
  const signupLink = page.getByRole("link", { name: "Create an account" });
  await expect(signupLink).toHaveAttribute("href", signup);
  await signupLink.click();
  await expect(page).toHaveURL(new RegExp(`${signup}$`));
  await expect(page.getByRole("heading", { name: `Create a provider account` })).toBeVisible();

  const requestHash = `request-${randomUUID()}`;
  await page.goto(`/provider/requests#${requestHash}`);
  await expect(page).toHaveURL(/\/provider\/login\?next=requests/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/provider/requests#${requestHash}$`));
  await page.goto(`/dashboard?view=requests#${requestHash}`);
  await expect(page).toHaveURL(new RegExp(`/provider/requests#${requestHash}$`));
});

test("one email-code screen creates a customer and returns them to the same account", async ({ page, request }) => {
  test.setTimeout(60_000);
  const email = `customer-${randomUUID()}@example.test`;
  await page.goto("/signup");
  await expect(page).toHaveURL(/\/signup$/);
  await expect(page.getByRole("heading", { name: "Continue to Home Service", exact: true })).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveCount(0);
  const code = await requestCode(page, email, "/signup");
  await page.getByLabel("Sign-in code").fill(code === "000000" ? "111111" : "000000");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("code didn’t match");
  await submitCode(page, code);
  const signedIn = await page.request.get("/api/auth/get-session");
  const first = (await signedIn.json()).user;
  expect(first).toMatchObject({ role: "customer", email, emailVerified: true });

  const reused = await request.post("/api/auth/sign-in/email-otp", { data: { email, otp: code } });
  expect(reused.ok()).toBe(false);
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Home services in Surat" })).toBeVisible();
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Continue to Home Service", exact: true })).toBeVisible();
  await submitCode(page, await requestCode(page, email));
  const returned = await page.request.get("/api/auth/get-session");
  expect((await returned.json()).user.id).toBe(first.id);
});

test("customers can change the profile email after verifying both addresses", async ({ page, browser, baseURL }, testInfo) => {
  test.setTimeout(60_000);
  const email = `profile-${randomUUID()}@example.test`;
  const newEmail = `new-${email}`;
  await page.setViewportSize({ width: 390, height: 844 });
  await submitCode(page, await requestCode(page, email));
  const session = async () => (await page.request.get("/api/auth/get-session")).json();
  const accountId = (await session()).user.id;
  await page.goto("/profile");
  await expect(page.getByText(email, { exact: true })).toBeVisible();

  const otherDevice = await browser.newContext({ baseURL, extraHTTPHeaders: { "x-forwarded-for": "10.34.65.20" } });
  try {
    const otherPage = await otherDevice.newPage();
    await submitCode(otherPage, await requestCode(otherPage, email));
    const wrongAddress = await page.request.post("/api/auth/email-otp/send-verification-otp", { data: { email: newEmail, type: "email-verification" } });
    expect(wrongAddress.status()).toBe(403);

    await page.getByRole("button", { name: "Change email", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Change sign-in email" });
    await dialog.getByLabel("New email").fill(newEmail);
    await dialog.getByRole("button", { name: "Send code", exact: true }).click();
    await expect(dialog.getByLabel("Current email code")).toBeFocused();
    const currentCode = await receivedCode(email);
    await dialog.getByLabel("Current email code").fill(currentCode === "000000" ? "111111" : "000000");
    await dialog.getByRole("button", { name: "Verify current email" }).click();
    await expect(dialog.getByRole("alert")).toContainText("That code didn’t match");
    await dialog.getByLabel("Current email code").fill(currentCode);
    await dialog.getByRole("button", { name: "Verify current email" }).click();
    await expect(dialog.getByLabel("New email code")).toBeFocused();
    expect((await session()).user.email).toBe(email);
    await dialog.screenshot({ path: testInfo.outputPath("customer-email-change-mobile.png") });

    await dialog.getByLabel("New email code").fill(await receivedCode(newEmail));
    await dialog.getByRole("button", { name: "Confirm new email" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Email updated." })).toBeVisible();
    await expect(page.getByText(newEmail, { exact: true })).toBeVisible();
    expect((await session()).user).toMatchObject({ id: accountId, email: newEmail, emailVerified: true });
    expect(await (await otherDevice.request.get("/api/auth/get-session")).json()).toBeNull();
    await page.reload();
    await expect(page.getByText(newEmail, { exact: true })).toBeVisible();
    await submitCode(otherPage, await requestCode(otherPage, newEmail));
    const signedBackIn = await otherDevice.request.get("/api/auth/get-session");
    expect((await signedBackIn.json()).user).toMatchObject({ id: accountId, email: newEmail });
  } finally {
    await otherDevice.close();
  }
});

test("resend shows a countdown, becomes available, and starts another wait after sending", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await requestCode(page, `resend-${randomUUID()}@example.test`);

  const waiting = page.getByRole("button", { name: /Resend code in/ });
  const progress = waiting.locator('[aria-hidden="true"]');
  await expect(waiting).toBeDisabled();
  await expect(waiting).toHaveText(/Resend code in 0:(29|30)/);
  await expect(progress).toHaveCSS("animation-name", "resend-code-fill");
  await expect(page.getByRole("button", { name: "Change email" })).toBeEnabled();
  await expect(page.getByLabel("Sign-in code")).toBeEditable();
  await page.screenshot({ path: testInfo.outputPath("resend-countdown-mobile.png") });

  await page.clock.fastForward(15_000);
  await expect(waiting).toHaveText(/Resend code in 0:1[0-5]/);
  await expect(waiting).toBeDisabled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(progress).toBeHidden();
  await expect(waiting).toBeVisible();
  await page.clock.fastForward(15_000);

  const resend = page.getByRole("button", { name: "Resend code", exact: true });
  await expect(resend).toBeEnabled();
  await expect(page.getByText("Resend code is available.")).toBeAttached();

  let completeSend = () => {};
  const sendPending = new Promise<void>(resolve => { completeSend = resolve; });
  await page.route("**/api/auth/email-otp/send-verification-otp", async route => {
    await sendPending;
    await route.continue();
  });
  await page.getByLabel("Sign-in code").fill("123456");
  try {
    await resend.click();
    await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  } finally {
    completeSend();
  }
  await expect(page.getByText("New code sent. Check your inbox.")).toBeVisible();
  await expect(page.getByLabel("Sign-in code")).toHaveValue("");
  await expect(waiting).toBeDisabled();
  await expect(waiting).toHaveText(/Resend code in 0:(29|30)/);
});

test("Google sign-in starts the OAuth redirect from the customer screen", async ({ page }) => {
  await page.goto("/login");
  await page.route("https://accounts.google.com/**", (route) => route.fulfill({ status: 200, body: "Google test redirect" }));
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await page.waitForURL((url) => url.hostname === "accounts.google.com");
  const google = new URL(page.url());
  expect(google.searchParams.get("client_id")).toBe("playwright-google-client");
  expect(google.searchParams.get("redirect_uri")).toBe("http://127.0.0.1:4177/api/auth/callback/google");
  expect(google.searchParams.get("state")).toBeTruthy();
});

test("customer codes cannot change a provider's account or credential", async ({ request, baseURL }) => {
  const email = `provider-${randomUUID()}@example.test`;
  const registered = await request.post("/api/auth/sign-up/email", {
    data: { name: "Test provider", email, password, role: "provider" },
  });
  expect(registered.ok()).toBe(true);
  const headers = { Origin: baseURL! };
  const sent = await request.post("/api/auth/email-otp/send-verification-otp", { data: { email, type: "sign-in" }, headers });
  expect(sent.ok()).toBe(true);
  const attempted = await request.post("/api/auth/sign-in/email-otp", { data: { email, otp: "000000" }, headers });
  expect(attempted.ok()).toBe(false);
  const provider = await request.post("/api/auth/sign-in/email", {
    headers: { ...headers, "x-home-service-login-role": "provider" }, data: { email, password },
  });
  expect(provider.ok()).toBe(true);
  expect((await provider.json()).user).toMatchObject({ role: "provider", emailVerified: false });
});

test("an existing customer keeps their profile when they switch from password to email code", async ({ page, request }) => {
  test.setTimeout(60_000);
  const email = `legacy-${randomUUID()}@example.test`;
  const database = postgres(process.env.TEST_DATABASE_URL!);
  try {
    const [legacy] = await database`insert into "user" (name, email, phone)
      values ('Existing customer', ${email}, '9876543210') returning id`;
    await database`insert into customer_profile (user_id, address) values (${legacy.id}, '10 Existing Lane')`;
    await database`insert into account (user_id, account_id, provider_id, password, updated_at)
      values (${legacy.id}, ${legacy.id}, 'credential', 'old-test-credential', now())`;

    await submitCode(page, await requestCode(page, email));
    const current = await page.request.get("/api/auth/get-session");
    expect((await current.json()).user).toMatchObject({ id: legacy.id, name: "Existing customer", emailVerified: true });
    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: "Profile", exact: true }).click();
    await expect(page.getByLabel("Profile address")).toHaveValue("10 Existing Lane");
    await expect(page.getByLabel("Phone number")).toHaveValue("9876543210");
    await expect(database`select id from account where user_id = ${legacy.id} and provider_id = 'credential'`).resolves.toHaveLength(0);
  } finally {
    await database.end();
  }
});

test("a delivery error keeps customers on the email step", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("customer@delivery-failure.example.test");
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("alert")).toContainText("Couldn’t request a code");
  await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
});
