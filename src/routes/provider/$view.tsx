import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProfileForm, useDashboardActions } from "../../dashboard-common";
import { DashboardError, DashboardPending } from "../../dashboard-state";
import { ProviderDashboard } from "../../provider-dashboard";
import { isProviderPage } from "../../provider-pages";
import { getWorkspace } from "../../workspace.functions";

export const Route = createFileRoute("/provider/$view")({
  loader: async ({ params, location }) => {
    if (!isProviderPage(params.view)) throw notFound();
    const workspace = await getWorkspace({ data: { providerPage: params.view, hash: location.hash } });
    if (workspace.role !== "provider") throw notFound();
    return { workspace, view: params.view };
  },
  component: ProviderPage,
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
});

function ProviderPage() {
  const { workspace, view } = Route.useLoaderData();
  const actions = useDashboardActions(workspace.role);
  return <ProviderDashboard workspace={workspace} view={view} {...actions}
    profileForm={<ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone} areas={workspace.areas} />} />;
}
