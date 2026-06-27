const verificationCodes = new Map<string, { code: string; expires: number }>();

export function storeCode(email: string, code: string) {
  verificationCodes.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
}

export function getCode(email: string) {
  return verificationCodes.get(email);
}

export function deleteCode(email: string) {
  verificationCodes.delete(email);
}
