import { Injectable } from '@angular/core';
import { decodePayloadKey, importPayloadKey } from './payload-crypto';

// Contents of src/assets/config/app-base-config.json (Documentation/NetworkSecurity.md, section 3).
// Must hold the SAME key and flags as the backend appsettings "NetworkSecurity" section.
export interface AppBaseConfig {
  payloadKey: string;
  useEncryptedRequest: boolean;
  useEncryptedResponse: boolean;
}

// Loads app-base-config.json once at startup (APP_INITIALIZER in app.config.ts), before the first API call.
// It is a plain file in the deployed site, so the key and flags can change without rebuilding the app.
// On any problem the app shows a configuration error (AppComponent) and the interceptor makes no API calls.
@Injectable({
  providedIn: 'root'
})
export class AppBaseConfigService {
  static readonly configUrl = 'assets/config/app-base-config.json';

  private config: AppBaseConfig | null = null;
  private key: CryptoKey | null = null;

  errorMessage = '';

  get isValid(): boolean {
    return this.config !== null && this.key !== null;
  }

  get useEncryptedRequest(): boolean {
    return this.config?.useEncryptedRequest ?? true;
  }

  get useEncryptedResponse(): boolean {
    return this.config?.useEncryptedResponse ?? true;
  }

  get payloadKey(): CryptoKey {
    if (!this.key) {
      throw new Error(`Application configuration error: ${this.errorMessage}`);
    }
    return this.key;
  }

  async load(): Promise<void> {
    try {
      if (!globalThis.crypto?.subtle) {
        this.errorMessage = 'Payload encryption needs a secure context: open the app over HTTPS (or on localhost).';
        return;
      }

      const response = await fetch(AppBaseConfigService.configUrl, { cache: 'no-store' });
      if (!response.ok) {
        this.errorMessage = `${AppBaseConfigService.configUrl} could not be loaded (HTTP ${response.status}).`;
        return;
      }

      const json = await response.json();
      const keyBytes = decodePayloadKey(json?.payloadKey);
      if (!keyBytes) {
        this.errorMessage = 'payloadKey must be Base64 of exactly 32 bytes (44 characters).';
        return;
      }
      if (typeof json.useEncryptedRequest !== 'boolean' || typeof json.useEncryptedResponse !== 'boolean') {
        this.errorMessage = 'useEncryptedRequest and useEncryptedResponse must be true or false.';
        return;
      }

      this.key = await importPayloadKey(keyBytes);
      this.config = {
        payloadKey: json.payloadKey,
        useEncryptedRequest: json.useEncryptedRequest,
        useEncryptedResponse: json.useEncryptedResponse,
      };
    } catch {
      this.errorMessage = `${AppBaseConfigService.configUrl} is not valid JSON.`;
    }
  }
}
