import { createContext, forwardRef, useContext, useId } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as RadioPrimitive from "@radix-ui/react-radio-group";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50";
const Group = createContext(null);

export const Switch = forwardRef(function Switch({ isSelected, onValueChange, isDisabled, children, "aria-label": label, className }, ref) {
  const id = useId();
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <SwitchPrimitive.Root ref={ref} id={id} aria-label={label} checked={!!isSelected} onCheckedChange={onValueChange} disabled={isDisabled}
        className={cn("inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-gray-300 p-0.5 transition-colors data-[state=checked]:bg-primary-600 dark:bg-gray-600", focus)}>
        <SwitchPrimitive.Thumb className="h-5 w-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
      </SwitchPrimitive.Root>
      {children && <label htmlFor={id} className="text-sm">{children}</label>}
    </span>
  );
});

export const Checkbox = forwardRef(function Checkbox({ isSelected, onValueChange, isDisabled, value, children, className, "aria-label": label }, ref) {
  const id = useId();
  const group = useContext(Group);
  const checked = group ? group.value.includes(value) : !!isSelected;
  const change = (on) => {
    if (group) group.onChange(on ? [...group.value, value] : group.value.filter((v) => v !== value));
    onValueChange?.(on);
  };
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <CheckboxPrimitive.Root ref={ref} id={id} aria-label={label} checked={checked} onCheckedChange={change} disabled={isDisabled}
        className={cn("flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-gray-400 bg-card data-[state=checked]:border-primary-600 data-[state=checked]:bg-primary-600 data-[state=checked]:text-white", focus)}>
        <CheckboxPrimitive.Indicator><Icon icon="mdi:check" className="text-sm" /></CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {children && <label htmlFor={id} className="cursor-pointer text-sm">{children}</label>}
    </span>
  );
});

export function CheckboxGroup({ label, value = [], onValueChange, onChange, className, children }) {
  return (
    <Group.Provider value={{ value, onChange: (v) => { onValueChange?.(v); onChange?.(v); } }}>
      <div role="group" aria-label={typeof label === "string" ? label : undefined} className="flex flex-col gap-2">
        {label && <span className="text-sm font-medium">{label}</span>}
        <div className={cn("flex flex-col gap-2", className)}>{children}</div>
      </div>
    </Group.Provider>
  );
}

const RadioValue = createContext("");

export function RadioGroup({ label, value, onValueChange, orientation = "vertical", className, children }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-sm font-medium">{label}</span>}
      <RadioValue.Provider value={value}>
        <RadioPrimitive.Root value={value ?? ""} onValueChange={onValueChange} orientation={orientation} aria-label={typeof label === "string" ? label : undefined}
          className={cn("flex gap-2", orientation === "horizontal" ? "flex-row flex-wrap gap-4" : "flex-col", className)}>
          {children}
        </RadioPrimitive.Root>
      </RadioValue.Provider>
    </div>
  );
}

export function Radio({ value, description, children, classNames = {} }) {
  const id = useId();
  const current = useContext(RadioValue);
  return (
    <label htmlFor={id} data-selected={current === value || undefined} className={cn("flex cursor-pointer items-center gap-3", classNames.base)}>
      <RadioPrimitive.Item id={id} value={value} className={cn("flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-gray-400 bg-card data-[state=checked]:border-primary-600", focus)}>
        <RadioPrimitive.Indicator className="h-2.5 w-2.5 rounded-full bg-primary-600" />
      </RadioPrimitive.Item>
      <span className="flex flex-1 flex-col text-sm">
        <span>{children}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}
