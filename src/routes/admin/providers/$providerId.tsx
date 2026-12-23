import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { adminProviderProfileSearch, providerAdminTabs } from "../../../admin-pages";
import { AdminAccessAction, AdminReviewActions } from "../../../admin-provider-actions";
import { AdminEmpty, AdminList, AdminPagination, AdminStatus } from "../../../admin-ui";
import { formatTime } from "../../../request-list";
import { getAdminProvider } from "../../../workspace.functions";

export const Route = createFileRoute("/admin/providers/$providerId")({
  validateSearch: adminProviderProfileSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const id = z.uuid().safeParse(params.providerId);
    if (!id.success) throw notFound();
    const data = await getAdminProvider({ data: { ...deps, providerId: id.data } });
    if (!data) throw notFound();
    return data;
  },
  notFoundComponent: () => <><BackToProviders /><AdminEmpty title="Provider unavailable" description="Open a current profile from the provider directory." /></>,
  component: ProviderProfile,
});

function BackToProviders() {
  return <Button asChild variant="ghost" size="sm" className="h-10 w-fit -ml-2">
    <Link to="/admin/providers"><ArrowLeft aria-hidden="true" /> Back to providers</Link>
  </Button>;
}

type Profile = NonNullable<Awaited<ReturnType<typeof getAdminProvider>>>;

function ProviderProfile() {
  const data = Route.useLoaderData();
  const { provider, tab } = data;
  const navigate = Route.useNavigate();
  const name = provider.name || "Unnamed provider";
  const visits = provider.currentVisits === 1 ? "1 confirmed or in-progress visit" : `${provider.currentVisits} confirmed or in-progress visits`;
  const description = provider.disabled
    ? "This restores sign-in and new work for eligible services. Services disabled individually stay disabled."
    : `This signs the provider out, blocks sign-in, and stops new work. ${provider.currentVisits ? `${visits} will need follow-up.` : "Booking history stays available."}`;

  return <>
    <BackToProviders />
    <Card className="gap-4 rounded-xl shadow-none">
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 id="admin-page-title" tabIndex={-1} className="wrap-anywhere text-3xl font-semibold tracking-tight">{name}</h1>
          <p className="mt-1 wrap-anywhere text-sm text-muted-foreground">{provider.email}</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <AdminStatus value={provider.approval ?? "onboarding"} kind="approval" />
          {provider.disabled && <Badge variant="negative">Account disabled</Badge>}
          <AdminAccessAction providerId={provider.id} name={name} disabled={provider.disabled} description={description} />
        </div>
      </CardHeader>
      <CardContent><nav aria-label="Provider profile sections" className="flex flex-wrap gap-1 border-t pt-3">
        {providerAdminTabs.map(([key, label]) => <Button asChild key={key} size="sm"
          variant={key === tab ? "secondary" : "ghost"} className="min-h-10">
          <Link to="/admin/providers/$providerId" params={{ providerId: provider.id }} search={{ tab: key === "overview" ? undefined : key }}
            aria-current={key === tab ? "page" : undefined} resetScroll={false}>{label}</Link>
        </Button>)}
      </nav></CardContent>
    </Card>
    {provider.disabled && provider.currentVisits > 0 && <Alert variant="destructive">
      <AlertTitle>{visits} {provider.currentVisits === 1 ? "needs" : "need"} follow-up</AlertTitle>
      <AlertDescription><Link to="/admin/providers/$providerId" params={{ providerId: provider.id }} search={{ tab: "bookings" }}
        className="underline underline-offset-4">Review affected bookings</Link></AlertDescription>
    </Alert>}
    <ProfileSection data={data} />
    {"pages" in data && <AdminPagination label={tab} page={data.page} pages={data.pages} total={data.total}
      onPage={next => void navigate({ search: previous => ({ ...previous, page: next }), resetScroll: false })} />}
  </>;
}

