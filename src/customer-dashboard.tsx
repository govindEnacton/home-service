import { useRef, useState, type ReactNode } from "react";
import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ClipboardList, Droplet, Hammer, House, Search, Sparkles, UserRound, Wrench } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DashboardShell } from "./dashboard-shell";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "./action-form";
import { MappedAddressInput } from "./address-map";
import { formatTime, RequestList, requestStatusLabels } from "./request-list";
import { submitRequest, type getWorkspace } from "./workspace.functions";
import { slotBookingLabels } from "./slot-booking-status";
import { Badge } from "@/components/ui/badge";

export type CustomerDashboardSearch = {
  view?: "requests" | "profile";
  serviceId?: string;
  postalCode?: string;
  retry?: string;
};

type CustomerWorkspace = Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "customer" }>;
type Booking = CustomerWorkspace["matches"][number] & { serviceId: string; serviceName: string; requestId: string };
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
  const upcoming = workspace.slotBookings.find((booking) => booking.status === "confirmed" && booking.startsAt.getTime() >= Date.now());
  return <DashboardShell workspace={workspace} pages={pages} view={search.view} signOut={signOut} signOutError={signOutError}>
        {search.view === "requests" ? <>
          <h1 className="text-3xl font-semibold tracking-tight">My requests</h1>
          {workspace.slotBookings.length > 0 && <Card><CardHeader><CardTitle><h2>Tap repair bookings</h2></CardTitle></CardHeader><CardContent>
            <ul className="divide-y">{workspace.slotBookings.map((booking) => <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="space-y-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">Tap repair</p><Badge variant={booking.status === "confirmed" || booking.status === "completed" ? "success" : booking.status === "cancelled" ? "negative" : "secondary"}>{slotBookingLabels[booking.status]}</Badge></div>
                <p className="text-sm text-muted-foreground">{[formatTime(booking.startsAt), booking.provider].filter(Boolean).join(" · ")}</p>
                {booking.paymentStatus === "refund_pending" && <p className="text-sm">Refund pending</p>}
                {booking.paymentStatus === "refunded" && <p className="text-sm">Refunded</p>}
              </div>
              <Button asChild variant="outline"><Link to="/book/$id" params={{ id: booking.id }}>View booking</Link></Button>
            </li>)}</ul>
          </CardContent></Card>}
          {(workspace.requests.length > 0 || workspace.slotBookings.length === 0) && <RequestList requests={workspace.requests} showHeading={false} onRetry={(request) => {
            void navigate({ search: { serviceId: request.serviceId, postalCode: request.postalCode ?? undefined, retry: request.id } });
          }} />}
        </> : search.view === "profile" ? <>
          <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
          <div className="max-w-xl">{profileForm}</div>
          <Button asChild variant="outline">
            <Link to="/dashboard" search={(current) => ({ ...current, view: undefined })}>Back to overview</Link>
          </Button>
        </> : <>
          {upcoming && <Card><CardContent className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Upcoming Tap repair visit</h2><p className="text-sm text-muted-foreground">{formatTime(upcoming.startsAt)}</p></div>
            <Button asChild variant="outline"><Link to="/book/$id" params={{ id: upcoming.id }}>View booking</Link></Button></CardContent></Card>}
          <Overview workspace={workspace} search={search} />
        </>}
  </DashboardShell>;
}

