import 'server-only';

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export type ImageValidationResult =
  | {
      valid: true;
      mimeType: AllowedImageMime;
      extension: 'jpg' | 'png' | 'webp';
      byteLength: number;
    }
  | {
      valid: false;
      reason: string;
    };

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPng(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function isWebp(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

/**
 * Validates an uploaded image buffer by strict size limit (2 MB) and magic-byte signature.
 * Only JPEG, PNG, and WebP are allowed; SVG, HTML, PDF, and disguised executables are rejected.
 */
export function validateImageUpload(input: Uint8Array | ArrayBuffer): ImageValidationResult {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);

  if (bytes.byteLength === 0) {
    return { valid: false, reason: 'File is empty.' };
  }

  if (bytes.byteLength > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, reason: 'File exceeds the 2 MB maximum size limit.' };
  }

  if (isJpeg(bytes)) {
    return { valid: true, mimeType: 'image/jpeg', extension: 'jpg', byteLength: bytes.byteLength };
  }

  if (isPng(bytes)) {
    return { valid: true, mimeType: 'image/png', extension: 'png', byteLength: bytes.byteLength };
  }

  if (isWebp(bytes)) {
    return { valid: true, mimeType: 'image/webp', extension: 'webp', byteLength: bytes.byteLength };
  }

  return {
    valid: false,
    reason: 'Unsupported or unsafe file signature. Only JPEG, PNG, and WebP images are permitted.',
  };
}
