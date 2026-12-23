import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { formValue } from "./action-form";

type EmailChangeStep = "address" | "current-code" | "new-code";

export function CustomerEmailSettings({ email, canChangeEmail }: { email: string; canChangeEmail: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<EmailChangeStep>("address");
  const [newEmail, setNewEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open, step]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const address = step === "address" ? formValue(form, "email").trim().toLowerCase() : newEmail;
    const otp = formValue(form, "otp");
    if (address === email.toLowerCase()) {
      setError("Enter an email address different from your current one.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = step === "address" ? await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" })
        : step === "current-code" ? await authClient.emailOtp.requestEmailChange({ newEmail, otp })
        : await authClient.emailOtp.changeEmail({ newEmail, otp });
      if (result.error) {
        const { code, status } = result.error;
        if (status === 429) throw new Error("Too many requests. Wait a minute and try again.");
        if (code === "INVALID_OTP") throw new Error("That code didn’t match. Check your inbox or start over for a new code.");
        if (code === "OTP_EXPIRED" || code === "TOO_MANY_ATTEMPTS") throw new Error("That code can’t be used. Start over for a new code.");
        if (status === 503) throw new Error("We couldn’t send a code. Start over to try again.");
        throw new Error("We couldn’t change your email. Try again or sign in again if your session has ended.");
      }
      if (step === "address") {
        setNewEmail(address);
        setStep("current-code");
      } else if (step === "current-code") {
        setStep("new-code");
      } else {
        await router.invalidate();
        setOpen(false);
        setUpdated(true);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const buttonLabel = { address: "Send code", "current-code": "Verify current email", "new-code": "Confirm new email" }[step];

  return <Dialog open={open} onOpenChange={next => {
    if (busy) return;
    if (next) {
      setStep("address");
      setNewEmail("");
      setError("");
      setUpdated(false);
    }
    setOpen(next);
  }}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <dl className="min-w-0">
        <dt className="text-sm text-muted-foreground">Sign-in email</dt>
        <dd className="wrap-anywhere font-medium">{email}</dd>
      </dl>
      {canChangeEmail && <DialogTrigger asChild><Button variant="outline" className="min-h-10">Change email</Button></DialogTrigger>}
    </div>
    {updated && <p role="status" className="mt-2 text-sm">Email updated.</p>}
    {!canChangeEmail && <p className="mt-2 text-sm text-muted-foreground">Email changes are temporarily unavailable.</p>}
    <DialogContent>
      <div className="space-y-2 pr-10">
        <DialogTitle className="text-lg font-semibold tracking-tight">Change sign-in email</DialogTitle>
        <DialogDescription className="wrap-anywhere text-sm text-muted-foreground">
          {step === "address" ? "We’ll send a code to your current email first, then verify your new address."
            : step === "current-code" ? <>Enter the 6-digit code sent to <strong>{email}</strong>.</>
            : <>If the address can be used, a 6-digit code will arrive at <strong>{newEmail}</strong>. Your current email still works until you confirm.</>}
        </DialogDescription>
      </div>
      <form method="post" onSubmit={submit}>
        <fieldset disabled={busy}>
          <FieldGroup className="gap-3">
            {step === "address" ? <Field key="address">
              <FieldLabel htmlFor="customer-new-email">New email</FieldLabel>
              <Input ref={input} id="customer-new-email" name="email" type="email" autoComplete="email" defaultValue={newEmail} maxLength={254} required />
            </Field> : <Field key={step}>
              <FieldLabel htmlFor="customer-email-code">{step === "current-code" ? "Current email code" : "New email code"}</FieldLabel>
              <Input ref={input} id="customer-email-code" name="otp" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
            </Field>}
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
            <div className="flex flex-wrap items-center gap-2">
              <Button className="min-h-10">{busy ? "Please wait…" : buttonLabel}</Button>
              {step !== "address" && <Button type="button" variant="ghost" className="min-h-10" onClick={() => {
                setStep("address");
                setError("");
              }}>Start over</Button>}
            </div>
          </FieldGroup>
        </fieldset>
      </form>
    </DialogContent>
  </Dialog>;
}
