import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, House } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const googleErrors: Record<string, string> = {
  account_not_linked: "Sign in with an email code once to verify your existing account. Then you can use Google with the same email.",
  customer_account_required: "This email belongs to a provider or admin. Use the sign-in page for your account.",
  google_email_unverified: "Choose a Google account with a verified email, or continue with email.",
};

export function CustomerSignIn({ emailAvailable, google, error, signup = false }: {
  emailAvailable: boolean; google: boolean; error?: string; signup?: boolean;
}) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(() => {
    if (!error) return "";
    return Object.hasOwn(googleErrors, error) ? googleErrors[error] : "Google sign-in couldn’t finish. Try again or continue with email.";
  });
  const [notice, setNotice] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const emailInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setTimeout(() => setResendAt(0), Math.max(0, resendAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [resendAt]);
  useEffect(() => {
    if (sent && !busy) codeInput.current?.focus();
  }, [sent, busy, message]);

  async function sendCode() {
    if (!emailAvailable) {
      setMessage("This app needs a configured email sender before it can send sign-in codes.");
      return;
    }
    setBusy(true);
    setMessage("");
    setNotice("");
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "sign-in" });
      if (result.error) throw new Error(result.error.status === 429 ? "Too many requests. Wait a minute and try again." : "Couldn’t request a code. Try again.");
      if (sent) {
        if (codeInput.current) codeInput.current.value = "";
        setNotice("A new code was requested. Check your inbox.");
      }
      setSent(true);
      setResendAt(Date.now() + 30_000);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Couldn’t request a code. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sent) {
      await sendCode();
      return;
    }
    const otp = String(new FormData(event.currentTarget).get("otp")).trim();
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.signIn.emailOtp({ email: email.trim().toLowerCase(), otp });
      if (result.error) {
        const expired = result.error.code === "OTP_EXPIRED" || result.error.code === "TOO_MANY_ATTEMPTS";
        if (result.error.status === 429) throw new Error("Too many attempts. Wait a minute and try again.");
        throw new Error(expired ? "Request a new code to continue." : "The code didn’t match. Check your email and try again.");
      }
      await navigate({ to: "/dashboard", search: {}, replace: true });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Couldn’t sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <section
      className={signup ? "grid w-full max-w-sm gap-6" : "mx-auto grid w-full max-w-sm gap-6 px-5 py-12 sm:py-24"}
      aria-labelledby="customer-sign-in"
    >
      <div>
        <h1 id="customer-sign-in" className="text-3xl font-semibold tracking-tight">{sent ? "Check your email" : signup ? "Create your account" : "Sign in or create an account"}</h1>
        <p className="mt-2 wrap-anywhere text-sm text-muted-foreground">
          {sent ? <>Enter the 6-digit sign-in code for <strong>{email.trim()}</strong>. It expires in 5 minutes.</> : "Continue to find and book home services."}
        </p>
      </div>
      {google && !sent && <div className="space-y-4">
        <Button type="button" variant="outline" size="lg" className="w-full" disabled={!ready || busy} onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            const result = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login" });
            if (result.error) throw new Error();
          } catch {
            setMessage("Couldn’t open Google sign-in. Try again or continue with email.");
            setBusy(false);
          }
        }}>Continue with Google</Button>
        {emailAvailable && <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="flex-1 border-t" />or<span className="flex-1 border-t" /></div>}
      </div>}
      {(emailAvailable || !google) && <form method="post" onSubmit={(event) => void submit(event)}>
        <fieldset disabled={!ready || busy}>
          <FieldGroup className="gap-4">
            {sent ? <Field key="code">
              <FieldLabel htmlFor="otp">Sign-in code</FieldLabel>
              <Input id="otp" name="otp" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required ref={codeInput} className="h-10" />
            </Field> : <Field key="email">
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} ref={emailInput} className="h-10" />
            </Field>}
            {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
            <Button size="lg" className="w-full">{busy ? (sent ? "Working…" : "Please wait…") : sent ? "Sign in" : "Continue with email"}<ArrowRight aria-hidden="true" /></Button>
          </FieldGroup>
        </fieldset>
      </form>}
      {message && <Alert variant="destructive"><AlertDescription>{message}</AlertDescription></Alert>}
      {sent && <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="link" className="px-0" disabled={busy} onClick={() => {
          setSent(false);
          setMessage("");
          setNotice("");
          requestAnimationFrame(() => emailInput.current?.focus());
        }}>Change email</Button>
        <Button variant="link" className="px-0" disabled={busy || resendAt > 0} onClick={() => void sendCode()}>Resend code</Button>
      </div>}
    </section>
  );

  if (signup) {
    return (
      <main className="grid min-h-svh grid-rows-[auto_1fr] bg-background lg:grid-cols-[minmax(20rem,2fr)_3fr] lg:grid-rows-1">
        <aside className="flex flex-col justify-between gap-8 bg-primary px-7 py-8 text-primary-foreground lg:px-14 lg:py-12">
          <div className="flex items-center gap-2.5 text-lg font-semibold">
            <House size={21} aria-hidden="true" />Home Service
          </div>
          <p className="hidden max-w-[20ch] text-4xl font-semibold tracking-tight lg:block">Find a provider and book help around the home.</p>
        </aside>
        <div className="flex items-start justify-center px-6 py-10 sm:py-16 lg:items-center">
          {form}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-svh bg-background">
      <header className="flex min-h-16 items-center gap-2 border-b bg-card px-5 font-semibold sm:px-9">
        <House className="size-5" aria-hidden="true" />Home Service
      </header>
      {form}
    </main>
  );
}
