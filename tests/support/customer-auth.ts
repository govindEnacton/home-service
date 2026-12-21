import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";

export async function receivedCode(email: string) {
  const path = join(process.env.PLAYWRIGHT_MAILBOX!, encodeURIComponent(email));
  let code: string | undefined;
  await expect.poll(async () => {
    const message = await readFile(path, "utf8").catch(() => "");
    code = message.match(/\b\d{6}\b/)?.[0];
    return code;
  }, { timeout: 12_000 }).toMatch(/^\d{6}$/);
  return code!;
}

export async function requestCode(page: Page, email: string, path: "/login" | "/signup" = "/login") {
  await page.goto(path);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Continue with email" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible({ timeout: 20_000 });
  return receivedCode(email);
}

export async function submitCode(page: Page, code: string) {
  await page.getByLabel("Sign-in code").fill(code);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Home services in Surat" })).toBeVisible({ timeout: 20_000 });
}
