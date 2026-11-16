export const environment = {
  production: true,
  // Same-origin deployment: the UI is served alongside the API (reverse proxy routes /api to ApiServer).
  // If the API is hosted on a different origin, set the full URL here and add the UI origin to the
  // API's Cors:AllowedOrigins for that environment.
  apiUrl: "/api/v1",
  // Frontend version, sent with the startup backend version check.
  appVersion: "1.0.0",
};
