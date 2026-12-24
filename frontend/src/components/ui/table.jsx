import { cn } from "@/lib/utils";

export const Table = ({ className, ...props }) => (
  <div className="relative w-full overflow-x-auto rounded-lg border border-border">
    <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
  </div>
);
export const TableHeader = (props) => <thead className="bg-muted/70" {...props} />;
export const TableBody = (props) => <tbody className="divide-y divide-border" {...props} />;
export const TableRow = ({ className, ...props }) => <tr className={cn("transition-colors hover:bg-muted/40", className)} {...props} />;
export const TableHead = ({ className, ...props }) => <th scope="col" className={cn("h-11 whitespace-nowrap border-b border-border px-4 text-left align-middle text-xs font-semibold uppercase tracking-wide text-muted-foreground", className)} {...props} />;
export const TableCell = ({ className, ...props }) => <td className={cn("px-4 py-3 align-middle", className)} {...props} />;
