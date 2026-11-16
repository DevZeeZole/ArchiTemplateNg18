import {
  HttpErrorResponse,
  HttpEvent,
  HttpHeaders,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, mergeMap, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiErrorCodeEnum } from '../../enums/api-error-code-enum';
import { AppBaseConfigService } from './app-base-config.service';
import { PayloadCipherService } from './payload-cipher.service';

// Encrypts request bodies into {"request":"..."} and decrypts {"response":"..."} bodies for every call to the API
// (Documentation/NetworkSecurity.md, section 5). DataAccessService, the ApiServices and the components keep working
// with plain objects.
export const ENCRYPTED_HEADER = 'X-Payload-Enc';

const REQUEST_PROPERTY = 'request';
const RESPONSE_PROPERTY = 'response';

// Plain refusal messages written by the backend NetworkSecurityMiddleware (HTTP 400).
const SERVER_INVALID_PAYLOAD = 'Invalid payload';
const SERVER_ENCRYPTED_REQUIRED = 'Encrypted payload required';

const MSG_MISMATCH_REQUEST =
  'Encryption settings do not match the server: the server requires encrypted requests (useEncryptedRequest).';
const MSG_MISMATCH_RESPONSE =
  'Encryption settings do not match the server: the response was not encrypted (useEncryptedResponse).';
const MSG_INVALID_PAYLOAD =
  'The server could not read the request (Invalid payload). Check that the payload key matches the server, then refresh the page.';
const MSG_UNREADABLE_RESPONSE =
  'Could not read the server response. Check that the payload key matches the server, then refresh the page.';

export const payloadEncryptionInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const config = inject(AppBaseConfigService);
  const cipher = inject(PayloadCipherService);

  if (!config.isValid) {
    return throwError(() => clientError(req.url, `Application configuration error: ${config.errorMessage}`));
  }

  return from(encryptRequest(req, config, cipher)).pipe(
    switchMap((request) => next(request).pipe(
      catchError((error: unknown) => error instanceof HttpErrorResponse
        ? from(readErrorResponse(error, cipher)).pipe(switchMap((mapped) => throwError(() => mapped)))
        : throwError(() => error)),
      mergeMap((event) => event instanceof HttpResponse
        ? from(readResponse(request, event, config, cipher))
        : of(event)),
    )),
  );
};

async function encryptRequest(
  req: HttpRequest<unknown>,
  config: AppBaseConfigService,
  cipher: PayloadCipherService,
): Promise<HttpRequest<unknown>> {
  const body = req.body;
  if (!config.useEncryptedRequest
    || body === null
    || body === undefined
    || body instanceof FormData
    || body instanceof Blob
    || body instanceof ArrayBuffer
    || body instanceof URLSearchParams) {
    return req;
  }

  // A string body is JSON the caller already serialized; serializing it again would send a quoted string.
  const json = typeof body === 'string' ? body : JSON.stringify(body);
  return req.clone({
    body: { [REQUEST_PROPERTY]: await cipher.encrypt(json) },
    setHeaders: { [ENCRYPTED_HEADER]: '1', 'Content-Type': 'application/json' },
  });
}

async function readResponse(
  req: HttpRequest<unknown>,
  response: HttpResponse<unknown>,
  config: AppBaseConfigService,
  cipher: PayloadCipherService,
): Promise<HttpEvent<unknown>> {
  if (req.responseType !== 'json') {
    return response;
  }

  if (response.headers.get(ENCRYPTED_HEADER) === '1') {
    try {
      return response.clone({ body: JSON.parse(await cipher.decrypt(payloadOf(response.body))) });
    } catch {
      throw clientError(req.url, MSG_UNREADABLE_RESPONSE, response.status, response.headers);
    }
  }

  // Declared encrypted but arrived plain: report the mismatch instead of silently accepting plain text.
  if (config.useEncryptedResponse && response.body !== null && isJson(response.headers.get('Content-Type'))) {
    throw clientError(req.url, MSG_MISMATCH_RESPONSE, response.status, response.headers);
  }

  return response;
}

async function readErrorResponse(error: HttpErrorResponse, cipher: PayloadCipherService): Promise<HttpErrorResponse> {
  if (error.headers?.get(ENCRYPTED_HEADER) === '1') {
    try {
      const body = JSON.parse(await cipher.decrypt(payloadOf(error.error)));
      return copyError(error, body);
    } catch {
      return clientError(error.url ?? '', MSG_UNREADABLE_RESPONSE, error.status, error.headers);
    }
  }

  // Plain 400 refusals from the backend NetworkSecurityMiddleware: replace the short server text with guidance.
  const serverMessage = (error.error as { errorMessage?: unknown } | null)?.errorMessage;
  if (error.status === 400 && serverMessage === SERVER_ENCRYPTED_REQUIRED) {
    return copyError(error, { ...error.error, errorMessage: MSG_MISMATCH_REQUEST });
  }
  if (error.status === 400 && serverMessage === SERVER_INVALID_PAYLOAD) {
    return copyError(error, { ...error.error, errorMessage: MSG_INVALID_PAYLOAD });
  }

  return error;
}

function payloadOf(body: unknown): string {
  const parsed = typeof body === 'string' ? JSON.parse(body) : body;
  const payload = (parsed as Record<string, unknown> | null)?.[RESPONSE_PROPERTY];
  if (typeof payload !== 'string') {
    throw new Error('Not an encrypted response envelope.');
  }
  return payload;
}

function isJson(contentType: string | null): boolean {
  return !!contentType && contentType.toLowerCase().includes('json');
}

function copyError(error: HttpErrorResponse, body: unknown): HttpErrorResponse {
  return new HttpErrorResponse({
    error: body,
    headers: error.headers,
    status: error.status,
    statusText: error.statusText,
    url: error.url ?? undefined,
  });
}

// An error raised in the browser, shaped like the API envelope so DataAccessService maps it to a failed AppResponse.
function clientError(url: string, message: string, status = 0, headers?: HttpHeaders): HttpErrorResponse {
  return new HttpErrorResponse({
    error: { isSuccessful: false, errorCode: ApiErrorCodeEnum.ClientError, message: '', errorMessage: message, data: null },
    headers,
    status,
    statusText: 'Payload encryption',
    url,
  });
}
