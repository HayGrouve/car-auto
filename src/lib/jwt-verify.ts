import { importSPKI, jwtVerify, type KeyLike } from "jose";
import { JWT_AUDIENCE, JWT_ISSUER, normalizePem } from "@/lib/jwt-config";

let publicKeyPromise: Promise<KeyLike> | null = null;

async function getPublicKey(): Promise<KeyLike> {
  publicKeyPromise ??= importSPKI(
    normalizePem(process.env.JWT_PUBLIC_KEY ?? ""),
    "RS256",
  );
  return publicKeyPromise;
}

/** Edge-safe JWT verification using the public key only. */
export async function verifyJwt<T = Record<string, unknown>>(
  token: string,
): Promise<T | null> {
  try {
    const publicKey = await getPublicKey();
    const { payload } = await jwtVerify(token, publicKey, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return payload as T;
  } catch {
    return null;
  }
}
