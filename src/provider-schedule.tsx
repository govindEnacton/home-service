import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin, Plus } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ActionForm, formValue } from "./action-form";
import { readSlot, timeSlot } from "./provider-details";
import { SlotFields } from "./provider-slot";
import type { ProviderWorkspace } from "./provider-setup";
import { formatTime, requestStatusLabels } from "./request-list";
import { saveAvailability } from "./workspace.functions";

const zone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
const label = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone: zone });
const weekday = label({ weekday: "short" });
const fullDay = label({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const weekRange = label({ day: "numeric", month: "long", year: "numeric" });
const clock = label({ hour: "numeric", minute: "2-digit" });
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
          <Button asChild size="sm" variant="outline"><Link to="/dashboard" search={{ view: "requests" }} hash={`request-${request.id}`} aria-label={`Review ${request.description}`}>Review <ArrowRight /></Link></Button>
        </div>
      </li>)}</ul> : <p className="text-muted-foreground">You’re all caught up. New service requests will appear here.</p>}
      {pending.length > 4 && <Button asChild variant="link" className="mt-2 px-0"><Link to="/dashboard" search={{ view: "requests" }}>See all requests <ArrowRight /></Link></Button>}
    </CardContent>
  </Card>;
}

export function ProviderSchedule({ workspace }: { workspace: ProviderWorkspace }) {
  const today = dayKey.format(new Date());
  const [day, setDay] = useState(today);
  const [adding, setAdding] = useState(false);
  const firstDay = addDays(day, -((asDate(day).getUTCDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  const now = Date.now();
  const visits = new Map<number, ProviderWorkspace["requests"][number]>();

  // Visits stay in the agenda after their availability window has ended.
  const windows = new Map(workspace.slots.map((slot) => [slot.startsAt.getTime(), slot]));
  for (const request of workspace.requests) {
    const visit = request.visit;
    if (!visit || (!visit.confirmedAt && visit.holdUntil.getTime() <= now)) continue;
    visits.set(visit.startsAt.getTime(), request);
    windows.set(visit.startsAt.getTime(), { startsAt: visit.startsAt, endsAt: visit.endsAt, reserved: true });
  }
  const agenda = [...windows.values()].filter(({ startsAt, endsAt }) => dayKey.format(startsAt) <= day && dayKey.format(endsAt.getTime() - 1) >= day)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

  return <>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-[2.5rem]">Availability</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">See your confirmed visits and add time slots for new requests.</p></div>
      <Sheet open={adding} onOpenChange={setAdding}>
        <SheetTrigger asChild><Button disabled={!workspace.profile}><Plus />Add a time slot</Button></SheetTrigger>
        <SheetContent className="overflow-y-auto">
          <SheetHeader><SheetTitle>Add a time slot</SheetTitle><SheetDescription>Enter a visit window in India Standard Time.</SheetDescription></SheetHeader>
          <div className="px-4 pb-4">
            <ActionForm onAction={async (form) => {
              const start = formValue(form, "startsAt");
              const slot = readSlot(start, formValue(form, "endsAt"));
              const checked = timeSlot.safeParse(slot);
              if (!checked.success) throw new Error(checked.error.issues[0].message);
              await saveAvailability({ data: slot });
              setDay(start.slice(0, 10));
              setAdding(false);
            }}>{(busy) => <fieldset disabled={busy} className="space-y-5">
              <SlotFields start={day > today ? day + "T09:00" : undefined} end={day > today ? day + "T10:00" : undefined} />
              <Button>{busy ? "Saving…" : "Add slot"}</Button>
            </fieldset>}</ActionForm>
          </div>
        </SheetContent>
      </Sheet>
    </div>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2.15fr)_minmax(16rem,1fr)]">
      <Card id="availability" className="min-w-0">
        <CardHeader className="gap-4 border-b">
          <div className="flex items-center justify-between gap-2">
            <div><CardTitle><h2 className="font-semibold">{weekRange.formatRange(asDate(firstDay), asDate(days[6]))}</h2></CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">India Standard Time</p></div>
            <div className="flex shrink-0 gap-1">
              <Button variant="outline" size="icon" aria-label="Previous week" onClick={() => setDay(addDays(day, -7))}><ChevronLeft /></Button>
              <Button variant="outline" size="icon" aria-label="Next week" onClick={() => setDay(addDays(day, 7))}><ChevronRight /></Button>
            </div>
          </div>
          <div role="group" aria-label="Select day" className="grid grid-cols-7 gap-1">
            {days.map((date) => <Button key={date} type="button" variant={date === day ? "default" : "secondary"} aria-pressed={day === date}
              aria-label={fullDay.format(asDate(date))} onClick={() => setDay(date)} className="h-auto min-w-0 flex-col gap-1 px-0 py-2">
              <span className="text-[11px] font-normal">{weekday.format(asDate(date))}</span><span className="font-semibold">{Number(date.slice(-2))}</span>
            </Button>)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <h3 className="text-sm font-semibold" aria-live="polite">{fullDay.format(asDate(day))}</h3>
          {agenda.length ? <ul className="space-y-2">{agenda.map(({ startsAt, endsAt, reserved }) => {
            const request = visits.get(startsAt.getTime());
            const pastStart = startsAt.getTime() <= now;
            let status: Parameters<typeof StatusBadge>[0]["status"] = pastStart ? "Started" : "Available";
            if (reserved) status = "Reserved";
            if (request) status = requestStatusLabels[request.status];
            if (request?.status === "accepted") status = request.visit?.confirmedAt ? "Confirmed visit" : "Proposed visit";
            const range = dayKey.format(startsAt) === dayKey.format(endsAt) ? `${clock.format(startsAt)} – ${clock.format(endsAt)}` : `${formatTime(startsAt)} – ${formatTime(endsAt)}`;
            return <li key={startsAt.toISOString()} className="grid items-center gap-2 rounded-lg border bg-muted/60 p-3 sm:grid-cols-[minmax(7rem,.8fr)_minmax(0,1.4fr)_auto]">
              <span className="text-xs font-semibold tabular-nums">{range}</span>
              <div className="min-w-0">{request ? <><Link to="/dashboard" search={{ view: "requests" }} hash={`request-${request.id}`} className="line-clamp-2 wrap-anywhere font-semibold hover:underline">{request.description}</Link>
                <p className="mt-1 text-xs text-muted-foreground">{[request.otherName, request.serviceName].filter(Boolean).join(" · ")}</p></>
                : <><p className="font-medium">{reserved ? "Reserved slot" : pastStart ? "Visit window underway" : "Open for booking"}</p>
                  {!reserved && !pastStart && <p className="mt-1 text-xs text-muted-foreground">Use this slot when proposing a visit.</p>}</>}</div>
              <StatusBadge status={status} />
            </li>;
          })}</ul> : <div className="rounded-lg border border-dashed px-4 py-6 text-center">
            <CalendarDays className="mx-auto mb-2 size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">No visits or slots for this day.</p>
            {workspace.profile && day >= today && <Button variant="link" size="sm" onClick={() => setAdding(true)}>Add availability</Button>}
          </div>}
        </CardContent>
      </Card>
      <NeedsResponse requests={workspace.requests} />
    </div>
  </>;
}
