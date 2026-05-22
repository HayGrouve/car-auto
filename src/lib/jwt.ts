import { SignJWT, importPKCS8, type KeyLike } from "jose";
import { SESSION_MAX_AGE_SEC } from "@/lib/auth-session";
import { JWT_AUDIENCE, JWT_ISSUER, JWT_KID, normalizePem } from "@/lib/jwt-config";

export { verifyJwt } from "@/lib/jwt-verify";

let privateKeyPromise: Promise<KeyLike> | null = null;

async function getPrivateKey(): Promise<KeyLike> {
  privateKeyPromise ??= importPKCS8(
    normalizePem(process.env.JWT_PRIVATE_KEY ?? ""),
    "RS256",
  );
  return privateKeyPromise;
}

/** Creates a JWT token for the given subject (admin email). */
export async function createJwt(
  payload: { sub: string },
  ttlSeconds = SESSION_MAX_AGE_SEC,
): Promise<string> {
  const iat = Math.floor(Date.now() / 1000);
  const privateKey = await getPrivateKey();
  return await new SignJWT({ email: payload.sub })
    .setProtectedHeader({ alg: "RS256", kid: JWT_KID })
    .setSubject(payload.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt(iat)
    .setExpirationTime(iat + ttlSeconds)
    .sign(privateKey);
}
