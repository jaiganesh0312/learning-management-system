import { cn } from "@/lib/utils";

const sizes = { sm: "h-4 w-4 border-2", md: "h-6 w-6 border-2", lg: "h-9 w-9 border-[3px]" };

export function Spinner({ size = "md", label, className }) {
  return (
    <div role="status" className={cn("inline-flex flex-col items-center gap-3", className)}>
      <span className={cn("animate-spin rounded-full border-primary-500 border-r-transparent", sizes[size])} />
      {label ? <span className="text-sm text-muted-foreground">{label}</span> : <span className="sr-only">Loading</span>}
    </div>
  );
}
