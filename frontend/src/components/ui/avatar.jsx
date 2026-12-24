import { forwardRef } from "react";
import * as Primitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-base" };
const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export const Avatar = forwardRef(function Avatar({ src, name, size = "md", isBordered, className, classNames = {}, color: _color, as: _as, ...props }, ref) {
  return (
    <Primitive.Root ref={ref} className={cn("inline-flex shrink-0 overflow-hidden rounded-full", sizes[size], isBordered && "ring-2 ring-primary-500 ring-offset-2 ring-offset-card", className, classNames.base)} {...props}>
      <Primitive.Image src={src} alt={name || ""} className="h-full w-full object-cover" />
      <Primitive.Fallback className="flex h-full w-full items-center justify-center bg-primary-100 font-semibold text-primary-800">{initials(name)}</Primitive.Fallback>
    </Primitive.Root>
  );
});
