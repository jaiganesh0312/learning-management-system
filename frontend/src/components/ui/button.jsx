import { forwardRef } from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* Colour sets the tone as CSS variables; variant decides how the tone is painted. */
const tones = {
  default: "[--tone:var(--foreground)] [--tone-fill:var(--muted)] [--tone-on:var(--foreground)]",
  primary: "[--tone:var(--link)] [--tone-fill:var(--primary)] [--tone-on:var(--primary-foreground)]",
  secondary: "[--tone:var(--link)] [--tone-fill:var(--primary)] [--tone-on:var(--primary-foreground)]",
  success: "[--tone:var(--success-text)] [--tone-fill:var(--success-fill)] [--tone-on:0_0%_100%]",
  warning: "[--tone:var(--warning-text)] [--tone-fill:var(--warning-fill)] [--tone-on:0_0%_100%]",
  danger: "[--tone:var(--danger-text)] [--tone-fill:var(--danger-fill)] [--tone-on:0_0%_100%]",
};

const solid = "bg-[hsl(var(--tone-fill))] text-[hsl(var(--tone-on))] hover:brightness-[0.93]";
const outline = "border border-input bg-card text-[hsl(var(--tone))] hover:bg-muted";

export const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md font-medium transition-[background-color,color,filter,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        solid,
        shadow: cn(solid, "shadow-md"),
        bordered: outline,
        faded: outline,
        light: "text-[hsl(var(--tone))] hover:bg-[hsl(var(--tone)/0.08)]",
        ghost: "text-[hsl(var(--tone))] hover:bg-[hsl(var(--tone)/0.08)]",
        flat: "bg-[hsl(var(--tone)/0.1)] text-[hsl(var(--tone))] hover:bg-[hsl(var(--tone)/0.16)]",
      },
      size: { sm: "h-8 gap-1.5 px-3 text-xs", md: "h-10 gap-2 px-4 text-sm", lg: "h-11 gap-2 px-6 text-sm" },
      iconOnly: { true: "px-0", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "sm", class: "w-8" },
      { iconOnly: true, size: "md", class: "w-10" },
      { iconOnly: true, size: "lg", class: "w-11" },
    ],
    defaultVariants: { variant: "solid", size: "md", iconOnly: false },
  }
);

export const Button = forwardRef(function Button(
  {
    className, color = "default", variant = "solid", size = "md", isIconOnly = false, isLoading, isDisabled,
    disabled, startContent, endContent, onPress, onClick, asChild, as, type, fullWidth, children, ...props
  },
  ref
) {
  const Comp = asChild ? Slot : as || "button";
  const off = isDisabled || disabled || isLoading;
  return (
    <Comp
      ref={ref}
      type={Comp === "button" ? type || "button" : type}
      disabled={Comp === "button" ? off : undefined}
      aria-disabled={Comp !== "button" && off ? true : undefined}
      aria-busy={isLoading || undefined}
      className={cn(tones[color] || tones.default, buttonVariants({ variant, size, iconOnly: isIconOnly }), fullWidth && "w-full", className)}
      onClick={(e) => { onClick?.(e); onPress?.(e); }}
      {...props}
    >
      {isLoading ? <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : startContent}
      <Slottable>{isLoading && isIconOnly ? null : children}</Slottable>
      {endContent}
    </Comp>
  );
});
