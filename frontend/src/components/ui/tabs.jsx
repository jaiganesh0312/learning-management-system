import { Children } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

/** Declares one tab; <Tabs> reads its title and content. */
export const Tab = () => null;

export function Tabs({ children, selectedKey, defaultSelectedKey, onSelectionChange, className, classNames = {}, "aria-label": label }) {
  const tabs = [children].flat(Infinity).filter(Boolean).map((t) => ({ key: String(t.key), ...t.props }));
  return (
    <TabsPrimitive.Root
      value={selectedKey != null ? String(selectedKey) : undefined}
      defaultValue={String(defaultSelectedKey ?? tabs[0]?.key)}
      onValueChange={onSelectionChange}
      className="w-full min-w-0"
    >
      <div className={cn("w-full", className)}>
        <TabsPrimitive.List aria-label={label} className={cn("flex w-full gap-1 overflow-x-auto border-b border-border", classNames.tabList)}>
          {tabs.map((tab) => (
            <TabsPrimitive.Trigger key={tab.key} value={tab.key}
              className={cn("-mb-px flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=active]:border-primary-500 data-[state=active]:text-link", classNames.tab)}>
              {tab.title}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
      </div>
      {tabs.map((tab) => Children.count(tab.children) > 0 && (
        <TabsPrimitive.Content key={tab.key} value={tab.key} className="pt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {tab.children}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
