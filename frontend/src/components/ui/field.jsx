import { cn } from "@/lib/utils";

/* Label, help text and error message shared by every form control. */
export function Field({ id, label, isRequired, isInvalid, errorMessage, description, className, labelClassName, children }) {
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      {label && (
        <label id={`${id}-label`} htmlFor={id} className={cn("text-sm font-medium text-foreground", labelClassName)}>
          {label}
          {isRequired && <span aria-hidden className="ml-0.5 text-danger-600">*</span>}
        </label>
      )}
      {children}
      {isInvalid && errorMessage ? (
        <p id={`${id}-help`} className="text-xs text-danger-600 dark:text-danger-400">{errorMessage}</p>
      ) : description ? (
        <p id={`${id}-help`} className="text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

export const controlClass = (isInvalid) =>
  cn(
    "flex w-full items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-foreground transition-colors hover:border-gray-400 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-ring/25 dark:hover:border-gray-500",
    isInvalid && "border-danger-500 hover:border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-500/25"
  );
