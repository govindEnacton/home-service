import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BriefcaseBusiness, CalendarDays, ClipboardList, LayoutDashboard, UserRound } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ProviderProfile } from "./provider-profile";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardShell } from "./dashboard-shell";
import type { ProviderPage } from "./provider-pages";
import { ProviderSetup, type ProviderWorkspace } from "./provider-setup";
import { ProviderSchedule, NeedsResponse } from "./provider-schedule";
import { RequestList } from "./request-list";

const pages = [
  { label: "Overview", view: "overview", icon: LayoutDashboard },
  { label: "Requests", view: "requests", icon: ClipboardList },
  { label: "Availability", view: "availability", icon: CalendarDays },
  { label: "My services", view: "profile", hash: "offerings", icon: BriefcaseBusiness },
  { label: "Profile", view: "profile", icon: UserRound },
] as const;
const statusLabels = { pending: "Pending", approved: "Approved", rejected: "Rejected" } as const;

export function ProviderDashboard({ workspace, view = "availability", signOut, signOutError, emailVerificationFailed }: {
  workspace: ProviderWorkspace; view?: ProviderPage; signOut: ReactNode; signOutError: boolean; emailVerificationFailed?: boolean;
}) {
  const profile = workspace.profile;
  return <DashboardShell workspace={workspace} pages={pages} view={view} signOut={signOut} signOutError={signOutError}>

    {view === "availability" && profile && profile.approval !== "approved" && <Alert><AlertDescription>
      <StatusBadge status={statusLabels[profile.approval]} /><p>{profile.approval === "pending" ? "Your provider profile is awaiting review. Customers can find you once your profile and a service are approved." : `Your profile needs an update. ${profile.reason ?? ""}`}</p>
      <Link to="/provider/$view" params={{ view: "profile" }} className="underline underline-offset-4">View profile</Link>
    </AlertDescription></Alert>}
    {view !== "availability" && <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{view === "profile" ? "Profile" : pages.find((page) => page.view === view)?.label}</h1>}
    {!profile && <ProviderSetup key={workspace.viewer.id} workspace={workspace} />}
    {view === "availability" && <ProviderSchedule workspace={workspace} />}
    {view === "requests" && <RequestList provider requests={workspace.requests} slots={workspace.slots} showHeading={false} />}
    {view === "profile" && profile && <ProviderProfile workspace={workspace} profile={profile} emailVerificationFailed={emailVerificationFailed} />}
    {view === "overview" && profile && <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>Service profile</CardTitle></CardHeader><CardContent className="space-y-3">
        <p>Profile review <StatusBadge status={statusLabels[profile.approval]} /></p>
        <p className="text-muted-foreground">{workspace.offerings.filter((item) => item.approval === "approved").length} approved services · {workspace.areas.length} service postal codes</p>
        <Button asChild variant="outline"><Link to="/provider/$view" params={{ view: "profile" }} hash="offerings">Manage services</Link></Button>
      </CardContent></Card><NeedsResponse requests={workspace.requests} />
    </div>}
  </DashboardShell>;
}
