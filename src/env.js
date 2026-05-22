import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const privatePemSchema = z
  .string()
  .transform((value) => value.replace(/\\n/g, "\n"))
  .refine((value) => value.startsWith("-----BEGIN"), {
    message: "JWT_PRIVATE_KEY must be a PEM-encoded private key",
  });

const publicPemSchema = z
  .string()
  .transform((value) => value.replace(/\\n/g, "\n"))
  .refine((value) => value.startsWith("-----BEGIN PUBLIC KEY-----"), {
    message: "JWT_PUBLIC_KEY must be a PEM-encoded public key",
  });

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]),
    JWT_ISSUER: z.string().url(),
    JWT_AUDIENCE: z.string().min(1),
    JWT_PRIVATE_KEY: privatePemSchema,
    JWT_PUBLIC_KEY: publicPemSchema,
    SINGLE_USER_EMAIL: z.string().email().optional(),
    SINGLE_USER_PASSWORD: z.string().optional(),
    SINGLE_USER_PASSWORD_HASH: z.string().optional(),
  },

  client: {
    NEXT_PUBLIC_CONVEX_URL: z.string().url("Invalid Convex URL format"),
  },

  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    JWT_ISSUER: process.env.JWT_ISSUER ?? "https://auth.car-service.crm",
    JWT_AUDIENCE: process.env.JWT_AUDIENCE ?? "car-service-crm",
    JWT_PRIVATE_KEY: process.env.JWT_PRIVATE_KEY,
    JWT_PUBLIC_KEY: process.env.JWT_PUBLIC_KEY,
    SINGLE_USER_EMAIL: process.env.SINGLE_USER_EMAIL,
    SINGLE_USER_PASSWORD: process.env.SINGLE_USER_PASSWORD,
    SINGLE_USER_PASSWORD_HASH: process.env.SINGLE_USER_PASSWORD_HASH,
    NEXT_PUBLIC_CONVEX_URL: process.env.NEXT_PUBLIC_CONVEX_URL,
  },

  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});

const isVercelProductionDeploy =
  process.env.VERCEL_ENV === "production" &&
  !process.env.SKIP_ENV_VALIDATION;

if (isVercelProductionDeploy) {
  const plainPassword = process.env.SINGLE_USER_PASSWORD?.trim();
  const passwordHash = process.env.SINGLE_USER_PASSWORD_HASH?.trim();

  if (plainPassword) {
    throw new Error(
      "SINGLE_USER_PASSWORD must be empty in production; use SINGLE_USER_PASSWORD_HASH",
    );
  }
  if (!passwordHash) {
    throw new Error(
      "SINGLE_USER_PASSWORD_HASH is required in production",
    );
  }
}
