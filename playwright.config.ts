import { defineConfig } from "@playwright/test";

const databaseURL = process.env.TEST_DATABASE_URL;
if (!databaseURL || databaseURL === process.env.DATABASE_URL) {
  throw new Error("Set TEST_DATABASE_URL to a PostgreSQL database reserved for tests.");
}
const baseURL = "http://127.0.0.1:4177";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, actionTimeout: 10_000, trace: "retain-on-failure" },
  webServer: {
    command: "bun run db:migrate && bun run dev --host 127.0.0.1 --port 4177 --strictPort --bypass-lock",
    url: `${baseURL}/login`,
    env: { DATABASE_URL: databaseURL, BETTER_AUTH_URL: baseURL, BETTER_AUTH_SECRET: "playwright-isolated-test-secret-32-characters" },
  },
});
