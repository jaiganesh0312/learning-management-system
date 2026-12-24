import { Children, Fragment, forwardRef, useId } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { Field, controlClass } from "./field";

/** Declares one option; <Select> reads its props and draws it. */
export const SelectItem = () => null;

const options = (children, out = []) => {
  [children].flat(Infinity).forEach((child) => {
    if (!child || typeof child !== "object") return;
    if (child.type === Fragment) return options(Children.toArray(child.props.children), out);
    out.push({ key: String(child.key ?? child.props.value), ...child.props });
  });
  return out;
};

const heights = { sm: "h-9", md: "h-10", lg: "h-11" };
const panel = "z-[60] max-h-72 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95";
const row = "relative flex cursor-pointer select-none items-center gap-2 rounded-md py-2 pl-2.5 pr-8 text-sm outline-none data-[highlighted]:bg-muted";
const check = <Icon icon="mdi:check" className="text-base text-primary-600" />;

export const Select = forwardRef(function Select(
  {
    id, children, label, placeholder, description, errorMessage, isInvalid, isRequired, isDisabled,
    selectedKeys, onSelectionChange, onChange, onBlur, name, selectionMode = "single", disallowEmptySelection,
    startContent, className, classNames = {}, size = "md", "aria-label": ariaLabel,
  },
  ref
) {
  const auto = useId();
  const fieldId = id || auto;
  const items = options(children);
  const selected = Array.from(selectedKeys || [], String);
  const emit = (keys) => {
    onSelectionChange?.(new Set(keys));
    onChange?.({ target: { name, value: keys.join(",") } });
  };
  const triggerClass = cn(controlClass(isInvalid), heights[size], "justify-between text-left outline-none disabled:cursor-not-allowed disabled:opacity-60", classNames.trigger);
  const a11y = {
    id: fieldId, ref, onBlur, disabled: isDisabled,
    "aria-label": ariaLabel || (label ? undefined : placeholder),
    "aria-invalid": isInvalid || undefined,
    "aria-required": isRequired || undefined,
  };
  const chosen = items.filter((i) => selected.includes(i.key));
  const chevron = <Icon icon="mdi:chevron-down" className="shrink-0 text-lg opacity-60" />;
  const lead = startContent && <span className="flex shrink-0 text-muted-foreground">{startContent}</span>;
  const content = (node) => <span className="flex min-w-0 items-center gap-2">{node.startContent}<span className="truncate">{node.children}</span></span>;

  let control;
  if (selectionMode === "multiple") {
    control = (
      <Menu.Root modal={false}>
        <Menu.Trigger {...a11y} className={triggerClass}>
          {lead}
          <span className={cn("flex-1 truncate", !chosen.length && "text-muted-foreground", classNames.value)}>
            {chosen.length ? chosen.map((c, i) => <Fragment key={c.key}>{i > 0 && ", "}{c.children}</Fragment>) : placeholder}
          </span>
          {chevron}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content sideOffset={4} align="start" className={cn(panel, "w-[var(--radix-dropdown-menu-trigger-width)]")}>
            {items.map((item) => (
              <Menu.CheckboxItem key={item.key} className={row} checked={selected.includes(item.key)}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(on) => emit(on ? [...selected, item.key] : selected.filter((k) => k !== item.key))}>
                {content(item)}
                <Menu.ItemIndicator className="absolute right-2">{check}</Menu.ItemIndicator>
              </Menu.CheckboxItem>
            ))}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    );
  } else {
    const clearable = chosen.length > 0 && !disallowEmptySelection && !isRequired && !isDisabled && size !== "sm";
    control = (
      <div className="relative">
        <SelectPrimitive.Root value={chosen[0]?.key ?? ""} disabled={isDisabled} onValueChange={(v) => v && emit([v])}>
          <SelectPrimitive.Trigger {...a11y} className={cn(triggerClass, clearable && "pr-3")}>
            {lead}
            <span className={cn("flex min-w-0 flex-1 truncate", !chosen.length && "text-muted-foreground", classNames.value)}>
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
            {clearable && <span className="w-6 shrink-0" />}
            {chevron}
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Content position="popper" sideOffset={4} className={cn(panel, "min-w-[var(--radix-select-trigger-width)]")}>
              <SelectPrimitive.Viewport>
                {items.length === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">No options</p>}
                {items.map((item) => (
                  <SelectPrimitive.Item key={item.key} value={item.key} textValue={item.textValue} className={row}>
                    <SelectPrimitive.ItemText>{content(item)}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="absolute right-2">{check}</SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
        {clearable && (
          <button type="button" aria-label={`Clear ${typeof label === "string" ? label : "selection"}`}
            className="absolute right-9 top-1/2 -translate-y-1/2 rounded text-muted-foreground hover:text-foreground"
            onClick={() => emit([])}>
            <Icon icon="mdi:close-circle" />
          </button>
        )}
      </div>
    );
  }

  return (
    <Field {...{ id: fieldId, label, isRequired, isInvalid, errorMessage, description, className }} labelClassName={classNames.label}>
      {control}
    </Field>
  );
});
