import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Circle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ActionForm, formValue } from "./action-form";
import { saveProfile } from "./workspace.functions";

export function ProfileChecklist({ phone, address }: {
  phone: string | null | undefined;
  address: string | null | undefined;
}) {
  const steps = [
    { label: "Phone number", complete: Boolean(phone) },
    { label: "Service address", complete: Boolean(address) },
  ];
  const count = steps.filter((step) => step.complete).length;
  return <Card>
    <CardHeader>
      <CardTitle><h2>Complete your profile</h2></CardTitle>
      <CardDescription>Add the details needed to request a visit.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="grid grid-cols-2 gap-1" aria-hidden="true">
        {steps.map(({ label }, index) => <span key={label} className={`h-1 rounded-full ${index < count ? "bg-primary" : "bg-muted"}`} />)}
      </div>
      <p className="text-xs text-muted-foreground">{count} of 2 steps complete</p>
      <ul className="space-y-2">
        {steps.map(({ label, complete }) => <li className="flex items-center gap-2 text-sm" key={label}>
          {complete ? <Check className="size-4" aria-hidden="true" /> : <Circle className="size-3.5 text-muted-foreground" aria-hidden="true" />}
          <span>{label}<span className="sr-only">, {complete ? "complete" : "incomplete"}</span></span>
        </li>)}
      </ul>
      <Button asChild variant="outline" className="w-full justify-between">
        <Link to="/dashboard" search={(search) => ({ ...search, view: "profile" })}>
          Set up your profile <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </CardContent>
  </Card>;
}

export function CustomerSetup({ initialPhone, initialAddress, onSave }: {
  initialPhone: string | null | undefined;
  initialAddress: string | null | undefined;
  onSave: () => void;
}) {
  const [phone, setPhone] = useState(initialPhone ?? "");
  const [address, setAddress] = useState(initialAddress ?? "");
  const [step, setStep] = useState(initialPhone ? 2 : 1);

  return <Card className="max-w-xl">
    <CardHeader>
      <p className="text-sm text-muted-foreground" role="status">Step {step} of 2</p>
      <CardTitle><h2>{step === 1 ? "Add your phone number" : "Add your service address"}</h2></CardTitle>
      <CardDescription>{step === 1 ? "Your provider can use this number after accepting a request." : "Use the address where you usually need service. You can change it for each booking."}</CardDescription>
    </CardHeader>
    <CardContent>
      {step === 1 ? <form onSubmit={(event) => { event.preventDefault(); setStep(2); }}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="setup-phone">Phone number</FieldLabel>
            <Input id="setup-phone" type="tel" autoComplete="tel" autoFocus value={phone}
              onChange={(event) => setPhone(event.target.value)} pattern="[+]?[0-9 \(\)\-]{7,24}" maxLength={24} required />
          </Field>
          <div><Button>Continue <ArrowRight aria-hidden="true" /></Button></div>
        </FieldGroup>
      </form> : <ActionForm onAction={async (form) => {
        await saveProfile({ data: { phone, address: formValue(form, "address") } });
        onSave();
      }}>
        {(busy) => <FieldGroup>
          <Field>
            <FieldLabel htmlFor="setup-address">Profile address</FieldLabel>
            <Input id="setup-address" name="address" autoComplete="street-address" autoFocus value={address}
              onChange={(event) => setAddress(event.target.value)} maxLength={400} required />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setStep(1)}><ArrowLeft aria-hidden="true" /> Back</Button>
            <Button disabled={busy}>Save profile</Button>
          </div>
        </FieldGroup>}
      </ActionForm>}
    </CardContent>
  </Card>;
}
