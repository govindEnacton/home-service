import { useEffect, useId, useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { House, ShieldCheck, Wrench } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { authRoutes } from "@/lib/auth-routes";
import { getWorkspace, markInboxRead, reviewCategory, reviewProvider, saveProfile } from "../workspace.functions";
import { StatusBadge } from "../status-badge";
import { ActionForm, formValue } from "../action-form";
import { splitPostalCodes } from "../provider-details";
import { ProviderDashboard } from "../provider-dashboard";
import type { DashboardView } from "../dashboard-shell";
import { CustomerDashboard, type CustomerDashboardSearch } from "../customer-dashboard";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): Omit<CustomerDashboardSearch, "view"> & { view?: DashboardView } => ({
    view: search.view === "profile" || search.view === "requests" || search.view === "overview" || search.view === "availability" || search.view === "services" ? search.view : undefined,
    serviceId: typeof search.serviceId === "string" ? search.serviceId : undefined,
    postalCode: typeof search.postalCode === "string" ? search.postalCode : undefined,
    retry: typeof search.retry === "string" ? search.retry : undefined,
  }),
  loaderDeps: ({ search: { serviceId, postalCode } }) => ({ serviceId, postalCode }),
  loader: ({ deps }) => getWorkspace({ data: deps }),
  component: Dashboard,
  errorComponent: DashboardError,
  pendingComponent: () => <div className="mx-auto max-w-5xl space-y-4 p-8"><Skeleton className="h-9 w-56" /><Skeleton className="h-32 w-full" /></div>,
});

type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
type WorkspaceFor<Role extends Workspace["role"]> = Extract<Workspace, { role: Role }>;
function DashboardError() {
  const router = useRouter();
  return <main className="mx-auto max-w-lg px-5 py-12">
    <Card>
      <CardHeader>
        <CardTitle><h1>Couldn’t load your dashboard</h1></CardTitle>
        <CardDescription>Try again to reload your profile and requests.</CardDescription>
      </CardHeader>
      <CardContent><Button onClick={() => void router.invalidate()}>Try again</Button></CardContent>
    </Card>
  </main>;
}

function Dashboard() {
  const workspace = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  useEffect(() => {
    const stream = new EventSource("/api/updates");
    const refresh = () => void router.invalidate();
    stream.addEventListener("workspace", refresh);
    return () => stream.close();
  }, [router]);
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const signOut = (
    <Button variant="outline" disabled={signingOut} onClick={async () => {
      setSigningOut(true);
      setSignOutError(false);
      try {
        const result = await authClient.signOut();
        if (result.error) throw new Error();
        await navigate({ to: authRoutes[workspace.role].login });
      } catch {
        setSignOutError(true);
      } finally {
        setSigningOut(false);
      }
    }}>{signingOut ? "Signing out…" : "Sign out"}</Button>
  );
  if (workspace.role === "customer") {
    return <CustomerDashboard workspace={workspace} search={{ ...search, view: search.view === "requests" || search.view === "profile" ? search.view : undefined }} signOut={signOut} signOutError={signOutError}
      profileForm={<ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone}
        name={workspace.viewer.name} defaultPostalCode={workspace.profile?.postalCode} />} />;
  }
  if (workspace.role === "provider") {
    return <ProviderDashboard workspace={workspace} view={search.view} signOut={signOut} signOutError={signOutError}
      profileForm={<ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone} areas={workspace.areas} />} />;
  }
  const unread = workspace.inbox.filter((item) => !item.readAt).length;
  const sectionLinks = [["profiles", "Provider profiles"], ["offerings", "Service offerings"], ["categories", "Category suggestions"], ["inbox", "Notifications"]];
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5 text-primary"><House className="size-5" aria-hidden="true" /><span className="font-semibold text-foreground">Home Service</span></div>
          <div className="flex items-center gap-3"><span className="hidden max-w-40 truncate text-sm text-muted-foreground sm:inline">{workspace.viewer.name}</span>
            {signOut}
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-6 sm:px-8 sm:py-9 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Dashboard sections" className="flex flex-wrap items-start gap-2 lg:sticky lg:top-6 lg:flex-col lg:self-start">
          {sectionLinks.map(([id, label]) => <Button key={id} variant="ghost" asChild><a href={`#${id}`}>{label}
            {id === "inbox" && unread > 0 && <Badge aria-label={`${unread} unread`}>{unread}</Badge>}
          </a></Button>)}
        </nav>
        <main className="min-w-0 space-y-7">
          <div className="border-b pb-6"><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Provider approvals</h1><p className="mt-2 text-sm text-muted-foreground sm:text-base">Review profiles and offerings before they appear in search.</p></div>
          {signOutError && <Alert variant="destructive"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
          <AdminDashboard workspace={workspace} />
          <Inbox items={workspace.inbox} />
        </main>
      </div>
    </>
  );
}

