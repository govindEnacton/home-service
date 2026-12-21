import { createFileRoute, notFound, redirect, useHydrated, useLocation } from "@tanstack/react-router";
import { useDashboardActions } from "../../dashboard-common";
import { DashboardError, DashboardPending } from "../../dashboard-state";
import { ProviderDashboard } from "../../provider-dashboard";
import { bookingGroup, isBookingGroup, isProviderPage, type BookingGroup } from "../../provider-pages";
import { getWorkspace } from "../../workspace.functions";

export const Route = createFileRoute("/provider/$view")({
  validateSearch: (search: Record<string, unknown>): { error?: string; status?: BookingGroup } => ({
    error: typeof search.error === "string" ? search.error : undefined,
    status: isBookingGroup(search.status) ? search.status : undefined,
  }),
  loader: async ({ params, location }) => {
    if (!isProviderPage(params.view)) throw notFound();
    const status = "status" in location.search ? location.search.status : undefined;
    const workspace = await getWorkspace({ data: { providerPage: params.view, hash: location.hash, status: isBookingGroup(status) ? status : undefined } });
    if (workspace.role !== "provider") throw notFound();
    if (params.view === "services") throw redirect({ to: "/provider/$view", params: { view: "profile" }, hash: "offerings", replace: true });
    return { workspace, view: params.view };
  },
  component: ProviderPage,
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
});

function ProviderPage() {
  const { workspace, view } = Route.useLoaderData();
  const actions = useDashboardActions(workspace.role);
  const { error, status } = Route.useSearch();
  const hash = useLocation({ select: location => location.hash });
  const hydrated = useHydrated();
  const linked = hydrated && view === "bookings" && !status ? workspace.requests.find(request => hash === `request-${request.id}`) : undefined;
  return <ProviderDashboard workspace={workspace} view={view} {...actions}
    bookingStatus={status ?? (linked ? bookingGroup(linked) : undefined)} emailVerificationFailed={Boolean(error)} />;
}
