# Environment Variables Documentation

This document describes all environment variables required for the car service CRM application.

## Required Variables

### Server-Side Variables (Next.js / Vercel)

#### `NODE_ENV`
- **Type**: `string`
- **Values**: `development` | `test` | `production`
- **Required**: Yes
- **Description**: Node.js environment mode. Controls behavior like error details, security settings, and optimizations.
- **Example**: `NODE_ENV=production`

#### `JWT_ISSUER`
- **Type**: `string` (URL)
- **Required**: Yes (defaults to `https://auth.car-service.crm` if unset in runtime)
- **Description**: JWT `iss` claim. Must match the issuer configured in Convex `auth.config.ts`.
- **Example**: `JWT_ISSUER=https://auth.car-service.crm`

#### `JWT_AUDIENCE`
- **Type**: `string`
- **Required**: Yes (defaults to `car-service-crm` if unset in runtime)
- **Description**: JWT `aud` claim. Must match Convex `applicationID` in auth config.
- **Example**: `JWT_AUDIENCE=car-service-crm`

#### `JWT_PUBLIC_KEY`
- **Type**: `string` (PEM, RS256 public key)
- **Required**: Yes (Next.js — used by Edge middleware for session verification)
- **Description**: Public key matching `JWT_PRIVATE_KEY`. Required because middleware runs on Edge and cannot use the private key.
- **Generate**: Included in `pnpm generate:jwt-keys`, or run `node scripts/derive-jwt-public-key.mjs` from an existing `.env`
- **Example**: `JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\nMIIBIj...\n-----END PUBLIC KEY-----"`

#### `JWT_PRIVATE_KEY`
- **Type**: `string` (PEM, RS256)
- **Required**: Yes (Next.js only)
- **Description**: Private key used to sign session JWTs (`tm_jwt` cookie). Store as a single line with `\n` for newlines on Vercel.
- **Generate**: `pnpm generate:jwt-keys`
- **Example**: `JWT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----"`

#### `SINGLE_USER_EMAIL`
- **Type**: `string` (email format)
- **Required**: Yes
- **Description**: Email address for the single admin user (MVP authentication model).
- **Example**: `SINGLE_USER_EMAIL=admin@service.local`

#### `SINGLE_USER_PASSWORD_HASH`
- **Type**: `string` (bcrypt hash)
- **Required**: Production only
- **Description**: Bcrypt hash of the admin password. Required in production, optional in development if using `SINGLE_USER_PASSWORD`.
- **Generate**: `pnpm hash-password 'your-password'` (bcrypt cost 10). Do not commit hashes; CLI args may appear in shell history.
- **Example**: `SINGLE_USER_PASSWORD_HASH=$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy`

#### `SINGLE_USER_PASSWORD`
- **Type**: `string`
- **Required**: Development only (not recommended)
- **Description**: Plain text password for development convenience. **MUST NOT be used in production**. Build fails if set when `NODE_ENV=production`.
- **Example**: `SINGLE_USER_PASSWORD=devpassword123`

### Convex Deployment Variables

Set these on the **Convex** deployment (Dashboard or `npx convex env set`), not on Vercel:

#### `JWT_ISSUER`
- Must match Next.js `JWT_ISSUER` exactly.

#### `JWT_AUDIENCE`
- Must match Next.js `JWT_AUDIENCE` exactly.

#### `JWKS_DATA_URI`
- **Type**: `string` (data URI)
- **Required**: Yes (Convex only)
- **Description**: Base64-encoded JWKS JSON for RS256 public key verification. Output by `pnpm generate:jwt-keys`.
- **Example**: `JWKS_DATA_URI=data:text/plain;charset=utf-8;base64,eyJrZXlzIjpbLi4uXX0=`

### Client-Side Variables

#### `NEXT_PUBLIC_CONVEX_URL`
- **Type**: `string` (URL)
- **Required**: Yes
- **Description**: Convex deployment URL for client-side database connection.
- **Example**: `NEXT_PUBLIC_CONVEX_URL=https://happy-animal-123.convex.cloud`

## Environment-Specific Configuration

### Development