function Overview({ workspace, search }: {
  workspace: CustomerWorkspace;
  search: CustomerDashboardSearch;
}) {
  const navigate = useNavigate({ from: "/dashboard" });
  const ready = useHydrated();
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Booking>();
  const trigger = useRef<HTMLButtonElement>(null);
  const postalField = useRef<HTMLInputElement>(null);
  const bookingPostalField = useRef<HTMLInputElement>(null);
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
      <Button asChild variant="link" className="mt-1 px-0"><Link to="/" hash="services">Browse service packages <ArrowRight aria-hidden="true" /></Link></Button>
    </div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <section id="discovery" className="min-w-0 space-y-6" aria-labelledby="services" aria-busy={searching}>
        <Card size="sm">
          <CardContent>
            <form className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={(event) => {
              event.preventDefault();
              void findProviders(service?.id);
            }}>
              <Field>
                <FieldLabel htmlFor="search-postal">Job postal code</FieldLabel>
                <Input key={search.postalCode} ref={postalField} id="search-postal" name="postalCode" defaultValue={search.postalCode ?? workspace.profile?.postalCode ?? ""} pattern={postalPattern} maxLength={12} placeholder="Enter postal code" required />
              </Field>
              <Button disabled={!ready || searching}><Search aria-hidden="true" />{searching ? "Updating…" : service ? "Find providers" : "Set postal code"}</Button>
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
                aria-pressed={active} disabled={!ready || searching} onClick={() => void findProviders(item.id)}>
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
                    setSelected({ ...match, serviceId: service.id, serviceName: service.name, requestId: crypto.randomUUID() });
                  }}>Book provider <ArrowRight aria-hidden="true" /></Button>
                </CardContent>
              </Card>
            </li>)}
          </ul>
        </div>}
      </section>
      <aside aria-label="Request summary">
        <Card size="sm">
          <CardHeader><CardTitle><h2>My requests</h2></CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recent ? <div className="space-y-1">
              <p className="line-clamp-2 wrap-break-word text-sm font-medium">{recent.description}</p>
              <p className="text-sm text-muted-foreground">{recent.otherName}{recent.visit && ` · ${formatTime(recent.visit.startsAt)}`}</p>
              <StatusBadge status={requestStatusLabels[recent.status]} />
            </div> : <p className="text-sm text-muted-foreground">Your requests will appear here after you book a provider.</p>}
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to="/dashboard" search={(search) => ({ ...search, view: "requests" })}>View requests <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </CardContent>
        </Card>
      </aside>
    </div>
    <Sheet open={Boolean(selected)} onOpenChange={(open) => {
      if (open) return;
      setSelected(undefined);
      if (search.retry) {
        void navigate({
          search: (current) => ({ ...current, retry: undefined }),
          replace: true,
          resetScroll: false,
        });
      }
    }}>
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
            <ActionForm onAction={async (form) => {
              await submitRequest({ data: {
                requestId: selected.requestId, serviceId: selected.serviceId, providerId: selected.providerId,
                name: formValue(form, "name"), phone: formValue(form, "phone"),
                postalCode: formValue(form, "postalCode"), address: formValue(form, "address"),
                description: formValue(form, "description"), saveDefault: form.has("saveDefault"),
              } });
              setSelected(undefined);
              await navigate({ search: (current) => ({ ...current, view: "requests", retry: undefined }) });
            }}>
              {(busy) => <fieldset disabled={busy}><FieldGroup className="gap-3">
                <Field><FieldLabel htmlFor="booking-name">Full name</FieldLabel>
                  <Input id="booking-name" name="name" defaultValue={workspace.viewer.name} autoComplete="name" maxLength={100} required />
                </Field>
                <Field><FieldLabel htmlFor="booking-phone">Phone number</FieldLabel>
                  <Input id="booking-phone" name="phone" defaultValue={workspace.viewer.phone ?? ""} type="tel" autoComplete="tel" maxLength={24} required />
                </Field>
                <MappedAddressInput id="job-address" label="Job address" defaultValue={retry?.address ?? workspace.profile?.address}
                  postalField={bookingPostalField} disabled={busy} />
                <Field><FieldLabel htmlFor="booking-postal">Job postal code</FieldLabel>
                  <Input ref={bookingPostalField} id="booking-postal" name="postalCode" defaultValue={search.postalCode} autoComplete="postal-code" pattern={postalPattern} maxLength={12} required />
                </Field>
                {workspace.profile?.address && <Field orientation="horizontal">
                  <Input id="save-default" name="saveDefault" type="checkbox" className="size-4 min-h-0 shrink-0 p-0" />
                  <FieldLabel htmlFor="save-default">Save this as my default address</FieldLabel>
                </Field>}
                <Field><FieldLabel htmlFor="description">Work description</FieldLabel>
                  <Textarea id="description" name="description" defaultValue={retry?.description} maxLength={1000} required />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button>{busy ? "Sending…" : "Send request"}</Button>
                  <SheetClose asChild><Button type="button" variant="ghost">Cancel</Button></SheetClose>
                </div>
              </FieldGroup></fieldset>}
            </ActionForm>
          </div>
        </>}
      </SheetContent>
    </Sheet>
  </>;
}
