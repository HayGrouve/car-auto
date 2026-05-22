"use client";

import { useConvexConnectionState } from "convex/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ConvexConnectionError } from "@/components/ConvexConnectionError";

const CONNECTION_GRACE_MS = 4000;

export function ConvexConnectionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const connectionState = useConvexConnectionState();
  const [gracePassed, setGracePassed] = useState(false);

  useEffect(() => {
    if (pathname === "/login") {
      return;
    }
    const id = window.setTimeout(() => {
      setGracePassed(true);
    }, CONNECTION_GRACE_MS);
    return () => window.clearTimeout(id);
  }, [pathname]);

  if (pathname === "/login") {
    return children;
  }

  const showBlocked =
    gracePassed &&
    !connectionState.isWebSocketConnected &&
    !connectionState.hasEverConnected;

  if (showBlocked) {
    return (
      <ConvexConnectionError onRetry={() => window.location.reload()} />
    );
  }

  return children;
}
