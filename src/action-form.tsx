import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const formValue = (form: FormData, key: string) => String(form.get(key) ?? "");

export function ActionForm({ children, onAction, onSaved, success }: {
  children: (busy: boolean, submitting: boolean) => ReactNode;
  onAction: (form: FormData) => Promise<void>;
  onSaved?: () => void;
  success?: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => setReady(true), []);
  return <form method="post" className="space-y-4" onSubmit={async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    try {
      await onAction(form);
      await router.invalidate({ sync: Boolean(onSaved) });
      setSaved(true);
      onSaved?.();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save your changes. Try again.");
    } finally {
      setBusy(false);
    }
  }}>
    {children(!ready || busy, busy)}
    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
    {saved && success && <p role="status" className="text-sm font-medium text-primary">{success}</p>}
  </form>;
}
