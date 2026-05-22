export const JWT_ISSUER =
  process.env.JWT_ISSUER ?? "https://auth.car-service.crm";
export const JWT_AUDIENCE = process.env.JWT_AUDIENCE ?? "car-service-crm";
export const JWT_KID = "car-service-crm-1";

/** Unescape PEM stored as a single line in Vercel env vars. */
export function normalizePem(value: string): string {
  return value.replace(/\\n/g, "\n");
}
