import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

const soft = {
  default: "bg-muted text-gray-700 dark:text-gray-200",
  primary: "bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300",
  secondary: "bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300",
  success: "bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-300",
  warning: "bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-300",
  danger: "bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-300",
};
const filled = {
  default: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
  primary: "bg-primary-600 text-white", secondary: "bg-primary-600 text-white",
  success: "bg-success-700 text-white", warning: "bg-warning-700 text-white", danger: "bg-danger-600 text-white",
};
const sizes = { sm: "h-6 gap-1 px-2 text-xs", md: "h-7 gap-1.5 px-2.5 text-xs", lg: "h-8 gap-1.5 px-3 text-sm" };

export function Chip({ color = "default", variant = "solid", size = "md", startContent, endContent, onClose, className, children, ...props }) {
  const tone = variant === "solid" || variant === "shadow" ? filled : soft;
  return (
    <span className={cn("inline-flex w-fit max-w-full shrink-0 items-center whitespace-nowrap rounded-full font-medium", tone[color] || tone.default, variant === "bordered" && "border border-current/20", sizes[size], className)} {...props}>
      {startContent}
      <span className="truncate">{children}</span>
      {endContent}
      {onClose && (
        <button type="button" aria-label="Remove" className="rounded-full opacity-70 hover:opacity-100" onClick={onClose}>
          <Icon icon="mdi:close" />
        </button>
      )}
    </span>
  );
}
