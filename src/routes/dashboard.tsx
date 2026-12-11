import { useEffect, useId, useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowRight, House, Search, ShieldCheck, Wrench } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { authRoutes } from "@/lib/auth-routes";
import { getWorkspace, markInboxRead, removeOffering, reviewCategory, reviewProvider, saveAvailability, saveProfile, submitOffering, submitRequest, suggestCategory } from "../workspace.functions";
import { ActionForm, formValue } from "../action-form";
import { formatTime, RequestList } from "../request-list";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): { serviceId?: string; postalCode?: string; retry?: string } => ({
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
type Catalog = WorkspaceFor<"customer">["catalog"];
const statusLabels = {
  pending: "Pending", approved: "Approved", rejected: "Rejected",
  accepted: "Accepted", declined: "Declined", completed: "Completed",
};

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
  const unread = workspace.inbox.filter((item) => !item.readAt).length;
  const title = workspace.role === "admin" ? "Provider approvals" : workspace.role === "provider" ? "Provider dashboard" : "Find home services";
  const description = workspace.role === "admin" ? "Review profiles and offerings before they appear in search."
    : workspace.role === "provider" ? "Manage your offerings and see incoming service requests."
    : "Choose a service and postal code to see approved providers in your area.";
  const sectionLinks = workspace.role === "admin" ? [["profiles", "Provider profiles"], ["offerings", "Service offerings"], ["categories", "Category suggestions"], ["inbox", "Notifications"]]
    : workspace.role === "provider" ? [["requests", "Incoming requests"], ["availability", "Availability"], ["profile", "Provider profile"], ["offerings", "Service offerings"], ["categories", "Category suggestions"], ["inbox", "Notifications"]]
    : [["discovery", "Find a provider"], ["requests", "My requests"], ["profile", "Customer profile"], ["inbox", "Notifications"]];
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5 text-primary"><House className="size-5" aria-hidden="true" /><span className="font-semibold text-foreground">Home Service</span></div>
          <div className="flex items-center gap-3"><span className="hidden max-w-40 truncate text-sm text-muted-foreground sm:inline">{workspace.viewer.name}</span>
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
          <div className="border-b pb-6"><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 text-sm text-muted-foreground sm:text-base">{description}</p></div>
          {signOutError && <Alert variant="destructive"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
          {workspace.role === "admin" && <AdminDashboard workspace={workspace} />}
          {workspace.role === "provider" && <ProviderDashboard workspace={workspace} />}
          {workspace.role === "customer" && <CustomerDashboard key={`${search.serviceId}:${search.postalCode}:${search.retry}`} workspace={workspace} search={search} />}
          <Inbox items={workspace.inbox} />
        </main>
      </div>
    </>
  );
}

function ServiceSelect({ catalog, id, selected }: { catalog: Catalog; id: string; selected?: string }) {
  return <Field>
    <FieldLabel htmlFor={id}>Service</FieldLabel>
    <NativeSelect key={`${selected}:${catalog.map((item) => item.id).join(",")}`} className="w-full" id={id} name="serviceId" defaultValue={selected ?? ""} required>
      <NativeSelectOption value="" disabled>Choose a service</NativeSelectOption>
      {catalog.map((item) => <NativeSelectOption key={item.id} value={item.id}>{item.name}</NativeSelectOption>)}
    </NativeSelect>
  </Field>;
}

function ProfileForm({ address, phone, areas }: { address?: string | null; phone?: string | null; areas?: string[] }) {
  return <Card id="profile">
    <CardHeader><CardTitle><h2>{areas ? "Provider profile" : "Customer profile"}</h2></CardTitle>
      <CardDescription>{areas ? "Set your contact details and the postal codes where you take jobs." : "Save a default address and phone number before sending a request."}</CardDescription></CardHeader>
    <CardContent>
      <ActionForm success="Profile saved." onAction={(form) => saveProfile({ data: {
        address: formValue(form, "address"), phone: formValue(form, "phone"),
        postalCodes: formValue(form, "postalCodes").split(",").map((value) => value.trim()).filter(Boolean),
      } })}>
        {(busy) => <FieldGroup>
          <Field><FieldLabel htmlFor="profile-address">Profile address</FieldLabel><Input id="profile-address" name="address" defaultValue={address ?? ""} maxLength={400} required /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="phone">Phone number</FieldLabel><Input id="phone" name="phone" defaultValue={phone ?? ""} type="tel" autoComplete="tel" maxLength={24} required /></Field>
            {areas && <Field><FieldLabel htmlFor="postal-codes">Service postal codes</FieldLabel><Input id="postal-codes" name="postalCodes" defaultValue={areas.join(", ")} placeholder="380001, 380002" required /></Field>}
          </div>
          <div><Button disabled={busy}>Save profile</Button></div>
        </FieldGroup>}
      </ActionForm>
    </CardContent>
  </Card>;
}

function CustomerDashboard({ workspace, search }: { workspace: WorkspaceFor<"customer">; search: { serviceId?: string; postalCode?: string; retry?: string } }) {
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<WorkspaceFor<"customer">["matches"][number]>();
  const [searching, setSearching] = useState(false);
  const ready = Boolean(workspace.profile && workspace.viewer.phone);
  const retry = workspace.requests.find((request) => request.id === search.retry);

  async function findProviders(filters: typeof search, scrollToResults = false) {
    setSearching(true);
    setSelected(undefined);
    try {
      await navigate({ search: filters, hash: scrollToResults ? "discovery" : undefined, resetScroll: false });
    } finally {
      setSearching(false);
    }
  }

  return <>
    {!ready && <Alert>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
        <span>Add your address and phone number before sending your first request.</span>
        <Button asChild variant="outline"><a href="#profile">Set up your profile</a></Button>
      </AlertDescription>
    </Alert>}
    <section id="discovery" aria-labelledby="discovery-title" aria-busy={searching}>
      <Card>
        <CardHeader><CardTitle><h2 id="discovery-title" className="flex items-center gap-2"><Search size={17} aria-hidden="true" />Find a provider</h2></CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <form className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            void findProviders({ serviceId: formValue(form, "serviceId"), postalCode: formValue(form, "postalCode").trim().toUpperCase() });
          }}>
            <ServiceSelect id="search-service" catalog={workspace.catalog} selected={search.serviceId} />
            <Field><FieldLabel htmlFor="search-postal">Job postal code</FieldLabel><Input id="search-postal" name="postalCode" defaultValue={search.postalCode} pattern="[A-Za-z0-9][A-Za-z0-9 \-]{1,10}[A-Za-z0-9]" maxLength={12} required /></Field>
            <Button disabled={searching}>{searching ? "Finding providers…" : "Find providers"}</Button>
          </form>
          {search.serviceId && search.postalCode && <div aria-live="polite">
            {workspace.matches.length ? <ul className="divide-y border-t">{workspace.matches.map((match) => <li key={match.providerId} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
              <div><p className="font-semibold">{match.name}</p><p className="mt-1 text-muted-foreground">{match.nextSlot ? `Next available ${formatTime(match.nextSlot)}` : "No published time slots"}</p></div>
              <Button type="button" variant="outline" disabled={searching} onClick={() => setSelected(match)}>Request service <ArrowRight aria-hidden="true" /></Button>
            </li>)}</ul> : <p className="text-muted-foreground">No approved providers match this service and postal code. Try another postal code.</p>}
          </div>}
        </CardContent>
      </Card>
    </section>
    {selected && search.serviceId && search.postalCode && <Card key={selected.providerId}>
      <CardHeader><CardTitle><h2>Request service from {selected.name}</h2></CardTitle><CardDescription>Job postal code {search.postalCode}</CardDescription></CardHeader>
      <CardContent>
        {ready ? <ActionForm onAction={async (form) => {
          await submitRequest({ data: { serviceId: search.serviceId!, postalCode: search.postalCode!, providerId: selected.providerId,
            address: formValue(form, "address"), description: formValue(form, "description") } });
          setSelected(undefined);
        }}>
          {(busy) => <FieldGroup>
            <Field><FieldLabel htmlFor="job-address">Job address</FieldLabel><Input id="job-address" name="address" defaultValue={retry?.address ?? workspace.profile?.address} maxLength={400} required /></Field>
            <Field><FieldLabel htmlFor="description">Work description</FieldLabel><Textarea id="description" name="description" defaultValue={retry?.description} maxLength={1000} required /></Field>
            <div className="flex flex-wrap gap-2"><Button disabled={busy}>Send request</Button><Button type="button" variant="ghost" onClick={() => setSelected(undefined)}>Cancel</Button></div>
          </FieldGroup>}
        </ActionForm> : <Button asChild variant="outline"><a href="#profile">Complete your profile to send a request</a></Button>}
      </CardContent>
    </Card>}
    <RequestList requests={workspace.requests} onRetry={(request) => {
      void findProviders({ serviceId: request.serviceId, postalCode: request.postalCode ?? undefined, retry: request.id }, true);
    }} />
    <ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone} />
  </>;
}

