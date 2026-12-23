import { execFileSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

export async function signInAdmin(page: Page, request: APIRequestContext) {
  const email = "workspace-admin@example.test";
  const password = "a-long-test-password";
  const headers = { "x-forwarded-for": `10.10.${randomInt(256)}.${randomInt(256)}` };
  await page.setExtraHTTPHeaders(headers);
  await request.post("/api/auth/sign-up/email", { headers, data: { name: "Test Admin", email, password, role: "provider" }, timeout: 20_000 });
  execFileSync("bun", ["scripts/provision-admin.ts", email], {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
    timeout: 15_000,
  });
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/?$/);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible({ timeout: 15_000 });
}
