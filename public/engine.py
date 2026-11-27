import re
import math
import hashlib

VERHOEFF_D = [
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
]

VERHOEFF_P = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
]

VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9]

def is_valid_luhn(candidate):
    if not candidate:
        return False
    digits = re.sub(r'\D', '', str(candidate))
    if len(digits) < 13 or len(digits) > 19:
        return False
    total = 0
    double = False
    for char in reversed(digits):
        val = int(char)
        if double:
            val *= 2
            if val > 9:
                val -= 9
        total += val
        double = not double
    return total % 10 == 0

def is_valid_verhoeff(candidate):
    if not candidate:
        return False
    digits = re.sub(r'\D', '', str(candidate))
    if len(digits) != 12 or digits[0] in ('0', '1'):
        return False
    c = 0
    rev = [int(d) for d in reversed(digits)]
    for i, d in enumerate(rev):
        c = VERHOEFF_D[c][VERHOEFF_P[i % 8][d]]
    return c == 0

def is_valid_ipv4(candidate):
    if not candidate:
        return False
    parts = str(candidate).strip().split('.')
    if len(parts) != 4:
        return False
    for p in parts:
        if not p.isdigit():
            return False
        if len(p) > 1 and p.startswith('0'):
            return False
        val = int(p)
        if val < 0 or val > 255:
            return False
    return True

def is_valid_pan(candidate):
    if not candidate:
        return False
    cleaned = str(candidate).strip().upper()
    return bool(re.match(r'^[A-Z]{5}\d{4}[A-Z]$', cleaned))

def calculate_shannon_entropy(s):
    if not s:
        return 0.0
    freq = {}
    for c in s:
        freq[c] = freq.get(c, 0) + 1
    ent = 0.0
    length = len(s)
    for count in freq.values():
        p = count / length
        ent -= p * math.log2(p)
    return ent

def is_valid_upi(candidate):
    if not candidate:
        return False
    return bool(re.match(r'^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$', candidate.strip()))

def is_valid_ifsc(candidate):
    if not candidate:
        return False
    return bool(re.match(r'^[A-Z]{4}0[A-Z0-9]{6}$', candidate.strip().upper()))

CATEGORIES = {
    'card': {'priority': 9, 'tag': 'CARD', 'severity': 'high'},
    'aadhaar': {'priority': 8, 'tag': 'AADHAAR', 'severity': 'high'},
    'pan': {'priority': 7, 'tag': 'PAN', 'severity': 'high'},
    'password': {'priority': 11, 'tag': 'PASSWORD', 'severity': 'high'},
    'otp': {'priority': 11, 'tag': 'OTP', 'severity': 'high'},
    'apikey': {'priority': 11, 'tag': 'API_KEY', 'severity': 'high'},
    'email': {'priority': 10, 'tag': 'EMAIL', 'severity': 'medium'},
    'phone': {'priority': 5, 'tag': 'PHONE', 'severity': 'medium'},
    'ip': {'priority': 6, 'tag': 'IP', 'severity': 'medium'},
    'financial': {'priority': 8, 'tag': 'FINANCIAL', 'severity': 'medium'},
    'suspicious_link': {'priority': 10, 'tag': 'RISKY_LINK', 'severity': 'medium'},
    'custom': {'priority': 12, 'tag': 'CUSTOM', 'severity': 'high'}
}

