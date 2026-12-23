import { createFileRoute, redirect } from "@tanstack/react-router";
import { getWorkspace } from "../workspace.functions";
import { ProfileForm, useDashboardActions } from "../dashboard-common";
import { DashboardError, DashboardPending } from "../dashboard-state";
import { isProviderPage, type ProviderPage } from "../provider-pages";
import { CustomerDashboard, type CustomerDashboardSearch } from "../customer-dashboard";

export const Route = createFileRoute("/dashboard")({
  headers: () => ({ "Cache-Control": "private, no-store" }),
  validateSearch: (search: Record<string, unknown>): Omit<CustomerDashboardSearch, "view"> & { view?: ProviderPage } => ({
    view: isProviderPage(search.view) ? search.view : undefined,
    serviceId: typeof search.serviceId === "string" ? search.serviceId : undefined,
    postalCode: typeof search.postalCode === "string" ? search.postalCode : undefined,
    retry: typeof search.retry === "string" ? search.retry : undefined,
  }),
  loaderDeps: ({ search: { serviceId, postalCode, view } }) => ({ serviceId, postalCode, view }),
  loader: async ({ deps: { serviceId, postalCode, view }, location }) => {
    const workspace = await getWorkspace({ data: { serviceId, postalCode } });
    if (workspace.role === "provider") {
      throw redirect({ to: "/provider/$view", params: { view: view ?? "overview" }, hash: location.hash, replace: true });
    }
    if (workspace.role === "customer" && !view && !serviceId && !postalCode) throw redirect({ to: "/", replace: true });
    return workspace;
  },
  component: Dashboard,
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
});

function Dashboard() {
  const workspace = Route.useLoaderData();
  const search = Route.useSearch();
  const { signOut, signOutError } = useDashboardActions(workspace.role);
  if (workspace.role !== "customer") return null;
  return <CustomerDashboard workspace={workspace}
    search={{ ...search, view: search.view === "requests" || search.view === "profile" ? search.view : "overview" }}
    signOut={signOut} signOutError={signOutError}
    profileForm={<ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone}
      name={workspace.viewer.name} defaultPostalCode={workspace.profile?.postalCode}
      email={workspace.viewer.email} canChangeEmail={workspace.canChangeEmail} />} />;
}
