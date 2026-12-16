import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export function Progress({ value, className, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { value: number }) {
  return <ProgressPrimitive.Root {...props} value={value} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
    <ProgressPrimitive.Indicator className="h-full bg-primary transition-transform duration-300 ease-out"
      style={{ transform: `translateX(-${100 - value}%)` }} />
  </ProgressPrimitive.Root>;
}
