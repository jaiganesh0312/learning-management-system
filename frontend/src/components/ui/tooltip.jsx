import * as Primitive from "@radix-ui/react-tooltip";

export function Tooltip({ content, children }) {
  return (
    <Primitive.Provider delayDuration={200}>
      <Primitive.Root>
        <Primitive.Trigger asChild>{children}</Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content sideOffset={6} className="z-[60] rounded-md bg-navy px-2.5 py-1.5 text-xs font-medium text-white shadow-md animate-in fade-in-0">
            {content}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  );
}
