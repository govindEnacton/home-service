import { useEffect, useId, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { ActionForm, formValue } from "./action-form";
import { actOnRequest, getStartCode, type getWorkspace } from "./workspace.functions";
import type { RequestAction } from "./workflow.server";

export const requestStatusLabels = {
  pending: "Pending", accepted: "Accepted", declined: "Declined", expired: "Expired",
  cancelled: "Cancelled", in_progress: "In Progress", completed: "Completed", ended_early: "Ended Early",
} as const;
const slotDay = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric" });
const slotTime = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
const formatter = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
export const formatTime = (value: Date | string) => formatter.format(new Date(value));

type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
type Request = Extract<Workspace, { role: "customer" }>["requests"][number];
type Slot = Extract<Workspace, { role: "provider" }>["slots"][number];

function timeRemaining(deadline: Date, now: number) {
  const minutes = Math.max(0, Math.ceil((deadline.getTime() - now) / 60_000));
  const hours = Math.floor(minutes / 60);
  return minutes === 0 ? "deadline reached" : `${hours > 0 ? `${hours}h ` : ""}${minutes % 60}m left`;
}

export function RequestList({ provider = false, requests, slots = [], onRetry, onAccepted, emptyMessage, showHeading = true }: {
  provider?: boolean; requests: Request[]; slots?: Slot[]; onRetry?: (request: Request) => void; onAccepted?: (request: Request) => Promise<void>; emptyMessage?: string; showHeading?: boolean;
}) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, 15_000);
    return () => clearInterval(timer);
  }, []);

  return <section id="requests" aria-labelledby={showHeading ? "requests-title" : undefined}>
    {showHeading && <h2 id="requests-title" className="mb-3 flex items-center gap-2 text-xl font-semibold"><ClipboardList size={19} aria-hidden="true" />{provider ? "Incoming requests" : "My requests"}</h2>}
    <Card><CardContent>
      {requests.length ? <ul className="divide-y">{requests.map((request) => <li className="scroll-mt-20 space-y-3 py-4 first:pt-0 last:pb-0" id={`request-${request.id}`} key={request.id}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold">{request.serviceName}</h3><p className="mt-1 wrap-break-word">{request.description}</p>
            <p className="mt-1 text-muted-foreground">{[request.otherName, request.postalCode].filter(Boolean).join(" · ")}</p>
          </div>
          <StatusBadge status={requestStatusLabels[request.status]} />
        </div>
        {request.deadline && request.status === "pending" && <p className="text-muted-foreground">Response due {formatTime(request.deadline)}{now ? ` · ${timeRemaining(request.deadline, now)}` : ""}</p>}
        {request.visit && <div className="space-y-1 text-muted-foreground">
          <p><StatusBadge status={request.visit.confirmedAt ? "Confirmed visit" : "Proposed visit"} /> · {formatTime(request.visit.startsAt)} – {formatTime(request.visit.endsAt)}</p>
          {!request.visit.confirmedAt && <p>Confirm by {formatTime(request.visit.holdUntil)}{now ? ` · ${timeRemaining(request.visit.holdUntil, now)}` : ""}</p>}
        </div>}
        {request.status === "accepted" && !request.visit && <p className="text-muted-foreground">Waiting for a new visit time.</p>}
        {provider && request.address && <p><strong>Job address</strong> · {request.address}</p>}
        {request.otherPhone && <p><strong>{provider ? "Customer phone" : "Provider phone"}</strong> · {request.otherPhone}</p>}
        {request.reason && <p><strong>Reason</strong> · {request.reason}</p>}
        <RequestActions provider={provider} request={request} slots={slots} now={now} onAccepted={onAccepted} />
        {onRetry && request.postalCode && ["expired", "declined", "cancelled", "ended_early"].includes(request.status) &&
          <Button variant="outline" onClick={() => onRetry(request)}>{request.status === "expired" || request.status === "declined" ? "Choose another provider" : "New request"}</Button>}
      </li>)}</ul> : <p className="text-muted-foreground">{emptyMessage ?? (provider ? "New requests will appear here once customers find your approved offerings." : "Requests you send to a provider will appear here.")}</p>}
    </CardContent></Card>
  </section>;
}

