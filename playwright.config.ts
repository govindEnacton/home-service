import { join } from "node:path";
import { defineConfig } from "@playwright/test";

const databaseURL = process.env.TEST_DATABASE_URL;
if (!databaseURL || databaseURL === process.env.DATABASE_URL) {
  throw new Error("Set TEST_DATABASE_URL to a PostgreSQL database reserved for tests.");
}
process.env.PLAYWRIGHT_MAILBOX ??= join(process.cwd(), "test-results", "mailbox");
const baseURL = "http://127.0.0.1:4177";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, actionTimeout: 10_000, trace: "retain-on-failure" },
  webServer: {
    command: "bun run db:migrate && bun run dev --host 127.0.0.1 --port 4177 --strictPort --bypass-lock",
    url: `${baseURL}/login`,
    env: {
      DATABASE_URL: databaseURL,
      BETTER_AUTH_URL: baseURL,
      BETTER_AUTH_SECRET: "playwright-isolated-test-secret-32-characters",
      AUTH_FROM_EMAIL: "Home Service <signin@example.test>",
      BREVO_SMTP_USER: "playwright-smtp-user",
      BREVO_SMTP_KEY: "playwright-smtp-key",
      BREVO_SMTP_PORT: "2525",
      GOOGLE_CLIENT_ID: "playwright-google-client",
      GOOGLE_CLIENT_SECRET: "playwright-google-secret",
      RAZORPAY_KEY_ID: "rzp_test_playwright",
      RAZORPAY_KEY_SECRET: "playwright-razorpay-secret",
      RAZORPAY_BOOKING_WEBHOOK_SECRET: "playwright-razorpay-webhook-secret",
      NODE_OPTIONS: `--import=${new URL("./tests/support/smtp.mjs", import.meta.url).href} --import=${new URL("./tests/support/razorpay.mjs", import.meta.url).href}`,
    },
  },
});
