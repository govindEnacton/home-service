import { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock3, MapPin } from "lucide-react";
import { cn } from "cn";
import { StatusBadge } from "./status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { availabilityHour, availabilityHours, isAvailabilityHour } from "./provider-details";
import { providerRequestLink } from "./provider-pages";
import type { ProviderWorkspace } from "./provider-setup";
import { formatTime, requestStatusLabels } from "./request-list";
import { saveAvailability } from "./workspace.functions";

const zone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
const label = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone: zone });
const weekday = label({ weekday: "short" });
const fullDay = label({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const weekRange = label({ day: "numeric", month: "long", year: "numeric" });
const clock = label({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
type ScheduleStatus = Parameters<typeof StatusBadge>[0]["status"];
const reservedTone = "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100";
const pastTone = "border-border bg-muted text-muted-foreground";
const idleTone = "border-border bg-card text-card-foreground";
const selectedTone = "border-blue-400 bg-blue-50 text-blue-950 dark:border-blue-600 dark:bg-blue-950 dark:text-blue-100";
const slotTones: Partial<Record<ScheduleStatus, string>> = {
  Available: "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100",
  Held: reservedTone,
  Booked: reservedTone,
  "In Progress": "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100",
  Past: pastTone,
  "Overlaps custom slot": pastTone,
  Completed: "border-slate-600 bg-slate-700 text-white dark:border-slate-400",
  "Ended Early": "border-red-300 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950 dark:text-red-100",
};
const legend = [
  ["Available", "Available"], ["Held", "Held or booked"], ["Completed", "Work done"],
] as const;
const slotLayout = "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-2 py-2 text-center";
const slotGrid = "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4";
type Slot = ProviderWorkspace["slots"][number];
type ProviderRequest = ProviderWorkspace["requests"][number];
type SlotOffer = ProviderWorkspace["slotOffers"][number];
const asDate = (day: string) => new Date(day + "T12:00:00Z");
function addDays(day: string, days: number) {
  const date = asDate(day);
  date.setUTCDate(date.getUTCDate() + days);
  return dayKey.format(date);
}

export function NeedsResponse({ requests }: { requests: ProviderWorkspace["requests"] }) {
  const pending = requests.filter(({ status }) => status === "pending").sort((a, b) =>
    (a.deadline?.getTime() ?? Infinity) - (b.deadline?.getTime() ?? Infinity));
  return <Card>
    <CardHeader><CardTitle><h2 className="flex items-center gap-2 text-lg font-semibold">Needs response <Badge variant="secondary">{pending.length}</Badge></h2></CardTitle></CardHeader>
    <CardContent>
      {pending.length ? <ul className="divide-y">{pending.slice(0, 4).map((request) => <li className="space-y-2 py-3 first:pt-0 last:pb-0" key={request.id}>
        <div className="flex items-start justify-between gap-2"><p className="line-clamp-2 wrap-anywhere font-semibold">{request.description}</p><StatusBadge status="Pending" /></div>
        <p className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{request.serviceName}<MapPin className="size-3" aria-hidden="true" />{request.postalCode}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {request.deadline && <p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3" aria-hidden="true" />Reply by {formatTime(request.deadline)}</p>}
          <Button asChild size="sm" variant="outline"><Link to="/provider/$view" params={{ view: "incoming-requests" }} hash={`request-${request.id}`} aria-label={`Review ${request.description}`}>Review <ArrowRight /></Link></Button>
        </div>
      </li>)}</ul> : <p className="text-muted-foreground">You’re all caught up. New service requests will appear here.</p>}
      {pending.length > 4 && <Button asChild variant="link" className="mt-2 px-0"><Link to="/provider/$view" params={{ view: "incoming-requests" }}>See all requests <ArrowRight /></Link></Button>}
    </CardContent>
  </Card>;
}

export function ProviderSchedule({ workspace }: { workspace: ProviderWorkspace }) {
  const router = useRouter();
  const [now, setNow] = useState(Date.now);
  const [day, setDay] = useState(() => dayKey.format(now));
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Record<number, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setReady(true);
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  const firstDay = addDays(day, -((asDate(day).getUTCDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  const visits = new Map<number, ProviderRequest>();
  const offerVisits = new Map<number, SlotOffer>();

  // Visits stay in the agenda after their availability window has ended.
  const windows = new Map(workspace.slots.map((slot) => [slot.startsAt.getTime(), slot]));
  for (const request of workspace.requests) {
    const visit = request.visit;
    if (!visit || (!visit.confirmedAt && visit.holdUntil.getTime() <= now)) continue;
    const start = visit.startsAt.getTime();
    visits.set(start, request);
    windows.set(start, { startsAt: visit.startsAt, endsAt: visit.endsAt, status: "available", reserved: true });
  }
  for (const offer of workspace.slotOffers) {
    if (offer.cancelledAt || !offer.endsAt || !offer.holdUntil || (!offer.confirmedAt && offer.holdUntil.getTime() <= now)) continue;
    const start = offer.startsAt.getTime();
    offerVisits.set(start, offer);
    windows.set(start, { startsAt: offer.startsAt, endsAt: offer.endsAt, status: "available", reserved: true });
  }
  const custom = [...windows.values()].filter(({ startsAt, endsAt }) =>
    !isAvailabilityHour(startsAt, endsAt) && dayKey.format(startsAt) <= day && dayKey.format(endsAt.getTime() - 1) >= day,
  ).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const grid = Array.from({ length: availabilityHours.end - availabilityHours.start }, (_, index) => {
    const { startsAt, endsAt } = availabilityHour(day, index + availabilityHours.start);
    const existing = windows.get(startsAt.getTime());
    if (existing?.endsAt.getTime() === endsAt.getTime()) return { slot: existing, overlap: false };
    const overlap = custom.some(window => window.startsAt < endsAt && window.endsAt > startsAt);
    const slot: Slot = { startsAt, endsAt, status: "unavailable", reserved: false };
    return { slot, overlap };
  });
  const canEdit = (slot: Slot) => ready && Boolean(workspace.profile) && !slot.reserved && slot.startsAt.getTime() > now;
  const isSelected = (slot: Slot) => draft[slot.startsAt.getTime()] ?? slot.status === "available";
  const editable = [...grid.filter(item => !item.overlap).map(item => item.slot), ...custom].filter(canEdit);
  const hourlySelected = grid.filter(({ slot, overlap }) => !overlap && !slot.reserved &&
    slot.startsAt.getTime() > now && isSelected(slot)).length;
  const changes = editable.filter(slot => isSelected(slot) !== (slot.status === "available"));
  const lockedEdits = Object.keys(draft).some(start => !editable.some(slot => slot.startsAt.getTime() === Number(start)));

  function selectDay(date: string) {
    if (date === day || saving) return;
    setDay(date);
    setDraft({});
    setSaved(false);
    setError("");
  }

  function selectSlots(slots: Slot[], available: boolean) {
    setDraft(current => {
      const next = { ...current };
      for (const slot of slots) {
        const start = slot.startsAt.getTime();
        if (available === (slot.status === "available")) delete next[start];
        else next[start] = available;
      }
      return next;
    });
    setSaved(false);
    setError("");
  }

  async function save() {
    if (saving || !changes.length) return;
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveAvailability({ data: changes.map(slot => ({
        startsAt: slot.startsAt.toISOString(), endsAt: slot.endsAt.toISOString(), available: isSelected(slot),
      })) });
      await router.invalidate();
      setDraft({});
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save availability. Try again.");
      await router.invalidate();
    } finally {
      setSaving(false);
    }
  }

  return <>
    <div className="border-b pb-5">
      <h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-[2.5rem]">Availability</h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">Choose when you’re available for visits.</p>
    </div>
    <div className="grid gap-4">
      <Card id="availability" className="min-w-0 rounded-2xl sm:[--card-spacing:--spacing(6)]">
        <CardHeader className="gap-4 border-b">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Field className="w-auto">
              <FieldLabel htmlFor="availability-date">Select date</FieldLabel>
              <Input id="availability-date" type="date" value={day} disabled={!ready || saving} className="h-10"
                onChange={event => {
                  const date = event.currentTarget.value;
                  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) selectDay(date);
                }} />
            </Field>
            <p role="status" className="text-sm text-muted-foreground">
              <strong className="font-semibold text-foreground">{hourlySelected}</strong> selected / {grid.length} hourly slots
            </p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div><CardTitle><h2 className="font-semibold">{weekRange.formatRange(asDate(firstDay), asDate(days[6]))}</h2></CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">India Standard Time</p></div>
            <div className="flex shrink-0 gap-1">
              <Button variant="outline" size="icon" aria-label="Previous week" disabled={!ready || saving} onClick={() => selectDay(addDays(day, -7))}><ChevronLeft /></Button>
              <Button variant="outline" size="icon" aria-label="Next week" disabled={!ready || saving} onClick={() => selectDay(addDays(day, 7))}><ChevronRight /></Button>
            </div>
          </div>
          <div role="group" aria-label="Select day" className="grid grid-cols-7 gap-1">
            {days.map((date) => <Button key={date} type="button" variant={date === day ? "default" : "secondary"} aria-pressed={day === date} disabled={!ready || saving}
              aria-label={fullDay.format(asDate(date))} onClick={() => selectDay(date)} className="h-auto min-w-0 flex-col gap-1 px-0 py-2">
              <span className="text-[11px] font-normal">{weekday.format(asDate(date))}</span><span className="font-semibold">{Number(date.slice(-2))}</span>
            </Button>)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <h3 className="text-sm font-semibold" aria-live="polite">{fullDay.format(asDate(day))}</h3>
          <p className="text-sm text-muted-foreground">Select the slots you can work, then save. Switching dates discards unsaved changes.</p>
          <ul aria-label="Slot status legend" className="flex flex-wrap gap-2">
            {legend.map(([status, label]) => <li key={status} className={cn("rounded-md border px-2 py-1 text-xs font-medium", slotTones[status] ?? idleTone)}>
              {label}
            </li>)}
          </ul>
          {!workspace.profile && <p className="text-sm text-muted-foreground">Complete your provider setup to manage availability.</p>}
          {editable.length > 0 && <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={saving || editable.every(isSelected)}
              onClick={() => selectSlots(editable, true)}>Select all</Button>
            <Button type="button" variant="outline" disabled={saving || !editable.some(isSelected)}
              onClick={() => selectSlots(editable, false)}>Clear all</Button>
          </div>}
          <ul aria-label="Hourly availability" className={slotGrid}>
            {grid.map(({ slot, overlap }) => <ScheduleSlot key={slot.startsAt.toISOString()} slot={slot}
              request={overlap ? undefined : visits.get(slot.startsAt.getTime())} overlap={overlap}
              offer={overlap ? undefined : offerVisits.get(slot.startsAt.getTime())}
              past={slot.startsAt.getTime() <= now} selected={isSelected(slot)} saving={saving}
              onToggle={!overlap && canEdit(slot) ? () => selectSlots([slot], !isSelected(slot)) : undefined} />)}
          </ul>
          {custom.length > 0 && <>
            <h3 className="text-sm font-semibold">Custom slots</h3>
            <ul aria-label="Custom slots" className={slotGrid}>
              {custom.map(slot => <ScheduleSlot key={slot.startsAt.toISOString()} slot={slot}
                request={visits.get(slot.startsAt.getTime())} past={slot.startsAt.getTime() <= now}
                offer={offerVisits.get(slot.startsAt.getTime())}
                selected={isSelected(slot)} saving={saving}
                onToggle={canEdit(slot) ? () => selectSlots([slot], !isSelected(slot)) : undefined} />)}
            </ul>
          </>}
        </CardContent>
        <CardFooter className="flex-wrap gap-3">
          <Button type="button" disabled={saving || changes.length === 0} onClick={() => void save()}>
            {saving ? "Saving…" : "Save availability"}
          </Button>
          {saved && <p role="status" className="text-sm text-muted-foreground">Availability saved.</p>}
          {lockedEdits && <p role="status" className="text-sm text-muted-foreground">Some slots are now read-only and won’t be changed.</p>}
          {error && <Alert variant="destructive" className="w-full"><AlertDescription>{error}</AlertDescription></Alert>}
        </CardFooter>
      </Card>
      <NeedsResponse requests={workspace.requests} />
    </div>
  </>;
}

function ScheduleSlot({ slot, request, offer, past, overlap, selected, saving, onToggle }: {
  slot: Slot; request?: ProviderRequest; offer?: SlotOffer; past: boolean; overlap?: boolean; selected: boolean;
  saving: boolean; onToggle?: () => void;
}) {
  const { startsAt, endsAt } = slot;
  const range = dayKey.format(startsAt) === dayKey.format(endsAt)
    ? `${clock.format(startsAt)} – ${clock.format(endsAt)}` : `${formatTime(startsAt)} – ${formatTime(endsAt)}`;
  let status: ScheduleStatus = slot.status === "available" ? "Available" : "Unavailable";
  if (past) status = "Past";
  if (overlap) status = "Overlaps custom slot";
  if (slot.reserved) status = "Held";
  if (request) status = request.status === "accepted"
    ? request.visit?.confirmedAt ? "Booked" : "Held"
    : requestStatusLabels[request.status];
  if (offer) status = offer.endedAt ? "Completed" : offer.startedAt ? "In Progress" : offer.confirmedAt ? "Booked" : "Held";

  const changed = Boolean(onToggle) && selected !== (slot.status === "available");
  const tone = changed ? selected ? selectedTone : idleTone : slotTones[status] ?? idleTone;
  return <li className={cn("min-w-0 rounded-lg border", tone)}>
    {onToggle ? <Button type="button" variant="ghost" aria-label={range} aria-pressed={selected} disabled={saving} onClick={onToggle}
      className={cn(slotLayout, "h-full border-0 text-inherit whitespace-normal hover:bg-foreground/5 hover:text-inherit dark:hover:bg-foreground/10")}>
      <span className="text-sm font-semibold tabular-nums">{range}</span>
      <span className="flex items-center gap-1 text-xs">
        {selected && <Check aria-hidden="true" className="size-3!" />}
        {changed ? selected ? "Selected" : "Will be unavailable" : status}
      </span>
    </Button> : <div className={slotLayout}>
        <span className="text-sm font-semibold tabular-nums">{range}</span>
        <span className={status === "Past" ? "sr-only" : "text-xs font-medium"}>{status === "Past" ? "Elapsed" : status === "Completed" ? "Work done" : status}</span>
        {request && <Link {...providerRequestLink(request)}
          className="line-clamp-2 text-xs wrap-anywhere underline underline-offset-2">{request.description}</Link>}
        {offer && <Link to="/provider/$view" params={{ view: "bookings" }} search={{ status: offer.endedAt ? "completed" : "active" }}
          hash={`offer-${offer.id}`} className="text-xs underline underline-offset-2">{offer.packageName}</Link>}
      </div>}
  </li>;
}
