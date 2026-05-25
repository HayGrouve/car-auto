"use client";

import { useConvexConnectionState } from "convex/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ConvexConnectionError } from "@/components/ConvexConnectionError";
import { isPublicAppRoute } from "@/lib/public-routes";

const CONNECTION_GRACE_MS = 4000;

export function ConvexConnectionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const connectionState = useConvexConnectionState();
  const [gracePassed, setGracePassed] = useState(false);

  useEffect(() => {
    if (isPublicAppRoute(pathname)) {
      return;
    }
    const id = window.setTimeout(() => {
      setGracePassed(true);
    }, CONNECTION_GRACE_MS);
    return () => window.clearTimeout(id);
  }, [pathname]);

  if (isPublicAppRoute(pathname)) {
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
