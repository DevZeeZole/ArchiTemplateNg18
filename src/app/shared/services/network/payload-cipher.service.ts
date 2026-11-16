import { Injectable } from '@angular/core';
import { AppBaseConfigService } from './app-base-config.service';
import { decryptPayload, encryptPayload } from './payload-crypto';

// Encrypts / decrypts API payloads with the key from app-base-config.json.
// Used by the HTTP interceptor and, in Stage 7, by the chat stream service (fetch is not intercepted).
@Injectable({
  providedIn: 'root'
})
export class PayloadCipherService {
  constructor(private appBaseConfig: AppBaseConfigService) { }

  encrypt(plaintext: string): Promise<string> {
    return encryptPayload(this.appBaseConfig.payloadKey, plaintext);
  }

  decrypt(payload: string): Promise<string> {
    return decryptPayload(this.appBaseConfig.payloadKey, payload);
  }
}
