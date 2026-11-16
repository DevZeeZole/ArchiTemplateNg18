// errorCode values returned in ApiResponseDto (HTTP status is always 200; check isSuccessful + errorCode).
// Exceptions (Documentation/NetworkSecurity.md, section 8):
//   400 — payload refused by the backend NetworkSecurityMiddleware (HTTP 400, plain envelope)
//   0   — raised in the browser by the payload interceptor (configuration error, unreadable or mismatched response)
export enum ApiErrorCodeEnum {
  ClientError = 0,
  Success = 200,
  PayloadRejected = 400,
  Unauthorized = 401,
  ValidationError = 500,
  RepositoryError = 3000,
  UnknownError = 4000,
}
