import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { startServicePayment, verifyServicePayment } from "./slot-booking.functions";
import { formatBookingAmount } from "./storefront-catalog";

type Success = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type Checkout = new (options: {
  key: string; order_id: string; amount: number; currency: "INR"; name: string; description: string;
  handler: (result: Success) => void; modal: { ondismiss: () => void };
}) => { open: () => void };

let checkoutScript: Promise<Checkout> | undefined;
function loadCheckout() {
  const browser = window as Window & { Razorpay?: Checkout };
  if (browser.Razorpay) return Promise.resolve(browser.Razorpay);
  checkoutScript ??= new Promise<Checkout>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    const fail = () => {
      script.remove();
      checkoutScript = undefined;
      reject(new Error("Razorpay checkout could not load. Try again."));
    };
    script.onload = () => browser.Razorpay ? resolve(browser.Razorpay) : fail();
    script.onerror = fail;
    document.head.append(script);
  });
  return checkoutScript;
}

export function BookingPaymentButton({ id, amount, packageName }: { id: string; amount: number; packageName: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setReady(true), []);

  async function pay() {
    setBusy(true);
    setMessage("");
    try {
      const Razorpay = await loadCheckout();
      const order = await startServicePayment({ data: { id } });
      const checkout = new Razorpay({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: "INR", name: "Home Service", description: `${packageName} · Test Mode`,
        modal: { ondismiss: () => { setBusy(false); void router.invalidate(); } },
        handler: (result) => {
          void verifyServicePayment({ data: { id, orderId: result.razorpay_order_id, paymentId: result.razorpay_payment_id, signature: result.razorpay_signature } })
            .catch(() => setMessage("Payment is awaiting verification. Use Check payment for the latest status."))
            .finally(() => { setBusy(false); void router.invalidate(); });
        },
      });
      checkout.open();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout could not open. Try again.");
      setBusy(false);
      void router.invalidate();
    }
  }

  return <div className="grid justify-items-start gap-2">
    <Button type="button" disabled={!ready || busy} className="h-11" onClick={() => void pay()}>{busy ? "Checking checkout…" : `Pay ${formatBookingAmount(amount)} in Test Mode`}</Button>
    {message && <Alert><AlertDescription>{message}</AlertDescription></Alert>}
  </div>;
}
