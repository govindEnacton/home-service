"use client";

import { useActionState, useState } from "react";
import { completeOnboarding, saveSettings } from "@/app/account-actions";
import { SignOutButton } from "@/components/sign-out-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AccountRole } from "@/lib/auth-routes";

export function AccountForm({
  mode,
  user,
  address: initialAddress,
}: {
  mode: "onboarding" | "settings";
  user: { name: string; email: string; phone?: string | null; role: AccountRole };
  address: string | null;
}) {
  const onboarding = mode === "onboarding";
  const [state, formAction, pending] = useActionState(
    onboarding ? completeOnboarding : saveSettings,
    {},
  );
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(initialAddress ?? "");

  return (
    <Card>
      <CardHeader>
        <CardTitle><h1>{onboarding ? "Complete your profile" : "Profile settings"}</h1></CardTitle>
        <CardDescription>
          {onboarding ? "Add the address where you’ll request services." : "Update your contact details."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} aria-busy={pending}>
          <FieldGroup>
            {!onboarding && (
              <>
                <Field>
                  <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                  <Input
                    id="profile-name" name="name" autoComplete="name" required
                    value={name} onChange={(event) => setName(event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="profile-email">Email</FieldLabel>
                  <Input id="profile-email" type="email" value={user.email} readOnly />
                </Field>
                <Field>
                  <FieldLabel htmlFor="profile-phone">Phone number</FieldLabel>
                  <Input
                    id="profile-phone" name="phone" type="tel" autoComplete="tel" required
                    value={phone} onChange={(event) => setPhone(event.target.value)}
                  />
                </Field>
              </>
            )}
            {user.role === "customer" && (
              <Field>
                <FieldLabel htmlFor="profile-address">Service address</FieldLabel>
                <Textarea
                  id="profile-address" name="address" autoComplete="street-address" required
                  value={address} onChange={(event) => setAddress(event.target.value)}
                />
              </Field>
            )}
            {state.error && (
              <Alert variant="destructive">
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}
            {state.success && (
              <Alert role="status">
                <AlertDescription>{state.success}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : onboarding ? "Continue to dashboard" : "Save changes"}
              </Button>
              {onboarding && <SignOutButton />}
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
