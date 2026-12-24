import { forwardRef, useId, useRef } from "react";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { Field, controlClass } from "./field";

const heights = { sm: "h-9", md: "h-10", lg: "h-11" };
const bare = "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed";

export const Input = forwardRef(function Input(
  {
    id, label, description, errorMessage, isInvalid, isRequired, isDisabled, isReadOnly, isClearable, onClear,
    onChange, onValueChange, startContent, endContent, className, classNames = {}, size = "md",
    variant: _variant, labelPlacement: _placement, minRows: _rows, ...props
  },
  ref
) {
  const auto = useId();
  const inputId = id || auto;
  const inner = useRef(null);
  const setRef = (el) => {
    inner.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <Field {...{ id: inputId, label, isRequired, isInvalid, errorMessage, description, className }} labelClassName={classNames.label}>
      <div className={cn(controlClass(isInvalid), heights[size], isDisabled && "cursor-not-allowed bg-muted opacity-60", classNames.inputWrapper)}>
        {startContent && <span className="flex shrink-0 items-center text-muted-foreground">{startContent}</span>}
        <input
          ref={setRef}
          id={inputId}
          className={cn(bare, "h-full w-full", classNames.input)}
          disabled={isDisabled}
          readOnly={isReadOnly}
          required={isRequired}
          aria-invalid={isInvalid || undefined}
          aria-describedby={(isInvalid && errorMessage) || description ? `${inputId}-help` : undefined}
          onChange={(e) => { onChange?.(e); onValueChange?.(e.target.value); }}
          {...props}
        />
        {isClearable && !!props.value && (
          <button type="button" aria-label="Clear" className="rounded text-muted-foreground hover:text-foreground"
            onClick={() => { onValueChange?.(""); onClear?.(); inner.current?.focus(); }}>
            <Icon icon="mdi:close-circle" />
          </button>
        )}
        {endContent && <span className="flex shrink-0 items-center text-muted-foreground">{endContent}</span>}
      </div>
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea(
  {
    id, label, description, errorMessage, isInvalid, isRequired, isDisabled, onChange, onValueChange,
    className, classNames = {}, minRows = 3, variant: _variant, labelPlacement: _placement, ...props
  },
  ref
) {
  const auto = useId();
  const inputId = id || auto;
  return (
    <Field {...{ id: inputId, label, isRequired, isInvalid, errorMessage, description, className }} labelClassName={classNames.label}>
      <div className={cn(controlClass(isInvalid), "py-2", classNames.inputWrapper)}>
        <textarea
          ref={ref}
          id={inputId}
          rows={minRows}
          className={cn(bare, "w-full resize-y leading-relaxed", classNames.input)}
          disabled={isDisabled}
          required={isRequired}
          aria-invalid={isInvalid || undefined}
          aria-describedby={(isInvalid && errorMessage) || description ? `${inputId}-help` : undefined}
          onChange={(e) => { onChange?.(e); onValueChange?.(e.target.value); }}
          {...props}
        />
      </div>
    </Field>
  );
});
