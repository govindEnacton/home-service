import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ClipboardList, Inbox, LayoutDashboard, Star, UserRound } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ProviderProfile } from "./provider-profile";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DashboardShell } from "./dashboard-shell";
import { bookingGroup, bookingGroups, type BookingGroup, type ProviderPage } from "./provider-pages";
import { ProviderSetup, type ProviderWorkspace } from "./provider-setup";
import { ProviderSchedule, NeedsResponse } from "./provider-schedule";
import { formatTime, RequestList } from "./request-list";
import { ActionForm, formValue } from "./action-form";
import { CodeSendButton } from "./code-send-button";
import { respondToBookingOffer, sendServiceVisitCode, verifyServiceVisitCode } from "./slot-booking.functions";
import { visitCodeResendDelay } from "./visit-code-timing";

const pages = [
  { label: "Overview", view: "overview", icon: LayoutDashboard },
  { label: "Bookings", view: "bookings", icon: ClipboardList },
  { label: "Feedback", view: "feedback", icon: Star },
  { label: "Incoming requests", view: "incoming-requests", icon: Inbox },
  { label: "Availability", view: "availability", icon: CalendarDays },
  { label: "Profile", view: "profile", icon: UserRound },
] as const;
const bookingLabels = { active: "Active", completed: "Completed", cancelled: "Cancelled" } as const;
const bookingEmpty = {
  active: "Accepted bookings and visits in progress will appear here.",
  completed: "Completed visits will appear here.",
  cancelled: "Cancelled bookings and visits that ended early will appear here.",
};
const statusLabels = { pending: "Pending", approved: "Approved", rejected: "Rejected" } as const;

function slotBookingGroup(offer: ProviderWorkspace["slotOffers"][number]): BookingGroup | null {
  if (offer.cancelledAt) return "cancelled";
  if (offer.endedAt) return "completed";
  return offer.holdUntil ? "active" : null;
}

export function ProviderDashboard({ workspace, view = "overview", bookingStatus = "active", signOut, signOutError, emailVerificationFailed }: {
  workspace: ProviderWorkspace; view?: ProviderPage; bookingStatus?: BookingGroup; signOut: ReactNode; signOutError: boolean; emailVerificationFailed?: boolean;
}) {
  const navigate = useNavigate();
  const [now, setNow] = useState(0);
  const profile = workspace.profile;
  const pending = workspace.requests.filter(request => request.status === "pending" && (!request.deadline || request.deadline.getTime() > now));
  const incomingOffers = workspace.slotOffers.filter(offer => !offer.holdUntil && offer.responseDeadline.getTime() > now);
  const upcomingOffers = workspace.incomingOffers.filter(({ deadline }) => deadline.getTime() > now);
  const incomingCount = pending.length + upcomingOffers.length;
  const nextExpiry = [...pending, ...upcomingOffers].reduce((next, { deadline }) => Math.min(next, deadline?.getTime() ?? Infinity), Infinity);
  useEffect(() => {
    if (!Number.isFinite(nextExpiry)) return;
    const remaining = nextExpiry - Date.now();
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, remaining));
    return () => window.clearTimeout(timer);
  }, [nextExpiry]);
  const bookings = workspace.requests.filter(request => bookingGroup(request) === bookingStatus);
  const slotBookings = workspace.slotOffers.filter((offer) => slotBookingGroup(offer) === bookingStatus);
  return <DashboardShell workspace={workspace} pages={pages.map(page => page.view === "incoming-requests" ? { ...page, count: incomingCount } : page)}
    view={view} signOut={signOut} signOutError={signOutError}>

    {view === "availability" && profile && profile.approval !== "approved" && <Alert><AlertDescription>
      <StatusBadge status={statusLabels[profile.approval]} /><p>{profile.approval === "pending" ? "Your provider profile is awaiting review. Customers can find you once your profile and a service are approved." : `Your profile needs an update. ${profile.reason ?? ""}`}</p>
      <Link to="/provider/$view" params={{ view: "profile" }} className="underline underline-offset-4">View profile</Link>
    </AlertDescription></Alert>}
    {view !== "availability" && <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{view === "profile" ? "Profile" : view === "requests" ? "Requests" : pages.find(page => page.view === view)?.label}</h1>}
    {!profile && <ProviderSetup key={workspace.viewer.id} workspace={workspace} />}
    {view === "availability" && <ProviderSchedule workspace={workspace} />}
    {view === "requests" && <RequestList provider requests={workspace.requests} slots={workspace.slots} showHeading={false} />}
    {view === "profile" && profile && <ProviderProfile workspace={workspace} profile={profile} emailVerificationFailed={emailVerificationFailed} />}
    {view === "incoming-requests" && <>
      <SlotOffers offers={incomingOffers} />
      {(pending.length > 0 || incomingOffers.length === 0) && <RequestList provider requests={pending} slots={workspace.slots} showHeading={false}
      emptyMessage="No incoming requests need a response."
      onAccepted={async request => {
        await navigate({ to: "/provider/$view", params: { view: "bookings" }, search: { status: "active" }, hash: `request-${request.id}` });
      }} />}
    </>}
    {view === "bookings" && <>
      <nav aria-label="Booking status" className="flex flex-wrap gap-2">
        {bookingGroups.map(group => <Button asChild key={group} variant={group === bookingStatus ? "default" : "outline"} className="min-h-10">
          <Link to="/provider/$view" params={{ view: "bookings" }} search={{ status: group }} aria-current={group === bookingStatus ? "page" : undefined}>
            {bookingLabels[group]}
          </Link>
        </Button>)}
      </nav>
      <SlotOffers offers={slotBookings} />
      {(bookings.length > 0 || slotBookings.length === 0) && <RequestList provider requests={bookings} slots={workspace.slots} showHeading={false} emptyMessage={bookingEmpty[bookingStatus]} />}
    </>}
    {view === "feedback" && <ProviderFeedback feedback={workspace.feedback} />}
    {view === "overview" && <ProviderOverview workspace={workspace} incomingCount={incomingCount} />}
  </DashboardShell>;
}

