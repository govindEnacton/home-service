// Capture sign-in messages at Nodemailer's boundary during browser tests.
import assert from "node:assert/strict";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import nodemailer from "nodemailer";

nodemailer.createTransport = ({ host, port, secure, requireTLS, auth }) => {
  assert.equal(host, "smtp-relay.brevo.com");
  assert.equal(port, 2525);
  assert.equal(secure, false);
  assert.equal(requireTLS, true);
  assert.ok(auth.user === "playwright-smtp-user" && auth.pass === "playwright-smtp-key");

  return {
    async sendMail({ from, to, text }) {
      assert.equal(from, "Home Service <signin@example.test>");
      assert.ok(to.endsWith(".test"));
      if (to.endsWith("@delivery-failure.example.test")) {
        throw Object.assign(new Error("Simulated SMTP rejection"), { code: "EMESSAGE", responseCode: 550 });
      }
      const directory = process.env.PLAYWRIGHT_MAILBOX;
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, encodeURIComponent(to)), text);
    },
  };
};
