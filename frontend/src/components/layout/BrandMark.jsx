import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

export default function BrandMark({ inverted = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", inverted ? "bg-primary-600" : "bg-navy dark:bg-primary-600")}>
        <Icon icon="mdi:school" className="text-xl text-white" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn("text-base font-bold", inverted ? "text-white" : "text-foreground")}>LMS</span>
        <span className={cn("text-[11px]", inverted ? "text-navy-muted" : "hidden text-muted-foreground sm:block")}>Learning Management</span>
      </span>
    </span>
  );
}
