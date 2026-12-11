import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { House } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ signup = false }: { signup?: boolean }) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setReady(true), []);
  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(20rem,2fr)_3fr]">
      <aside className="flex flex-col justify-between gap-8 bg-primary px-7 py-8 text-primary-foreground lg:px-14 lg:py-12">
        <div className="flex items-center gap-2.5 text-lg font-semibold"><House size={21} aria-hidden="true" />Home Service</div>
        <p className="hidden max-w-[18ch] text-4xl font-semibold tracking-tight lg:block">Find help for work around the home.</p>
      </aside>
      <div className="flex items-center justify-center px-6 py-10 sm:py-16">
        <section className="w-full max-w-sm" aria-labelledby="auth-title">
          <h1 id="auth-title" className="mb-2 text-3xl font-semibold tracking-tight">{signup ? "Create your account" : "Sign in"}</h1>
          <p className="mb-7 text-sm text-muted-foreground">
            {signup ? "Already have an account? " : "New to Home Service? "}
            <Button variant="link" asChild className="h-auto px-0 font-semibold underline">
              <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
            </Button>
          </p>
          <form method="post" onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setMessage("");
            const form = new FormData(event.currentTarget);
            const email = String(form.get("email"));
            const password = String(form.get("password"));
            try {
              const result = signup
                ? await authClient.signUp.email({ name: String(form.get("name")), email, password, role: form.get("role") === "provider" ? "provider" : "customer" })
                : await authClient.signIn.email({ email, password });
              if (result.error) throw new Error(result.error.message || "Check your details and try again.");
              await navigate({ to: "/dashboard" });
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Could not connect. Try again.");
            } finally {
              setBusy(false);
            }
          }}>
            <fieldset disabled={!ready || busy}>
            <FieldGroup>
              {signup && <Field><FieldLabel htmlFor="name">Name</FieldLabel><Input id="name" className="h-10" name="name" autoComplete="name" maxLength={100} required /></Field>}
              <Field><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" className="h-10" name="email" type="email" autoComplete="email" required /></Field>
              <Field><FieldLabel htmlFor="password">Password</FieldLabel><Input id="password" className="h-10" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={8} required /></Field>
              {signup && (
                <RadioGroup name="role" defaultValue="customer" disabled={!ready || busy} aria-label="Account type" className="grid-cols-2 gap-3">
                  <Field orientation="horizontal" className="rounded-lg border bg-card p-3"><RadioGroupItem id="customer" value="customer" /><FieldLabel htmlFor="customer">Customer</FieldLabel></Field>
                  <Field orientation="horizontal" className="rounded-lg border bg-card p-3"><RadioGroupItem id="provider" value="provider" /><FieldLabel htmlFor="provider">Provider</FieldLabel></Field>
                </RadioGroup>
              )}
              {message && <Alert variant="destructive"><AlertDescription>{message}</AlertDescription></Alert>}
              <Button size="lg" className="h-10" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</Button>
            </FieldGroup>
            </fieldset>
          </form>
        </section>
      </div>
    </main>
  );
}
