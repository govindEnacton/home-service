import { useRef, useState } from "react";
import { Wrench } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MappedAddressInput } from "./address-map";
import { ActionForm, formValue } from "./action-form";
import { mergePostalCodes } from "./provider-details";
import { ProviderPinCodes } from "./provider-pin-codes";
import type { ProviderWorkspace } from "./provider-setup";
import { StatusBadge } from "./status-badge";
import { changeProviderPhone, requestProviderEmailChange, saveProfile, setOfferingActive, submitOffering, suggestCategory } from "./workspace.functions";

const statusLabels = { pending: "Pending", approved: "Approved", rejected: "Rejected" } as const;

export function ProviderProfile({ workspace, profile, emailVerificationFailed }: {
  workspace: ProviderWorkspace;
  profile: NonNullable<ProviderWorkspace["profile"]>;
  emailVerificationFailed?: boolean;
}) {
  const { viewer } = workspace;
  const password = useRef<HTMLInputElement>(null);
  const initials = viewer.name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase();
  return <div className="grid max-w-6xl items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    <Card size="sm" className="min-w-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle><h2>Personal details</h2></CardTitle>
        <Sheet>
          <SheetTrigger asChild><Button variant="outline" size="sm">Edit address</Button></SheetTrigger>
          <SheetContent className="overflow-y-auto">
            <SheetHeader className="pr-12">
              <SheetTitle>Business address and coverage</SheetTitle>
              <SheetDescription>Update your address and the PIN codes you serve.</SheetDescription>
            </SheetHeader>
            <ProviderAddressForm address={profile.address} areas={workspace.areas} />
          </SheetContent>
        </Sheet>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-sm font-semibold">{initials}</span>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="wrap-anywhere text-lg font-semibold tracking-tight">{viewer.name}</p>
            <StatusBadge status={statusLabels[profile.approval]} />
          </div>
        </div>
        {profile.reason && <p className="text-sm text-destructive">{profile.reason}</p>}
        <Separator />
        <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Sign-in email</dt><dd className="mt-1 wrap-anywhere font-medium">{viewer.email}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Contact number</dt><dd className="mt-1 wrap-anywhere font-medium">{viewer.phone ?? "Not added"}</dd></div>
          <div className="min-w-0 sm:col-span-2"><dt className="text-xs text-muted-foreground">Business address</dt><dd className="mt-1 wrap-anywhere font-medium">{profile.address ?? "Not added"}</dd></div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Service PIN codes</dt>
            <dd className="mt-1">{workspace.areas.length ? <ul aria-label="Service PIN codes" className="flex flex-wrap gap-1.5">{workspace.areas.map(code =>
              <li key={code}><Badge variant="secondary" className="rounded-md px-2 tabular-nums">{code}</Badge></li>
            )}</ul> : "None added"}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
    <Card size="sm" className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-3">
      <CardHeader><CardTitle><h2>Change contact details</h2></CardTitle></CardHeader>
      <CardContent className="@container space-y-4">
        <ActionForm success="Phone number updated." onAction={form => changeProviderPhone({ data: { phone: formValue(form, "phone") } })}>
          {busy => <div className="grid gap-2 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-end">
            <Field><FieldLabel htmlFor="provider-phone">Phone number</FieldLabel>
              <Input id="provider-phone" name="phone" type="tel" autoComplete="tel" defaultValue={viewer.phone ?? ""} maxLength={24} required disabled={busy} />
            </Field>
            <Button className="justify-self-start @md:justify-self-auto" disabled={busy} variant="outline">Save phone number</Button>
          </div>}
        </ActionForm>
        <Separator />
        {emailVerificationFailed && <Alert variant="destructive"><AlertDescription>That verification link could not be used. Request a new link or open it while signed in to the correct account.</AlertDescription></Alert>}
        {workspace.canChangeEmail ? <ActionForm success="If the new address can be used, a verification link will arrive there. Your current email works until you confirm the change."
          onAction={async form => {
            await requestProviderEmailChange({ data: { email: formValue(form, "email"), password: formValue(form, "password") } });
            if (password.current) password.current.value = "";
          }}>
          {busy => <fieldset disabled={busy}><FieldGroup className="gap-3">
            <Field><FieldLabel htmlFor="provider-new-email">New email</FieldLabel><Input id="provider-new-email" name="email" type="email" autoComplete="email" required /></Field>
            <Field><FieldLabel htmlFor="provider-email-password">Current password</FieldLabel><Input ref={password} id="provider-email-password" name="password" type="password" autoComplete="current-password" required /></Field>
            <Button variant="outline" className="self-start">Send verification link</Button>
          </FieldGroup></fieldset>}
        </ActionForm> : <p className="text-sm text-muted-foreground">Email changes are temporarily unavailable.</p>}
      </CardContent>
    </Card>
    <ProviderServices workspace={workspace} />
  </div>;
}

