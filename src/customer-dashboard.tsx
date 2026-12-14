import { useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ClipboardList, Droplet, Hammer, House, Search, Sparkles, UserRound, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DashboardShell } from "./dashboard-shell";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "./action-form";
import { CustomerSetup, ProfileChecklist } from "./customer-setup";
import { formatTime, RequestList, requestStatusLabels } from "./request-list";
import { submitRequest, type getWorkspace } from "./workspace.functions";

export type CustomerDashboardSearch = {
  view?: "requests" | "profile";
  serviceId?: string;
  postalCode?: string;
  retry?: string;
};

type CustomerWorkspace = Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "customer" }>;
type Offering = CustomerWorkspace["matches"][number] & { serviceId: string; serviceName: string };
const postalPattern = "[A-Za-z0-9][A-Za-z0-9 \\-]{1,10}[A-Za-z0-9]";
const serviceIcons = new Map([
  ["carpentry", Hammer], ["plumbing", Droplet], ["cleaning", Sparkles],
]);
const pages = [
  { label: "Overview", view: undefined, icon: House },
  { label: "My requests", view: "requests", icon: ClipboardList },
  { label: "Profile", view: "profile", icon: UserRound },
] as const;

export function CustomerDashboard({ workspace, search, profileForm, signOut, signOutError }: {
  workspace: CustomerWorkspace;
  search: CustomerDashboardSearch;
  profileForm: ReactNode;
  signOut: ReactNode;
  signOutError: boolean;
}) {
  const navigate = useNavigate({ from: "/dashboard" });
  const ready = Boolean(workspace.profile?.address && workspace.viewer.phone);
  const [setupSaved, setSetupSaved] = useState(false);
  return <DashboardShell workspace={workspace} pages={pages} view={search.view} signOut={signOut} signOutError={signOutError}>
        {search.view === "requests" ? <>
          <h1 className="text-3xl font-semibold tracking-tight">My requests</h1>
          <RequestList requests={workspace.requests} showHeading={false} onRetry={(request) => {
            void navigate({ search: { serviceId: request.serviceId, postalCode: request.postalCode ?? undefined, retry: request.id } });
          }} />
        </> : search.view === "profile" ? <>
          <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
          {ready ? <div className="max-w-xl space-y-3">
            {setupSaved && <p role="status" className="text-sm font-medium">Profile saved.</p>}
            {profileForm}
          </div> : <CustomerSetup initialPhone={workspace.viewer.phone} initialAddress={workspace.profile?.address} onSave={() => setSetupSaved(true)} />}
          <Button asChild variant="outline">
            <Link to="/dashboard" search={(current) => ({ ...current, view: undefined })}>Back to overview</Link>
          </Button>
        </> : <Overview workspace={workspace} search={search} ready={ready} />}
  </DashboardShell>;
}

