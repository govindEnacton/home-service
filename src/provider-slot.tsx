import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function SlotFields({ start, end, onChange, required = true }: {
  start?: string; end?: string; onChange?: (field: "start" | "end", value: string) => void; required?: boolean;
}) {
  return <div className="grid min-w-0 gap-4">
    <Field><FieldLabel htmlFor="slot-start">Slot start</FieldLabel>
      <Input id="slot-start" name="startsAt" type="datetime-local" defaultValue={start} required={required || Boolean(end)}
        onChange={(event) => onChange?.("start", event.target.value)} /></Field>
    <Field><FieldLabel htmlFor="slot-end">Slot end</FieldLabel>
      <Input id="slot-end" name="endsAt" type="datetime-local" defaultValue={end} required={required || Boolean(start)}
        onChange={(event) => onChange?.("end", event.target.value)} /></Field>
  </div>;
}