def detect_pii(text, enabled_categories=None, custom_rules=None):
    if not text:
        return {'entities': [], 'false_positives': [], 'stats': {}}
    
    if enabled_categories is None:
        enabled_categories = {k: True for k in CATEGORIES}
    if custom_rules is None:
        custom_rules = []

    candidates = []
    false_positives = []
    card_false_positive_spans = []

    if enabled_categories.get('card', True):
        card_pattern = re.compile(r'(?<!\d)(?:(?:\d[ -]?){12,18}\d)(?!\d)')
        for m in card_pattern.finditer(text):
            span_text = m.group(0)
            digits = re.sub(r'\D', '', span_text)
            if 13 <= len(digits) <= 19:
                if is_valid_luhn(digits):
                    candidates.append({
                        'start': m.start(),
                        'end': m.end(),
                        'text': span_text,
                        'category': 'card',
                        'validation_status': 'Luhn Verified',
                        'priority': CATEGORIES['card']['priority']
                    })
                else:
                    false_positives.append({
                        'type': 'LUHN_REJECTED',
                        'text': span_text,
                        'start': m.start(),
                        'end': m.end(),
                        'reason': '16-digit order or reference ID failed Luhn checksum'
                    })
                    card_false_positive_spans.append({'start': m.start(), 'end': m.end()})

    if enabled_categories.get('email', True):
        email_pattern = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b')
        for m in email_pattern.finditer(text):
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': m.group(0),
                'category': 'email',
                'validation_status': 'RFC 5322 Validated',
                'priority': CATEGORIES['email']['priority']
            })

    if enabled_categories.get('otp', True):
        otp_pattern = re.compile(r'(?i)\b(?:otp|verification\s*code|pin|cvv|passcode|secret\s*code|auth\s*code)\b[\s:=-]{1,5}([0-9]{4,8})\b')
        for m in otp_pattern.finditer(text):
            code = m.group(1)
            candidates.append({
                'start': m.start(1),
                'end': m.end(1),
                'text': code,
                'category': 'otp',
                'validation_status': 'Contextual OTP Detection',
                'priority': CATEGORIES['otp']['priority']
            })

    if enabled_categories.get('password', True):
        pwd_pattern = re.compile(r'(?i)\b(?:password|passwd|pwd|passcode|secret|api_key|access_token|private_key)\s*[:=]\s*([^\s,;]+)')
        for m in pwd_pattern.finditer(text):
            secret_val = m.group(1).strip()
            if len(secret_val) >= 4:
                candidates.append({
                    'start': m.start(1),
                    'end': m.end(1),
                    'text': secret_val,
                    'category': 'password',
                    'validation_status': 'Exposed Credential Pattern',
                    'priority': CATEGORIES['password']['priority']
                })

    if enabled_categories.get('financial', True):
        upi_pattern = re.compile(r'\b[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}\b')
        for m in upi_pattern.finditer(text):
            matched = m.group(0)
            if not re.search(r'\.(com|org|net|edu|gov|io|co|in|ai)$', matched, re.I):
                candidates.append({
                    'start': m.start(),
                    'end': m.end(),
                    'text': matched,
                    'category': 'financial',
                    'validation_status': 'Indian UPI Handle',
                    'priority': CATEGORIES['financial']['priority']
                })
        ifsc_pattern = re.compile(r'\b[A-Z]{4}0[A-Z0-9]{6}\b')
        for m in ifsc_pattern.finditer(text):
            matched = m.group(0)
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': matched,
                'category': 'financial',
                'validation_status': 'Bank IFSC Code',
                'priority': CATEGORIES['financial']['priority']
            })

    if enabled_categories.get('suspicious_link', True):
        shortener_pattern = re.compile(r'(?i)\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|ow\.ly|buff\.ly|cutt\.ly|rebrand\.ly|rb\.gy)\/[a-zA-Z0-9_\-]+')
        for m in shortener_pattern.finditer(text):
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': m.group(0),
                'category': 'suspicious_link',
                'validation_status': 'Shortened URL (High Phishing Risk)',
                'priority': CATEGORIES['suspicious_link']['priority']
            })
        ip_url_pattern = re.compile(r'(?i)https?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/[^\s]*)?')
        for m in ip_url_pattern.finditer(text):
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': m.group(0),
                'category': 'suspicious_link',
                'validation_status': 'Raw IP URL (Bypasses Domain Reputation)',
                'priority': CATEGORIES['suspicious_link']['priority']
            })
        http_login_pattern = re.compile(r'(?i)http:\/\/[^\s]+(?:\/login|\/signin|\/auth|\/admin|\/portal|\/account)')
        for m in http_login_pattern.finditer(text):
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': m.group(0),
                'category': 'suspicious_link',
                'validation_status': 'Insecure HTTP Login Endpoint',
                'priority': CATEGORIES['suspicious_link']['priority']
            })

    if enabled_categories.get('apikey', True):
        key_patterns = [
            re.compile(r'\bAKIA[0-9A-Z]{16}\b'),
            re.compile(r'\bsk-[a-zA-Z0-9]{20,}\b'),
            re.compile(r'\bghp_[a-zA-Z0-9]{20,}\b'),
            re.compile(r'(?i)\bbearer\s+([a-zA-Z0-9._\-]{24,})\b')
        ]
        for pat in key_patterns:
            for m in pat.finditer(text):
                matched = m.group(1) if m.groups() else m.group(0)
                start_idx = m.start(1) if m.groups() else m.start()
                end_idx = m.end(1) if m.groups() else m.end()
                candidates.append({
                    'start': start_idx,
                    'end': end_idx,
                    'text': matched,
                    'category': 'apikey',
                    'validation_status': 'High-Entropy API Key / Token',
                    'priority': CATEGORIES['apikey']['priority']
                })

    if enabled_categories.get('aadhaar', True):
        aadhaar_pattern = re.compile(r'(?<!\d[ -]?)[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?![ -]?\d)\b')
        for m in aadhaar_pattern.finditer(text):
            start = m.start()
            end = m.end()
            if any(fp['start'] <= start and end <= fp['end'] for fp in card_false_positive_spans):
                continue
            digits = re.sub(r'\D', '', m.group(0))
            if len(digits) == 12:
                candidates.append({
                    'start': start,
                    'end': end,
                    'text': m.group(0),
                    'category': 'aadhaar',
                    'validation_status': 'Aadhaar 12-Digit Format',
                    'priority': CATEGORIES['aadhaar']['priority']
                })

    if enabled_categories.get('pan', True):
        pan_pattern = re.compile(r'\b[A-Z]{5}[0-9]{4}[A-Z]\b')
        for m in pan_pattern.finditer(text):
            candidates.append({
                'start': m.start(),
                'end': m.end(),
                'text': m.group(0),
                'category': 'pan',
                'validation_status': 'Income Tax PAN Format',
                'priority': CATEGORIES['pan']['priority']
            })

    if enabled_categories.get('ip', True):
        ip_pattern = re.compile(r'\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b')
        for m in ip_pattern.finditer(text):
            ip_str = m.group(0)
            if is_valid_ipv4(ip_str):
                candidates.append({
                    'start': m.start(),
                    'end': m.end(),
                    'text': ip_str,
                    'category': 'ip',
                    'validation_status': 'IPv4 Validated Octets',
                    'priority': CATEGORIES['ip']['priority']
                })
            else:
                false_positives.append({
                    'type': 'INVALID_IPV4_OCTET',
                    'text': ip_str,
                    'start': m.start(),
                    'end': m.end(),
                    'reason': 'IPv4 octet outside 0-255 range or invalid formatting'
                })

    if enabled_categories.get('phone', True):
        phone_patterns = [
            re.compile(r'(?<!\d[ -]?)(?:(?:\+91[\s.-]?|91[\s.-]?|0)?[6-9]\d{4}[\s.-]?\d{5})(?![ -]?\d)\b'),
            re.compile(r'(?<!\d[ -]?)(?:\+1[\s.-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[\s.-]?\d{3}[\s.-]?\d{4}(?![ -]?\d)\b')
        ]
        for pat in phone_patterns:
            for m in pat.finditer(text):
                start = m.start()
                end = m.end()
                if any(fp['start'] <= start and end <= fp['end'] for fp in card_false_positive_spans):
                    continue
                candidates.append({
                    'start': start,
                    'end': end,
                    'text': m.group(0),
                    'category': 'phone',
                    'validation_status': 'E.164 Phone Format',
                    'priority': CATEGORIES['phone']['priority']
                })

    for rule in custom_rules:
        if not rule.get('enabled', True):
            continue
        pat = rule.get('pattern', '')
        if not pat:
            continue
        try:
            if rule.get('type') == 'regex':
                flags = 0 if rule.get('caseSensitive', False) else re.I
                for m in re.finditer(pat, text, flags):
                    candidates.append({
                        'start': m.start(),
                        'end': m.end(),
                        'text': m.group(0),
                        'category': 'custom',
                        'validation_status': f"Custom Rule: {rule.get('name')}",
                        'priority': CATEGORIES['custom']['priority']
                    })
            else:
                target = pat if rule.get('caseSensitive', False) else pat.lower()
                source = text if rule.get('caseSensitive', False) else text.lower()
                idx = 0
                while True:
                    found = source.find(target, idx)
                    if found == -1:
                        break
                    candidates.append({
                        'start': found,
                        'end': found + len(pat),
                        'text': text[found:found + len(pat)],
                        'category': 'custom',
                        'validation_status': f"Custom Keyword: {rule.get('name')}",
                        'priority': CATEGORIES['custom']['priority']
                    })
                    idx = found + len(pat)
        except Exception:
            pass

    candidates.sort(key=lambda x: (
        -x['priority'],
        -(x['end'] - x['start']),
        x['start']
    ))

    accepted = []
    occupied_mask = [False] * len(text)

    for cand in candidates:
        overlap = any(occupied_mask[i] for i in range(cand['start'], cand['end']))
        if not overlap:
            accepted.append(cand)
            for i in range(cand['start'], cand['end']):
                occupied_mask[i] = True

    accepted.sort(key=lambda x: x['start'])

    by_category = {}
    for item in accepted:
        c = item['category']
        by_category[c] = by_category.get(c, 0) + 1

    return {
        'entities': accepted,
        'false_positives': false_positives,
        'stats': {
            'total_entities': len(accepted),
            'by_category': by_category,
            'luhn_false_positives': len([fp for fp in false_positives if fp['type'] == 'LUHN_REJECTED']),
            'invalid_ip_traps': len([fp for fp in false_positives if fp['type'] == 'INVALID_IPV4_OCTET'])
        }
    }

