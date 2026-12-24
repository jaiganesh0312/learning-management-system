import * as Primitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

const fills = { primary: "bg-primary-500", secondary: "bg-primary-500", default: "bg-gray-500", success: "bg-success-500", warning: "bg-warning-500", danger: "bg-danger-500" };
const heights = { sm: "h-1.5", md: "h-2", lg: "h-3" };
const clamp = (v) => Math.min(100, Math.max(0, Number(v) || 0));

export function Progress({ value = 0, color = "primary", size = "md", className, classNames = {}, "aria-label": label = "Progress" }) {
  return (
    <Primitive.Root value={clamp(value)} aria-label={label} className={cn("relative w-full overflow-hidden rounded-full bg-muted", heights[size], className, classNames.track)}>
      <Primitive.Indicator className={cn("h-full rounded-full transition-[width] duration-500", fills[color], classNames.indicator)} style={{ width: `${clamp(value)}%` }} />
    </Primitive.Root>
  );
}

export function CircularProgress({ value = 0, showValueLabel, color = "primary", className, "aria-label": label = "Progress" }) {
  const v = clamp(value);
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className={cn("relative h-14 w-14", className)}>
      <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
        <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="3" className="stroke-muted" />
        <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${v} 100`}
          className={color === "success" ? "stroke-success-500" : "stroke-primary-500"} />
      </svg>
      {showValueLabel && <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">{Math.round(v)}%</span>}
    </div>
  );
}
