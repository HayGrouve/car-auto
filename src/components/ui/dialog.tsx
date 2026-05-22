"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const DialogContext = React.createContext<boolean | undefined>(undefined);

function useDialogPresenceOpen() {
  const open = React.useContext(DialogContext);
  if (open === undefined) {
    throw new Error("Dialog components must be used within <Dialog>.");
  }
  return open;
}

function Dialog({
  open: controlledOpen,
  defaultOpen,
  // eslint-disable-next-line @typescript-eslint/unbound-method -- Radix callback prop
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(
    defaultOpen ?? false,
  );
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return (
    <DialogContext.Provider value={open}>
      <DialogPrimitive.Root
        data-slot="dialog"
        {...props}
        open={open}
        onOpenChange={handleOpenChange}
      />
    </DialogContext.Provider>
  );
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  side = "center",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  side?: "center" | "bottom";
}) {
  const open = useDialogPresenceOpen();
  const reducedMotion = useReducedMotion();
  const isSheet = side === "bottom";

  const overlayTransition = reducedMotion
    ? ({ duration: 0.08 } as const)
    : ({ type: "spring", bounce: 0.22, duration: 0.35 } as const);

  const panelTransition = reducedMotion
    ? ({ duration: 0.12 } as const)
    : ({ type: "spring", bounce: 0.28, duration: 0.4 } as const);

  return (
    <DialogPortal forceMount>
      <AnimatePresence mode="sync">
        {open ? (
          <>
            <DialogPrimitive.Overlay forceMount asChild>
              <motion.div
                key="dialog-overlay"
                data-slot="dialog-overlay"
                className="fixed inset-0 z-50 bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={overlayTransition}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content forceMount asChild {...props}>
              <motion.div
                key="dialog-panel"
                data-slot="dialog-content"
                className={cn(
                  "fixed z-[51] grid gap-4 border bg-background p-6 shadow-lg outline-none",
                  isSheet
                    ? "inset-x-0 bottom-0 mt-24 h-auto max-h-[85vh] rounded-t-2xl sm:left-1/2 sm:max-w-lg sm:translate-x-[-50%]"
                    : "left-1/2 top-1/2 w-full max-w-[calc(100%-2rem)] rounded-lg sm:max-w-lg",
                  className,
                )}
                {...(isSheet
                  ? {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                    }
                  : reducedMotion === true
                    ? {
                        initial: { opacity: 0, x: "-50%", y: "-50%" },
                        animate: { opacity: 1, x: "-50%", y: "-50%" },
                        exit: { opacity: 0, x: "-50%", y: "-50%" },
                      }
                    : {
                        initial: {
                          opacity: 0,
                          scale: 0.94,
                          x: "-50%",
                          y: "-50%",
                        },
                        animate: {
                          opacity: 1,
                          scale: 1,
                          x: "-50%",
                          y: "-50%",
                        },
                        exit: {
                          opacity: 0,
                          scale: 0.94,
                          x: "-50%",
                          y: "-50%",
                        },
                      })}
                transition={panelTransition}
              >
                {children}
                {showCloseButton && (
                  <DialogPrimitive.Close
                    data-slot="dialog-close"
                    className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
                  >
                    <XIcon />
                    <span className="sr-only">Close</span>
                  </DialogPrimitive.Close>
                )}
              </motion.div>
            </DialogPrimitive.Content>
          </>
        ) : null}
      </AnimatePresence>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
