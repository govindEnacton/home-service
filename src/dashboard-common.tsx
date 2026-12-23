import { useEffect, useRef, useState } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { authRoutes } from "@/lib/auth-routes";
import { MappedAddressInput } from "./address-map";
import { ActionForm, formValue } from "./action-form";
import { CustomerEmailSettings } from "./customer-email-settings";
import { saveProfile } from "./workspace.functions";

export function useWorkspaceUpdates() {
  const router = useRouter();
  useEffect(() => {
    const stream = new EventSource("/api/updates");
    const refresh = () => void router.invalidate();
    stream.addEventListener("workspace", refresh);
    return () => stream.close();
  }, [router]);
}

export function useDashboardActions(role: keyof typeof authRoutes) {
  useWorkspaceUpdates();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const signOut = (
    <Button variant="outline" disabled={signingOut} onClick={async () => {
      setSigningOut(true);
      setSignOutError(false);
      try {
        const result = await authClient.signOut();
        if (result.error) throw new Error();
        await navigate({ to: authRoutes[role].login });
      } catch {
        setSignOutError(true);
      } finally {
        setSigningOut(false);
      }
    }}>{signingOut ? "Signing out…" : "Sign out"}</Button>
  );
  return { signOut, signOutError };
}

export function ProfileForm({ address, phone, name, defaultPostalCode, email, canChangeEmail }: {
  address?: string | null; phone?: string | null; name?: string; defaultPostalCode?: string | null;
  email: string; canChangeEmail: boolean;
}) {
  const postalField = useRef<HTMLInputElement>(null);
  return <Card id="profile">
    <CardHeader><CardTitle><h2>Customer profile</h2></CardTitle>
      <CardDescription>Manage the contact details and default address used when booking a service.</CardDescription></CardHeader>
    <CardContent className="space-y-5">
      <div className="border-b pb-5"><CustomerEmailSettings email={email} canChangeEmail={canChangeEmail} /></div>
      <ActionForm success="Profile saved." onAction={(form) => saveProfile({ data: {
        address: formValue(form, "address"), phone: formValue(form, "phone"),
        name: formValue(form, "name"),
        postalCode: formValue(form, "defaultPostalCode").trim() || null,
      } })}>
        {(busy) => <FieldGroup>
          <Field><FieldLabel htmlFor="profile-name">Full name</FieldLabel><Input id="profile-name" name="name" defaultValue={name} autoComplete="name" maxLength={100} required /></Field>
          <MappedAddressInput id="profile-address" label="Profile address" defaultValue={address} postalField={postalField} disabled={busy} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field><FieldLabel htmlFor="phone">Phone number</FieldLabel><Input id="phone" name="phone" defaultValue={phone ?? ""} type="tel" autoComplete="tel" maxLength={24} required /></Field>
            <Field><FieldLabel htmlFor="default-postal-code">Default postal code</FieldLabel><Input ref={postalField} id="default-postal-code" name="defaultPostalCode" defaultValue={defaultPostalCode ?? ""} autoComplete="postal-code" maxLength={12} /></Field>
          </div>
          <div><Button disabled={busy}>Save profile</Button></div>
        </FieldGroup>}
      </ActionForm>
    </CardContent>
  </Card>;
}
