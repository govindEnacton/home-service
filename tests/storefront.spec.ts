import { expect, test } from "@playwright/test";

test("guests can search services and reuse their saved PIN after a reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home services in Surat" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cleaning essentials" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sofa cleaning" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Refrigerator repair" })).toBeVisible();
  await expect(page.locator('img[src$=".webp"]')).toHaveCount(0);
  await page.getByRole("link", { name: "View Sofa cleaning" }).click();
  await expect(page.getByText("Booking hasn’t opened for sofa cleaning yet.")).toBeVisible();
  await page.getByRole("link", { name: "Browse other services" }).click();

  await page.getByRole("link", { name: "View Tap repair" }).click();
  await expect(page).toHaveURL(/\/services\/tap-repair$/);
  await page.getByRole("button", { name: "Set PIN code" }).click();
  const popup = page.getByRole("dialog", { name: "Service location" });
  await expect(popup).toBeVisible();
  await expect.poll(() => popup.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return Math.max(Math.abs(rect.x + rect.width / 2 - window.innerWidth / 2), Math.abs(rect.y + rect.height / 2 - window.innerHeight / 2));
  })).toBeLessThan(5);
  await popup.getByLabel("PIN code", { exact: true }).fill("400001");
  await popup.getByRole("button", { name: "Save location" }).click();
  await expect(page.getByRole("button", { name: "Change PIN code, current PIN 400001" })).toBeVisible();

  await page.getByRole("link", { name: "Back to services" }).click();
  const search = page.getByRole("searchbox", { name: "Search for a service" });
  await search.fill("tap repair");
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "Results for “tap repair”" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cleaning essentials" })).toHaveCount(0);
  await page.getByRole("link", { name: "View Tap repair" }).click();
  await expect(page.getByText("PIN 400001 is outside the current Surat pilot area.")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Change PIN code, current PIN 400001" })).toBeVisible();
  await expect(page.getByText("PIN 400001 is outside the current Surat pilot area.")).toBeVisible();
});
