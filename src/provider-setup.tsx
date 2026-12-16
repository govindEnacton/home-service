import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AddressPicker } from "./address-map";
import { coverage, formatProviderAddress, setupAnswer, splitPostalCodes } from "./provider-details";
import { completeProviderSetup, saveSetupAnswer, type getWorkspace } from "./workspace.functions";

export type ProviderWorkspace = Extract<Awaited<ReturnType<typeof getWorkspace>>, { role: "provider" }>;
const steps = [
  ["Contact", "What’s your contact number?", "Customers can call you after you accept their request."],
  ["Services", "Which services do you offer?", "Choose all the services you provide. An admin reviews each one."],
  ["Address", "What’s your business address?", "If you work from home, enter the address you work from."],
  ["Coverage", "Which PIN codes do you cover?", "Customers in these areas can find your approved services."],
  ["Review", "Review your details", "Check your answers before sending your profile and services for admin review."],
] as const;
const addressFields = [
  { key: "address", label: "House number and street", autoComplete: "address-line1", maxLength: 400 },
  { key: "area", label: "Area or locality", autoComplete: "address-line2", maxLength: 100 },
  { key: "city", label: "City", autoComplete: "address-level2", maxLength: 100 },
  { key: "state", label: "State or union territory", autoComplete: "address-level1", maxLength: 100 },
] as const;
const review = steps.length - 1;
const legacyDraft = z.object({ phone: z.string(), services: z.array(z.string()), suggestion: z.string(), address: z.string(), codes: z.string() });

export function ProviderSetup({ workspace }: { workspace: ProviderWorkspace }) {
  const router = useRouter();
  const { draft, catalog, viewer } = workspace;
  const [answers, setAnswers] = useState({
    phone: draft?.phone ?? viewer.phone ?? "", services: draft?.serviceIds ?? [], suggestion: draft?.suggestion ?? "",
    address: draft?.address ?? "", area: draft?.area ?? "", city: draft?.city ?? "", state: draft?.state ?? "",
    codes: draft?.postalCodes ?? [],
  });
  const [pinInput, setPinInput] = useState("");
  const pinField = useRef<HTMLInputElement>(null);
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
          area: saved?.area ?? "", city: saved?.city ?? "", state: saved?.state ?? "",
          codes: saved?.postalCodes ?? splitPostalCodes(old.data.codes),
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
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);

  function mergedCodes(value: string) {
    return coverage.shape.postalCodes.parse([...new Set([...answers.codes, ...splitPostalCodes(value)])]);
  }

  function addCodes(value: string, remaining = "") {
    try {
      const codes = mergedCodes(value);
      setAnswers({ ...answers, codes });
      setPinInput(remaining);
      setError("");
      pinField.current?.focus();
    } catch (cause) {
      setPinInput([value, remaining].filter(Boolean).join(", "));
      setError(cause instanceof z.ZodError ? cause.issues[0].message : "Check the PIN codes and try again.");
    }
  }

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
      const codes = step === 3 ? mergedCodes(pinInput) : answers.codes;
      const options = [
        { field: "phone", phone: answers.phone },
        { field: "services", offerings: { serviceIds: answers.services, suggestion: answers.suggestion } },
        { field: "address", address: answers.address, area: answers.area, city: answers.city, state: answers.state },
        { field: "postalCodes", postalCodes: codes },
      ];
      const answer = setupAnswer.parse(options[step]);
      const nextRevision = await saveSetupAnswer({ data: { revision, answer } });
      if (step === 3) { setAnswers({ ...answers, codes }); setPinInput(""); }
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
    ["Business address", formatProviderAddress(answers)],
    ["Service PIN codes", answers.codes.join(", ")],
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
                <p className="text-xs text-muted-foreground">If approved, this category is added to My services for offering review.</p></Field>
            </>}
            {step === 2 && <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><AddressPicker disabled={!ready || busy} onSelect={address => {
                setAnswers(current => ({
                  ...current,
                  address: address.address.slice(0, 400) || current.address,
                  area: address.area.slice(0, 100) || current.area,
                  city: address.city.slice(0, 100) || current.city,
                  state: address.state.slice(0, 100) || current.state,
                }));
                setError("");
              }} /></div>
              {addressFields.map(({ key, label, autoComplete, maxLength }) => <Field key={key} className={key === "address" || key === "area" ? "sm:col-span-2" : undefined}>
                <FieldLabel htmlFor={`setup-${key}`}>{label}</FieldLabel>
                <Input id={`setup-${key}`} autoComplete={autoComplete} maxLength={maxLength} required value={answers[key]}
                  onChange={e => setAnswers({ ...answers, [key]: e.target.value })} />
              </Field>)}
            </div>}
            {step === 3 && <Field>
              <FieldLabel htmlFor="setup-codes">Service PIN codes</FieldLabel>
              <div className="flex gap-2">
                <Input id="setup-codes" ref={pinField} enterKeyHint="done" placeholder="380001" aria-describedby="codes-hint" value={pinInput}
                  onChange={e => {
                    const value = e.target.value;
                    const comma = value.lastIndexOf(",");
                    if (comma >= 0 && value.slice(0, comma).trim()) addCodes(value.slice(0, comma), value.slice(comma + 1).trimStart());
                    else { setPinInput(value); setError(""); }
                  }}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      if (pinInput.trim()) addCodes(pinInput);
                    }
                  }} />
                <Button type="button" variant="outline" disabled={!pinInput.trim()} onClick={() => addCodes(pinInput)}>Add</Button>
              </div>
              <p id="codes-hint" className="text-xs text-muted-foreground">Press Enter or type a comma to add a PIN code. Select a code to remove it.</p>
              {answers.codes.length > 0 && <ul aria-label="Selected PIN codes" className="flex flex-wrap gap-2">
                {answers.codes.map(code => <li key={code}><Badge asChild variant="secondary" className="h-8 cursor-pointer gap-2 px-3 hover:bg-accent">
                  <button type="button" aria-label={`Remove PIN code ${code}`} onClick={() => {
                    setAnswers({ ...answers, codes: answers.codes.filter(item => item !== code) });
                    setError("");
                    pinField.current?.focus();
                  }}>{code}<X aria-hidden="true" /></button>
                </Badge></li>)}
              </ul>}
            </Field>}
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