function ProviderDashboard({ workspace }: { workspace: WorkspaceFor<"provider"> }) {
  const available = workspace.catalog.filter((item) => !workspace.offerings.some((offering) => offering.id === item.id && offering.approval !== "rejected"));
  return <>
    <RequestList provider requests={workspace.requests} slots={workspace.slots} />
    <Availability slots={workspace.slots} ready={Boolean(workspace.profile)} />
    {workspace.profile && <div className="flex flex-wrap items-center gap-2 text-sm"><span>Profile status</span><Badge variant="secondary">{statusLabels[workspace.profile.approval]}</Badge>{workspace.profile.reason && <span>{workspace.profile.reason}</span>}</div>}
    <ProfileForm address={workspace.profile?.address} phone={workspace.viewer.phone} areas={workspace.areas} />
    <Card id="offerings">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><Wrench size={17} aria-hidden="true" />Service offerings</h2></CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {workspace.offerings.length > 0 && <ul className="divide-y">{workspace.offerings.map((item) => <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div><p className="font-medium">{item.name}</p>{item.reason && <p className="text-muted-foreground">{item.reason}</p>}</div><div className="flex flex-wrap items-center justify-end gap-2"><Badge variant="secondary">{statusLabels[item.approval]}</Badge>
            <ActionForm onAction={() => removeOffering({ data: { serviceId: item.id } })}>
              {(busy) => <Button size="sm" variant="ghost" disabled={busy} aria-label={`Remove ${item.name} offering`}>Remove</Button>}
            </ActionForm>
          </div>
        </li>)}</ul>}
        {workspace.offerings.length > 0 && workspace.profile && available.length > 0 && <Separator />}
        {!workspace.profile && <p className="text-muted-foreground">Save your provider profile to add services for review.</p>}
        {workspace.profile && available.length > 0 && <ActionForm onAction={(form) => submitOffering({ data: { serviceId: formValue(form, "serviceId") } })}>
          {(busy) => <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]"><ServiceSelect id="offering" catalog={available} /><Button disabled={busy}>Submit offering</Button></div>}
        </ActionForm>}
      </CardContent>
    </Card>
    {workspace.profile && <Card id="categories">
      <CardHeader><CardTitle><h2>Category suggestions</h2></CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {workspace.suggestions.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-2">
          <span>{item.name}</span><Badge variant="secondary">{statusLabels[item.approval]}</Badge>{item.reason && <p className="w-full text-muted-foreground">{item.reason}</p>}
        </div>)}
        <ActionForm success="Suggestion sent for review." onAction={(form) => suggestCategory({ data: { name: formValue(form, "name") } })}>
          {(busy) => <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]"><Field><FieldLabel htmlFor="category-name">New category name</FieldLabel><Input id="category-name" name="name" maxLength={80} required /></Field><Button disabled={busy}>Suggest category</Button></div>}
        </ActionForm>
      </CardContent>
    </Card>}
  </>;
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
        <p className="font-semibold">{profile.name}</p><p className="text-muted-foreground">{[profile.address, profile.phone].filter(Boolean).join(" · ")}</p><ReviewForm providerId={profile.providerId} />
      </li>)}</ul> : <p className="text-muted-foreground">No provider profiles are waiting for review.</p>}</CardContent>
    </Card>
    <Card id="offerings">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><Wrench size={17} aria-hidden="true" />Service offerings</h2></CardTitle></CardHeader>
      <CardContent>{workspace.offerings.length ? <ul className="divide-y">{workspace.offerings.map((offer) => <li key={`${offer.providerId}/${offer.serviceId}`} className="space-y-2 py-4 first:pt-0 last:pb-0">
        <p className="font-semibold">{offer.serviceName} · {offer.name}</p><ReviewForm providerId={offer.providerId} serviceId={offer.serviceId} />
      </li>)}</ul> : <p className="text-muted-foreground">No service offerings are waiting for review.</p>}</CardContent>
    </Card>
    <Card id="categories">
      <CardHeader><CardTitle><h2>Category suggestions</h2></CardTitle></CardHeader>
      <CardContent>{workspace.suggestions.length ? <ul className="divide-y">{workspace.suggestions.map((suggestion) => <li key={suggestion.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
        <p className="font-semibold">{suggestion.name} · {suggestion.providerName}</p><ReviewForm categoryId={suggestion.id} />
      </li>)}</ul> : <p className="text-muted-foreground">No categories are waiting for review.</p>}</CardContent>
    </Card>
  </>;
}

