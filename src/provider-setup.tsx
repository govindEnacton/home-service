import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { setupAnswer, splitPostalCodes } from "./provider-details";
import { completeProviderSetup, saveSetupAnswer, type getWorkspace } from "./workspace.functions";

export type ProviderWorkspace = Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "provider" }>;
const steps = [
  ["Contact", "What’s your contact number?", "Customers can call you after you accept their request."],
  ["Services", "Which services do you offer?", "Choose all the services you provide. An admin reviews each one."],
  ["Address", "What’s your business address?", "If you work from home, enter the address you work from."],
  ["Coverage", "Which PIN codes do you cover?", "Customers in these areas can find your approved services."],
  ["Review", "Review your details", "Check your answers before sending your profile and services for admin review."],
] as const;
const review = steps.length - 1;
const legacyDraft = z.object({ phone: z.string(), services: z.array(z.string()), suggestion: z.string(), address: z.string(), codes: z.string() });

export function ProviderSetup({ workspace }: { workspace: ProviderWorkspace }) {
  const router = useRouter();
  const { draft, catalog, viewer } = workspace;
  const [answers, setAnswers] = useState({
    phone: draft?.phone ?? viewer.phone ?? "", services: draft?.serviceIds ?? [], suggestion: draft?.suggestion ?? "",
    address: draft?.address ?? "", codes: draft?.postalCodes?.join(", ") ?? "",
  });
  const [revision, setRevision] = useState(draft?.revision ?? 0);
  const [step, setStep] = useState(() => {
    const missing = [draft?.phone, draft?.serviceIds, draft?.address, draft?.postalCodes].findIndex(value => value == null);
    return missing === -1 ? review : missing;
  });
  const [open, setOpen] = useState(false);
  const autoOpen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const legacyKey = `provider-setup:${viewer.id}`;

  const initialDraft = useRef(draft);
  useEffect(() => {
    try {
      const old = legacyDraft.safeParse(JSON.parse(sessionStorage.getItem(legacyKey) ?? "null"));
      if (old.success) {
        const saved = initialDraft.current;
        setAnswers({
          phone: saved?.phone ?? old.data.phone, address: saved?.address ?? old.data.address,
          services: saved?.serviceIds ?? old.data.services, suggestion: saved?.suggestion ?? old.data.suggestion,
          codes: saved?.postalCodes?.join(", ") ?? old.data.codes,
        });
      }
    } catch { /* Older drafts were stored in the browser. */ }
    setReady(true);
    // Give the dashboard a moment on screen before presenting setup.
    autoOpen.current = setTimeout(() => {
      if (!document.querySelector('[role="dialog"][data-state="open"]')) setOpen(true);
    }, 500);
    return () => clearTimeout(autoOpen.current);
  }, [legacyKey]);
  useEffect(() => { if (open) heading.current?.focus({ preventScroll: true }); }, [open, step]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (step === review) {
        await completeProviderSetup({ data: { revision } });
        try { sessionStorage.removeItem(legacyKey); } catch { /* Storage is optional. */ }
        await router.invalidate();
        document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
        return;
      }
      const options = [
        { field: "phone", phone: answers.phone },
        { field: "services", offerings: { serviceIds: answers.services, suggestion: answers.suggestion } },
        { field: "address", address: answers.address },
        { field: "postalCodes", postalCodes: splitPostalCodes(answers.codes) },
      ];
      const answer = setupAnswer.parse(options[step]);
      const nextRevision = await saveSetupAnswer({ data: { revision, answer } });
      setRevision(nextRevision);
      setStep(editing ? review : step + 1);
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof z.ZodError ? cause.issues[0].message : cause instanceof Error ? cause.message : "Could not save your details. Try again.");
    } finally { setBusy(false); }
  }

  const [label, title, description] = steps[step];
  const reviewRows = [
    ["Phone number", answers.phone.trim()],
    ["Services", [...catalog.filter(s => answers.services.includes(s.id)).map(s => s.name), answers.suggestion.trim() && `Suggested: ${answers.suggestion.trim()}`].filter(Boolean).join(", ")],
    ["Business address", answers.address.trim()],
    ["Service PIN codes", splitPostalCodes(answers.codes).join(", ")],
  ];
  return <Sheet open={open} onOpenChange={next => {
    clearTimeout(autoOpen.current);
    if (!busy) setOpen(next);
  }}>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
      <p className="text-sm font-medium">Complete your provider profile to offer services.</p>
      <SheetTrigger asChild><Button variant="outline">Continue setup</Button></SheetTrigger>
    </div>
    <SheetContent side="bottom" className="provider-setup-sheet w-full gap-0 overflow-hidden rounded-t-2xl data-[side=bottom]:h-[80dvh]"
      onOpenAutoFocus={event => { event.preventDefault(); heading.current?.focus({ preventScroll: true }); }}>
      <Progress className="h-1.5 shrink-0 rounded-none bg-border" value={(step + 1) / steps.length * 100}
        aria-label="Setup progress" getValueLabel={() => `Step ${step + 1} of ${steps.length}`} />
      <div className="flex items-center justify-between gap-3 border-b py-4 pr-16 pl-6 sm:pl-8">
        <SheetTitle>Provider setup</SheetTitle>
        <span className="text-sm text-muted-foreground">Step {step + 1} of {steps.length} · {label}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div key={step} className="provider-setup-step mx-auto grid min-h-full w-full max-w-xl content-center gap-6 px-6 py-8 sm:px-8 sm:py-10">
          <div className="space-y-2">
            <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl">{title}</h2>
            <SheetDescription>{description}</SheetDescription>
          </div>
          <form onSubmit={submit}><fieldset disabled={!ready || busy}><FieldGroup>
            {step === 0 && <Field><FieldLabel htmlFor="setup-phone">Phone number</FieldLabel><Input id="setup-phone" type="tel" autoComplete="tel" maxLength={24} required value={answers.phone} onChange={e => setAnswers({ ...answers, phone: e.target.value })} /></Field>}
            {step === 1 && <>
              <div role="group" aria-label="Services offered" className="flex flex-wrap gap-2">{catalog.map(({ id, name }) => {
                const selected = answers.services.includes(id);
                return <Button type="button" key={id} variant={selected ? "default" : "outline"} aria-pressed={selected}
                  onClick={() => setAnswers({ ...answers, services: selected ? answers.services.filter(s => s !== id) : [...answers.services, id] })}>
                  {selected && <Check aria-hidden="true" />}{name}</Button>;
              })}</div>
              <Field><FieldLabel htmlFor="setup-suggestion">Missing a service?</FieldLabel><Input id="setup-suggestion" placeholder="Suggest a category (optional)" maxLength={80} value={answers.suggestion} onChange={e => setAnswers({ ...answers, suggestion: e.target.value })} />
                <p className="text-xs text-muted-foreground">Once an admin approves the category, add it in My services.</p></Field>
            </>}
            {step === 2 && <Field><FieldLabel htmlFor="setup-address">Business address</FieldLabel><Input id="setup-address" autoComplete="street-address" maxLength={400} required value={answers.address} onChange={e => setAnswers({ ...answers, address: e.target.value })} /></Field>}
            {step === 3 && <Field><FieldLabel htmlFor="setup-codes">Service PIN codes</FieldLabel><Input id="setup-codes" required placeholder="380001, 380002" aria-describedby="codes-hint" value={answers.codes} onChange={e => setAnswers({ ...answers, codes: e.target.value })} />
              <p id="codes-hint" className="text-xs text-muted-foreground">Separate multiple PIN codes with commas.</p></Field>}
            {step === review && <dl className="divide-y">{reviewRows.map(([name, value], i) => <div key={name} className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <div className="min-w-0"><dt className="text-xs text-muted-foreground">{name}</dt><dd className="mt-1 wrap-anywhere font-medium">{value}</dd></div>
              <Button type="button" variant="ghost" size="sm" aria-label={`Edit ${name.toLowerCase()}`} onClick={() => {setError(""); setEditing(true); setStep(i);}}>Edit</Button>
            </div>)}</dl>}
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
            <div className="flex items-center justify-between gap-2 border-t pt-4">
              {step > 0 && !editing && <Button type="button" variant="ghost" onClick={() => { setError(""); setStep(step - 1); }}><ArrowLeft />Back</Button>}
              <Button type="submit" className="ml-auto">{busy ? "Saving…" : editing ? "Save changes" : step === review ? "Submit for review" : "Continue"}{step < review && <ArrowRight />}</Button>
            </div>
          </FieldGroup></fieldset></form>
        </div>
      </div>
    </SheetContent>
  </Sheet>;
}
