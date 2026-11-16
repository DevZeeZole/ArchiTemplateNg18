// AES-256-GCM payload encryption with the browser's WebCrypto (Documentation/NetworkSecurity.md, section 2).
// Same format as ApiServer/NetworkSecurity/HttpNetworkSecurity.cs and ArchiTemplateNet10/tools/payload.mjs:
//   base64( [0x01 version][12-byte random nonce][ciphertext][16-byte tag] )
// Plain functions with no Angular dependency.

export const PAYLOAD_FORMAT_VERSION = 1;
const KEY_LENGTH = 32;
const NONCE_LENGTH = 12;
const TAG_LENGTH = 16;
const PREFIX_LENGTH = 1 + NONCE_LENGTH;

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

// The 32 key bytes, or null when the value is not Base64 of exactly 32 bytes.
export function decodePayloadKey(base64Key: unknown): Uint8Array | null {
  if (typeof base64Key !== 'string' || base64Key.trim() === '') {
    return null;
  }
  try {
    const bytes = base64ToBytes(base64Key.trim());
    return bytes.length === KEY_LENGTH ? bytes : null;
  } catch {
    return null;
  }
}

// Non-extractable AES-GCM key for encrypt / decrypt.
export function importPayloadKey(keyBytes: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

// Every call uses a fresh random nonce.
export async function encryptPayload(key: CryptoKey, plaintext: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(NONCE_LENGTH));
  const data = new TextEncoder().encode(plaintext);
  // WebCrypto returns ciphertext followed by the 16-byte tag, which is exactly the wire order.
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: TAG_LENGTH * 8 }, key, data)
  );

  const blob = new Uint8Array(PREFIX_LENGTH + sealed.length);
  blob[0] = PAYLOAD_FORMAT_VERSION;
  blob.set(iv, 1);
  blob.set(sealed, PREFIX_LENGTH);
  return bytesToBase64(blob);
}

// Throws for anything that is not a payload in this format, or whose tag does not verify
// (tampered, or encrypted under another key).
export async function decryptPayload(key: CryptoKey, payload: string): Promise<string> {
  const blob = base64ToBytes(payload);
  if (blob.length < PREFIX_LENGTH + TAG_LENGTH || blob[0] !== PAYLOAD_FORMAT_VERSION) {
    throw new Error('Not an encrypted payload.');
  }

  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: blob.subarray(1, PREFIX_LENGTH), tagLength: TAG_LENGTH * 8 },
    key,
    blob.subarray(PREFIX_LENGTH)
  );
  return new TextDecoder().decode(plain);
}
