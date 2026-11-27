import { isValidLuhn, isValidIPv4, isValidPAN, isValidAadhaar, isValidEmail, isValidUPI, isValidIFSC } from './validators.js';

export const PII_CATEGORIES = {
  CARD: {
    id: 'card',
    label: 'Credit Cards (Luhn)',
    shortLabel: 'Credit Card',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'CARD',
    priority: 9,
    severity: 'high',
    defaultEnabled: true,
  },
  AADHAAR: {
    id: 'aadhaar',
    label: 'Indian Aadhaar (4-4-4)',
    shortLabel: 'Aadhaar',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'AADHAAR',
    priority: 8,
    severity: 'high',
    defaultEnabled: true,
  },
  PAN: {
    id: 'pan',
    label: 'Indian PAN Card',
    shortLabel: 'PAN',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'PAN',
    priority: 7,
    severity: 'high',
    defaultEnabled: true,
  },
  PASSWORD: {
    id: 'password',
    label: 'Exposed Passwords & Secrets',
    shortLabel: 'Password',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'PASSWORD',
    priority: 11,
    severity: 'high',
    defaultEnabled: true,
  },
  OTP: {
    id: 'otp',
    label: 'One-Time Passwords & PINs',
    shortLabel: 'OTP / PIN',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'OTP',
    priority: 11,
    severity: 'high',
    defaultEnabled: true,
  },
  APIKEY: {
    id: 'apikey',
    label: 'High-Entropy API Keys',
    shortLabel: 'API Key',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'API_KEY',
    priority: 11,
    severity: 'high',
    defaultEnabled: true,
  },
  EMAIL: {
    id: 'email',
    label: 'Email Addresses',
    shortLabel: 'Email',
    color: '#92400E',
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    tag: 'EMAIL',
    priority: 10,
    severity: 'medium',
    defaultEnabled: true,
  },
  PHONE: {
    id: 'phone',
    label: 'Phone Numbers',
    shortLabel: 'Phone',
    color: '#92400E',
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    tag: 'PHONE',
    priority: 5,
    severity: 'medium',
    defaultEnabled: true,
  },
  IP: {
    id: 'ip',
    label: 'IPv4 Addresses',
    shortLabel: 'IPv4',
    color: '#92400E',
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    tag: 'IP',
    priority: 6,
    severity: 'medium',
    defaultEnabled: true,
  },
  FINANCIAL: {
    id: 'financial',
    label: 'Financial Details (UPI / IFSC)',
    shortLabel: 'UPI / IFSC',
    color: '#92400E',
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    tag: 'FINANCIAL',
    priority: 8,
    severity: 'medium',
    defaultEnabled: true,
  },
  SUSPICIOUS_LINK: {
    id: 'suspicious_link',
    label: 'Suspicious & Shortened Links',
    shortLabel: 'Risky Link',
    color: '#92400E',
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    tag: 'RISKY_LINK',
    priority: 10,
    severity: 'medium',
    defaultEnabled: true,
  },
  CUSTOM: {
    id: 'custom',
    label: 'Custom Keywords & Patterns',
    shortLabel: 'Custom',
    color: '#991B1B',
    bgLight: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    tag: 'CUSTOM',
    priority: 12,
    severity: 'high',
    defaultEnabled: true,
  }
};

