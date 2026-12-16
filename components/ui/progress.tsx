import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export function Progress({ value, className, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { value: number }) {
  return <ProgressPrimitive.Root {...props} value={value} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
    <ProgressPrimitive.Indicator className="h-full bg-primary motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
      style={{ transform: `translateX(-${100 - value}%)` }} />
  </ProgressPrimitive.Root>;
}