function Overview({ workspace, search, ready }: {
  workspace: CustomerWorkspace;
  search: CustomerDashboardSearch;
  ready: boolean;
}) {
  const navigate = useNavigate({ from: "/dashboard" });
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Offering>();
  const trigger = useRef<HTMLButtonElement>(null);
  const postalField = useRef<HTMLInputElement>(null);
  const service = workspace.catalog.find((item) => item.id === search.serviceId);
  const retry = workspace.requests.find((request) => request.id === search.retry);
  const recent = workspace.requests.find(({ status }) => status === "accepted" || status === "in_progress" || status === "pending") ?? workspace.requests[0];

  async function findProviders(serviceId?: string) {
    const postalCode = postalField.current?.validity.valid ? postalField.current.value.trim().toUpperCase() : undefined;
    setSearching(true);
    try {
      await navigate({ search: { serviceId, postalCode }, resetScroll: false });
    } finally {
      setSearching(false);
    }
    if (!postalCode) postalField.current?.focus();
  }

  return <>
    <div>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Find home services</h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">Choose a service to find approved providers in your area.</p>
    </div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_17rem] xl:grid-rows-[auto_1fr]">
      {!ready && <div className="xl:col-start-2 xl:row-start-1"><ProfileChecklist phone={workspace.viewer.phone} address={workspace.profile?.address} /></div>}
      <section id="discovery" className="min-w-0 space-y-6 xl:col-start-1 xl:row-start-1 xl:row-span-2" aria-labelledby="services" aria-busy={searching}>
        <Card size="sm">
          <CardContent>
            <form className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={(event) => {
              event.preventDefault();
              void findProviders(service?.id);
            }}>
              <Field>
                <FieldLabel htmlFor="search-postal">Job postal code</FieldLabel>
                <Input key={search.postalCode} ref={postalField} id="search-postal" name="postalCode" defaultValue={search.postalCode} pattern={postalPattern} maxLength={12} placeholder="Enter postal code" required />
              </Field>
              <Button disabled={searching}><Search aria-hidden="true" />{searching ? "Updating…" : service ? "Find providers" : "Set postal code"}</Button>
            </form>
          </CardContent>
        </Card>
        <div>
          <h2 id="services" className="text-xl font-semibold tracking-tight">Services</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {workspace.catalog.map((item) => {
              const Icon = serviceIcons.get(item.name.toLowerCase()) ?? Wrench;
              const active = service?.id === item.id;
              return <Button key={item.id} type="button" variant={active ? "default" : "outline"}
                className="h-auto min-h-22 min-w-0 flex-col items-start justify-center gap-2 px-3 py-3 text-left whitespace-normal"
                aria-pressed={active} disabled={searching} onClick={() => void findProviders(item.id)}>
                <Icon className="size-5" aria-hidden="true" />
                <span className="wrap-anywhere">{item.name}</span>
              </Button>;
            })}
          </div>
        </div>
        {service && !search.postalCode && <p className="text-sm text-muted-foreground" role="status">Enter your job postal code to find {service.name.toLowerCase()} providers.</p>}
        {service && search.postalCode && <div>
          <h2 className="text-xl font-semibold tracking-tight">{service.name} providers in {search.postalCode}</h2>
          {!workspace.matches.length && <p className="mt-2 text-sm text-muted-foreground" role="status">No approved providers match this service and postal code. Try a different service or postal code.</p>}
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
            {workspace.matches.map((match) => <li key={match.providerId} className="min-w-0">
              <Card size="sm" className="h-full">
                <CardHeader className="min-w-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold" aria-hidden="true">
                      {match.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "P"}
                    </span>
                    <div className="min-w-0">
                      <CardTitle><h3 className="wrap-break-word">{match.name}</h3></CardTitle>
                      <CardDescription>{service.name}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {match.nextSlot ? `Next slot ${formatTime(match.nextSlot)}` : "No upcoming slots listed"}
                  </p>
                  <Button type="button" variant="outline" className="w-full justify-between" onClick={(event) => {
                    trigger.current = event.currentTarget;
                    setSelected({ ...match, serviceId: service.id, serviceName: service.name });
                  }}>Book provider <ArrowRight aria-hidden="true" /></Button>
                </CardContent>
              </Card>
            </li>)}
          </ul>
        </div>}
      </section>
      <aside aria-label="Request summary" className={ready ? "xl:col-start-2 xl:row-start-1" : "xl:col-start-2 xl:row-start-2"}>
        <Card size="sm">
          <CardHeader><CardTitle><h2>My requests</h2></CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recent ? <div className="space-y-1">
              <p className="line-clamp-2 wrap-break-word text-sm font-medium">{recent.description}</p>
              <p className="text-sm text-muted-foreground">{recent.otherName}{recent.visit && ` · ${formatTime(recent.visit.startsAt)}`}</p>
              <Badge variant="secondary">{requestStatusLabels[recent.status]}</Badge>
            </div> : <p className="text-sm text-muted-foreground">Your requests will appear here after you book a provider.</p>}
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to="/dashboard" search={(search) => ({ ...search, view: "requests" })}>View requests <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </CardContent>
        </Card>
      </aside>
    </div>
    <Sheet open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(undefined); }}>
      <SheetContent className="w-full overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md" onCloseAutoFocus={(event) => {
        if (trigger.current?.isConnected) {
          event.preventDefault();
          trigger.current.focus();
        }
      }}>
        {selected && <>
          <SheetHeader className="px-5 pt-5 pr-12">
            <SheetTitle>Book {selected.name}</SheetTitle>
            <SheetDescription>{selected.serviceName} · The provider will respond and propose a time.</SheetDescription>
          </SheetHeader>
          <div className="px-5 pb-5">
            {ready ? <ActionForm onAction={async (form) => {
              await submitRequest({ data: { serviceId: selected.serviceId, providerId: selected.providerId,
                postalCode: formValue(form, "postalCode"), address: formValue(form, "address"), description: formValue(form, "description") } });
              setSelected(undefined);
              await navigate({ search: (current) => ({ ...current, view: "requests", retry: undefined }) });
            }}>
              {(busy) => <FieldGroup>
                <Field><FieldLabel htmlFor="booking-postal">Job postal code</FieldLabel>
                  <Input id="booking-postal" name="postalCode" defaultValue={search.postalCode} pattern={postalPattern} maxLength={12} required />
                </Field>
                <Field><FieldLabel htmlFor="job-address">Job address</FieldLabel>
                  <Input id="job-address" name="address" defaultValue={retry?.address ?? workspace.profile?.address} maxLength={400} required />
                </Field>
                <Field><FieldLabel htmlFor="description">Work description</FieldLabel>
                  <Textarea id="description" name="description" defaultValue={retry?.description} maxLength={1000} required />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button disabled={busy}>{busy ? "Sending…" : "Send request"}</Button>
                  <SheetClose asChild><Button type="button" variant="ghost" disabled={busy}>Cancel</Button></SheetClose>
                </div>
              </FieldGroup>}
            </ActionForm> : <div className="space-y-3">
              <p className="text-muted-foreground">Add your phone number and address before sending your first request.</p>
              <SheetClose asChild><Button asChild>
                <Link to="/dashboard" search={(current) => ({ ...current, view: "profile" })}>Complete your profile</Link>
              </Button></SheetClose>
            </div>}
          </div>
        </>}
      </SheetContent>
    </Sheet>
  </>;
}