export function detectPII(text, enabledCategories = {}, customRules = [], whitelist = []) {
  if (!text || typeof text !== 'string') {
    return { entities: [], falsePositives: [], stats: {} };
  }

  const startTime = performance.now();
  const candidates = [];
  const falsePositives = [];
  const cardFalsePositiveSpans = [];

  const isEnabled = (catId) => enabledCategories[catId] !== false;
  const isWhitelisted = (str) => whitelist && whitelist.includes(str.trim());

  if (isEnabled('card')) {
    const cardRegex = /(?<!\d)(?:(?:\d[ -]?){12,18}\d)(?!\d)/g;
    let match;
    while ((match = cardRegex.exec(text)) !== null) {
      const matchedStr = match[0];
      const digitsOnly = matchedStr.replace(/\D/g, '');

      if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
        const actualStart = match.index;
        const actualEnd = actualStart + matchedStr.length;

        if (isValidLuhn(digitsOnly)) {
          if (!isWhitelisted(matchedStr)) {
            candidates.push({
              start: actualStart,
              end: actualEnd,
              text: matchedStr,
              category: 'card',
              validationStatus: 'Luhn Verified Checksum',
              priority: PII_CATEGORIES.CARD.priority,
              severity: 'high',
            });
          }
        } else {
          falsePositives.push({
            type: 'LUHN_REJECTED',
            text: matchedStr,
            start: actualStart,
            end: actualEnd,
            reason: '16-digit order or tracking ID failed Luhn checksum check',
          });
          cardFalsePositiveSpans.push({ start: actualStart, end: actualEnd });
        }
      }
    }
  }

  if (isEnabled('email')) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
    let match;
    while ((match = emailRegex.exec(text)) !== null) {
      const email = match[0];
      if (isValidEmail(email) && !isWhitelisted(email)) {
        candidates.push({
          start: match.index,
          end: match.index + email.length,
          text: email,
          category: 'email',
          validationStatus: 'RFC 5322 Validated',
          priority: PII_CATEGORIES.EMAIL.priority,
          severity: 'medium',
        });
      }
    }
  }

  if (isEnabled('otp')) {
    const otpRegex = /\b(?:otp|verification\s*code|pin|cvv|passcode|secret\s*code|auth\s*code)\b[\s:=-]{1,5}([0-9]{4,8})\b/gi;
    let match;
    while ((match = otpRegex.exec(text)) !== null) {
      const code = match[1];
      const start = match.index + match[0].indexOf(code);
      if (!isWhitelisted(code)) {
        candidates.push({
          start,
          end: start + code.length,
          text: code,
          category: 'otp',
          validationStatus: 'Contextual One-Time Password / PIN',
          priority: PII_CATEGORIES.OTP.priority,
          severity: 'high',
        });
      }
    }
  }

  if (isEnabled('password')) {
    const pwdRegex = /\b(?:password|passwd|pwd|passcode|secret|api_key|access_token|private_key)\s*[:=]\s*([^\s,;]+)/gi;
    let match;
    while ((match = pwdRegex.exec(text)) !== null) {
      const secretVal = match[1].trim();
      if (secretVal.length >= 4 && !isWhitelisted(secretVal)) {
        const start = match.index + match[0].indexOf(secretVal);
        candidates.push({
          start,
          end: start + secretVal.length,
          text: secretVal,
          category: 'password',
          validationStatus: 'Exposed Password / Credential String',
          priority: PII_CATEGORIES.PASSWORD.priority,
          severity: 'high',
        });
      }
    }
  }

  if (isEnabled('financial')) {
    const upiRegex = /\b[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}\b/g;
    let match;
    while ((match = upiRegex.exec(text)) !== null) {
      const upi = match[0];
      if (!/\.(com|org|net|edu|gov|io|co|in|ai)$/i.test(upi) && !isWhitelisted(upi)) {
        candidates.push({
          start: match.index,
          end: match.index + upi.length,
          text: upi,
          category: 'financial',
          validationStatus: 'Indian UPI Payment Handle',
          priority: PII_CATEGORIES.FINANCIAL.priority,
          severity: 'medium',
        });
      }
    }

    const ifscRegex = /\b[A-Z]{4}0[A-Z0-9]{6}\b/g;
    while ((match = ifscRegex.exec(text)) !== null) {
      const ifsc = match[0];
      if (!isWhitelisted(ifsc)) {
        candidates.push({
          start: match.index,
          end: match.index + ifsc.length,
          text: ifsc,
          category: 'financial',
          validationStatus: 'RBI IFSC Code',
          priority: PII_CATEGORIES.FINANCIAL.priority,
          severity: 'medium',
        });
      }
    }
  }

  if (isEnabled('suspicious_link')) {
    const shortenerRegex = /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|ow\.ly|buff\.ly|cutt\.ly|rebrand\.ly|rb\.gy)\/[a-zA-Z0-9_\-]+/gi;
    let match;
    while ((match = shortenerRegex.exec(text)) !== null) {
      const url = match[0];
      if (!isWhitelisted(url)) {
        candidates.push({
          start: match.index,
          end: match.index + url.length,
          text: url,
          category: 'suspicious_link',
          validationStatus: 'Shortened Link (Phishing Risk)',
          priority: PII_CATEGORIES.SUSPICIOUS_LINK.priority,
          severity: 'medium',
        });
      }
    }

    const ipUrlRegex = /https?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/[^\s]*)?/gi;
    while ((match = ipUrlRegex.exec(text)) !== null) {
      const url = match[0];
      if (!isWhitelisted(url)) {
        candidates.push({
          start: match.index,
          end: match.index + url.length,
          text: url,
          category: 'suspicious_link',
          validationStatus: 'Direct IP Link (Bypasses Domain Reputation)',
          priority: PII_CATEGORIES.SUSPICIOUS_LINK.priority,
          severity: 'medium',
        });
      }
    }

    const httpLoginRegex = /http:\/\/[^\s]+(?:\/login|\/signin|\/auth|\/admin|\/portal|\/account)/gi;
    while ((match = httpLoginRegex.exec(text)) !== null) {
      const url = match[0];
      if (!isWhitelisted(url)) {
        candidates.push({
          start: match.index,
          end: match.index + url.length,
          text: url,
          category: 'suspicious_link',
          validationStatus: 'Insecure HTTP Login Endpoint',
          priority: PII_CATEGORIES.SUSPICIOUS_LINK.priority,
          severity: 'medium',
        });
      }
    }
  }

  if (isEnabled('apikey')) {
    const keyPatterns = [
      /\bAKIA[0-9A-Z]{16}\b/g,
      /\bsk-[a-zA-Z0-9]{20,}\b/g,
      /\bghp_[a-zA-Z0-9]{20,}\b/g,
      /\bbearer\s+([a-zA-Z0-9._\-]{24,})\b/gi
    ];
    for (const pat of keyPatterns) {
      let match;
      while ((match = pat.exec(text)) !== null) {
        const token = match[1] || match[0];
        const start = match[1] ? match.index + match[0].indexOf(match[1]) : match.index;
        if (!isWhitelisted(token)) {
          candidates.push({
            start,
            end: start + token.length,
            text: token,
            category: 'apikey',
            validationStatus: 'High-Entropy Secret / Token',
            priority: PII_CATEGORIES.APIKEY.priority,
            severity: 'high',
          });
        }
      }
    }
  }

  if (isEnabled('aadhaar')) {
    const aadhaarRegex = /(?<!\d[ -]?)[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?![ -]?\d)\b/g;
    let match;
    while ((match = aadhaarRegex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;

      const isInsideCardFalsePositive = cardFalsePositiveSpans.some(
        (fp) => fp.start <= start && end <= fp.end
      );

      if (!isInsideCardFalsePositive) {
        const rawDigits = match[0].replace(/\D/g, '');
        if (rawDigits.length === 12 && !isWhitelisted(match[0])) {
          candidates.push({
            start,
            end,
            text: match[0],
            category: 'aadhaar',
            validationStatus: 'Indian Aadhaar 12-Digit Format',
            priority: PII_CATEGORIES.AADHAAR.priority,
            severity: 'high',
          });
        }
      }
    }
  }

  if (isEnabled('pan')) {
    const panRegex = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
    let match;
    while ((match = panRegex.exec(text)) !== null) {
      if (isValidPAN(match[0]) && !isWhitelisted(match[0])) {
        candidates.push({
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          category: 'pan',
          validationStatus: 'Income Tax PAN Format Validated',
          priority: PII_CATEGORIES.PAN.priority,
          severity: 'high',
        });
      }
    }
  }

  if (isEnabled('ip')) {
    const ipRegex = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
    let match;
    while ((match = ipRegex.exec(text)) !== null) {
      const ipStr = match[0];
      if (isValidIPv4(ipStr)) {
        if (!isWhitelisted(ipStr)) {
          candidates.push({
            start: match.index,
            end: match.index + ipStr.length,
            text: ipStr,
            category: 'ip',
            validationStatus: 'IPv4 Validated (0-255 Octets)',
            priority: PII_CATEGORIES.IP.priority,
            severity: 'medium',
          });
        }
      } else {
        falsePositives.push({
          type: 'INVALID_IPV4_OCTET',
          text: ipStr,
          start: match.index,
          end: match.index + ipStr.length,
          reason: 'IPv4 octet outside 0-255 range or invalid formatting',
        });
      }
    }
  }

  if (isEnabled('phone')) {
    const phoneRegexes = [
      /(?<!\d[ -]?)(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5})(?![ -]?\d)\b/g,
      /(?<!\d[ -]?)(?:\+1[\s.-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[\s.-]?\d{3}[\s.-]?\d{4}(?![ -]?\d)\b/g
    ];

    for (const phoneRegex of phoneRegexes) {
      let match;
      while ((match = phoneRegex.exec(text)) !== null) {
        const start = match.index;
        const end = start + match[0].length;

        const isInsideCardFalsePositive = cardFalsePositiveSpans.some(
          (fp) => fp.start <= start && end <= fp.end
        );

        if (!isInsideCardFalsePositive && !isWhitelisted(match[0])) {
          candidates.push({
            start,
            end,
            text: match[0],
            category: 'phone',
            validationStatus: 'Standard E.164 Phone Format',
            priority: PII_CATEGORIES.PHONE.priority,
            severity: 'medium',
          });
        }
      }
    }
  }

  for (const rule of customRules) {
    if (!rule.enabled) continue;
    const { pattern, type, caseSensitive, name } = rule;
    if (!pattern) continue;

    try {
      if (type === 'regex') {
        const flags = caseSensitive ? 'g' : 'gi';
        const rx = new RegExp(pattern, flags);
        let match;
        while ((match = rx.exec(text)) !== null) {
          if (!isWhitelisted(match[0])) {
            candidates.push({
              start: match.index,
              end: match.index + match[0].length,
              text: match[0],
              category: 'custom',
              validationStatus: `Custom Rule: ${name || pattern}`,
              priority: PII_CATEGORIES.CUSTOM.priority,
              severity: 'high',
            });
          }
        }
      } else {
        const term = caseSensitive ? pattern : pattern.toLowerCase();
        const src = caseSensitive ? text : text.toLowerCase();
        let idx = 0;
        while ((idx = src.indexOf(term, idx)) !== -1) {
          const matched = text.slice(idx, idx + term.length);
          if (!isWhitelisted(matched)) {
            candidates.push({
              start: idx,
              end: idx + term.length,
              text: matched,
              category: 'custom',
              validationStatus: `Custom Keyword: ${name || pattern}`,
              priority: PII_CATEGORIES.CUSTOM.priority,
              severity: 'high',
            });
          }
          idx += term.length;
        }
      }
    } catch {
      continue;
    }
  }

  candidates.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const lenA = a.end - a.start;
    const lenB = b.end - b.start;
    if (lenB !== lenA) return lenB - lenA;
    return a.start - b.start;
  });

  const accepted = [];
  const occupiedMask = new Uint8Array(text.length);

  for (const cand of candidates) {
    let hasOverlap = false;
    for (let i = cand.start; i < cand.end; i++) {
      if (occupiedMask[i] === 1) {
        hasOverlap = true;
        break;
      }
    }

    if (!hasOverlap) {
      accepted.push(cand);
      for (let i = cand.start; i < cand.end; i++) {
        occupiedMask[i] = 1;
      }
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  const byCategory = {};
  for (const item of accepted) {
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  const luhnFpCount = falsePositives.filter((fp) => fp.type === 'LUHN_REJECTED').length;
  const ipFpCount = falsePositives.filter((fp) => fp.type === 'INVALID_IPV4_OCTET').length;

  const elapsedMs = Math.round((performance.now() - startTime) * 10) / 10;

  return {
    entities: accepted,
    falsePositives,
    stats: {
      totalEntities: accepted.length,
      byCategory,
      luhnFalsePositives: luhnFpCount,
      invalidIpTraps: ipFpCount,
      totalFalsePositives: luhnFpCount + ipFpCount,
      elapsedMs,
    },
  };
}
