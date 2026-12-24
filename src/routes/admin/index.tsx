import { useState } from "react";
import { createFileRoute, getRouteApi, Link, useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AnalyticsBars, AnalyticsPanel, AnalyticsTrend } from "../../admin-analytics";
import { adminOverviewSearch, approvalLabels, approvalQueues, validAdminOverviewDates } from "../../admin-pages";
import { AdminEmpty, AdminStatus } from "../../admin-ui";
import { formatTime, requestStatusLabels } from "../../request-list";
import { slotBookingLabels } from "../../slot-booking-status";
import { formatBookingAmount } from "../../storefront-catalog";
import { getAdminOverview } from "../../workspace.functions";

export const Route = createFileRoute("/admin/")({
  validateSearch: adminOverviewSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getAdminOverview({ data: deps }),
  component: Overview,
});

const adminRoute = getRouteApi("/admin");
const ranges = [["week", "7 days"], ["month", "30 days"], ["quarter", "90 days"]] as const;
const counts = new Intl.NumberFormat("en-IN");
const datesInWords = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const labels: Record<string, string> = { ...requestStatusLabels, ...slotBookingLabels };
const providerFeedbackLink = "underline-offset-4 hover:underline";

type OverviewData = Awaited<ReturnType<typeof getAdminOverview>>;

function OverviewRange({ period, asOf }: { period: OverviewData["dates"]; asOf: string }) {
  const navigate = Route.useNavigate();
  const router = useRouter();
  const loading = useRouterState({ select: state => state.isLoading });
  const [refreshing, setRefreshing] = useState(false);
  const [rangeError, setRangeError] = useState("");

  async function refresh() {
    setRefreshing(true);
    try { await router.invalidate(); }
    finally { setRefreshing(false); }
  }

  return <header className="grid gap-4 border-b pb-5">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
      <h1 id="admin-page-title" tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">Overview</h1>
      <Button type="button" variant="outline" className="min-h-10" disabled={refreshing || loading} onClick={() => void refresh()}>
        <RefreshCw aria-hidden="true" className={refreshing ? "motion-safe:animate-spin" : undefined} /> {refreshing ? "Refreshing…" : "Refresh"}
      </Button>
      <p className="col-span-2 text-sm text-muted-foreground">Bookings, payments and provider activity in one place.</p>
    </div>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <nav aria-label="Overview date range" className="flex flex-wrap gap-1 rounded-lg border bg-muted/45 p-1">
        {ranges.map(([value, label]) => <Button asChild key={value} variant={period.range === value ? "default" : "ghost"} className="h-9 px-3">
          <Link to="/admin" search={{ range: value }} aria-current={period.range === value ? "page" : undefined}
            resetScroll={false} onClick={() => setRangeError("")}>{label}</Link>
        </Button>)}
      </nav>
      <p className="text-sm text-muted-foreground" role="status">
        {loading ? "Loading date range…" : `${datesInWords.format(new Date(period.from))} – ${datesInWords.format(new Date(period.to))} · IST`}
      </p>
    </div>
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
      <details key={period.range} open={period.range === "custom" || undefined} className="min-w-0 flex-1 basis-52">
        <summary className="w-fit cursor-pointer py-1 text-sm font-medium">Custom date range</summary>
        <form className="mt-3 grid max-w-xl items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const from = String(form.get("from") ?? "");
          const to = String(form.get("to") ?? "");
          if (!validAdminOverviewDates(from, to, period.today)) {
            setRangeError("Choose up to 366 days, with the start date on or before the end date.");
            return;
          }
          setRangeError("");
          void navigate({ search: { range: "custom", from, to }, resetScroll: false });
        }}>
          <Field><FieldLabel htmlFor="overview-from">From</FieldLabel><Input key={period.from} id="overview-from" name="from" type="date" defaultValue={period.from} max={period.today} required className="h-10" /></Field>
          <Field><FieldLabel htmlFor="overview-to">To</FieldLabel><Input key={period.to} id="overview-to" name="to" type="date" defaultValue={period.to} max={period.today} required className="h-10" /></Field>
          <Button type="submit" className="h-10 justify-self-start" disabled={loading}>Apply range</Button>
          {rangeError && <Alert variant="destructive" className="sm:col-span-3"><AlertDescription>{rangeError}</AlertDescription></Alert>}
        </form>
      </details>
      <p className="py-1 text-xs text-muted-foreground">Last loaded <time dateTime={asOf}>{formatTime(asOf)}</time></p>
    </div>
  </header>;
}

