import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { requestStatusLabels } from "./request-list";
import { slotBookingLabels } from "./slot-booking-status";

export function AdminHeading({ title, description }: { title: string; description: string }) {
  const router = useRouter();
  return <header className="flex flex-wrap items-start justify-between gap-3">
    <div><h1 id="admin-page-title" tabIndex={-1} className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">{description}</p></div>
    <Button type="button" variant="outline" className="min-h-10" onClick={() => void router.invalidate()}>
      <RefreshCw aria-hidden="true" /> Refresh
    </Button>
  </header>;
}

export function AdminFilters({ query, placeholder, status, choices, onSearch, onStatus }: {
  query?: string; placeholder: string; status: string; choices: ReadonlyArray<readonly [string, string]>;
  onSearch: (query: string) => void; onStatus: (status: string) => void;
}) {
  return <div className="flex flex-wrap items-center gap-2">
    <form role="search" className="flex w-full max-w-sm items-center gap-2" onSubmit={event => {
      event.preventDefault();
      onSearch(String(new FormData(event.currentTarget).get("query") ?? "").trim());
    }}>
      <Input type="search" aria-label="Search records" name="query" key={query ?? ""} defaultValue={query} placeholder={placeholder} maxLength={100} className="h-10 min-w-0" />
      <Button variant="outline" type="submit" size="icon" className="size-10 shrink-0" aria-label="Search"><Search aria-hidden="true" /></Button>
    </form>
    <NativeSelect aria-label="Status" value={status} onChange={event => onStatus(event.target.value)} className="[&>select]:h-10">
      {choices.map(([value, label]) => <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}
    </NativeSelect>
  </div>;
}

export function AdminPagination({ label, page, pages, total, onPage }: { label: string; page: number; pages: number; total: number; onPage: (page: number) => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm text-muted-foreground">
    <span>{total} {total === 1 ? "record" : "records"}</span>
    {pages > 1 && <nav aria-label={`${label} pages`} className="flex items-center gap-2">
      <Button variant="outline" size="icon" className="size-9" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}><ArrowLeft aria-hidden="true" /></Button>
      <span className="tabular-nums">Page {page} of {pages}</span>
      <Button variant="outline" size="icon" className="size-9" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}><ArrowRight aria-hidden="true" /></Button>
    </nav>}
  </div>;
}

export function AdminEmpty({ title, description }: { title: string; description: string }) {
  return <div className="grid gap-1 px-4 py-10 text-center"><p className="font-medium">{title}</p><p className="text-sm text-muted-foreground">{description}</p></div>;
}

export function AdminList({ children }: { children: ReactNode }) {
  return <Card className="overflow-hidden rounded-xl py-0 shadow-none"><CardContent className="px-0">{children}</CardContent></Card>;
}

export function AdminDetails({ id, title, description, onDismiss, children }: {
  id?: string; title: string; description: string; onDismiss: () => void; children: ReactNode;
}) {
  const lastRecord = useRef(id);
  useEffect(() => { if (id) lastRecord.current = id; }, [id]);
  return <Sheet open={Boolean(id)} onOpenChange={open => { if (!open) onDismiss(); }}>
    <SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-lg" onCloseAutoFocus={event => {
      event.preventDefault();
      (document.getElementById(`admin-record-${lastRecord.current}`) ?? document.getElementById("admin-page-title"))?.focus();
    }}>
      <SheetHeader className="border-b pr-14"><SheetTitle className="text-lg">{title}</SheetTitle><SheetDescription>{description}</SheetDescription></SheetHeader>
      <div className="grid gap-5 px-4 pb-6 sm:px-5">{children}</div>
    </SheetContent>
  </Sheet>;
}

const paymentLabels: Partial<Record<string, string>> = {
  creating: "Preparing checkout", pending: "Pending", paid: "Paid", refund_pending: "Refund pending", refunded: "Refunded", review: "Needs review",
};
const bookingLabels: Partial<Record<string, string>> = { ...requestStatusLabels, ...slotBookingLabels, in_progress: "In service" };

export function AdminStatus({ value, kind }: { value: string | null; kind: "booking" | "payment" | "approval" }) {
  if (!value) return <span className="text-sm text-muted-foreground">—</span>;
  const variant = ["approved", "confirmed", "completed", "paid"].includes(value) ? "success"
    : ["pending", "awaiting_payment", "refund_pending", "review"].includes(value) ? "warning"
      : ["cancelled", "rejected", "declined", "unmatched", "hold_expired", "expired", "ended_early", "disabled"].includes(value) ? "negative" : "secondary";
  return <Badge variant={variant} className="capitalize">{kind === "payment" ? paymentLabels[value] ?? value : kind === "booking" ? bookingLabels[value] ?? value : value}</Badge>;
}
