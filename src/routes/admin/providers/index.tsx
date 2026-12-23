import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { adminProviderSearch } from "../../../admin-pages";
import { AdminReviewActions } from "../../../admin-provider-actions";
import { AdminEmpty, AdminFilters, AdminHeading, AdminPagination, AdminStatus } from "../../../admin-ui";
import { getAdminProviders } from "../../../workspace.functions";

export const Route = createFileRoute("/admin/providers/")({
  validateSearch: adminProviderSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getAdminProviders({ data: deps }),
  component: Providers,
});

const statuses = [
  ["all", "All statuses"], ["pending", "Pending"], ["approved", "Approved"],
  ["rejected", "Rejected"], ["onboarding", "Onboarding"], ["disabled", "Disabled"],
] as const;

function Providers() {
  const { rows, page, pages, total } = Route.useLoaderData();
  const { q, status = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <>
    <AdminHeading title="Providers" description="Review profiles and manage provider accounts and service access." />
    <AdminFilters query={q} placeholder="Name, service, email, or PIN" status={status} choices={statuses}
      onSearch={query => void navigate({ search: previous => ({ ...previous, q: query || undefined, page: undefined }), resetScroll: false })}
      onStatus={value => void navigate({ search: previous => ({ ...previous, status: statuses.find(([key]) => key === value)?.[0], page: undefined }), resetScroll: false })} />
    {rows.length ? <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Providers">
      {rows.map(provider => {
        const name = provider.name || "Unnamed provider";
        const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
        return <li key={provider.id} className="min-w-0">
          <Card className="h-full gap-4 rounded-xl py-4 shadow-none">
            <CardHeader className="gap-3 px-4">
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-sm font-semibold">{initials}</span>
                <div className="min-w-0">
                  <h2 className="wrap-anywhere font-semibold tracking-tight">{name}</h2>
                  <p className="wrap-anywhere text-xs text-muted-foreground">{provider.email}</p>
                </div>
              </div>
              <AdminStatus value={provider.status} kind="approval" />
            </CardHeader>
            <CardContent className="flex-1 space-y-2 px-4 text-sm">
              <p className="wrap-anywhere">{provider.offerings.slice(0, 3).join(" · ") || "No services submitted"}
                {provider.offerings.length > 3 && ` +${provider.offerings.length - 3} more`}</p>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>{provider.coverage.join(", ") || "No service PINs submitted"}</span>
              </p>
            </CardContent>
            <CardFooter className="flex flex-wrap items-start gap-2 border-t px-4 pt-3">
              <Button asChild variant="outline" size="sm" className="min-h-9">
                <Link to="/admin/providers/$providerId" params={{ providerId: provider.id }}>View profile <ArrowUpRight aria-hidden="true" /></Link>
              </Button>
              {provider.approval === "pending" && <AdminReviewActions title={name} target={{ providerId: provider.id }} action="reject" />}
            </CardFooter>
          </Card>
        </li>;
      })}
    </ul> : <AdminEmpty title="No providers found" description="Try another search or status filter." />}
    <AdminPagination label="Provider" page={page} pages={pages} total={total}
      onPage={next => void navigate({ search: previous => ({ ...previous, page: next }), resetScroll: false })} />
  </>;
}
