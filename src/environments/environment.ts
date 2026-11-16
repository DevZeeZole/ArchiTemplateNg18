export const environment = {
  production: false,
  // ZeeZoleAI ApiServer (cd ApiServer && dotnet run --launch-profile http → http://localhost:1313/swagger).
  // http://localhost:4200 and http://localhost:2200 are in the API's Development Cors:AllowedOrigins.
  apiUrl: "http://localhost:1313/api/v1",
  // Frontend version, sent with the startup backend version check.
  appVersion: "1.0.0",
};
