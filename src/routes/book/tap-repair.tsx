import { useRef } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock3, MapPin } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "../../action-form";
import { DashboardError, DashboardPending } from "../../dashboard-state";
import { formatTime } from "../../request-list";
import { getTapRepairContact, getTapRepairTimes, requestTapRepair } from "../../slot-booking.functions";
import { formatBookingAmount, pinPattern, pilotPins, readPin, tapRepairTestAmount } from "../../storefront-catalog";
import { getStorefront } from "../../workspace.functions";

export const Route = createFileRoute("/book/tap-repair")({
  validateSearch: (search: Record<string, unknown>): { slot?: string; pin?: string } => ({
    slot: typeof search.slot === "string" && search.slot.length <= 30 ? search.slot : undefined,
    pin: readPin(search.pin),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const location = await getStorefront();
    const pin = deps.pin ?? location.pin;
    const role = location.role;
    const [slots, contact] = await Promise.all([
      getTapRepairTimes({ data: { pin } }),
      role === "customer" && deps.slot ? getTapRepairContact() : undefined,
    ]);
    return { pin, role, slots, contact };
  },
  headers: () => ({ "Cache-Control": "private, no-store" }),
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
  component: TapRepair,
});

function TapRepair() {
  const { pin, role, slots, contact } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const attempt = useRef<{ id: string; slot: string } | undefined>(undefined);
  const selected = slots.find(({ startsAt }) => startsAt.toISOString() === search.slot);

  return <main className="mx-auto grid max-w-3xl gap-6 px-5 py-8 sm:py-12">
    <Button asChild variant="ghost" className="h-11 justify-self-start"><Link to="/services/$slug" params={{ slug: "tap-repair" }}><ArrowLeft aria-hidden="true" /> Back to Tap repair</Link></Button>
    <header className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Book Tap repair</h1>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" aria-hidden="true" /> About 45 minutes <span aria-hidden="true">·</span> Times in IST</p>
      <p className="text-sm">{formatBookingAmount(tapRepairTestAmount)} in Test Mode, payable once a provider accepts.</p>
      {pin && <p className="flex items-center gap-2 text-sm"><MapPin className="size-4" aria-hidden="true" /> PIN {pin}</p>}
    </header>
    {search.slot && !selected && <Alert><AlertDescription>That time is no longer available. Choose another time below.</AlertDescription></Alert>}
    {!selected || !contact || !pin || !search.slot ? <Card>
      <CardHeader><CardTitle><h2>Available times</h2></CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        {slots.length ? <ul className="grid gap-2 sm:grid-cols-2">
          {slots.map(({ startsAt }) => <li key={startsAt.toISOString()}><Button asChild className="h-11 w-full justify-start" variant={selected?.startsAt.getTime() === startsAt.getTime() ? "default" : "outline"}>
            <Link to="/book/tap-repair" search={{ pin, slot: startsAt.toISOString() }} aria-current={selected?.startsAt.getTime() === startsAt.getTime() ? "true" : undefined}>{formatTime(startsAt)}</Link>
          </Button></li>)}
        </ul> : <p className="text-sm text-muted-foreground">{!pin ? "Set your service PIN to see times."
          : !pilotPins.includes(pin) ? "This PIN is outside the Surat pilot area."
          : "No Tap repair times are available for this PIN over the next 14 days."}</p>}
        {selected && !role && <Button asChild className="h-11 justify-self-start">
          <Link to="/login" search={{ next: "tap-repair", pin, slot: selected.startsAt.toISOString() }}>Sign in to request this time</Link>
        </Button>}
        {selected && role && role !== "customer" && <p className="text-sm text-muted-foreground">Use a customer account to request a visit.</p>}
      </CardContent>
    </Card> : <Card>
      <CardHeader><CardTitle><h2>Confirm visit details</h2></CardTitle><p className="text-sm text-muted-foreground">{formatTime(selected.startsAt)}</p></CardHeader>
      <CardContent>
        <ActionForm onAction={async (form) => {
          const slot = selected.startsAt.toISOString();
          if (attempt.current?.slot !== slot) attempt.current = { slot, id: crypto.randomUUID() };
          const result = await requestTapRepair({ data: { id: attempt.current.id, startsAt: slot, pin: formValue(form, "pin"),
            name: formValue(form, "name"), phone: formValue(form, "phone"), address: formValue(form, "address") } });
          await navigate({ to: "/book/$id", params: { id: result.id } });
        }}>{(busy) => <fieldset disabled={busy} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="visit-name">Full name</FieldLabel><Input id="visit-name" name="name" autoComplete="name" defaultValue={contact.name} required maxLength={100} /></Field>
            <Field><FieldLabel htmlFor="visit-phone">Phone number</FieldLabel><Input id="visit-phone" name="phone" type="tel" autoComplete="tel" defaultValue={contact.phone ?? ""} required maxLength={24} /></Field>
          </div>
          <Field><FieldLabel htmlFor="visit-address">Visit address</FieldLabel><Textarea id="visit-address" name="address" autoComplete="street-address" defaultValue={contact.pin === pin ? contact.address ?? "" : ""} required maxLength={400} /></Field>
          <Field><FieldLabel htmlFor="visit-pin">Visit PIN code</FieldLabel><Input id="visit-pin" name="pin" className="max-w-40" inputMode="numeric" autoComplete="postal-code" pattern={pinPattern.source} defaultValue={pin} required maxLength={6} aria-describedby="visit-pin-help" />
            <FieldDescription id="visit-pin-help">If you change the PIN, we’ll check the time against the new location.</FieldDescription></Field>
          <div className="flex flex-wrap gap-3"><Button className="h-11">Find a provider</Button><Button asChild variant="outline" className="h-11"><Link to="/book/tap-repair" search={{ pin }}>Choose another time</Link></Button></div>
        </fieldset>}</ActionForm>
      </CardContent>
    </Card>}
  </main>;
}
