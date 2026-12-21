import { useRef, useState } from "react";
import { createFileRoute, Link, notFound, redirect, useHydrated, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "../../../action-form";
import { DashboardError, DashboardPending } from "../../../dashboard-state";
import { formatTime } from "../../../request-list";
import { getBookingContact, requestPackageBooking } from "../../../slot-booking.functions";
import { formatBookingAmount, pinPattern, pilotPins, readSlotSearch, serviceSlugPattern } from "../../../storefront-catalog";
import { StorefrontLocation } from "../../../storefront-location";
import { getPackageBookingOptions } from "../../../workspace.functions";
import "../../../storefront.css";

export const Route = createFileRoute("/book/service/$slug")({
  validateSearch: readSlotSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ deps, params }) => {
    if (params.slug.length > 80 || !serviceSlugPattern.test(params.slug)) throw notFound();
    const { entry, pin, role, slots, guestPinToSave } = await getPackageBookingOptions({ data: { slug: params.slug, pin: deps.pin } });
    if (!entry) throw notFound();
    if (!entry.testAmount) throw redirect({ to: "/services/$slug", params: { slug: params.slug } });
    const selected = slots.find(({ startsAt }) => startsAt.toISOString() === deps.slot)?.startsAt;
    const contact = role === "customer" && selected ? await getBookingContact() : undefined;
    return { entry, amount: entry.testAmount, pin, role, slots, selected, contact, guestPinToSave };
  },
  headers: () => ({ "Cache-Control": "private, no-store" }),
  errorComponent: DashboardError,
  pendingComponent: DashboardPending,
  component: ServiceBooking,
});

