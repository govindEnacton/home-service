import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { pinPattern } from "./storefront-catalog";
import { saveStorefrontPin } from "./workspace.functions";

export function StorefrontLocation({ pin, guestPinToSave }: { pin?: string; guestPinToSave?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const attempted = useRef<string | undefined>(undefined);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!guestPinToSave || attempted.current === guestPinToSave) return;
    attempted.current = guestPinToSave;
    void saveStorefrontPin({ data: { pin: guestPinToSave, useGuestDefault: true } }).then(() => router.invalidate())
      .catch(() => setError("Your browser remembered the PIN. Open Service location to retry saving it to your account."));
  }, [guestPinToSave, router]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("pin") ?? "").trim();
    if (!pinPattern.test(value)) {
      setError("Enter a six-digit PIN code.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveStorefrontPin({ data: { pin: value } });
      await router.invalidate();
      setOpen(false);
    } catch {
      setError("Couldn’t save your location. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); setError(""); }}>
    <DialogTrigger asChild><Button type="button" disabled={!ready} aria-label={pin ? `Change PIN code, current PIN ${pin}` : "Set PIN code"} variant="outline" className="h-11 rounded-full px-3">
      <MapPin aria-hidden="true" />{pin ?? "Set PIN"}
    </Button></DialogTrigger>
    <DialogContent>
      <div className="grid gap-1 pr-8">
        <DialogTitle className="text-xl font-semibold tracking-tight">Service location</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">Enter the PIN code for the address where you need the service.</DialogDescription>
      </div>
      <form className="grid gap-5" onSubmit={(event) => void save(event)}>
        <Field>
          <FieldLabel htmlFor="storefront-pin">PIN code</FieldLabel>
          <Input className="h-11" id="storefront-pin" name="pin" inputMode="numeric" autoComplete="postal-code" required pattern={pinPattern.source} maxLength={6} placeholder="395001" defaultValue={pin} aria-describedby="storefront-pin-help" />
          <FieldDescription id="storefront-pin-help">We’ll remember your PIN for your next search.</FieldDescription>
        </Field>
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
        <Button type="submit" className="h-11" disabled={saving}>{saving ? "Saving…" : "Save location"}</Button>
      </form>
    </DialogContent>
    {error && !open && <span role="status" className="sr-only">{error}</span>}
  </Dialog>;
}
