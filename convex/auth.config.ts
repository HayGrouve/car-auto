export default {
  providers: [
    {
      type: "customJwt" as const,
      applicationID: process.env.JWT_AUDIENCE!,
      issuer: process.env.JWT_ISSUER!,
      jwks: process.env.JWKS_DATA_URI!,
      algorithm: "RS256",
    },
  ],
};