function ProfileForm({ address, phone, areas, name, defaultPostalCode }: {
  address?: string | null; phone?: string | null; areas?: string[]; name?: string; defaultPostalCode?: string | null;
}) {
  return <Card id="profile">
    <CardHeader><CardTitle><h2>{areas ? "Provider profile" : "Customer profile"}</h2></CardTitle>
      <CardDescription>{areas ? "Set your contact details and the postal codes where you take jobs." : "Manage the contact details and default address used when booking a service."}</CardDescription></CardHeader>
    <CardContent>
      <ActionForm success="Profile saved." onAction={(form) => saveProfile({ data: {
        address: formValue(form, "address"), phone: formValue(form, "phone"),
        name: areas ? undefined : formValue(form, "name"),
        postalCode: areas ? undefined : formValue(form, "defaultPostalCode").trim() || null,
        postalCodes: splitPostalCodes(formValue(form, "postalCodes")),
      } })}>
        {(busy) => <FieldGroup>
          {!areas && <Field><FieldLabel htmlFor="profile-name">Full name</FieldLabel><Input id="profile-name" name="name" defaultValue={name} autoComplete="name" maxLength={100} required /></Field>}
          <Field><FieldLabel htmlFor="profile-address">Profile address</FieldLabel><Input id="profile-address" name="address" defaultValue={address ?? ""} maxLength={400} required /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="phone">Phone number</FieldLabel><Input id="phone" name="phone" defaultValue={phone ?? ""} type="tel" autoComplete="tel" maxLength={24} required /></Field>
            {areas ? <Field><FieldLabel htmlFor="postal-codes">Service postal codes</FieldLabel><Input id="postal-codes" name="postalCodes" defaultValue={areas.join(", ")} placeholder="380001, 380002" required /></Field>
              : <Field><FieldLabel htmlFor="default-postal-code">Default postal code</FieldLabel><Input id="default-postal-code" name="defaultPostalCode" defaultValue={defaultPostalCode ?? ""} autoComplete="postal-code" maxLength={12} /></Field>}
          </div>
          <div><Button disabled={busy}>Save profile</Button></div>
        </FieldGroup>}
      </ActionForm>
    </CardContent>
  </Card>;
}

function ReviewForm(target: { providerId: string; serviceId?: string } | { categoryId: string }) {
  const reasonId = useId();
  return <ActionForm onAction={(form) => {
    const decision = formValue(form, "decision") === "rejected" ? "rejected" : "approved";
    const reason = formValue(form, "reason");
    return "categoryId" in target ? reviewCategory({ data: { id: target.categoryId, decision, reason } }) : reviewProvider({ data: { ...target, decision, reason } });
  }}>
    {(busy) => <div className="flex flex-wrap items-end gap-2">
      <Field className="w-full flex-1 basis-52"><FieldLabel htmlFor={reasonId}>Reason for rejection</FieldLabel><Input id={reasonId} name="reason" maxLength={400} /></Field>
      <Button name="decision" value="approved" disabled={busy}>{"categoryId" in target ? "Approve category" : target.serviceId ? "Approve offering" : "Approve profile"}</Button>
      <Button variant="outline" name="decision" value="rejected" disabled={busy}>Reject</Button>
    </div>}
  </ActionForm>;
}

function AdminDashboard({ workspace }: { workspace: WorkspaceFor<"admin"> }) {
  return <>
    <Card id="profiles">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><ShieldCheck size={17} aria-hidden="true" />Provider profiles</h2></CardTitle></CardHeader>
      <CardContent>{workspace.profiles.length ? <ul className="divide-y">{workspace.profiles.map((profile) => <li key={profile.providerId} className="space-y-2 py-4 first:pt-0 last:pb-0">
        <div className="flex items-center gap-2"><p className="font-semibold">{profile.name}</p><StatusBadge status="Pending" /></div><p className="text-muted-foreground">{[profile.address, profile.phone].filter(Boolean).join(" · ")}</p><ReviewForm providerId={profile.providerId} />
      </li>)}</ul> : <p className="text-muted-foreground">No provider profiles are waiting for review.</p>}</CardContent>
    </Card>
    <Card id="offerings">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><Wrench size={17} aria-hidden="true" />Service offerings</h2></CardTitle></CardHeader>
      <CardContent>{workspace.offerings.length ? <ul className="divide-y">{workspace.offerings.map((offer) => <li key={`${offer.providerId}/${offer.serviceId}`} className="space-y-2 py-4 first:pt-0 last:pb-0">
        <div className="flex items-center gap-2"><p className="font-semibold">{offer.serviceName} · {offer.name}</p><StatusBadge status="Pending" /></div><ReviewForm providerId={offer.providerId} serviceId={offer.serviceId} />
      </li>)}</ul> : <p className="text-muted-foreground">No service offerings are waiting for review.</p>}</CardContent>
    </Card>
    <Card id="categories">
      <CardHeader><CardTitle><h2>Category suggestions</h2></CardTitle></CardHeader>
      <CardContent>{workspace.suggestions.length ? <ul className="divide-y">{workspace.suggestions.map((suggestion) => <li key={suggestion.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
        <div className="flex items-center gap-2"><p className="font-semibold">{suggestion.name} · {suggestion.providerName}</p><StatusBadge status="Pending" /></div><ReviewForm categoryId={suggestion.id} />
      </li>)}</ul> : <p className="text-muted-foreground">No categories are waiting for review.</p>}</CardContent>
    </Card>
  </>;
}

function Inbox({ items }: { items: Workspace["inbox"] }) {
  const hasUnread = items.some((item) => !item.readAt);
  return <Card id="inbox">
    <CardHeader><CardTitle><h2>Notifications</h2></CardTitle></CardHeader>
    <CardContent className="space-y-3">
      {hasUnread && <ActionForm onAction={() => markInboxRead()}>{(busy) => <Button variant="outline" disabled={busy}>Mark all as read</Button>}</ActionForm>}
      {items.length ? <ul className="divide-y">{items.map((item) => <li key={item.id} className="flex items-start justify-between gap-3 py-2">
        {item.requestId ? <Button asChild variant="link" className="h-auto min-h-0 min-w-0 flex-1 justify-start px-0 text-left">
          <a href={`#request-${item.requestId}`}><span className="min-w-0 whitespace-normal wrap-anywhere">{item.message}</span></a>
        </Button> : <span className="min-w-0 wrap-anywhere">{item.message}</span>}
        {!item.readAt && <Badge variant="secondary" className="shrink-0">Unread</Badge>}
      </li>)}</ul> : <p className="text-muted-foreground">Updates will appear here.</p>}
    </CardContent>
  </Card>;
}
