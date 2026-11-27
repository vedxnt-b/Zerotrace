const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
];

const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export function isValidLuhn(candidate) {
  if (!candidate) return false;
  const digits = String(candidate).replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (isNaN(digit)) return false;

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function isValidIPv4(candidate) {
  if (!candidate || typeof candidate !== 'string') return false;
  const parts = candidate.trim().split('.');
  if (parts.length !== 4) return false;

  for (let i = 0; i < 4; i++) {
    const part = parts[i];
    if (!/^\d{1,3}$/.test(part)) return false;
    if (part.length > 1 && part.startsWith('0')) return false;

    const num = parseInt(part, 10);
    if (num < 0 || num > 255) return false;
  }

  return true;
}

export function isValidPAN(candidate) {
  if (!candidate) return false;
  const cleaned = candidate.trim().toUpperCase();
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(cleaned);
}

export function isValidAadhaar(candidate, strictVerhoeff = false) {
  if (!candidate) return false;
  const digits = String(candidate).replace(/\D/g, '');
  if (digits.length !== 12) return false;
  if (digits[0] === '0' || digits[0] === '1') return false;

  if (strictVerhoeff) {
    let c = 0;
    const revDigits = digits.split('').map(Number).reverse();
    for (let i = 0; i < revDigits.length; i++) {
      c = VERHOEFF_D[c][VERHOEFF_P[i % 8][revDigits[i]]];
    }
    return c === 0;
  }

  return true;
}

export function calculateVerhoeff(baseDigits) {
  let c = 0;
  const digits = String(baseDigits).replace(/\D/g, '').split('').map(Number).reverse();
  for (let i = 0; i < digits.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][digits[i]]];
  }
  return VERHOEFF_INV[c];
}

export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return emailRegex.test(email.trim());
}

export function isValidUPI(candidate) {
  if (!candidate || typeof candidate !== 'string') return false;
  return /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(candidate.trim());
}

export function isValidIFSC(candidate) {
  if (!candidate || typeof candidate !== 'string') return false;
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(candidate.trim().toUpperCase());
}
