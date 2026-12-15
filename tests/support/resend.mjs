// Capture synthetic email messages from the Playwright server at Resend's API boundary.
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  if (input !== "https://api.resend.com/emails") return originalFetch(input, options);
  if (options.headers.Authorization !== "Bearer playwright-resend-key") {
    return Response.json({ message: "Invalid test credential" }, { status: 401 });
  }
  const { to: [recipient], text } = JSON.parse(options.body);
  if (recipient.endsWith("@delivery-failure.example.test")) {
    return Response.json({ message: "Simulated unavailable delivery" }, { status: 503 });
  }
  const directory = process.env.PLAYWRIGHT_MAILBOX;
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, encodeURIComponent(recipient)), text);
  return Response.json({ id: "test-email-id" });
};
