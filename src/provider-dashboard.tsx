import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, CalendarDays, ClipboardList, Inbox, LayoutDashboard, Star, UserRound } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ProviderProfile } from "./provider-profile";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardShell } from "./dashboard-shell";
import { bookingGroup, bookingGroups, type BookingGroup, type ProviderPage } from "./provider-pages";
import { ProviderSetup, type ProviderWorkspace } from "./provider-setup";
import { ProviderSchedule, NeedsResponse } from "./provider-schedule";
import { formatTime, RequestList } from "./request-list";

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

export function ProviderDashboard({ workspace, view = "overview", bookingStatus = "active", signOut, signOutError, emailVerificationFailed }: {
  workspace: ProviderWorkspace; view?: ProviderPage; bookingStatus?: BookingGroup; signOut: ReactNode; signOutError: boolean; emailVerificationFailed?: boolean;
}) {
  const navigate = useNavigate();
  const profile = workspace.profile;
  const pending = workspace.requests.filter(request => request.status === "pending");
  const bookings = workspace.requests.filter(request => bookingGroup(request) === bookingStatus);
  return <DashboardShell workspace={workspace} pages={pages} view={view} signOut={signOut} signOutError={signOutError}>

    {view === "availability" && profile && profile.approval !== "approved" && <Alert><AlertDescription>
      <StatusBadge status={statusLabels[profile.approval]} /><p>{profile.approval === "pending" ? "Your provider profile is awaiting review. Customers can find you once your profile and a service are approved." : `Your profile needs an update. ${profile.reason ?? ""}`}</p>
      <Link to="/provider/$view" params={{ view: "profile" }} className="underline underline-offset-4">View profile</Link>
    </AlertDescription></Alert>}
    {view !== "availability" && <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{view === "profile" ? "Profile" : view === "requests" ? "Requests" : pages.find(page => page.view === view)?.label}</h1>}
    {!profile && <ProviderSetup key={workspace.viewer.id} workspace={workspace} />}
    {view === "availability" && <ProviderSchedule workspace={workspace} />}
    {view === "requests" && <RequestList provider requests={workspace.requests} slots={workspace.slots} showHeading={false} />}
    {view === "profile" && profile && <ProviderProfile workspace={workspace} profile={profile} emailVerificationFailed={emailVerificationFailed} />}
    {view === "incoming-requests" && <RequestList provider requests={pending} slots={workspace.slots} showHeading={false}
      emptyMessage="No incoming requests need a response."
      onAccepted={async request => {
        await navigate({ to: "/provider/$view", params: { view: "bookings" }, search: { status: "active" }, hash: `request-${request.id}` });
      }} />}
    {view === "bookings" && <>
      <nav aria-label="Booking status" className="flex flex-wrap gap-2">
        {bookingGroups.map(group => <Button asChild key={group} variant={group === bookingStatus ? "default" : "outline"} className="min-h-10">
          <Link to="/provider/$view" params={{ view: "bookings" }} search={{ status: group }} aria-current={group === bookingStatus ? "page" : undefined}>
            {bookingLabels[group]}
          </Link>
        </Button>)}
      </nav>
      <RequestList provider requests={bookings} slots={workspace.slots} showHeading={false} emptyMessage={bookingEmpty[bookingStatus]} />
    </>}
    {view === "feedback" && <ProviderFeedback feedback={workspace.feedback} />}
    {view === "overview" && <ProviderOverview workspace={workspace} />}
  </DashboardShell>;
}

function ProviderOverview({ workspace }: { workspace: ProviderWorkspace }) {
  const active = workspace.requests.filter(request => bookingGroup(request) === "active").length;
  const completed = workspace.requests.filter(request => bookingGroup(request) === "completed").length;
  const profile = workspace.profile;
  return <>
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
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-sm font-medium tabular-nums">
            <Star className="size-4" aria-hidden="true" />{review.rating} / 5
          </span>
        </div>
        {review.comment && <p className="wrap-anywhere whitespace-pre-wrap">{review.comment}</p>}
      </li>)}</ul> : <p className="text-muted-foreground">No feedback yet. Customer ratings and comments for completed services will appear here.</p>}
    </CardContent>
  </Card>;
}
