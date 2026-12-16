import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BriefcaseBusiness, CalendarDays, ClipboardList, LayoutDashboard, UserRound, Wrench } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Separator } from "@/components/ui/separator";
import { DashboardShell } from "./dashboard-shell";
import type { ProviderPage } from "./provider-pages";
import { ActionForm, formValue } from "./action-form";
import { ProviderSetup, type ProviderWorkspace } from "./provider-setup";
import { ProviderSchedule, NeedsResponse } from "./provider-schedule";
import { RequestList } from "./request-list";
import { removeOffering, submitOffering, suggestCategory } from "./workspace.functions";

const pages = [
  { label: "Overview", view: "overview", icon: LayoutDashboard },
  { label: "Requests", view: "requests", icon: ClipboardList },
  { label: "Availability", view: "availability", icon: CalendarDays },
  { label: "My services", view: "services", icon: BriefcaseBusiness },
  { label: "Profile", view: "profile", icon: UserRound },
] as const;
const statusLabels = { pending: "Pending", approved: "Approved", rejected: "Rejected" } as const;

export function ProviderDashboard({ workspace, view = "availability", signOut, signOutError, profileForm }: {
  workspace: ProviderWorkspace; view?: ProviderPage; signOut: ReactNode; signOutError: boolean; profileForm: ReactNode;
}) {
  const profile = workspace.profile;
  return <DashboardShell workspace={workspace} pages={pages} view={view} signOut={signOut} signOutError={signOutError}>

    {view === "availability" && profile && profile.approval !== "approved" && <Alert><AlertDescription>
      <StatusBadge status={statusLabels[profile.approval]} /><p>{profile.approval === "pending" ? "Your provider profile is awaiting review. Customers can find you once your profile and a service are approved." : `Your profile needs an update. ${profile.reason ?? ""}`}</p>
      <Link to="/provider/$view" params={{ view: "profile" }} className="underline underline-offset-4">View profile</Link>
    </AlertDescription></Alert>}
    {view !== "availability" && <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{pages.find((page) => page.view === view)?.label}</h1>}
    {!profile && <ProviderSetup key={workspace.viewer.id} workspace={workspace} />}
    {view === "availability" && <ProviderSchedule workspace={workspace} />}
    {view === "requests" && <RequestList provider requests={workspace.requests} slots={workspace.slots} showHeading={false} />}
    {view === "services" && profile && <div className="max-w-2xl space-y-5"><ProviderServices workspace={workspace} /></div>}
    {view === "profile" && profile && <div className="max-w-2xl space-y-4">
      <p className="flex items-center gap-2 text-sm">Profile status <StatusBadge status={statusLabels[profile.approval]} /></p>
      {profile.reason && <p className="text-sm">{profile.reason}</p>}{profileForm}
    </div>}
    {view === "overview" && profile && <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card><CardHeader><CardTitle>Service profile</CardTitle></CardHeader><CardContent className="space-y-3">
        <p>Profile review <StatusBadge status={statusLabels[profile.approval]} /></p>
        <p className="text-muted-foreground">{workspace.offerings.filter((item) => item.approval === "approved").length} approved services · {workspace.areas.length} service postal codes</p>
        <Button asChild variant="outline"><Link to="/provider/$view" params={{ view: "services" }}>Manage services</Link></Button>
      </CardContent></Card><NeedsResponse requests={workspace.requests} />
    </div>}
  </DashboardShell>;
}

function ServiceSelect({ catalog }: { catalog: ProviderWorkspace["catalog"] }) {
  return <Field>
    <FieldLabel htmlFor="offering">Service</FieldLabel>
    <NativeSelect key={catalog.map((item) => item.id).join(",")} className="w-full" id="offering" name="serviceId" defaultValue="" required>
      <NativeSelectOption value="" disabled>Choose a service</NativeSelectOption>
      {catalog.map((item) => <NativeSelectOption key={item.id} value={item.id}>{item.name}</NativeSelectOption>)}
    </NativeSelect>
  </Field>;
}

function ProviderServices({ workspace }: { workspace: ProviderWorkspace }) {
  const available = workspace.catalog.filter((item) => !workspace.offerings.some((offering) => offering.id === item.id && offering.approval !== "rejected"));
  return <>
    <Card id="offerings">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><Wrench size={17} aria-hidden="true" />Service offerings</h2></CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {workspace.offerings.length > 0 && <ul className="divide-y">{workspace.offerings.map((item) => <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div><p className="font-medium">{item.name}</p>{item.reason && <p className="text-muted-foreground">{item.reason}</p>}</div><div className="flex flex-wrap items-center justify-end gap-2"><StatusBadge status={statusLabels[item.approval]} />
            <ActionForm onAction={() => removeOffering({ data: { serviceId: item.id } })}>
              {(busy) => <Button size="sm" variant="ghost" disabled={busy} aria-label={`Remove ${item.name} offering`}>Remove</Button>}
            </ActionForm>
          </div>
        </li>)}</ul>}
        {workspace.offerings.length > 0 && available.length > 0 && <Separator />}
        {available.length > 0 && <ActionForm onAction={(form) => submitOffering({ data: { serviceId: formValue(form, "serviceId") } })}>
          {(busy) => <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]"><ServiceSelect catalog={available} /><Button disabled={busy}>Submit offering</Button></div>}
        </ActionForm>}
      </CardContent>
    </Card>
    <Card id="categories">
      <CardHeader><CardTitle><h2>Category suggestions</h2></CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {workspace.suggestions.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-2">
          <span>{item.name}</span><StatusBadge status={statusLabels[item.approval]} />{item.reason && <p className="w-full text-muted-foreground">{item.reason}</p>}
        </div>)}
        <ActionForm success="Suggestion sent for review." onAction={(form) => suggestCategory({ data: { name: formValue(form, "name") } })}>
          {(busy) => <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]"><Field><FieldLabel htmlFor="category-name">New category name</FieldLabel><Input id="category-name" name="name" maxLength={80} required /></Field><Button disabled={busy}>Suggest category</Button></div>}
        </ActionForm>
      </CardContent>
    </Card>
  </>;
}
