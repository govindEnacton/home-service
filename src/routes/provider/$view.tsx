import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { useDashboardActions } from "../../dashboard-common";
import { DashboardError, DashboardPending } from "../../dashboard-state";
import { ProviderDashboard } from "../../provider-dashboard";
import { isProviderPage } from "../../provider-pages";
import { getWorkspace } from "../../workspace.functions";

export const Route = createFileRoute("/provider/$view")({
  validateSearch: (search: Record<string, unknown>): { error?: string } => (
    typeof search.error === "string" ? { error: search.error } : {}
  ),
  loader: async ({ params, location }) => {
    if (!isProviderPage(params.view)) throw notFound();
    const workspace = await getWorkspace({ data: { providerPage: params.view, hash: location.hash } });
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
  const { error } = Route.useSearch();
  return <ProviderDashboard workspace={workspace} view={view} {...actions} emailVerificationFailed={Boolean(error)} />;
}
