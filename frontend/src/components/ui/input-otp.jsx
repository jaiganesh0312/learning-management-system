import { forwardRef, useId } from "react";
import { OTPInput } from "input-otp";
import { cn } from "@/lib/utils";
import { Field } from "./field";

export const InputOtp = forwardRef(function InputOtp(
  { label, length = 6, value, onChange, onValueChange, isInvalid, errorMessage, description, className, name, onBlur, isDisabled },
  ref
) {
  const id = useId();
  return (
    <Field {...{ id, label, isInvalid, errorMessage, description }} className={cn("w-auto items-center", className)}>
      <OTPInput
        ref={ref} id={id} name={name} onBlur={onBlur} disabled={isDisabled} maxLength={length} value={value || ""}
        onChange={(v) => { onChange?.(v); onValueChange?.(v); }}
        containerClassName="flex items-center justify-center gap-2 has-[:disabled]:opacity-50"
        render={({ slots }) => slots.map((slot, i) => (
          <div key={i} className={cn(
            "flex h-12 w-10 items-center justify-center rounded-md border border-input bg-card text-xl font-semibold tabular-nums sm:w-11",
            slot.isActive && "border-primary-500 ring-2 ring-ring/25",
            isInvalid && "border-danger-500"
          )}>
            {slot.char ?? (slot.hasFakeCaret ? <span className="h-5 w-px animate-pulse bg-foreground" /> : null)}
          </div>
        ))}
      />
    </Field>
  );
});
