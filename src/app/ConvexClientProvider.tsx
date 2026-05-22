"use client";

import {
  ConvexProviderWithAuth,
  ConvexReactClient,
} from "convex/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { env } from "@/env";
import { ConvexConnectionGate } from "@/components/ConvexConnectionGate";

const convex = new ConvexReactClient(env.NEXT_PUBLIC_CONVEX_URL);

function useAuthFromSession() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/auth/convex-token", { credentials: "include" })
      .then((res) => {
        if (!cancelled) {
          setIsAuthenticated(res.ok);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsAuthenticated(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      const res = await fetch("/api/auth/convex-token", {
        credentials: "include",
        cache: forceRefreshToken ? "no-store" : "default",
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as { token?: string };
      return data.token ?? null;
    },
    [],
  );

  return useMemo(
    () => ({
      isLoading,
      isAuthenticated,
      fetchAccessToken,
    }),
    [fetchAccessToken, isAuthenticated, isLoading],
  );
}

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useAuthFromSession}>
      <ConvexConnectionGate>{children}</ConvexConnectionGate>
    </ConvexProviderWithAuth>
  );
}