function ProviderAddressForm({ address, areas }: { address?: string | null; areas: string[] }) {
  const [codes, setCodes] = useState(areas);
  const [pinInput, setPinInput] = useState("");
  return <div className="px-4 pb-4">
    <ActionForm success="Profile saved." onAction={async form => {
      const result = mergePostalCodes(codes, pinInput);
      if (!result.success) throw new Error(result.error.issues[0].message);
      await saveProfile({ data: { address: formValue(form, "address"), postalCodes: result.data } });
      setCodes(result.data);
      setPinInput("");
    }}>
      {busy => <FieldGroup className="gap-3">
        <MappedAddressInput id="profile-address" label="Profile address" defaultValue={address} disabled={busy} />
        <ProviderPinCodes codes={codes} input={pinInput} onCodesChange={setCodes} onInputChange={setPinInput} disabled={busy} />
        <Button className="self-start" disabled={busy}>Save profile</Button>
      </FieldGroup>}
    </ActionForm>
  </div>;
}

function ServiceSelect({ catalog }: { catalog: ProviderWorkspace["catalog"] }) {
  return <Field>
    <FieldLabel htmlFor="offering">Service</FieldLabel>
    <NativeSelect key={catalog.map((item) => item.id).join(",")} className="w-full" id="offering" name="serviceId" defaultValue="" required>
      <NativeSelectOption value="" disabled>Choose a service</NativeSelectOption>
      {catalog.map((item) => <NativeSelectOption key={item.id} value={item.id}>{item.name}</NativeSelectOption>)}
    </NativeSelect>
  </Field>;
}

function ProviderServices({ workspace }: { workspace: ProviderWorkspace }) {
  const available = workspace.catalog.filter((item) => !workspace.offerings.some((offering) => offering.id === item.id && offering.approval !== "rejected"));
  return <>
    <Card id="offerings" size="sm" className="min-w-0 scroll-mt-20 lg:col-start-1">
      <CardHeader><CardTitle><h2 className="flex items-center gap-2"><Wrench size={17} aria-hidden="true" />My services</h2></CardTitle></CardHeader>
      <CardContent className="@container space-y-3">
        {workspace.offerings.length > 0 && <ul className="grid items-start gap-2 @md:grid-cols-2">
          {workspace.offerings.map(item => <li key={item.id} className="min-w-0 space-y-2 rounded-lg border bg-muted/40 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <p className="min-w-0 wrap-anywhere font-medium">{item.name}</p>
                <StatusBadge status={statusLabels[item.approval]} />
                {item.disabledByAdminAt ? <Badge variant="negative">Disabled by admin</Badge>
                  : !item.active && item.approval !== "rejected" && <Badge variant="negative">Disabled</Badge>}
              </div>
              {item.approval !== "rejected" && !item.disabledByAdminAt && <ActionForm onAction={() => setOfferingActive({ data: { serviceId: item.id, active: !item.active } })}>
                {busy => <Button size="sm" variant={item.active ? "destructive" : "outline"} disabled={busy}
                  className={item.active ? undefined : "border-green-200 bg-green-50 text-green-800 hover:bg-green-100 hover:text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-200 dark:hover:bg-green-900 dark:hover:text-green-100"}
                  aria-label={`${item.active ? "Disable" : "Enable"} ${item.name}`}>
                  {item.active ? "Disable" : "Enable"}
                </Button>}
              </ActionForm>}
            </div>
            {item.approval === "rejected" && item.reason &&
              <p className="wrap-anywhere text-xs text-destructive"><span className="font-medium">Reason</span> · {item.reason}</p>}
          </li>)}
        </ul>}
        {workspace.offerings.length > 0 && available.length > 0 && <Separator />}
        {workspace.offerings.length === 0 && <p className="text-muted-foreground">Your services will appear here after you add them.</p>}
        {available.length > 0 && <ActionForm onAction={(form) => submitOffering({ data: { serviceId: formValue(form, "serviceId") } })}>
          {(busy) => <div className="grid max-w-lg items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><ServiceSelect catalog={available} /><Button disabled={busy}>Add existing service</Button></div>}
        </ActionForm>}
      </CardContent>
    </Card>
    <Card id="categories" size="sm" className="min-w-0 lg:col-start-1">
      <CardHeader><CardTitle><h2>Service requests</h2></CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {workspace.suggestions.length > 0 && <ul className="divide-y">
          {workspace.suggestions.map(item => <li key={item.id} className="space-y-1 py-2 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="min-w-0 wrap-anywhere">{item.name}</span>
              <StatusBadge status={statusLabels[item.approval]} />
            </div>
            {item.approval === "rejected" && item.reason &&
              <p className="wrap-anywhere text-xs text-destructive"><span className="font-medium">Reason</span> · {item.reason}</p>}
          </li>)}
        </ul>}
        {workspace.suggestions.length > 0 && <Separator />}
        <ActionForm success="Suggestion sent for review." onAction={(form) => suggestCategory({ data: { name: formValue(form, "name") } })}>
          {busy => <div className="grid max-w-lg items-end gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Field><FieldLabel htmlFor="category-name">New category name</FieldLabel><Input id="category-name" name="name" maxLength={80} required /></Field>
            <Button disabled={busy}>Request new service</Button>
          </div>}
        </ActionForm>
      </CardContent>
    </Card>
  </>;
}
