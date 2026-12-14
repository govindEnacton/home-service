import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, House } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { coverage, offeringSelection, phoneNumber, readSlot, splitPostalCodes, timeSlot } from "./provider-details";
import { SlotFields } from "./provider-slot";
import { completeProviderSetup, type getWorkspace } from "./workspace.functions";

export type ProviderWorkspace = Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "provider" }>;
const steps = [
  ["Contact details", "Customers can call you after you accept their request."],
  ["Service area", "Enter your business address and the postal codes where you take jobs."],
  ["Services", "Select the work you offer. An admin reviews each service before customers can book it."],
  ["First visit slot", "Add a time you can visit a customer, or leave both fields empty and add availability later. All times are in India Standard Time."],
] as const;
const draftSchema = z.object({
  step: z.number().int().min(0).max(3), phone: z.string(), address: z.string(), codes: z.string(),
  services: z.array(z.string()), suggestion: z.string(), start: z.string(), end: z.string(),
});

export function ProviderSetup({ workspace, signOut, signOutError }: { workspace: ProviderWorkspace; signOut: ReactNode; signOutError: boolean }) {
  const router = useRouter();
  const storageKey = `provider-setup:${workspace.viewer.id}`;
  const [draft, setDraft] = useState<z.infer<typeof draftSchema>>({
    step: 0, phone: workspace.viewer.phone ?? "", address: "", codes: "", services: [], suggestion: "", start: "", end: "",
  });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const { step } = draft;

  useEffect(() => {
    try {
      const saved = draftSchema.safeParse(JSON.parse(sessionStorage.getItem(storageKey) ?? "null"));
      if (saved.success) setDraft(saved.data);
    } catch { /* Setup also works with browser storage disabled. */ }
    setReady(true);
  }, [storageKey]);
  useEffect(() => {
    if (ready) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(draft)); } catch { /* Storage is optional. */ }
    }
  }, [draft, ready, storageKey]);
  useEffect(() => { if (ready) heading.current?.focus(); }, [ready, step]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const area = { address: draft.address, postalCodes: splitPostalCodes(draft.codes) };
      const offerings = { serviceIds: draft.services, suggestion: draft.suggestion };
      if (step === 0) phoneNumber.parse(draft.phone);
      if (step === 1) coverage.parse(area);
      if (step === 2) {
        offeringSelection.parse(offerings);
        if (draft.suggestion.trim() && workspace.catalog.some(({ name }) => name.toLowerCase() === draft.suggestion.trim().toLowerCase())) {
          throw new Error("This category is already available. Select it above.");
        }
      }
      if (step < 3) {
        setDraft({ ...draft, step: step + 1 });
        return;
      }
      const slot = draft.start || draft.end ? timeSlot.parse(readSlot(draft.start, draft.end)) : undefined;
      setBusy(true);
      await completeProviderSetup({ data: { ...area, phone: draft.phone, offerings, slot } });
      try { sessionStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
      await router.invalidate();
    } catch (cause) {
      setError(cause instanceof z.ZodError ? cause.issues[0].message : cause instanceof Error ? cause.message : "Could not save your details. Try again.");
    } finally { setBusy(false); }
  }

  return <div className="min-h-svh bg-background">
    <header className="flex min-h-16 items-center justify-between border-b bg-card px-5 sm:px-9">
      <span className="flex items-center gap-2 font-semibold"><House className="size-5" aria-hidden="true" />Home Service</span>{signOut}
    </header>
    <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Set up your provider account</h1>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">Help customers find you for the right job in their area.</p>
      {signOutError && <Alert className="mt-4"><AlertDescription>Could not sign out. Try again.</AlertDescription></Alert>}
      <div className="mt-7 grid items-start gap-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-9">
        <ol aria-label="Setup progress" className="grid grid-cols-4 gap-2 md:grid-cols-1 md:gap-3">
          {steps.map(([name], index) => <li key={name} aria-current={index === step ? "step" : undefined}
            className="flex flex-col gap-2 text-sm md:flex-row md:items-center">
            <span className={`grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${index <= step ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}>
              {index < step ? <Check className="size-3.5" aria-label="Complete" /> : index + 1}
            </span><span className={`hidden sm:inline ${index === step ? "font-semibold" : "text-muted-foreground"}`}>{name}</span>
          </li>)}
        </ol>
        <Card>
          <CardHeader>
            <p className="text-xs font-medium text-muted-foreground">Step {step + 1} of 4</p>
            <CardTitle><h2 tabIndex={-1} ref={heading} className="text-xl font-semibold outline-none">{steps[step][0]}</h2></CardTitle>
            <CardDescription>{steps[step][1]}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit}><fieldset disabled={!ready || busy}><FieldGroup>
              {step === 0 && <>
                <div className="rounded-lg bg-muted px-3 py-2"><p className="font-medium">{workspace.viewer.name}</p><p className="wrap-anywhere text-muted-foreground">{workspace.viewer.email}</p></div>
                <Field><FieldLabel htmlFor="setup-phone">Phone number</FieldLabel><Input id="setup-phone" type="tel" autoComplete="tel" maxLength={24} required
                  value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></Field>
              </>}
              {step === 1 && <>
                <Field><FieldLabel htmlFor="setup-address">Business address</FieldLabel><Input id="setup-address" autoComplete="street-address" maxLength={400} required
                  value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></Field>
                <Field><FieldLabel htmlFor="setup-codes">Service postal codes</FieldLabel><Input id="setup-codes" required placeholder="380001, 380002" aria-describedby="codes-hint"
                  value={draft.codes} onChange={(e) => setDraft({ ...draft, codes: e.target.value })} /><p id="codes-hint" className="text-xs text-muted-foreground">Separate multiple postal codes with commas.</p></Field>
              </>}
              {step === 2 && <>
                <div role="group" aria-label="Services offered" className="flex flex-wrap gap-2">
                  {workspace.catalog.map(({ id, name }) => {
                    const selected = draft.services.includes(id);
                    return <Button key={id} type="button" variant={selected ? "default" : "outline"} aria-pressed={selected}
                      onClick={() => setDraft({ ...draft, services: selected ? draft.services.filter((service) => service !== id) : [...draft.services, id] })}>
                      {selected && <Check aria-hidden="true" />}{name}
                    </Button>;
                  })}
                </div>
                <Field><FieldLabel htmlFor="setup-suggestion">Missing a service?</FieldLabel><Input id="setup-suggestion" maxLength={80} placeholder="Suggest a new category" value={draft.suggestion}
                  onChange={(e) => setDraft({ ...draft, suggestion: e.target.value })} /><p className="text-xs text-muted-foreground">Once an admin approves the category, you can add it in My services.</p></Field>
              </>}
              {step === 3 && <SlotFields start={draft.start} end={draft.end} required={false} onChange={(field, value) => setDraft({ ...draft, [field]: value })} />}
              {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
                {step > 0 && <Button type="button" variant="ghost" className="mr-auto" onClick={() => { setError(""); setDraft({ ...draft, step: step - 1 }); }}><ArrowLeft />Back</Button>}
                <Button type="submit">{busy ? "Submitting…" : step === 3 ? "Submit for review" : "Continue"}{step < 3 && <ArrowRight />}</Button>
              </div>
            </FieldGroup></fieldset></form>
          </CardContent>
        </Card>
      </div>
    </main>
  </div>;
}
