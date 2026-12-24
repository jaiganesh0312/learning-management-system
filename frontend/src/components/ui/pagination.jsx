import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

const range = (page, total) => {
  const keep = [...new Set([1, total, page - 1, page, page + 1])].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return keep.flatMap((p, i) => (i && p - keep[i - 1] > 1 ? ["gap" + p, p] : [p]));
};
const base = "flex h-9 min-w-9 items-center justify-center rounded-md border border-transparent px-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

export function Pagination({ total, page = 1, onChange, className }) {
  const current = Number(page);
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center gap-1", className)}>
      <button type="button" aria-label="Previous page" className={cn(base, "hover:bg-muted")} disabled={current <= 1} onClick={() => onChange?.(current - 1)}><Icon icon="mdi:chevron-left" /></button>
      {range(current, total).map((p) => typeof p === "string" ? <span key={p} className="px-1 text-muted-foreground">…</span> : (
        <button type="button" key={p} aria-current={p === current ? "page" : undefined} onClick={() => onChange?.(p)}
          className={cn(base, p === current ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{p}</button>
      ))}
      <button type="button" aria-label="Next page" className={cn(base, "hover:bg-muted")} disabled={current >= total} onClick={() => onChange?.(current + 1)}><Icon icon="mdi:chevron-right" /></button>
    </nav>
  );
}
