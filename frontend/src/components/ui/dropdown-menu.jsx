import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

export function DropdownMenuContent({ className, sideOffset = 6, align = "end", ...props }) {
  return (
    <Menu.Portal>
      <Menu.Content sideOffset={sideOffset} align={align} className={cn("z-50 min-w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95", className)} {...props} />
    </Menu.Portal>
  );
}
export function DropdownMenuItem({ className, destructive, ...props }) {
  return <Menu.Item className={cn("flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-muted", destructive && "text-danger-600 data-[highlighted]:bg-danger-50 dark:text-danger-400 dark:data-[highlighted]:bg-danger-500/10", className)} {...props} />;
}
export const DropdownMenuLabel = ({ className, ...props }) => <Menu.Label className={cn("px-2.5 py-2 text-sm", className)} {...props} />;
export const DropdownMenuSeparator = () => <Menu.Separator className="-mx-1 my-1 h-px bg-border" />;
