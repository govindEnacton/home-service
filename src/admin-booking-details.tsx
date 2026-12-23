import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { BookingDetails } from "./admin-workspace.server";
import { AdminEmpty, AdminStatus } from "./admin-ui";
import { formatTime } from "./request-list";
import { formatBookingAmount } from "./storefront-catalog";

export function AdminBookingDetails({ booking, view }: { booking: BookingDetails | null; view: "booking" | "payment" }) {
  if (!booking) return <AdminEmpty title="Record unavailable" description="Choose another record from the list." />;

  const events = [
    [booking.kind === "package" ? "Provider accepted" : "Provider responded", booking.acceptedAt],
    ["Visit confirmed", booking.confirmedAt],
    ["Service started", booking.startedAt],
    ["Service ended", booking.endedAt],
    ["Booking closed", booking.closedAt],
    ["Slot released", booking.releasedAt],
  ] as const;
  const dates = events.filter(event => event[1] !== null);
  const fields = [
    ["Booking reference", booking.id],
    ["Customer", booking.customer],
    ["Provider", booking.provider ?? "Awaiting assignment"],
    ["Service address", booking.address],
    ["PIN code", booking.pin],
    ["Visit starts", booking.visitAt && formatTime(booking.visitAt)],
    ["Visit ends", booking.endsAt && formatTime(booking.endsAt)],
    ["Response deadline", booking.responseDeadline && formatTime(booking.responseDeadline)],
    ["Slot held until", booking.holdUntil && formatTime(booking.holdUntil)],
    ["Reason closed", booking.reason],
  ];
  const paymentFields = [
    ["Test amount", booking.amount === null ? null : formatBookingAmount(booking.amount)],
    ["Razorpay order", booking.orderId],
    ["Razorpay payment", booking.paymentId],
    ["Razorpay refund", booking.refundId],
  ];
  return <>
    <div className="flex flex-wrap gap-2">
      <AdminStatus value={booking.status} kind="booking" />
      {booking.payment && <AdminStatus value={booking.payment} kind="payment" />}
    </div>
    {view === "booking" && <>
      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
        {fields.map(([label, value]) => value && <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt><dd className="wrap-anywhere">{value}</dd>
        </div>)}
      </dl>
      <section className="grid gap-3 border-t pt-4" aria-label="Booking activity">
        <h3 className="text-sm font-semibold">Booking activity</h3>
        {dates.length ? <ol className="grid gap-2 border-l pl-3 text-sm">
          {dates.map(([label, at]) => at && <li key={label}><p>{label}</p><p className="text-muted-foreground">{formatTime(at)}</p></li>)}
        </ol> : <p className="text-sm text-muted-foreground">Booking milestones will appear here as they happen.</p>}
      </section>
    </>}
    {view === "payment" && <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
      {[["Customer", booking.customer], ...paymentFields].map(([label, value]) => <div key={label} className="contents">
        <dt className="text-muted-foreground">{label}</dt><dd className="wrap-anywhere">{value || "—"}</dd>
      </div>)}
    </dl>}
    {view === "payment" ? <Button variant="outline" asChild className="w-fit"><Link to="/admin/bookings" search={{ booking: booking.id }}>View booking</Link></Button>
      : booking.payment && <Button variant="outline" asChild className="w-fit"><Link to="/admin/payments" search={{ booking: booking.id }}>View payment</Link></Button>}
  </>;
}
