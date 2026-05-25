/** App pages reachable without a session cookie */
export const PUBLIC_APP_ROUTES = new Set(["/login", "/privacy"]);

export function isPublicAppRoute(pathname: string): boolean {
  return PUBLIC_APP_ROUTES.has(pathname);
}

/** All paths middleware allows without JWT verification */
export const PUBLIC_MIDDLEWARE_PATHS = new Set([
  ...PUBLIC_APP_ROUTES,
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/convex-token",
  "/favicon.ico",
]);
