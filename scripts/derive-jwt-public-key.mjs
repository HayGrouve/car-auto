import { createPrivateKey, createPublicKey } from "node:crypto";
import { readFileSync } from "node:fs";

function loadPrivateKeyFromEnvFile(path) {
  const content = readFileSync(path, "utf8");
  const match = content.match(/^JWT_PRIVATE_KEY="([\s\S]*)"\s*$/m);
  if (!match) {
    throw new Error(`JWT_PRIVATE_KEY not found in ${path}`);
  }
  return match[1].replace(/\\n/g, "\n");
}

const privatePem = loadPrivateKeyFromEnvFile(".env");
const publicPem = createPublicKey(
  createPrivateKey({ key: privatePem, format: "pem" }),
).export({ type: "spki", format: "pem" });
console.log(`JWT_PUBLIC_KEY="${String(publicPem).replace(/\n/g, "\\n")}"`);
