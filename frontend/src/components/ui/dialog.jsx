import { createContext, useCallback, useContext, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

const ModalContext = createContext({});
const widths = { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-lg", xl: "sm:max-w-xl", "2xl": "sm:max-w-2xl", "3xl": "sm:max-w-3xl", "4xl": "sm:max-w-4xl", "5xl": "sm:max-w-5xl", full: "sm:max-w-[96vw]" };

export function useDisclosure(initial = false) {
  const [isOpen, setOpen] = useState(initial);
  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);
  const onOpenChange = useCallback(() => setOpen((o) => !o), []);
  return { isOpen, onOpen, onClose, onOpenChange };
}

export function Modal({ isOpen, onClose, onOpenChange, size = "md", onKeyDown, isDismissable = true, children }) {
  const change = (open) => {
    onOpenChange?.(open);
    if (!open) onClose?.();
  };
  return (
    <Dialog.Root open={isOpen} onOpenChange={change}>
      <ModalContext.Provider value={{ close: () => change(false), size, onKeyDown, isDismissable }}>{children}</ModalContext.Provider>
    </Dialog.Root>
  );
}

export function ModalContent({ children, className }) {
  const { close, size, onKeyDown, isDismissable } = useContext(ModalContext);
  const ref = useRef(null);
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/60 animate-in fade-in-0" />
      <Dialog.Content
        ref={ref}
        aria-describedby={undefined}
        onKeyDown={onKeyDown}
        onOpenAutoFocus={(e) => { e.preventDefault(); ref.current?.focus(); }}
        onInteractOutside={(e) => !isDismissable && e.preventDefault()}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col overflow-y-auto rounded-t-2xl border border-border bg-card text-card-foreground shadow-xl outline-none animate-in fade-in-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl",
          widths[size], className
        )}
      >
        {typeof children === "function" ? children(close) : children}
        <Dialog.Close aria-label="Close" className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Icon icon="mdi:close" className="text-lg" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export const ModalHeader = ({ className, children }) => (
  <Dialog.Title asChild>
    <div className={cn("flex shrink-0 flex-col gap-1 px-6 pb-2 pt-5 pr-12 text-lg font-semibold", className)}>{children}</div>
  </Dialog.Title>
);
export const ModalBody = ({ className, ...props }) => <div className={cn("flex flex-col gap-4 px-6 py-3", className)} {...props} />;
export const ModalFooter = ({ className, ...props }) => <div className={cn("flex shrink-0 flex-wrap justify-end gap-2 border-t border-border px-6 py-4 mt-2", className)} {...props} />;
