import { PII_CATEGORIES } from './detector.js';

export const REDACTION_MODES = {
  FULL_TYPED: 'FULL_TYPED',
  FULL_GENERIC: 'FULL_GENERIC',
  PARTIAL: 'PARTIAL',
  PSEUDONYM: 'PSEUDONYM',
};

export function generatePartialMask(raw, category) {
  if (!raw) return '';

  switch (category) {
    case 'email': {
      const parts = raw.split('@');
      if (parts.length !== 2) return '[REDACTED_EMAIL]';
      const user = parts[0];
      const domain = parts[1];
      const visibleUser = user.length > 2 ? `${user.slice(0, 2)}***` : `${user.charAt(0)}***`;
      return `${visibleUser}@${domain}`;
    }

    case 'card': {
      const digits = raw.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      if (digits.length === 16) {
        return `•••• •••• •••• ${last4}`;
      } else if (digits.length === 15) {
        return `•••• •••••• •${last4}`;
      }
      return `••••-••••-••••-${last4}`;
    }

    case 'aadhaar': {
      const digits = raw.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      return `•••• •••• ${last4}`;
    }

    case 'pan': {
      const pan = raw.trim().toUpperCase();
      if (pan.length === 10) {
        return `${pan.slice(0, 2)}•••••${pan.slice(-2)}`;
      }
      return `••••••${pan.slice(-4)}`;
    }

    case 'phone': {
      const clean = raw.trim();
      const digits = clean.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      if (clean.startsWith('+91')) {
        return `+91 ••••• ••${last4.slice(-3)}`;
      } else if (clean.startsWith('+')) {
        const countryCode = clean.split(/[\s-]/)[0];
        return `${countryCode} •••• ••${last4.slice(-3)}`;
      }
      return `••••••${last4}`;
    }

    case 'ip': {
      const parts = raw.trim().split('.');
      if (parts.length === 4) {
        return `${parts[0]}.${parts[1]}.•••.•••`;
      }
      return '•••.•••.•••.•••';
    }

    case 'otp': {
      const digits = raw.replace(/\D/g, '');
      return digits.length > 2 ? `••${digits.slice(-2)}` : '••••';
    }

    case 'password': {
      return '••••••••';
    }

    case 'financial': {
      if (raw.includes('@')) {
        const [u, b] = raw.split('@');
        return `${u.slice(0, 1)}***@${b}`;
      }
      return raw.length >= 6 ? `${raw.slice(0, 4)}••••${raw.slice(-2)}` : '••••••••';
    }

    case 'suspicious_link': {
      return '[RISKY_LINK_REDACTED]';
    }

    case 'apikey': {
      return raw.length >= 8 ? `${raw.slice(0, 4)}••••••••` : '••••••••';
    }

    case 'custom':
    default: {
      if (raw.length <= 4) return '••••';
      return `${raw.charAt(0)}••••${raw.charAt(raw.length - 1)}`;
    }
  }
}

export function normalizeEntityValue(raw, category) {
  if (!raw) return '';
  const trimmed = raw.trim();
  switch (category) {
    case 'email':
      return trimmed.toLowerCase();
    case 'card':
    case 'aadhaar':
    case 'otp':
      return trimmed.replace(/\D/g, '');
    case 'pan':
    case 'financial':
      return trimmed.toUpperCase();
    case 'phone':
      return trimmed.replace(/[\s().-]/g, '');
    case 'ip':
    case 'password':
    case 'apikey':
    case 'suspicious_link':
      return trimmed;
    default:
      return trimmed.toLowerCase();
  }
}

export class RedactorEngine {
  constructor() {
    this.mappingVault = new Map();
    this.categoryCounters = {};
  }

  reset() {
    this.mappingVault.clear();
    this.categoryCounters = {};
  }

  getOrCreateToken(originalValue, category) {
    const norm = normalizeEntityValue(originalValue, category);
    const lookupKey = `${category}::${norm}`;

    if (this.mappingVault.has(lookupKey)) {
      const existing = this.mappingVault.get(lookupKey);
      existing.occurrences += 1;
      return existing.token;
    }

    if (!this.categoryCounters[category]) {
      this.categoryCounters[category] = 0;
    }
    this.categoryCounters[category] += 1;

    const count = this.categoryCounters[category];
    const categoryConfig = PII_CATEGORIES[category.toUpperCase()] || {
      tag: category.toUpperCase(),
    };
    const prefix = categoryConfig.tag || category.toUpperCase();
    const token = `${prefix}_${String(count).padStart(2, '0')}`;

    const entry = {
      token,
      category,
      originalValue,
      normalizedKey: norm,
      occurrences: 1,
      firstDetected: new Date().toISOString(),
    };

    this.mappingVault.set(lookupKey, entry);
    return token;
  }

  sanitize(text, entities, mode = REDACTION_MODES.PSEUDONYM, genericMask = false) {
    if (!text || typeof text !== 'string') {
      return {
        sanitizedText: '',
        originalSegments: [],
        sanitizedSegments: [],
        vaultList: [],
        totalRedacted: 0,
      };
    }

    const sortedEntities = [...entities].sort((a, b) => a.start - b.start);
    const originalSegments = [];
    const sanitizedSegments = [];
    let lastIndex = 0;

    for (const ent of sortedEntities) {
      if (ent.start > lastIndex) {
        const textBefore = text.slice(lastIndex, ent.start);
        originalSegments.push({ type: 'text', text: textBefore });
        sanitizedSegments.push({ type: 'text', text: textBefore });
      }

      originalSegments.push({
        type: 'entity',
        text: ent.text,
        entity: ent,
      });

      let replacedText = '';
      switch (mode) {
        case REDACTION_MODES.FULL_TYPED: {
          if (genericMask) {
            replacedText = '[REDACTED]';
          } else {
            const tag = PII_CATEGORIES[ent.category.toUpperCase()]?.tag || ent.category.toUpperCase();
            replacedText = `[REDACTED_${tag}]`;
          }
          break;
        }

        case REDACTION_MODES.FULL_GENERIC: {
          replacedText = '[REDACTED]';
          break;
        }

        case REDACTION_MODES.PARTIAL: {
          replacedText = generatePartialMask(ent.text, ent.category);
          break;
        }

        case REDACTION_MODES.PSEUDONYM:
        default: {
          replacedText = this.getOrCreateToken(ent.text, ent.category);
          break;
        }
      }

      sanitizedSegments.push({
        type: 'entity',
        text: replacedText,
        entity: ent,
      });

      lastIndex = ent.end;
    }

    if (lastIndex < text.length) {
      const textAfter = text.slice(lastIndex);
      originalSegments.push({ type: 'text', text: textAfter });
      sanitizedSegments.push({ type: 'text', text: textAfter });
    }

    const sanitizedText = sanitizedSegments.map((s) => s.text).join('');

    return {
      sanitizedText,
      originalSegments,
      sanitizedSegments,
      vaultList: Array.from(this.mappingVault.values()),
      totalRedacted: sortedEntities.length,
    };
  }

  static reidentify(sanitizedText, vaultList) {
    if (!sanitizedText || !vaultList || vaultList.length === 0) {
      return sanitizedText;
    }

    const sortedEntries = [...vaultList].sort((a, b) => b.token.length - a.token.length);

    let restored = sanitizedText;
    for (const entry of sortedEntries) {
      const escapedToken = entry.token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const tokenRegex = new RegExp(`\\b${escapedToken}\\b`, 'g');
      restored = restored.replace(tokenRegex, entry.originalValue);
    }

    return restored;
  }
}
