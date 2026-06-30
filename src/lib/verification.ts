const verificationCodes = new Map<string, { code: string; expires: number }>();

export function storeCode(key: string, code: string, ttlMs: number = 10 * 60 * 1000) {
  verificationCodes.set(key, { code, expires: Date.now() + ttlMs });
}

export function getCode(key: string) {
  return verificationCodes.get(key);
}

export function deleteCode(key: string) {
  verificationCodes.delete(key);
}
