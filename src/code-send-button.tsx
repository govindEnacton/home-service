import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export function CodeSendButton({ label, resendAt, delay, sending, disabled, variant = "outline", className, ...props }:
  Omit<ComponentProps<typeof Button>, "children"> & { label: string; resendAt: number; delay: number; sending: boolean },
) {
  const [clock, setClock] = useState<{ deadline: number; seconds: number; elapsed: number }>();
  useEffect(() => {
    if (!resendAt) return;
    const elapsed = Math.max(0, delay - (resendAt - Date.now()));
    let timer: number;

    function tick() {
      const remaining = Math.max(0, Math.min(delay, resendAt - Date.now()));
      setClock({ deadline: resendAt, seconds: Math.ceil(remaining / 1_000), elapsed });
      if (remaining) timer = window.setTimeout(tick, remaining % 1_000 || 1_000);
    }

    tick();
    return () => window.clearTimeout(timer);
  }, [resendAt, delay]);

  const current = clock?.deadline === resendAt ? clock : undefined;
  const seconds = current?.seconds;
  const waiting = resendAt > 0 && seconds !== 0;
  const countdown = seconds === undefined ? "" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return <>
    <Button {...props} variant={waiting ? "outline" : variant} disabled={disabled || sending || waiting} aria-busy={sending}
      className={cn("relative h-10 min-w-44 overflow-hidden tabular-nums transition-colors disabled:text-muted-foreground disabled:opacity-100 motion-reduce:transition-none", className)}>
      {sending ? "Sending…" : waiting && countdown ? `${label} in ${countdown}` : label}
      {waiting && current && <span key={resendAt} aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary/35 motion-safe:animate-[resend-code-fill_linear_both] motion-reduce:hidden"
        style={{ animationDuration: `${delay}ms`, animationDelay: `-${current.elapsed}ms` }} />}
    </Button>
    <span role="status" className="sr-only">{current?.seconds === 0 && !sending ? `${label} is available.` : ""}</span>
  </>;
}