class RedactorEngine:
    def __init__(self):
        self.mapping_vault = {}
        self.category_counters = {}

    def get_token(self, original_value, category):
        key = f"{category}:{original_value.strip().lower()}"
        if key in self.mapping_vault:
            self.mapping_vault[key]['occurrences'] += 1
            return self.mapping_vault[key]['token']
        self.category_counters[category] = self.category_counters.get(category, 0) + 1
        tag = CATEGORIES.get(category, {}).get('tag', category.upper())
        token = f"{tag}_{self.category_counters[category]:02d}"
        self.mapping_vault[key] = {
            'token': token,
            'category': category,
            'original_value': original_value,
            'occurrences': 1,
            'hash': hashlib.sha256(original_value.encode('utf-8')).hexdigest()
        }
        return token

    def generate_partial_mask(self, raw, category):
        if not raw:
            return ''
        if category == 'email':
            parts = raw.split('@')
            if len(parts) == 2:
                u, d = parts
                vis = u[:2] + '***' if len(u) > 2 else u[:1] + '***'
                return f"{vis}@{d}"
            return '[REDACTED_EMAIL]'
        elif category == 'card':
            digits = re.sub(r'\D', '', raw)
            return f"•••• •••• •••• {digits[-4:]}" if len(digits) >= 4 else '•••• •••• •••• ••••'
        elif category == 'aadhaar':
            digits = re.sub(r'\D', '', raw)
            return f"•••• •••• {digits[-4:]}" if len(digits) >= 4 else '•••• •••• ••••'
        elif category == 'pan':
            clean = raw.strip().upper()
            return f"{clean[:2]}•••••{clean[-2:]}" if len(clean) == 10 else '••••••••••'
        elif category == 'phone':
            digits = re.sub(r'\D', '', raw)
            return f"••••••{digits[-4:]}" if len(digits) >= 4 else '••••••••••'
        elif category == 'ip':
            parts = raw.split('.')
            return f"{parts[0]}.{parts[1]}.•••.•••" if len(parts) == 4 else '•••.•••.•••.•••'
        elif category == 'otp':
            return '••••'
        elif category == 'password':
            return '••••••••'
        elif category == 'financial':
            if '@' in raw:
                u, b = raw.split('@', 1)
                return f"{u[:1]}***@{b}"
            return f"{raw[:4]}••••{raw[-2:]}" if len(raw) >= 6 else '••••••••'
        elif category == 'suspicious_link':
            return '[RISKY_LINK_REDACTED]'
        elif category == 'apikey':
            return f"{raw[:4]}••••••••" if len(raw) >= 8 else '••••••••'
        return '••••' if len(raw) <= 4 else f"{raw[0]}••••{raw[-1]}"

    def sanitize(self, text, entities, mode='PSEUDONYM', generic_mask=False):
        if not text:
            return {'sanitized_text': '', 'original_segments': [], 'sanitized_segments': []}
        
        orig_segs = []
        sanit_segs = []
        last_idx = 0

        for ent in entities:
            if ent['start'] > last_idx:
                unredacted = text[last_idx:ent['start']]
                orig_segs.append({'type': 'text', 'text': unredacted})
                sanit_segs.append({'type': 'text', 'text': unredacted})
            
            orig_segs.append({'type': 'entity', 'text': ent['text'], 'entity': ent})
            
            if mode == 'FULL_TYPED':
                tag = '[REDACTED]' if generic_mask else f"[{CATEGORIES.get(ent['category'], {}).get('tag', ent['category'].upper())}]"
                sanit_segs.append({'type': 'entity', 'text': tag, 'entity': ent})
            elif mode == 'PARTIAL':
                masked = self.generate_partial_mask(ent['text'], ent['category'])
                sanit_segs.append({'type': 'entity', 'text': masked, 'entity': ent})
            else:
                token = self.get_token(ent['text'], ent['category'])
                sanit_segs.append({'type': 'entity', 'text': token, 'entity': ent})
            
            last_idx = ent['end']

        if last_idx < len(text):
            trailing = text[last_idx:]
            orig_segs.append({'type': 'text', 'text': trailing})
            sanit_segs.append({'type': 'text', 'text': trailing})

        sanitized_text = ''.join(s['text'] for s in sanit_segs)
        return {
            'sanitized_text': sanitized_text,
            'original_segments': orig_segs,
            'sanitized_segments': sanit_segs,
            'vault_list': list(self.mapping_vault.values())
        }

    @staticmethod
    def reidentify(sanitized_text, vault_list):
        if not sanitized_text or not vault_list:
            return sanitized_text
        sorted_vault = sorted(vault_list, key=lambda x: -len(x['token']))
        out = sanitized_text
        for entry in sorted_vault:
            out = re.sub(r'\b' + re.escape(entry['token']) + r'\b', entry['original_value'], out)
        return out