function Availability({ slots, ready }: { slots: WorkspaceFor<"provider">["slots"]; ready: boolean }) {
  return <Card id="availability">
    <CardHeader><CardTitle><h2>Availability</h2></CardTitle><CardDescription>Add fixed visit windows. Enter times in your device’s timezone.</CardDescription></CardHeader>
    <CardContent className="space-y-4">
      {slots.length > 0 && <ul className="divide-y">{slots.map((slot) => <li key={slot.startsAt.toISOString()} className="flex flex-wrap justify-between gap-2 py-2">
        <span>{formatTime(slot.startsAt)} – {formatTime(slot.endsAt)}</span><Badge variant="secondary">{slot.reserved ? "Reserved" : "Available"}</Badge>
      </li>)}</ul>}
      {ready ? <ActionForm success="Availability added." onAction={(form) => saveAvailability({ data: {
        startsAt: new Date(formValue(form, "startsAt")).toISOString(), endsAt: new Date(formValue(form, "endsAt")).toISOString(),
      } })}>
        {(busy) => <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Field><FieldLabel htmlFor="starts-at">Slot start</FieldLabel><Input id="starts-at" name="startsAt" type="datetime-local" required /></Field>
          <Field><FieldLabel htmlFor="ends-at">Slot end</FieldLabel><Input id="ends-at" name="endsAt" type="datetime-local" required /></Field>
          <Button disabled={busy}>Add slot</Button>
        </div>}
      </ActionForm> : <p className="text-muted-foreground">Save your provider profile to add availability.</p>}
    </CardContent>
  </Card>;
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