function ServiceBooking() {
  const { entry, amount, pin, role, slots, selected, contact, guestPinToSave } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const attempt = useRef<{ id: string; slot: string; slug: string } | undefined>(undefined);

  return <main className="storefront mx-auto grid max-w-2xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
    <Button asChild variant="ghost" className="h-11 justify-self-start"><Link to="/services/$slug" params={{ slug: entry.slug }}><ArrowLeft aria-hidden="true" /> Back to service</Link></Button>
    <header className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Book {entry.name}</h1>
        <span className="rounded-lg bg-[#f0eaf9] px-3 py-1 text-sm font-semibold text-[#54427b] dark:bg-[#302642] dark:text-[#d9c9fa]">{formatBookingAmount(amount)}</span></div>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" aria-hidden="true" />About {entry.minutes} minutes · Times in IST{pin ? ` · PIN ${pin}` : ""}</p>
      <p className="text-sm text-muted-foreground">Test Mode payment after a provider accepts.</p>
    </header>
    {search.slot && !selected && <Alert><AlertDescription>That time is no longer available. Choose another time below.</AlertDescription></Alert>}
    {!selected || !contact || !pin ? (slots.length > 0 && pin ? <SlotPicker key={`${entry.slug}:${pin}`} slug={entry.slug} pin={pin} role={role} slots={slots} initialSlot={selected} />
      : <Card><CardHeader><CardTitle><h2>Available times</h2></CardTitle></CardHeader><CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{!pin ? "Set your service PIN to see times."
          : !pilotPins.includes(pin) ? "This PIN is outside the Surat pilot area."
          : `No ${entry.name} times are available for this PIN over the next 14 days.`}</p>
        {!pin && <StorefrontLocation guestPinToSave={guestPinToSave} />}
      </CardContent></Card>) : <Card>
      <CardHeader><CardTitle><h2>Confirm visit details</h2></CardTitle><p className="text-sm text-muted-foreground">{formatTime(selected)}</p></CardHeader>
      <CardContent>
        <ActionForm onAction={async (form) => {
          const slot = selected.toISOString();
          if (attempt.current?.slot !== slot || attempt.current.slug !== entry.slug) attempt.current = { slot, slug: entry.slug, id: crypto.randomUUID() };
          const result = await requestPackageBooking({ data: { id: attempt.current.id, slug: entry.slug, startsAt: slot, pin: formValue(form, "pin"),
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
          <div className="flex flex-wrap gap-3"><Button className="h-11">Find a provider</Button><Button asChild variant="outline" className="h-11"><Link to="/book/service/$slug" params={{ slug: entry.slug }} search={{ pin }}>Choose another time</Link></Button></div>
        </fieldset>}</ActionForm>
      </CardContent>
    </Card>}
  </main>;
}

const zone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
const dayLabel = new Intl.DateTimeFormat("en-IN", { timeZone: zone, weekday: "short", month: "long", day: "numeric" });
const clock = new Intl.DateTimeFormat("en-IN", { timeZone: zone, hour: "numeric", minute: "2-digit", hourCycle: "h12" });
const hour = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "numeric", hourCycle: "h23" });

function SlotPicker({ slug, pin, role, slots, initialSlot }: {
  slug: string; pin: string; role?: string; slots: { startsAt: Date }[]; initialSlot?: Date;
}) {
  const ready = useHydrated();
  const first = dayKey.format(slots[0].startsAt);
  const last = dayKey.format(slots[slots.length - 1].startsAt);
  const byDay = new Map<string, Date[]>();
  const cursor = new Date(`${first}T12:00:00Z`);
  while (dayKey.format(cursor) <= last) {
    byDay.set(dayKey.format(cursor), []);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  for (const { startsAt } of slots) byDay.get(dayKey.format(startsAt))?.push(startsAt);
  const [day, setDay] = useState(initialSlot ? dayKey.format(initialSlot) : first);
  const [choice, setChoice] = useState(initialSlot?.toISOString());
  const activeDay = byDay.has(day) ? day : first;
  const times = byDay.get(activeDay) ?? [];
  const selected = times.find(time => time.toISOString() === choice);
  const groups = [
    { label: "Morning", times: times.filter(time => Number(hour.format(time)) < 12) },
    { label: "Afternoon & evening", times: times.filter(time => Number(hour.format(time)) >= 12) },
  ];
  return <Card className="gap-4 rounded-2xl border-[#e6e1f2] shadow-none dark:border-border">
    <CardHeader><CardTitle><h2>Available times</h2></CardTitle></CardHeader>
    <CardContent className="grid gap-4">
      <Field><FieldLabel htmlFor="visit-date">Visit date</FieldLabel>
        <NativeSelect id="visit-date" disabled={!ready} value={activeDay} className="w-full [&>select]:h-11" onChange={event => { setDay(event.target.value); setChoice(undefined); }}>
          {[...byDay].map(([date, availability]) => <NativeSelectOption key={date} value={date}>
            {dayLabel.format(new Date(`${date}T12:00:00Z`))}{availability.length === 0 ? " · No times" : ""}
          </NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <div className="grid gap-3" aria-live="polite">
        {!times.length && <p className="text-sm text-muted-foreground">No times available. Choose another date.</p>}
        {groups.filter(group => group.times.length > 0).map(group => <section key={group.label} aria-label={group.label} className="grid gap-2">
          <h3 className="text-xs font-semibold text-muted-foreground">{group.label}</h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {group.times.map(time => <li key={time.toISOString()}><Button type="button" variant="outline" disabled={!ready} aria-label={formatTime(time)}
              aria-pressed={time === selected} onClick={() => setChoice(time.toISOString())}
              className="h-11 w-full aria-pressed:border-[#65528f] aria-pressed:bg-[#f0eaf9] aria-pressed:text-[#54427b] dark:aria-pressed:bg-[#302642] dark:aria-pressed:text-[#d9c9fa]">{clock.format(time)}</Button></li>)}
          </ul>
        </section>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">{selected ? formatTime(selected) : "Choose a time to continue"}</p>
        {role && role !== "customer" ? <p className="text-sm">Use a customer account to request a visit.</p>
          : selected ? <Button asChild className="h-11">{role === "customer"
            ? <Link to="/book/service/$slug" params={{ slug }} search={{ pin, slot: selected.toISOString() }}>Continue</Link>
            : <Link to="/login" search={{ next: "booking", package: slug, pin, slot: selected.toISOString() }}>Sign in to request this time</Link>}
          </Button> : <Button disabled className="h-11">Continue</Button>}
      </div>
    </CardContent>
  </Card>;
}