function Overview() {
  const data = Route.useLoaderData();
  const { admin: { queues } } = adminRoute.useRouteContext();
  const { totals, summary, recent, todayTotals, daily, statuses, categoryCharges, performance, performanceTotal, topRated, minimumRatings } = data;
  const periodTotals = [
    { label: "Verified collections", value: formatBookingAmount(totals.collections), detail: "By checkout date · Test Mode" },
    { label: "Booking requests", value: counts.format(totals.requests), detail: `${counts.format(totals.completed)} ${totals.completed === 1 ? "service" : "services"} completed` },
    { label: "New customers", value: counts.format(totals.customers), detail: "Accounts created in this range" },
    { label: "Active providers", value: counts.format(summary.activeProviders), detail: "Approved and enabled now" },
  ];
  const todayStats = [
    ["Checkout collections", formatBookingAmount(todayTotals.collections)], ["New requests", counts.format(todayTotals.requests)],
    ["Completed services", counts.format(todayTotals.completed)], ["New customers", counts.format(todayTotals.customers)],
  ];
  const dailyDates = daily.map(day => day.date);

  return <>
    <OverviewRange period={data.dates} asOf={data.asOf} />
    <section aria-label="Overview totals" className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(16rem,1fr)]">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-background/20 text-background sm:grid-cols-4">
        {periodTotals.map(({ label, value, detail }) => <div key={label} className="min-w-0 bg-foreground p-4 sm:p-3 2xl:p-4">
          <dt className="text-sm font-medium">{label}</dt>
          <dd className="mt-2 wrap-anywhere text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
          <dd className="mt-1 text-xs text-background/75">{detail}</dd>
        </div>)}
      </dl>
      <Card size="sm" className="bg-muted/30">
        <CardHeader className="flex flex-wrap items-center justify-between gap-1">
          <CardTitle><h2>Today in Surat</h2></CardTitle>
          <Link to="/admin/bookings" search={{ status: "today" }} className="text-xs font-medium underline-offset-4 hover:underline">{summary.visitsToday} scheduled {summary.visitsToday === 1 ? "visit" : "visits"}</Link>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
            {todayStats.map(([label, value]) => <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd>
            </div>)}
          </dl>
        </CardContent>
      </Card>
    </section>

    <div className="grid gap-4 lg:grid-cols-2">
      <AnalyticsPanel title="Review queue" description="Current approvals and payment follow-up.">
        <ul className="divide-y">
          {approvalQueues.map(queue => <li key={queue}>
            <Link to="/admin/approvals" search={{ queue }} className="flex min-h-10 items-center justify-between gap-2 py-2 text-sm font-medium underline-offset-4 hover:underline">
              {approvalLabels[queue]}<Badge variant={queues[queue] ? "warning" : "secondary"} className="tabular-nums">{queues[queue]}</Badge>
            </Link>
          </li>)}
          <li><Link to="/admin/payments" search={{ status: "review" }} className="flex min-h-10 items-center justify-between gap-2 py-2 text-sm font-medium underline-offset-4 hover:underline">
            Payments needing review<Badge variant={summary.paymentsReview ? "warning" : "secondary"} className="tabular-nums">{summary.paymentsReview}</Badge>
          </Link></li>
          <li><Link to="/admin/payments" search={{ status: "refund_pending" }} className="flex min-h-10 items-center justify-between gap-2 py-2 text-sm font-medium underline-offset-4 hover:underline">
            Refunds pending<Badge variant={summary.refundsPending ? "warning" : "secondary"} className="tabular-nums">{summary.refundsPending}</Badge>
          </Link></li>
        </ul>
      </AnalyticsPanel>
      <AnalyticsPanel title="Booking status distribution" description="Current status of requests placed in the selected range.">
        <AnalyticsBars entries={statuses.map(({ status, total }) => ({ key: status, label: labels[status] ?? status, value: total }))}
          maximum={totals.requests || 1} format={counts.format} empty="No booking requests in this date range." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Collections and refunds" description="Verified collections and processed refunds grouped by original checkout date. Razorpay Test Mode.">
        <AnalyticsTrend dates={dailyDates} series={[
          { label: "Verified collections", values: daily.map(day => day.collections) },
          { label: "Processed refunds", values: daily.map(day => day.refunds) },
        ]} format={formatBookingAmount} empty="No verified collections or processed refunds in this range." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Requests and completions" description="Requests by creation date and services by completion date.">
        <AnalyticsTrend dates={dailyDates} series={[
          { label: "Booking requests", values: daily.map(day => day.requests) },
          { label: "Completed services", values: daily.map(day => day.completed) },
        ]} format={counts.format} empty="No requests or completions in this range." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Service charges by category" description="Gross verified collections in the selected checkout-date range.">
        <AnalyticsBars entries={categoryCharges.map(item => ({ key: item.name, label: item.name, value: item.amount }))}
          format={formatBookingAmount} empty="No verified collections by category in this range." />
      </AnalyticsPanel>
      <AnalyticsPanel title="Top-rated providers" description={`Providers with at least ${minimumRatings} ratings submitted in the selected range.`}>
        <AnalyticsBars entries={topRated.map(row => ({ key: row.id, value: row.average ?? 0, label: <Link to="/admin/providers/$providerId"
          params={{ providerId: row.id }} search={{ tab: "feedback" }} className={providerFeedbackLink}>{row.name} <span className="text-xs text-muted-foreground">· {row.ratings} ratings</span></Link> }))}
          maximum={5} format={value => `${value.toFixed(1)} / 5`} empty={`No providers have ${minimumRatings} ratings in this range.`} />
      </AnalyticsPanel>
    </div>

    <AnalyticsPanel title="Provider performance" description={performanceTotal > performance.length
      ? `Showing ${performance.length} of ${performanceTotal} providers with activity in this range, ranked by completed services.`
      : "Visit confirmations, closures and feedback recorded in the selected range."}>
      {performance.length ? <Table className="min-w-max tabular-nums">
        <TableHeader><TableRow>
          <TableHead>Provider</TableHead>
          {["Confirmed", "Completed", "Ended early", "Average rating", "Reviews"].map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}
        </TableRow></TableHeader>
        <TableBody>{performance.map(row => <TableRow key={row.id}>
          <TableCell className="max-w-52 wrap-anywhere font-medium"><Link to="/admin/providers/$providerId" params={{ providerId: row.id }} className={providerFeedbackLink}>{row.name}</Link></TableCell>
          <TableCell className="text-right">{row.confirmed}</TableCell><TableCell className="text-right">{row.completed}</TableCell>
          <TableCell className="text-right">{row.endedEarly}</TableCell><TableCell className="text-right">{row.average === null ? "—" : `${row.average.toFixed(2)} / 5`}</TableCell>
          <TableCell className="text-right">{row.reviews > 0 ? <Link to="/admin/providers/$providerId" params={{ providerId: row.id }}
            search={{ tab: "feedback" }} className={providerFeedbackLink} aria-label={`View feedback for ${row.name}`}>{row.reviews}</Link> : 0}</TableCell>
        </TableRow>)}</TableBody>
      </Table> : <AdminEmpty title="No provider activity" description="Visit and feedback activity will appear when it falls in the selected range." />}
    </AnalyticsPanel>

    <AnalyticsPanel title="Recent bookings" description="Latest requests across all dates.">
      {recent.length ? <ul className="divide-y">
        {recent.map(row => <li key={row.id}>
          <Link to="/admin/bookings" search={{ booking: row.id }} className="flex min-h-12 items-center justify-between gap-3 rounded-sm py-2 underline-offset-4 hover:underline">
            <span className="min-w-0"><strong className="block wrap-anywhere text-sm font-medium">{row.title}</strong>
              <span className="block wrap-anywhere text-xs text-muted-foreground">{row.customer || "Customer"}{row.visitAt ? ` · ${formatTime(row.visitAt)}` : ""}</span></span>
            <AdminStatus value={row.status} kind="booking" />
          </Link>
        </li>)}
      </ul> : <AdminEmpty title="No bookings yet" description="New requests will appear here." />}
      <Link to="/admin/bookings" className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
        View all bookings <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </AnalyticsPanel>
  </>;
}