function ProfileSection({ data }: { data: Profile }) {
  const { provider } = data;
  switch (data.tab) {
    case "overview": {
      const details = [
        ["Email", `${provider.email} · ${provider.emailVerified ? "Verified" : "Unverified"}`],
        ["Phone", provider.phone], ["Business address", provider.address],
        ["Service PIN codes", provider.coverage.join(", ")], ["Provider ID", provider.id],
        ["Joined", formatTime(provider.joinedAt)], ["Reviewed", provider.reviewedAt && formatTime(provider.reviewedAt)],
        ["Reviewer", provider.reviewer], ["Rejection reason", provider.reason],
      ];
      return <Card className="rounded-xl shadow-none">
        <CardHeader><h2 className="font-semibold">Profile details</h2></CardHeader>
        <CardContent><dl className="grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 wrap-anywhere text-sm">{value || "—"}</dd>
          </div>)}
        </dl></CardContent>
      </Card>;
    }
    case "services":
      return <>
        <h2 className="font-semibold">Service offerings</h2>
        <AdminList>{data.offerings.length ? <ul className="divide-y">{data.offerings.map(item => <li key={item.id}
          className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0 space-y-1.5">
            <h3 className="wrap-anywhere font-medium">{item.name}</h3>
            <div className="flex flex-wrap gap-2">
              <AdminStatus value={item.approval} kind="approval" />
              {item.disabled ? <Badge variant="negative">Disabled by admin</Badge>
                : !item.active && <Badge variant="secondary">Paused by provider</Badge>}
            </div>
            {item.reason && <p className="wrap-anywhere text-sm text-muted-foreground">{item.reason}</p>}
          </div>
          {item.approval === "pending" && item.active && <AdminReviewActions title={item.name}
            target={{ providerId: provider.id, serviceId: item.id }} />}
          {item.approval === "approved" && <AdminAccessAction providerId={provider.id} serviceId={item.id} name={item.name} disabled={item.disabled}
            description={item.disabled ? "This removes the admin restriction. The service still depends on provider availability and account status."
              : "This stops new requests for this service. Existing bookings stay available."} />}
        </li>)}</ul> : <AdminEmpty title="No service offerings" description="Offerings will appear here after the provider submits them." />}</AdminList>
        <h2 className="font-semibold">Category suggestions</h2>
        <AdminList>{data.suggestions.length ? <ul className="divide-y">{data.suggestions.map(item => <li key={item.id}
          className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
          <div className="min-w-0 space-y-1.5"><h3 className="wrap-anywhere font-medium">{item.name}</h3>
            <AdminStatus value={item.approval} kind="approval" />
            {item.reason && <p className="wrap-anywhere text-sm text-muted-foreground">{item.reason}</p>}
          </div>
          {item.approval === "pending" && <AdminReviewActions title={item.name} target={{ categoryId: item.id }} />}
        </li>)}</ul> : <AdminEmpty title="No category suggestions" description="Categories proposed by this provider will appear here." />}</AdminList>
      </>;
    case "bookings":
      return <AdminList>{data.rows.length ? <ul aria-label="Provider bookings" className="divide-y">{data.rows.map(row => <li key={row.id}
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0"><h2 className="wrap-anywhere font-medium">{row.title}</h2>
          <p className="wrap-anywhere text-sm text-muted-foreground">{row.customer}{row.visitAt && ` · ${formatTime(row.visitAt)}`}</p></div>
        <div className="flex flex-wrap items-center gap-2"><AdminStatus value={row.status} kind="booking" />
          <Button asChild size="sm" variant="outline" className="min-h-9">
            <Link to="/admin/bookings" search={{ booking: row.id }}>View booking <ArrowUpRight aria-hidden="true" /></Link>
          </Button></div>
      </li>)}</ul> : <AdminEmpty title="No bookings" description="Assigned bookings will appear here." />}</AdminList>;
    case "availability":
      return <AdminList>{data.rows.length ? <ul aria-label="Upcoming availability" className="divide-y">{data.rows.map(row => <li key={`${row.startsAt}-${row.endsAt}`}
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="text-sm">{formatTime(row.startsAt)} – {formatTime(row.endsAt)}</span>
        <Badge variant={row.status === "available" ? "success" : row.status === "Reserved" ? "warning" : "secondary"} className="capitalize">{row.status}</Badge>
      </li>)}</ul> : <AdminEmpty title="No upcoming availability" description="Future slots will appear here when the provider sets their schedule." />}</AdminList>;
    case "feedback":
      return <AdminList>{data.rows.length ? <ul aria-label="Customer feedback" className="divide-y">{data.rows.map(row => <li key={row.id} className="space-y-2 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">{row.title}</h2><Badge variant="secondary">{row.rating} out of 5</Badge></div>
        {row.comment && <p className="wrap-anywhere text-sm">{row.comment}</p>}
        <p className="text-xs text-muted-foreground">{formatTime(row.createdAt)}</p>
      </li>)}</ul> : <AdminEmpty title="No feedback" description="Customer ratings for completed visits will appear here." />}</AdminList>;
    case "activity":
      return <AdminList><ol aria-label="Provider activity" className="divide-y">{data.rows.map((row, index) => <li key={`${row.at}-${row.title}-${index}`} className="space-y-1 px-4 py-3">
        <h2 className="wrap-anywhere font-medium">{row.title}</h2>
        <p className="text-xs text-muted-foreground">{formatTime(row.at)}{row.who && ` · ${row.who}`}</p>
        {row.reason && <p className="wrap-anywhere text-sm text-muted-foreground">{row.reason}</p>}
      </li>)}</ol></AdminList>;
  }
}