```env
NODE_ENV=development
JWT_ISSUER=https://auth.car-service.crm
JWT_AUDIENCE=car-service-crm
JWT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
SINGLE_USER_EMAIL=admin@service.local
SINGLE_USER_PASSWORD=devpassword123
SINGLE_USER_PASSWORD_HASH=
NEXT_PUBLIC_CONVEX_URL=https://your-dev-deployment.convex.cloud
```

Also set `JWT_ISSUER`, `JWT_AUDIENCE`, and `JWKS_DATA_URI` on your Convex dev deployment.

### Production

```env
NODE_ENV=production
JWT_ISSUER=https://auth.car-service.crm
JWT_AUDIENCE=car-service-crm
JWT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
SINGLE_USER_EMAIL=admin@service.local
SINGLE_USER_PASSWORD_HASH=<bcrypt-hash-of-password>
SINGLE_USER_PASSWORD=
NEXT_PUBLIC_CONVEX_URL=https://your-prod-deployment.convex.cloud
```

**Critical Requirements:**
- `SINGLE_USER_PASSWORD` MUST be empty or removed
- `SINGLE_USER_PASSWORD_HASH` MUST be set with a valid bcrypt hash
- Convex env must include matching `JWKS_DATA_URI`
- Never commit `.env` files to version control

## Deploy Order (Production)

1. Run `pnpm generate:jwt-keys` locally.
2. Set Convex env: `JWT_ISSUER`, `JWT_AUDIENCE`, `JWKS_DATA_URI`.
3. Set Vercel env: `JWT_PRIVATE_KEY`, `JWT_ISSUER`, `JWT_AUDIENCE`, `SINGLE_USER_PASSWORD_HASH`, empty `SINGLE_USER_PASSWORD`.
4. `npx convex deploy --prod` (or your prod command).
5. Redeploy Vercel.
6. Re-login once (old HS256 session cookies are invalid after migration).

## Key Rotation

If `JWT_PRIVATE_KEY` or `.env` was committed or shared:

1. Run `pnpm generate:jwt-keys` for a new key pair.
2. Update `JWT_PRIVATE_KEY` on Vercel and `JWKS_DATA_URI` on Convex.
3. Redeploy Convex and Vercel.
4. All users must log in again.

## Validation

Build-time validation in `src/env.js`:

- `JWT_PRIVATE_KEY` must be a valid PEM private key
- `JWT_ISSUER` must be a URL
- `NEXT_PUBLIC_CONVEX_URL` must be a valid URL
- In production: `SINGLE_USER_PASSWORD` empty, `SINGLE_USER_PASSWORD_HASH` required

## Security Best Practices

1. **Never commit secrets**: Keep `.env.local` out of version control
2. **Separate dev/prod keys**: Use different RSA key pairs per environment if possible
3. **Rotate after leaks**: Regenerate keys if secrets were exposed
4. **No plain passwords in prod**: Use `SINGLE_USER_PASSWORD_HASH` only
5. **Convex auth**: All functions require authenticated JWT; unauthenticated API calls are rejected

## Troubleshooting

### "JWT_PRIVATE_KEY must be a PEM-encoded private key"
- Run `pnpm generate:jwt-keys` and copy the escaped single-line value
- Ensure `\n` sequences are preserved in Vercel env vars

### Convex queries return "Unauthenticated"
- Confirm Convex env vars match Next (`JWT_ISSUER`, `JWT_AUDIENCE`, `JWKS_DATA_URI`)
- Redeploy Convex after setting env vars
- Log in again and check `/api/auth/convex-token` returns 200

### "Invalid Convex URL format"
- Ensure `NEXT_PUBLIC_CONVEX_URL` starts with `https://` and ends with `.convex.cloud`

## Platform-Specific Setup

### Vercel

1. Project Settings → Environment Variables
2. Add Next.js variables for each environment
3. Redeploy after changes

### Convex

```bash
npx convex env set JWT_ISSUER https://auth.car-service.crm
npx convex env set JWT_AUDIENCE car-service-crm
npx convex env set JWKS_DATA_URI 'data:text/plain;charset=utf-8;base64,...'
npx convex deploy
```

### Local Development

1. Copy `.env.example` to `.env.local`
2. Run `pnpm generate:jwt-keys` and paste values
3. Set Convex env vars on your dev deployment
4. Restart `pnpm dev` and `npx convex dev`
