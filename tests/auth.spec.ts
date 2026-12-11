import { expect, test } from "@playwright/test";
import { authRoutes } from "../lib/auth-routes";

const password = "a-long-test-password";

for (const role of ["customer", "provider"] as const) {
  test(`${role} accounts sign in through their own page`, async ({ page, request }) => {
    test.setTimeout(60_000);
    const { login, signup } = authRoutes[role];
    const otherLogin = authRoutes[role === "customer" ? "provider" : "customer"].login;
    const email = `signin-${role}-${Date.now()}@example.test`;
    const registration = await request.post("/api/auth/sign-up/email", {
      data: { name: "Test account", email, password, role },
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
        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(page.getByRole("heading", { name: role === "customer" ? "Find home services" : "Provider dashboard" })).toBeVisible();
      }
    }

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(new RegExp(`${login}$`));
    await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", signup);
  });
}
