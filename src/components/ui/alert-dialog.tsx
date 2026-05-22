"use client";

import * as React from "react";
import {
  AlertDialog as AlertDialogPrimitiveRoot,
  AlertDialogTrigger as AlertDialogPrimitiveTrigger,
  AlertDialogPortal as AlertDialogPrimitivePortal,
  AlertDialogOverlay as AlertDialogPrimitiveOverlay,
  AlertDialogContent as AlertDialogPrimitiveContent,
  AlertDialogTitle as AlertDialogPrimitiveTitle,
  AlertDialogDescription as AlertDialogPrimitiveDescription,
  AlertDialogAction as AlertDialogPrimitiveAction,
  AlertDialogCancel as AlertDialogPrimitiveCancel,
  type AlertDialogContentProps,
  type AlertDialogTitleProps,
  type AlertDialogDescriptionProps,
  type AlertDialogActionProps,
  type AlertDialogCancelProps,
} from "@radix-ui/react-alert-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const AlertDialogContext = React.createContext<boolean | undefined>(undefined);

function useAlertDialogPresenceOpen() {
  const open = React.useContext(AlertDialogContext);
  if (open === undefined) {
    throw new Error("AlertDialog components must be used within <AlertDialog>.");
  }
  return open;
}

function AlertDialog({
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitiveRoot>) {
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
    <AlertDialogContext.Provider value={open}>
      <AlertDialogPrimitiveRoot
        {...props}
        open={open}
        onOpenChange={handleOpenChange}
      />
    </AlertDialogContext.Provider>
  );
}

const AlertDialogTrigger = AlertDialogPrimitiveTrigger;

const AlertDialogContent = React.forwardRef<
  HTMLDivElement,
  AlertDialogContentProps
>(({ className, children, ...props }, forwardedRef) => {
  const open = useAlertDialogPresenceOpen();
  const reducedMotion = useReducedMotion();

  const overlayTransition = reducedMotion
    ? ({ duration: 0.08 } as const)
    : ({ type: "spring", bounce: 0.22, duration: 0.35 } as const);

  const panelTransition = reducedMotion
    ? ({ duration: 0.12 } as const)
    : ({ type: "spring", bounce: 0.28, duration: 0.4 } as const);

  return (
    <AlertDialogPrimitivePortal forceMount>
      <AnimatePresence mode="sync">
        {open ? (
          <>
            <AlertDialogPrimitiveOverlay asChild forceMount>
              <motion.div
                key="alert-overlay"
                className="fixed inset-0 z-50 bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={overlayTransition}
              />
            </AlertDialogPrimitiveOverlay>
            <AlertDialogPrimitiveContent
              ref={forwardedRef}
              asChild
              forceMount
              {...props}
            >
              <motion.div
                key="alert-dialog-content"
                data-slot="alert-dialog-content"
                className={cn(
                  "fixed top-1/2 left-1/2 z-[51] grid w-full max-w-lg gap-4 rounded-lg border bg-background p-6 shadow-lg outline-none",
                  className,
                )}
                {...(reducedMotion === true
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
              </motion.div>
            </AlertDialogPrimitiveContent>
          </>
        ) : null}
      </AnimatePresence>
    </AlertDialogPrimitivePortal>
  );
});
AlertDialogContent.displayName = AlertDialogPrimitiveContent.displayName;

const AlertDialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-2 text-center sm:text-left",
      className,
    )}
    {...props}
  />
);
AlertDialogHeader.displayName = "AlertDialogHeader";

const AlertDialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:space-x-2 sm:space-y-0",
      className,
    )}
    {...props}
  />
);
AlertDialogFooter.displayName = "AlertDialogFooter";

const AlertDialogTitle = React.forwardRef<
  HTMLHeadingElement,
  AlertDialogTitleProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitiveTitle
    ref={ref}
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
));
AlertDialogTitle.displayName = AlertDialogPrimitiveTitle.displayName;

const AlertDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  AlertDialogDescriptionProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitiveDescription
    ref={ref}
    className={cn("text-muted-foreground text-sm", className)}
    {...props}
  />
));
AlertDialogDescription.displayName =
  AlertDialogPrimitiveDescription.displayName;

const AlertDialogAction = React.forwardRef<
  HTMLButtonElement,
  AlertDialogActionProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitiveAction
    ref={ref}
    className={cn(
      "bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-hidden",
      className,
    )}
    {...props}
  />
));
AlertDialogAction.displayName = AlertDialogPrimitiveAction.displayName;

const AlertDialogCancel = React.forwardRef<
  HTMLButtonElement,
  AlertDialogCancelProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitiveCancel
    ref={ref}
    className={cn(
      "bg-background hover:bg-muted focus:ring-primary inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-hidden",
      className,
    )}
    {...props}
  />
));
AlertDialogCancel.displayName = AlertDialogPrimitiveCancel.displayName;

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
