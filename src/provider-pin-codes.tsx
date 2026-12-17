import { useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { mergePostalCodes } from "./provider-details";

export function ProviderPinCodes({ codes, input, onCodesChange, onInputChange, disabled }: {
  codes: string[];
  input: string;
  onCodesChange: (codes: string[]) => void;
  onInputChange: (input: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function addCodes(value: string, remaining = "") {
    const result = mergePostalCodes(codes, value);
    if (!result.success) {
      onInputChange([value, remaining].filter(Boolean).join(", "));
      setError(result.error.issues[0].message);
      return;
    }
    onCodesChange(result.data);
    onInputChange(remaining);
    setError("");
    field.current?.focus();
  }

  return <Field>
    <FieldLabel htmlFor={id}>Service PIN codes</FieldLabel>
    <div className="flex gap-2">
      <Input id={id} ref={field} enterKeyHint="done" placeholder="380001" aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
        aria-invalid={Boolean(error)} value={input} disabled={disabled}
        onChange={event => {
          const value = event.target.value;
          const comma = value.lastIndexOf(",");
          if (comma >= 0 && value.slice(0, comma).trim()) {
            addCodes(value.slice(0, comma), value.slice(comma + 1).trimStart());
          } else {
            onInputChange(value);
            setError("");
          }
        }}
        onKeyDown={event => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (input.trim()) addCodes(input);
        }} />
      <Button type="button" variant="outline" disabled={disabled || !input.trim()} onClick={() => addCodes(input)}>Add</Button>
    </div>
    <p id={`${id}-hint`} className="text-xs text-muted-foreground">Press Enter or type a comma to add a PIN code. Select a code to remove it.</p>
    {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
    {codes.length > 0 && <ul aria-label="Selected PIN codes" className="flex flex-wrap gap-2">
      {codes.map(code => <li key={code}>
        <Badge asChild variant="secondary" className="h-8 cursor-pointer gap-2 rounded-md px-3 hover:bg-accent disabled:opacity-50">
          <button type="button" aria-label={`Remove PIN code ${code}`} disabled={disabled} onClick={() => {
            onCodesChange(codes.filter(item => item !== code));
            setError("");
            field.current?.focus();
          }}>{code}<X aria-hidden="true" /></button>
        </Badge>
      </li>)}
    </ul>}
  </Field>;
}
