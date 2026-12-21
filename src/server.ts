import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { expireRequestsAndHolds } from "./workflow.server";
import { reconcileBookingPayments } from "./booking-payment.server";

let expiryTimer: ReturnType<typeof setInterval> | undefined;
let checking = false;
let reconciling = false;

async function checkPayments() {
  if (reconciling) return;
  reconciling = true;
  try { await reconcileBookingPayments(); }
  catch { console.warn("Could not scan booking payments. The next check will retry."); }
  finally { reconciling = false; }
}

async function checkExpiry() {
  if (checking) return;
  checking = true;
  try {
    await expireRequestsAndHolds();
  } catch {
    console.error("Could not process request and slot expiries. The next check will retry.");
  } finally {
    checking = false;
  }
}

export default createServerEntry({
  fetch(request, options) {
    if (!expiryTimer) {
      expiryTimer = setInterval(() => void checkExpiry(), 5_000);
      expiryTimer.unref();
      setInterval(() => void checkPayments(), 30_000).unref();
      void checkExpiry();
    }
    return handler.fetch(request, options);
  },
});