function SlotOffers({ offers }: { offers: ProviderWorkspace["slotOffers"] }) {
  const navigate = useNavigate();
  if (!offers.length) return null;
  return <div className="grid gap-3">{offers.map((offer) => <Card key={offer.id} id={`offer-${offer.id}`}>
    <CardHeader><CardTitle><h2>{offer.packageName}</h2></CardTitle><p className="text-sm text-muted-foreground">{formatTime(offer.startsAt)} · PIN {offer.pin}</p></CardHeader>
    <CardContent className="space-y-3">
      {offer.cancelledAt ? <StatusBadge status="Cancelled" />
        : offer.confirmedAt ? <>
          <div className="space-y-1"><StatusBadge status={offer.endedAt ? "Completed" : offer.startedAt ? "In Progress" : "Confirmed visit"} />
            <p className="text-sm text-muted-foreground">{offer.visitAddress}</p></div>
          {offer.endedAt ? <p className="text-sm text-muted-foreground">Completion verified at {formatTime(offer.endedAt)}.</p>
            : offer.paymentStatus === "paid" ? <SlotVisitActions key={offer.startedAt ? "completion" : "arrival"} offer={offer} />
              : <p className="text-sm text-muted-foreground">Visit verification will be available when payment is verified.</p>}
        </>
        : offer.holdUntil ? <><p className="font-medium">Awaiting payment</p><p className="text-sm text-muted-foreground">Slot held until {formatTime(offer.holdUntil)}.</p></>
        : <ActionForm onAction={async (form) => {
          const decision = form.get("decision") === "accept" ? "accept" : "decline";
          const { accepted } = await respondToBookingOffer({ data: { id: offer.id, decision } });
          if (accepted) await navigate({ to: "/provider/$view", params: { view: "bookings" }, search: { status: "active" } });
        }}>{(busy) => <><p className="text-sm text-muted-foreground">Respond by {formatTime(offer.responseDeadline)}.</p><div className="flex gap-2">
          <Button name="decision" value="accept" disabled={busy}>Accept offer</Button>
          <Button name="decision" value="decline" variant="outline" disabled={busy}>Decline</Button>
        </div></>}</ActionForm>}
    </CardContent>
  </Card>)}</div>;
}

