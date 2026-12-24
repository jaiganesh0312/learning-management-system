import * as Primitive from "@radix-ui/react-accordion";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

/** Declares one section; <Accordion> reads its title and content. */
export const AccordionItem = () => null;

export function Accordion({ children, selectionMode = "single", className, variant: _variant }) {
  const items = [children].flat(Infinity).filter(Boolean).map((c) => ({ key: String(c.key), ...c.props }));
  const type = selectionMode === "multiple" ? { type: "multiple" } : { type: "single", collapsible: true };
  return (
    <Primitive.Root {...type} className={cn("flex w-full flex-col gap-2", className)}>
      {items.map((item) => (
        <Primitive.Item key={item.key} value={item.key} className={cn("rounded-lg border border-border bg-card", item.className)}>
          <Primitive.Header asChild>
            <div>
              <Primitive.Trigger aria-label={item["aria-label"]} className="group flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="min-w-0 flex-1">{item.title}</div>
                <Icon icon="mdi:chevron-down" className="shrink-0 text-lg text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
              </Primitive.Trigger>
            </div>
          </Primitive.Header>
          <Primitive.Content className="border-t border-border px-4 py-3 text-sm">{item.children}</Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
