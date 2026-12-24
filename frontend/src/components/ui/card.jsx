import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Card = forwardRef(function Card(
  { className, as: Comp = "div", isPressable, isHoverable, onPress, onClick, onKeyDown, children, ...props },
  ref
) {
  const press = (e) => { onClick?.(e); onPress?.(e); };
  return (
    <Comp
      ref={ref}
      className={cn(
        "flex flex-col rounded-xl border border-border bg-card text-card-foreground shadow-xs",
        (isPressable || isHoverable) && "text-left transition-colors hover:border-primary-500/50",
        isPressable && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      role={isPressable && Comp === "div" ? "button" : undefined}
      tabIndex={isPressable && Comp === "div" ? 0 : undefined}
      onClick={onClick || onPress ? press : undefined}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (isPressable && onPress && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onPress(e);
        }
      }}
      {...props}
    >
      {children}
    </Comp>
  );
});

export const CardHeader = ({ className, ...props }) => <div className={cn("flex items-center gap-3 p-5 pb-3", className)} {...props} />;
export const CardBody = forwardRef(function CardBody({ className, ...props }, ref) {
  return <div ref={ref} className={cn("flex flex-1 flex-col p-5", className)} {...props} />;
});
export const CardFooter = ({ className, ...props }) => <div className={cn("flex items-center gap-2 p-5 pt-3", className)} {...props} />;
