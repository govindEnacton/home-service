import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, Check, Droplet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "../../action-form";
import { useWorkspaceUpdates } from "../../dashboard-common";
import { DashboardError, DashboardPending } from "../../dashboard-state";
import { formatTime } from "../../request-list";
import { cancelServiceBooking, checkServicePayment, getServiceBooking, rateServiceBooking } from "../../slot-booking.functions";
import { BookingPaymentButton } from "../../booking-payment-button";
import { formatBookingAmount } from "../../storefront-catalog";
import { nonRefundableBooking, slotBookingLabels } from "../../slot-booking-status";
import "../../storefront.css";

export const Route = createFileRoute("/book/$id")({
  loader: async ({ params }) => {
    if (!z.uuid().safeParse(params.id).success) throw notFound();
    const result = await getServiceBooking({ data: { id: params.id } });
    if (result.requiresSignIn) throw redirect({ to: "/login" });
    if (!result.booking) throw notFound();
    return result.booking;
  },
  headers: () => ({ "Cache-Control": "private, no-store" }),
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
  component: BookingStatus,
});

function BookingStatus() {
  useWorkspaceUpdates();
  const booking = Route.useLoaderData();
  const { status } = booking;
  const canCancel = status === "searching" || status === "awaiting_payment";
  const canPay = status === "awaiting_payment" && booking.checkoutAvailable && booking.paymentStatus !== "review";
  const activeStep = status === "completed" ? 3 : status === "in_progress" ? 2 : status === "confirmed" ? Number(booking.codeRequested) : -1;
  const next = {
    searching: ["Waiting for a provider", `We’re waiting for a provider to accept by ${formatTime(booking.responseDeadline)}.`],
    awaiting_payment: ["Next · Pay to confirm", booking.holdUntil ? `${booking.provider} accepted. Your slot is held until ${formatTime(booking.holdUntil)}.` : "Pay to confirm your visit."],
    unmatched: ["Next · Choose a new time", "Try another slot to reach more providers."],
    hold_expired: ["Your slot was released", "Choose another time if you still need the service."],
    cancelled: ["Booking cancelled", "Your provider will no longer visit for this booking."],
    confirmed: ["Next · Provider arrival", booking.codeAvailable
      ? "Check your email for the arrival code. Share it with your provider once they arrive."
      : "When your provider arrives, they’ll request an arrival code by email. Share it once they’re at your door."],
    in_progress: ["Next · Confirm service completion", booking.codeAvailable
      ? "Check your email for the completion code. Share it only when you’re satisfied the work is complete."
      : "Once the work is complete, your provider will request a separate completion code by email."],
    completed: ["Service complete", booking.endedAt ? `Completion verified at ${formatTime(booking.endedAt)}.` : "Your visit is finished."],
  }[status];
  const tone = status === "cancelled" ? "negative" : status === "awaiting_payment" ? "warning"
    : status === "confirmed" || status === "completed" ? "success" : "secondary";

  return <main className="storefront mx-auto grid max-w-2xl gap-5 px-4 py-8 sm:px-5 sm:py-12">
    <Button asChild variant="ghost" className="h-11 justify-self-start"><Link to="/bookings"
      search={{ status: status === "completed" ? "completed" : status === "cancelled" || status === "unmatched" || status === "hold_expired" ? "cancelled" : undefined }}><ArrowLeft aria-hidden="true" /> My bookings</Link></Button>
    <Card className="gap-5 rounded-3xl border-[#e4ddec] bg-card shadow-[0_10px_24px_#3a1e5411] dark:border-border">
      <CardHeader className="px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f0eaf9] text-[#54427b] sm:size-12 dark:bg-[#302642] dark:text-[#d9c9fa]"><Droplet className="size-6" aria-hidden="true" /></span>
            <div><h1 className="text-xl leading-tight font-extrabold tracking-tight sm:text-2xl">{booking.packageName}</h1>
              <time dateTime={booking.startsAt.toISOString()} className="text-xs text-muted-foreground sm:text-sm">{formatTime(booking.startsAt)}</time></div>
          </div>
          <Badge variant={tone} className="h-auto px-2.5 py-1 font-semibold" role="status">{slotBookingLabels[status]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 px-4 sm:px-6">
        <section aria-labelledby="booking-progress-heading">
          <h2 id="booking-progress-heading" className="sr-only">Booking progress</h2>
          <ol className="booking-checkpoints" aria-labelledby="booking-progress-heading" role="list">
            {["Confirmed", "Arrival", "In service", "Completed"].map((label, index) => {
              const done = index < activeStep || (status === "completed" && index === 3) || (status === "cancelled" && Boolean(booking.confirmedAt) && index === 0);
              return <li key={label} data-state={done ? "done" : index === activeStep ? "current" : "pending"}
                aria-current={index === activeStep ? "step" : undefined}>
                <span className="booking-checkpoint" aria-hidden="true">{done || (index === 0 && activeStep === 0) ? <Check size={15} /> : index + 1}</span>
                <span>{label}{done && index !== activeStep && <span className="sr-only"> (done)</span>}</span>
              </li>;
            })}
          </ol>
        </section>
        <div role="status" className="grid gap-1 rounded-xl bg-[#f7f3fb] p-3 text-sm text-[#514563] sm:p-4 dark:bg-[#292235] dark:text-[#d8cce8]">
          <p className="font-semibold text-foreground">{next[0]}</p>
          <p>{next[1]}</p>
          {booking.paymentStatus === "refund_pending" && <p>A full refund of {formatBookingAmount(booking.paymentAmount)} is pending.</p>}
          {booking.paymentStatus === "refunded" && <p>The full test payment was refunded.</p>}
          {booking.paymentStatus === "review" && <p>This payment needs review. Check with Home Service before making another payment.</p>}
          {status === "awaiting_payment" && !booking.checkoutAvailable && <p>Test checkout is temporarily unavailable.</p>}
        </div>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm sm:gap-x-5">
          {booking.provider && <><dt className="text-muted-foreground">Provider</dt><dd className="wrap-anywhere">{booking.provider}</dd></>}
          {booking.confirmedAt && <><dt className="text-muted-foreground">Visit address</dt><dd className="wrap-anywhere">{booking.address}</dd></>}
          <dt className="text-muted-foreground">Visit PIN</dt><dd>{booking.postalCode}</dd>
          {booking.paymentStatus === "paid" && <><dt className="text-muted-foreground">Payment</dt><dd>{formatBookingAmount(booking.paymentAmount)} · Test payment verified</dd></>}
        </dl>
        {(canPay || status === "confirmed") && <p className="text-sm text-muted-foreground">{nonRefundableBooking}</p>}
        <div className="flex flex-wrap items-start gap-3 empty:hidden">
          {canPay && <BookingPaymentButton id={booking.id} amount={booking.paymentAmount} packageName={booking.packageName} />}
          {booking.checkoutAvailable && (booking.paymentStatus === "pending" || booking.paymentStatus === "refund_pending") && <ActionForm onAction={async () => checkServicePayment({ data: { id: booking.id } })}>
            {(busy) => <Button type="submit" variant="outline" disabled={busy} className="h-11">{booking.paymentStatus === "refund_pending" ? "Check refund" : "Check payment"}</Button>}
          </ActionForm>}
          {canCancel && <ActionForm onAction={async () => cancelServiceBooking({ data: { id: booking.id } })}>{(busy) => <Button variant="outline" disabled={busy} className="h-11">Cancel request</Button>}</ActionForm>}
          {(status === "unmatched" || status === "hold_expired" || status === "cancelled") && <Button asChild className="h-11">
            <Link to="/book/service/$slug" params={{ slug: booking.packageSlug }} search={{ pin: booking.postalCode }}>Choose another time</Link>
          </Button>}
        </div>
        {status === "completed" && <section className="space-y-3 border-t pt-4" aria-labelledby="visit-feedback-title">
          <h2 id="visit-feedback-title" className="font-semibold">Service feedback</h2>
          {booking.feedback ? <div className="space-y-1 text-sm"><p className="font-medium">Your rating · {booking.feedback.rating} / 5</p>
            {booking.feedback.comment && <p className="wrap-anywhere whitespace-pre-wrap text-muted-foreground">{booking.feedback.comment}</p>}</div>
            : <ActionForm onAction={async form => rateServiceBooking({ data: { id: booking.id, rating: Number(formValue(form, "rating")), comment: formValue(form, "comment") } })}>
              {(busy) => <fieldset disabled={busy} className="grid gap-3">
                <Field><FieldLabel htmlFor="visit-rating">Rating</FieldLabel>
                  <NativeSelect id="visit-rating" name="rating" defaultValue="" required><NativeSelectOption value="" disabled>Choose a rating</NativeSelectOption>
                    {[5, 4, 3, 2, 1].map(rating => <NativeSelectOption key={rating} value={rating}>{rating} out of 5</NativeSelectOption>)}
                  </NativeSelect>
                </Field>
                <Field><FieldLabel htmlFor="visit-comment">Comment (optional)</FieldLabel><Textarea id="visit-comment" name="comment" maxLength={400} /></Field>
                <Button className="min-h-11 justify-self-start">Send feedback</Button>
              </fieldset>}
            </ActionForm>}
        </section>}
      </CardContent>
    </Card>
  </main>;
}
