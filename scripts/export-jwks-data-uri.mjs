import { exportJWK, importSPKI } from "jose";
import { createPublicKey, createPrivateKey } from "node:crypto";
import { readFileSync } from "node:fs";

const JWT_ISSUER = "https://auth.car-service.crm";
const JWT_AUDIENCE = "car-service-crm";
const KID = "car-service-crm-1";

function loadPemFromEnvFile(path, name) {
  const content = readFileSync(path, "utf8");
  const match = content.match(new RegExp(`^${name}="([\\s\\S]*)"\\s*$`, "m"));
  if (!match) {
    throw new Error(`${name} not found in ${path}`);
  }
  return match[1].replace(/\\n/g, "\n");
}

const publicPem = loadPemFromEnvFile(".env", "JWT_PUBLIC_KEY");
const publicKey = await importSPKI(publicPem, "RS256");
const publicJwk = await exportJWK(publicKey);
publicJwk.alg = "RS256";
publicJwk.use = "sig";
publicJwk.kid = KID;

const jwks = { keys: [publicJwk] };
const jwksDataUri = `data:text/plain;charset=utf-8;base64,${Buffer.from(JSON.stringify(jwks)).toString("base64")}`;

console.log("JWKS_DATA_URI=" + jwksDataUri);
console.log("\npnpm exec convex env set JWKS_DATA_URI '" + jwksDataUri + "'");
