import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomerAccountNav } from "../customer-account-nav";
import { useWorkspaceUpdates } from "../dashboard-common";
import { DashboardError, DashboardPending } from "../dashboard-state";
import { bookingGroups, isBookingGroup, type BookingGroup } from "../provider-pages";
import { formatTime, requestStatusLabels } from "../request-list";
import { slotBookingLabels } from "../slot-booking-status";
import { getCustomerBookings } from "../workspace.functions";

export const Route = createFileRoute("/bookings")({
  validateSearch: (search: Record<string, unknown>): { status?: BookingGroup; page?: number } => {
    const page = typeof search.page === "string" || typeof search.page === "number" ? Number(search.page) : 1;
    return { status: isBookingGroup(search.status) ? search.status : undefined,
      page: Number.isSafeInteger(page) && page > 1 && page <= 1_000_000 ? page : undefined };
  },
  loaderDeps: ({ search }) => ({ status: search.status ?? "active", page: search.page ?? 1 }),
  loader: async ({ deps }) => {
    const bookings = await getCustomerBookings({ data: deps });
    if (deps.page > 1 && bookings.entries.length === 0) throw redirect({ to: "/bookings", search: { status: deps.status }, replace: true });
    return bookings;
  },
  headers: () => ({ "Cache-Control": "private, no-store" }),
  head: () => ({ meta: [{ title: "My bookings · Home Service" }] }),
  component: Bookings,
  pendingComponent: DashboardPending,
  errorComponent: DashboardError,
});

const tabs = { active: "Active", completed: "Completed", cancelled: "Cancelled" } as const;
const empty = {
  active: "New requests and upcoming visits will appear here.",
  completed: "Finished visits will appear here.",
  cancelled: "Cancelled, expired, and declined requests will appear here.",
};
const labels: Partial<Record<string, string>> = { ...requestStatusLabels, ...slotBookingLabels };

function Bookings() {
  useWorkspaceUpdates();
  const { status = "active", page = 1 } = Route.useSearch();
  const { entries, hasNext, inbox } = Route.useLoaderData();

  return <div className="storefront min-h-svh bg-background">
    <CustomerAccountNav inbox={inbox} />
    <main className="mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">My bookings</h1>
      <nav aria-label="Booking status" className="flex flex-wrap gap-2">
        {bookingGroups.map(group => <Button key={group} asChild variant={status === group ? "default" : "outline"} className="min-h-11">
          <Link to="/bookings" search={{ status: group === "active" ? undefined : group }} aria-current={status === group ? "page" : undefined}>{tabs[group]}</Link>
        </Button>)}
      </nav>
      {entries.length > 0 ? <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {entries.map(booking => <li key={booking.id} className="min-w-0">
          <Card className="h-full gap-3 rounded-2xl">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <CardTitle><h2 className="wrap-anywhere">{booking.title}</h2></CardTitle>
                <Badge variant={booking.status === "completed" || booking.status === "confirmed" ? "success" : status === "cancelled" ? "negative" : "secondary"}>
                  {labels[booking.status] ?? booking.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col items-start gap-3">
              <div className="grow space-y-1 text-sm text-muted-foreground">
                {booking.startsAt && <p className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0" aria-hidden="true" />{formatTime(booking.startsAt)}</p>}
                {booking.provider && <p className="wrap-anywhere">{booking.provider}</p>}
                {booking.payment === "refund_pending" && <p>Refund pending</p>}
                {booking.payment === "refunded" && <p>Refunded</p>}
              </div>
              <Button asChild variant="outline" className="min-h-11">
                {booking.pilot ? <Link to="/book/$id" params={{ id: booking.id }}>View booking <ArrowRight aria-hidden="true" /></Link>
                  : <Link to="/dashboard" search={{ view: "requests" }} hash={`request-${booking.id}`}>View booking <ArrowRight aria-hidden="true" /></Link>}
              </Button>
            </CardContent>
          </Card>
        </li>)}
      </ul> : <Card className="rounded-2xl">
        <CardHeader><CardTitle>No {status} bookings</CardTitle></CardHeader>
        <CardContent className="grid justify-items-start gap-4">
          <p className="text-sm text-muted-foreground">{empty[status]}</p>
          {status === "active" && <Button asChild><Link to="/" hash="services">Browse services <ArrowRight aria-hidden="true" /></Link></Button>}
        </CardContent>
      </Card>}
      {(page > 1 || hasNext) && <nav aria-label="Booking pages" className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
        {page > 1 ? <Button asChild variant="outline" className="min-h-11"><Link to="/bookings" search={{ status, page: page > 2 ? page - 1 : undefined }}><ChevronLeft aria-hidden="true" /> Previous</Link></Button>
          : <Button variant="outline" className="min-h-11" disabled><ChevronLeft aria-hidden="true" /> Previous</Button>}
        <span className="px-1 text-sm tabular-nums" aria-current="page">Page {page}</span>
        {hasNext ? <Button asChild variant="outline" className="min-h-11"><Link to="/bookings" search={{ status, page: page + 1 }}>Next <ChevronRight aria-hidden="true" /></Link></Button>
          : <Button variant="outline" className="min-h-11" disabled>Next <ChevronRight aria-hidden="true" /></Button>}
      </nav>}
    </main>
  </div>;
}