function RequestActions({ request, provider, slots, now, onAccepted }: { request: Request; provider: boolean; slots: Slot[]; now: number; onAccepted?: (request: Request) => Promise<void> }) {
  const id = useId();
  const [close, setClose] = useState(false);
  const [start, setStart] = useState<{ code: string; expiresAt: string }>();
  const pending = request.status === "pending" && (!request.deadline || request.deadline.getTime() > now);
  const accepted = request.status === "accepted";
  const progress = request.status === "in_progress";
  const held = request.visit && !request.visit.confirmedAt && request.visit.holdUntil.getTime() > now;
  const confirmed = Boolean(request.visit?.confirmedAt);
  const available = slots.filter((slot) => slot.status === "available" && !slot.reserved && slot.startsAt.getTime() > now);
  const slotsByDay = new Map<string, Slot[]>();
  if (provider && (pending || (accepted && !confirmed && !held))) {
    for (const slot of available) {
      const day = slotDay.format(slot.startsAt);
      const windows = slotsByDay.get(day);
      if (windows) windows.push(slot);
      else slotsByDay.set(day, [slot]);
    }
  }
  const send = (action: RequestAction, extra?: { slotStart?: string; reason?: string; code?: string }) => actOnRequest({ data: { requestId: request.id, action, ...extra } });
  return <>
    {provider && (pending || (accepted && !confirmed && !held)) && <>
      {available.length > 0 ? <ActionForm onAction={async form => {
        await send("propose", { slotStart: formValue(form, "slot") });
        if (pending) await onAccepted?.(request);
      }}>
        {(busy) => <div className="flex flex-wrap items-end gap-2">
          <Field className="w-auto max-w-full"><FieldLabel htmlFor={`${id}-slot`}>Visit slot</FieldLabel>
            <NativeSelect id={`${id}-slot`} name="slot" defaultValue="" required><NativeSelectOption value="" disabled>Choose an available slot</NativeSelectOption>
              {[...slotsByDay].map(([day, windows]) => <NativeSelectOptGroup key={day} label={day}>
                {windows.map((slot) => {
                  const end = slotDay.format(slot.endsAt) === day ? slotTime.format(slot.endsAt) : formatTime(slot.endsAt);
                  return <NativeSelectOption key={slot.startsAt.toISOString()} value={slot.startsAt.toISOString()}>{slotTime.format(slot.startsAt)} – {end}</NativeSelectOption>;
                })}
              </NativeSelectOptGroup>)}
            </NativeSelect>
          </Field><Button disabled={busy}>{pending ? "Accept and propose" : "Propose another time"}</Button>
        </div>}
      </ActionForm> : <Button variant="outline" asChild><Link to="/provider/$view" params={{ view: "availability" }}>Manage availability</Link></Button>}
      {pending && <ActionForm onAction={() => send("decline")}>{(busy) => <Button variant="outline" disabled={busy}>Decline request</Button>}</ActionForm>}
    </>}
    {!provider && accepted && held && <ActionForm onAction={(form) => send(formValue(form, "choice") === "different" ? "reschedule" : "confirm")}>
      {(busy) => <div className="flex flex-wrap gap-2"><Button name="choice" value="confirm" disabled={busy}>Confirm visit</Button>
        <Button name="choice" value="different" variant="outline" disabled={busy}>Request a different time</Button></div>}
    </ActionForm>}
    {accepted && confirmed && (provider ? <ActionForm onAction={(form) => send("start", { code: formValue(form, "code") })}>
      {(busy) => <div className="flex flex-wrap items-end gap-2"><Field className="w-40"><FieldLabel htmlFor={`${id}-code`}>Start code</FieldLabel>
        <Input id={`${id}-code`} name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></Field><Button disabled={busy}>Start visit</Button></div>}
    </ActionForm> : <>
      <ActionForm onAction={async () => setStart(await getStartCode({ data: { requestId: request.id } }))}>
        {(busy) => <Button disabled={busy}>Show start code</Button>}
      </ActionForm>
      {start && (new Date(start.expiresAt).getTime() > now
        ? <p role="status">Share <strong className="font-mono text-lg">{start.code}</strong> when the provider arrives. Valid for 10 minutes after it was issued.</p>
        : <p role="status">The start code expired. Show a new code when the provider arrives.</p>)}
    </>)}
    {progress && provider && <ActionForm onAction={() => send("complete")}>{(busy) => <Button disabled={busy}>Mark complete</Button>}</ActionForm>}
    {(accepted || progress || (pending && !provider)) && (close
      ? <ActionForm onAction={async (form) => { await send(progress ? "end" : "cancel", { reason: formValue(form, "reason") }); setClose(false); }}>
          {(busy) => <div className="flex flex-wrap items-end gap-2">
            {!pending && <Field className="max-w-xs"><FieldLabel htmlFor={`${id}-reason`}>Reason</FieldLabel><Input id={`${id}-reason`} name="reason" maxLength={400} required /></Field>}
            <Button variant="destructive" disabled={busy}>{progress ? "Confirm early ending" : "Confirm cancellation"}</Button>
            <Button variant="ghost" type="button" onClick={() => setClose(false)}>Go back</Button>
          </div>}
        </ActionForm>
      : <Button variant="outline" type="button" onClick={() => setClose(true)}>{progress ? "End visit early" : "Cancel request"}</Button>)}
  </>;
}
