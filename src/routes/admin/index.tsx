import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ListChecks, ReceiptIndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminEmpty, AdminHeading, AdminStatus } from "../../admin-ui";
import { approvalLabels, approvalQueues } from "../../admin-pages";
import { formatTime } from "../../request-list";
import { getAdminOverview } from "../../workspace.functions";

export const Route = createFileRoute("/admin/")({ loader: () => getAdminOverview(), component: Overview });
const adminRoute = getRouteApi("/admin");

function Overview() {
  const { summary, recent } = Route.useLoaderData();
  const { admin: { queues } } = adminRoute.useRouteContext();
  const pending = queues.profiles + queues.offerings + queues.categories;
  const exceptions = summary.paymentsReview + summary.refundsPending;
  const actions = [
    { title: "Awaiting approval", value: pending, icon: ListChecks, to: "/admin/approvals", search: {} },
    { title: "Visits today · IST", value: summary.visitsToday, icon: CalendarDays, to: "/admin/bookings", search: { status: "today" } },
    { title: "Payment exceptions", value: exceptions, icon: ReceiptIndianRupee, to: "/admin/payments", search: { status: "exceptions" } },
  ] as const;

  return <>
    <AdminHeading title="Overview" description="Review pending work and keep track of visits and Test Mode payments." />
    <ul className="grid gap-3 sm:grid-cols-3">
      {actions.map(({ title, value, icon: Icon, to, search }) => <li key={to}>
        <Link to={to} search={search}
          className="flex min-h-24 items-center gap-3 rounded-xl border bg-card p-4 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted"><Icon className="size-4.5" aria-hidden="true" /></span>
          <span className="min-w-0"><span className="block text-xs font-medium text-muted-foreground">{title}</span><strong className="block text-2xl leading-tight tabular-nums">{value}</strong></span>
          <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </li>)}
    </ul>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <Card className="shadow-none">
        <CardHeader><CardTitle><h2>Needs attention</h2></CardTitle></CardHeader>
        <CardContent>
          <ul className="divide-y">
            {approvalQueues.map(queue => <li key={queue}>
              <Link to="/admin/approvals" search={{ queue }} className="flex min-h-11 items-center justify-between gap-2 rounded-sm py-2 text-sm font-medium hover:underline">
                {approvalLabels[queue]}<Badge variant={queues[queue] ? "warning" : "secondary"} className="tabular-nums">{queues[queue]}</Badge>
              </Link>
            </li>)}
            <li><Link to="/admin/payments" search={{ status: "review" }} className="flex min-h-11 items-center justify-between gap-2 rounded-sm py-2 text-sm font-medium hover:underline">
              Payments needing review<Badge variant={summary.paymentsReview ? "warning" : "secondary"} className="tabular-nums">{summary.paymentsReview}</Badge>
            </Link></li>
            <li><Link to="/admin/payments" search={{ status: "refund_pending" }} className="flex min-h-11 items-center justify-between gap-2 rounded-sm py-2 text-sm font-medium hover:underline">
              Refunds pending<Badge variant={summary.refundsPending ? "warning" : "secondary"} className="tabular-nums">{summary.refundsPending}</Badge>
            </Link></li>
          </ul>
        </CardContent>
      </Card>
      <Card className="shadow-none">
        <CardHeader><CardTitle><h2>Recent bookings</h2></CardTitle></CardHeader>
        <CardContent>
          {recent.length ? <ul className="divide-y">
            {recent.map(row => <li key={row.id}><Link to="/admin/bookings" search={{ booking: row.id }} className="flex min-h-12 items-center justify-between gap-3 rounded-sm py-2 hover:underline">
              <span className="min-w-0"><strong className="block wrap-anywhere text-sm font-medium">{row.title}</strong>
                <span className="block wrap-anywhere text-xs text-muted-foreground">{row.customer || "Customer"}{row.visitAt ? ` · ${formatTime(row.visitAt)}` : ""}</span></span>
              <AdminStatus value={row.status} kind="booking" />
            </Link></li>)}
          </ul> : <AdminEmpty title="No bookings yet" description="New requests will appear here." />}
          <Link to="/admin/bookings" className="mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            View all bookings <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>
    </div>
  </>;
}
