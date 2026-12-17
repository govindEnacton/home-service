import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { House } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { authRoutes, loginRoleHeader } from "@/lib/auth-routes";
import { AuthBrandPanel } from "./auth-brand-panel";
import type { BookingGroup, ProviderPage } from "./provider-pages";

type AuthFormProps = { role: "provider"; signup?: boolean; next?: ProviderPage; bookingStatus?: BookingGroup } | { role: "admin"; signup?: false; next?: never; bookingStatus?: never };

const portal = {
  provider: { label: "Provider" },
  admin: { label: "Admin", description: "Review provider profiles and service offerings." },
};

export function AuthForm({ role, signup = false, next, bookingStatus }: AuthFormProps) {
  const navigate = useNavigate();
  const hash = useLocation({ select: location => location.hash });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => setReady(true), []);
  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[minmax(20rem,4fr)_4fr] lg:grid-rows-1">
      {role === "provider" ? <AuthBrandPanel role="provider" /> : (
        <aside className="flex flex-col justify-between gap-8 bg-primary px-7 py-8 text-primary-foreground lg:px-14 lg:py-12">
          <div className="flex items-center gap-2.5 text-lg font-semibold"><House size={21} aria-hidden="true" />Home Service</div>
          <p className="hidden max-w-[20ch] text-4xl font-semibold tracking-tight lg:block">{portal.admin.description}</p>
        </aside>
      )}
      <div className="flex items-start justify-center px-6 py-10 sm:py-16 lg:items-center">
        <section className="w-full max-w-sm" aria-labelledby="auth-title">
          <h1 id="auth-title" className="text-3xl font-semibold tracking-tight">{signup ? `Create a ${role} account` : `${portal[role].label} sign in`}</h1>
          <form className="mt-7" method="post" onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setMessage("");
            const form = new FormData(event.currentTarget);
            const email = String(form.get("email"));
            const password = String(form.get("password"));
            try {
              const result = signup
                ? await authClient.signUp.email({ name: String(form.get("name")), email, password, role })
                : await authClient.signIn.email({ email, password }, { headers: { [loginRoleHeader]: role } });
              if (result.error) throw new Error(result.error.message || "Check your details and try again.");
              if (role === "provider") {
                await navigate({ to: "/provider/$view", params: { view: next ?? "overview" }, search: next === "bookings" ? { status: bookingStatus } : {}, hash: next ? hash : undefined });
              } else {
                await navigate({ to: "/dashboard" });
              }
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
                {message && <Alert variant="destructive"><AlertDescription>{message}</AlertDescription></Alert>}
                <Button size="lg" className="h-10">{busy ? (signup ? "Creating account…" : "Signing in…") : signup ? "Create account" : "Sign in"}</Button>
              </FieldGroup>
            </fieldset>
          </form>
          {role !== "admin" && <p className="mt-5 text-sm text-muted-foreground">
            {signup ? "Already have an account? " : "New to Home Service? "}
            <Button variant="link" asChild className="h-auto px-0 font-semibold underline underline-offset-4">
              <Link to={signup ? authRoutes[role].login : authRoutes[role].signup}>{signup ? "Sign in" : "Create an account"}</Link>
            </Button>
          </p>}
        </section>
      </div>
    </main>
  );
}
