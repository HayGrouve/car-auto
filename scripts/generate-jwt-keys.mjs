import { exportJWK, exportPKCS8, exportSPKI, generateKeyPair } from "jose";

const JWT_ISSUER = "https://auth.car-service.crm";
const JWT_AUDIENCE = "car-service-crm";
const KID = "car-service-crm-1";

const { publicKey, privateKey } = await generateKeyPair("RS256", {
  modulusLength: 2048,
});

const privatePem = await exportPKCS8(privateKey);
const publicPem = await exportSPKI(publicKey);
const publicJwk = await exportJWK(publicKey);
publicJwk.alg = "RS256";
publicJwk.use = "sig";
publicJwk.kid = KID;

const jwks = { keys: [publicJwk] };
const jwksBase64 = Buffer.from(JSON.stringify(jwks)).toString("base64");
const jwksDataUri = `data:text/plain;charset=utf-8;base64,${jwksBase64}`;

const escapedPrivate = privatePem.replace(/\n/g, "\\n");
const escapedPublic = publicPem.replace(/\n/g, "\\n");

console.log("=== Next.js / Vercel (.env.local) ===\n");
console.log(`JWT_ISSUER=${JWT_ISSUER}`);
console.log(`JWT_AUDIENCE=${JWT_AUDIENCE}`);
console.log(`JWT_PRIVATE_KEY="${escapedPrivate}"`);
console.log(`JWT_PUBLIC_KEY="${escapedPublic}"`);
console.log("\n=== Convex (npx convex env set ...) ===\n");
console.log(`JWT_ISSUER=${JWT_ISSUER}`);
console.log(`JWT_AUDIENCE=${JWT_AUDIENCE}`);
console.log(`JWKS_DATA_URI=${jwksDataUri}`);
console.log("\n=== Convex CLI ===\n");
console.log(`npx convex env set JWT_ISSUER ${JWT_ISSUER}`);
console.log(`npx convex env set JWT_AUDIENCE ${JWT_AUDIENCE}`);
console.log(`npx convex env set JWKS_DATA_URI '${jwksDataUri}'`);
