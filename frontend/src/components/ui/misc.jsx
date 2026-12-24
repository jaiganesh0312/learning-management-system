import { cn } from "@/lib/utils";

export const Divider = ({ orientation = "horizontal", className }) => (
  <div role="separator" aria-orientation={orientation} className={cn("shrink-0 bg-border", orientation === "vertical" ? "w-px self-stretch" : "h-px w-full", className)} />
);
export const Skeleton = ({ className }) => <div aria-hidden className={cn("h-4 animate-pulse rounded-md bg-muted", className)} />;