function SlotVisitActions({ offer }: { offer: ProviderWorkspace["slotOffers"][number] }) {
  const navigate = useNavigate();
  const router = useRouter();
  const codeInput = useRef<HTMLInputElement>(null);
  const stage = offer.startedAt ? "completion" : "arrival";
  const inputId = `visit-code-${offer.id}`;
  return <div className="grid gap-3 border-t pt-3">
    <div>
      <h3 className="text-sm font-semibold">{stage === "arrival" ? "Verify arrival" : "Finish service"}</h3>
      <p className="text-sm text-muted-foreground">{stage === "arrival"
        ? "Send the customer an arrival code when you reach the address. The code opens 30 minutes before the visit."
        : "Once the work is done, email the customer a separate completion code and ask them to share it."}</p>
    </div>
    <ActionForm success={`The ${stage} code was emailed to the customer.`} onSaved={() => {
      if (codeInput.current) codeInput.current.value = "";
    }} onAction={async () => {
      try {
        await sendServiceVisitCode({ data: { id: offer.id, stage } });
      } catch (error) {
        await router.invalidate({ sync: true });
        throw error;
      }
    }}>
      {(busy, submitting) => <CodeSendButton type="submit" variant={offer.codeExpiresAt ? "outline" : "default"}
        label={`${offer.codeExpiresAt ? "Resend" : "Email"} ${stage} code`} resendAt={offer.codeResendAt?.getTime() ?? 0}
        delay={visitCodeResendDelay} sending={submitting} disabled={busy} className="min-h-11" />}
    </ActionForm>
    {offer.codeExpiresAt && <ActionForm onAction={async (form) => {
      await verifyServiceVisitCode({ data: { id: offer.id, stage, code: formValue(form, "visit-code").trim() } });
      if (stage === "completion") await navigate({ to: "/provider/$view", params: { view: "bookings" }, search: { status: "completed" }, hash: `offer-${offer.id}` });
    }}>{(busy) => <div className="flex flex-wrap items-end gap-2">
      <Field className="w-full max-w-48 gap-1.5">
        <FieldLabel htmlFor={inputId}>{stage === "arrival" ? "Arrival code" : "Completion code"}</FieldLabel>
        <Input id={inputId} ref={codeInput} name="visit-code" type="text" inputMode="numeric" autoComplete="one-time-code" minLength={6} maxLength={6}
          pattern="[0-9]{6}" required disabled={busy} className="h-11 tabular-nums" />
      </Field>
      <Button type="submit" disabled={busy} className="min-h-11">{stage === "arrival" ? "Verify arrival" : "Verify completion"}</Button>
    </div>}</ActionForm>}
  </div>;
}

function ProviderOverview({ workspace, incomingCount }: { workspace: ProviderWorkspace; incomingCount: number }) {
  const active = workspace.requests.filter(request => bookingGroup(request) === "active").length + workspace.slotOffers.filter(offer => slotBookingGroup(offer) === "active").length;
  const completed = workspace.requests.filter(request => bookingGroup(request) === "completed").length + workspace.slotOffers.filter(offer => slotBookingGroup(offer) === "completed").length;
  const profile = workspace.profile;
  return <>
    {incomingCount > 0 && <Button asChild variant="outline" className="w-fit"><Link to="/provider/$view" params={{ view: "incoming-requests" }}>Review incoming requests ({incomingCount}) <ArrowRight aria-hidden="true" /></Link></Button>}
    <div className="grid gap-3 sm:grid-cols-2">
      {(["active", "completed"] as const).map(group => <Link key={group} to="/provider/$view" params={{ view: "bookings" }}
        search={{ status: group }} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
        <div><p className="text-sm text-muted-foreground">{bookingLabels[group]} bookings</p><p className="mt-1 text-2xl font-semibold tabular-nums">{group === "active" ? active : completed}</p></div>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>)}
    </div>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <NeedsResponse requests={workspace.requests} />
      <Card>
        <CardHeader><CardTitle><h2>Service profile</h2></CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {profile && <>
            <p className="flex flex-wrap items-center gap-2">Profile review <StatusBadge status={statusLabels[profile.approval]} /></p>
            <p className="text-sm text-muted-foreground">{workspace.offerings.filter(item => item.approval === "approved").length} approved services · {workspace.areas.length} service PIN codes</p>
          </>}
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline"><Link to="/provider/$view" params={{ view: "availability" }}>Manage availability</Link></Button>
            {profile && <Button asChild variant="outline"><Link to="/provider/$view" params={{ view: "profile" }} hash="offerings">Manage services</Link></Button>}
          </div>
        </CardContent>
      </Card>
    </div>
  </>;
}

function ProviderFeedback({ feedback }: { feedback: ProviderWorkspace["feedback"] }) {
  return <Card>
    <CardContent>
      {feedback.length ? <ul className="divide-y">{feedback.map(review => <li key={review.requestId} className="space-y-2 py-3 first:pt-0 last:pb-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="wrap-anywhere font-semibold">{review.serviceName}</h2>
            <p className="wrap-anywhere text-muted-foreground">{review.customerName} · <time dateTime={review.createdAt.toISOString()}>{formatTime(review.createdAt)}</time></p>
          </div>
          {review.rating !== null && <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-sm font-medium tabular-nums">
            <Star className="size-4" aria-hidden="true" />{review.rating} / 5
          </span>}
        </div>
        {review.comment && <p className="wrap-anywhere whitespace-pre-wrap">{review.comment}</p>}
      </li>)}</ul> : <p className="text-muted-foreground">No feedback yet. Customer ratings and comments for completed services will appear here.</p>}
    </CardContent>
  </Card>;
}
