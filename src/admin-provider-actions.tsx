import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { ActionForm, formValue } from "./action-form";
import { reviewCategory, reviewProvider, setAdminProviderAccess } from "./workspace.functions";

type ReviewTarget = { providerId: string; serviceId?: string } | { categoryId: string };

export function AdminReviewActions({ title, target, action }: { title: string; target: ReviewTarget; action?: "accept" | "reject" }) {
  const [rejecting, setRejecting] = useState(false);
  const reasonId = useId();
  function decide(decision: "approved" | "rejected", reason?: string) {
    return "categoryId" in target
      ? reviewCategory({ data: { id: target.categoryId, decision, reason } })
      : reviewProvider({ data: { ...target, decision, reason } });
  }

  return <div className="flex flex-wrap items-start gap-2">
    {action !== "reject" && <ActionForm onAction={() => decide("approved")}>
      {busy => <Button size="sm" className="min-h-9" disabled={busy}>{action === "accept" ? "Accept profile" : "Accept"}</Button>}
    </ActionForm>}
    {action !== "accept" && <Dialog open={rejecting} onOpenChange={setRejecting}>
      <DialogTrigger asChild><Button size="sm" variant="outline" className="min-h-9 text-destructive">Reject</Button></DialogTrigger>
      <DialogContent>
        <div className="space-y-1 pr-9">
          <DialogTitle className="text-lg font-semibold">Reject {title}?</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">The provider will see the reason.</DialogDescription>
        </div>
        <ActionForm onSaved={() => setRejecting(false)} onAction={async form => {
          const reason = formValue(form, "reason").trim();
          if (!reason) throw new Error("Enter a reason for rejecting this item.");
          await decide("rejected", reason);
        }}>
          {busy => <>
            <Field><FieldLabel htmlFor={reasonId}>Reason for rejection</FieldLabel>
              <Textarea id={reasonId} name="reason" maxLength={400} disabled={busy} required />
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRejecting(false)}>Cancel</Button>
              <Button variant="destructive" disabled={busy}>Confirm rejection</Button>
            </div>
          </>}
        </ActionForm>
      </DialogContent>
    </Dialog>}
  </div>;
}

export function AdminAccessAction({ providerId, serviceId, name, disabled, description }: {
  providerId: string; serviceId?: string; name: string; disabled: boolean; description: string;
}) {
  const [open, setOpen] = useState(false);
  const reasonId = useId();
  const label = `${disabled ? "Enable" : "Disable"} ${serviceId ? "service" : "account"}`;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button size="sm" variant="outline" className={disabled ? "min-h-9" : "min-h-9 text-destructive"}>{label}</Button></DialogTrigger>
    <DialogContent>
      <div className="space-y-2 pr-9">
        <DialogTitle className="text-lg font-semibold">{disabled ? "Enable" : "Disable"} {name}?</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">{description}</DialogDescription>
      </div>
      <ActionForm onSaved={() => setOpen(false)}
        onAction={form => setAdminProviderAccess({ data: { providerId, serviceId, enabled: disabled, reason: formValue(form, "reason").trim() || undefined } })}>
        {busy => <>
          {!disabled && <Field>
            <FieldLabel htmlFor={reasonId}>Reason for disabling</FieldLabel>
            <Textarea id={reasonId} name="reason" maxLength={400} required disabled={busy} />
            <p className="text-xs text-muted-foreground">Saved in the provider’s admin activity.</p>
          </Field>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant={disabled ? "default" : "destructive"} disabled={busy}>{label}</Button>
          </div>
        </>}
      </ActionForm>
    </DialogContent>
  </Dialog>;
}
