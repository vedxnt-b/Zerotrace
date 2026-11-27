import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  Copy, 
  Check, 
  Clipboard,
  Trash2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { REDACTION_MODES } from '../engine/redactor';
import { SAMPLE_RISKY_MESSAGE } from '../engine/sampleData';

export default function MessageSafetyGuard({
  rawInput,
  onChangeRawInput,
  onClearInput,
  detectionResult,
  sanitizationResult,
  redactionMode,
  onChangeRedactionMode,
  onCopyText,
  showToast,
}) {
  const [copied, setCopied] = useState(false);

  const entities = detectionResult.entities || [];
  const totalRisks = entities.length;
  const hasContent = rawInput.trim().length > 0;

  const hasHighRisk = entities.some((e) =>
    ['card', 'password', 'otp', 'apikey', 'aadhaar', 'pan'].includes(e.category)
  );
  const hasMediumRisk = entities.some((e) =>
    ['email', 'phone', 'ip', 'financial', 'suspicious_link'].includes(e.category)
  );

  let verdict = {
    level: 'ready',
    title: 'Ready to Inspect',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
    description: 'Enter a draft message or load a sample to inspect for secrets, OTPs, credentials, and links before sending.',
    icon: ShieldCheck,
  };

  if (hasContent) {
    if (hasHighRisk) {
      verdict = {
        level: 'unsafe',
        title: 'Unsafe to Send — Critical Risks Detected',
        badgeClass: 'bg-red-50 text-red-800 border-red-200',
        description: 'Contains high-risk credentials, verification codes, or financial identifiers that should never be transmitted in chat or tickets.',
        icon: ShieldAlert,
      };
    } else if (hasMediumRisk) {
      verdict = {
        level: 'warning',
        title: 'Review Recommended — Sensitive Details Present',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        description: 'Contains personal contact details or financial links. Review before sharing with untrusted parties or external AI tools.',
        icon: AlertTriangle,
      };
    } else {
      verdict = {
        level: 'safe',
        title: 'Safe to Send — No Risks Detected',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        description: 'No sensitive credentials, verification codes, payment cards, or risky links detected in this message.',
        icon: ShieldCheck,
      };
    }
  }

  const getAdvisories = () => {
    const advisories = [];
    const categoriesSeen = new Set(entities.map((e) => e.category));

    if (categoriesSeen.has('otp')) {
      advisories.push({
        title: 'One-Time Password / Verification PIN',
        body: 'Contains a temporary OTP code. Verification codes must never be shared in chat, email, or tickets. Banks and services will never ask for your OTP.',
        severity: 'high',
      });
    }

    if (categoriesSeen.has('password')) {
      advisories.push({
        title: 'Exposed Password or Secret',
        body: 'Contains plaintext passwords or access secrets. Transmitting credentials in unencrypted chat or tickets exposes accounts to interception.',
        severity: 'high',
      });
    }

    if (categoriesSeen.has('card')) {
      advisories.push({
        title: 'Payment Card Number (Luhn Validated)',
        body: 'Contains a validated credit or debit card number. Sharing full card numbers in text messages violates PCI-DSS standards.',
        severity: 'high',
      });
    }

    if (categoriesSeen.has('apikey')) {
      advisories.push({
        title: 'High-Entropy API Key or Token',
        body: 'Contains an API key or bearer authorization token. If shared externally, revoke and rotate the secret immediately.',
        severity: 'high',
      });
    }

    if (categoriesSeen.has('financial')) {
      advisories.push({
        title: 'Financial Transfer Handle (UPI / IFSC)',
        body: 'Contains an Indian UPI payment address or bank IFSC code. Confirm the destination party is legitimate before sending payment details.',
        severity: 'medium',
      });
    }

    if (categoriesSeen.has('suspicious_link')) {
      advisories.push({
        title: 'Shortened or Direct IP URL',
        body: 'Contains a shortened or raw IP URL. Short links conceal the actual destination host and are frequently used in phishing attacks.',
        severity: 'medium',
      });
    }

    if (categoriesSeen.has('email') || categoriesSeen.has('phone')) {
      advisories.push({
        title: 'Personal Identifiable Information (Email / Phone)',
        body: 'Contains direct personal contact info. Consider using a pseudonymized or partially masked token if sharing with external AI or public forums.',
        severity: 'medium',
      });
    }

    return advisories;
  };

  const advisories = getAdvisories();

  const handleCopySafeMessage = () => {
    if (!sanitizationResult.sanitizedText) return;
    onCopyText(sanitizationResult.sanitizedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChangeRawInput(text);
      }
    } catch {
      return;
    }
  };

  const loadPreset = (type) => {
    if (type === 'risky') {
      onChangeRawInput(SAMPLE_RISKY_MESSAGE);
      if (showToast) showToast('Loaded multi-risk sample message.', 'success');
    } else if (type === 'support') {
      onChangeRawInput(
        'Hi John, regarding your ticket #8942: Please use verification code OTP: 582910 to confirm your account login at alex.smith@acme-corp.com. Do not reply with your password.'
      );
      if (showToast) showToast('Loaded support ticket OTP sample.', 'info');
    } else if (type === 'payment') {
      onChangeRawInput(
        'Hello Priya, please settle the outstanding invoice of Rs 4,500 using UPI ID store.payments@okaxis or transfer directly to IFSC code HDFC0001234.'
      );
      if (showToast) showToast('Loaded UPI payment request sample.', 'info');
    } else if (type === 'server') {
      onChangeRawInput(
        'Team, temporary admin login credentials for production server: host http://192.168.1.1/login with password=AlphaDev#2026. Review logs at bit.ly/incident-debug.'
      );
      if (showToast) showToast('Loaded server access credentials sample.', 'info');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        <div className="daylight-card p-4 space-y-3 flex flex-col justify-between min-h-[480px]">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider font-mono">
                  Live Message Composer
                </h3>
                <p className="text-[11px] text-slate-500">
                  Inspect text before posting to Slack, WhatsApp, Support Tickets, or ChatGPT
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePaste}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 transition-colors cursor-pointer shadow-xs"
                  title="Paste clipboard into message composer"
                >
                  <Clipboard className="w-3 h-3 text-slate-500" />
                  <span>Paste</span>
                </button>

                {rawInput && (
                  <button
                    onClick={onClearInput}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-red-50 hover:text-red-700 border border-slate-200 text-xs text-slate-600 transition-colors cursor-pointer shadow-xs"
                    title="Clear message"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 pb-1 text-xs">
              <button
                onClick={() => loadPreset('risky')}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100/80 hover:bg-amber-200/80 text-amber-900 text-xs font-semibold transition-all cursor-pointer border border-amber-300"
              >
                <Sparkles className="w-3 h-3 text-amber-700" />
                <span>1-Click Load Risky Message</span>
              </button>

              <span className="text-[10px] text-slate-300">|</span>

              <button
                onClick={() => loadPreset('support')}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-medium transition-colors cursor-pointer"
              >
                OTP Code
              </button>
              <button
                onClick={() => loadPreset('payment')}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-medium transition-colors cursor-pointer"
              >
                UPI Handle
              </button>
              <button
                onClick={() => loadPreset('server')}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-medium transition-colors cursor-pointer"
              >
                Credentials & Links
              </button>
            </div>

            <textarea
              value={rawInput}
              onChange={(e) => onChangeRawInput(e.target.value)}
              placeholder="Paste or write a message here to scan for passwords, OTPs, UPI handles, cards, and personal data before sending..."
              className="w-full mt-2 p-3 bg-slate-50/50 rounded-lg border border-slate-200 text-slate-900 resize-none focus:outline-none focus:border-slate-400 font-mono text-[13.5px] leading-[1.65]"
              rows={11}
              spellCheck="false"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
            <span>Client-side local scanning</span>
            <span>{rawInput.length} characters</span>
          </div>
        </div>

        <div className="space-y-4 flex flex-col justify-between">
          
          <div 
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
              e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
              e.currentTarget.style.setProperty('--sheen-opacity', '1');
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.setProperty('--sheen-opacity', '0');
            }}
            className="spotlight-card p-4 space-y-3 transform-style-3d hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg border ${verdict.badgeClass}`}>
                  <verdict.icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {verdict.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {verdict.description}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${verdict.badgeClass}`}>
                {totalRisks} {totalRisks === 1 ? 'Risk' : 'Risks'} Found
              </span>
            </div>

            {advisories.length > 0 ? (
              <div className="pt-2 space-y-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider font-mono">
                  Safety Advisories & Mitigation Guidance:
                </span>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {advisories.map((adv, idx) => (
                    <div 
                      key={idx}
                      className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                        adv.severity === 'high' 
                          ? 'bg-red-50/70 border-red-200 text-red-900' 
                          : 'bg-amber-50/70 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span>{adv.title}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed opacity-90 pl-3">
                        {adv.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : hasContent ? (
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 font-sans">
                Clean text. No security warnings triggered for this draft.
              </div>
            ) : null}
          </div>

          <div className="daylight-card p-4 space-y-3 flex-1 flex flex-col justify-between min-h-[220px]">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider font-mono">
                    Safe Version Ready to Send
                  </h4>
                </div>

                <div className="flex items-center gap-1 text-xs">
                  <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">Policy:</span>
                  <select
                    value={redactionMode}
                    onChange={(e) => onChangeRedactionMode(e.target.value)}
                    className="px-2 py-1 rounded bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
                  >
                    <option value={REDACTION_MODES.FULL_TYPED}>Full Redaction</option>
                    <option value={REDACTION_MODES.PARTIAL}>Partial Mask</option>
                    <option value={REDACTION_MODES.PSEUDONYM}>Consistent Pseudonyms</option>
                  </select>
                </div>
              </div>

              <div className="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 min-h-[120px] max-h-[170px] overflow-y-auto font-mono text-[13px] leading-[1.65] text-slate-800 select-text">
                {sanitizationResult.sanitizedText ? (
                  sanitizationResult.sanitizedText
                ) : (
                  <span className="text-slate-400 italic">
                    Type or load a risky message on the left to preview the safe sanitized output here.
                  </span>
                )}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Cleaned locally before sending
              </span>

              <button
                onClick={handleCopySafeMessage}
                disabled={!sanitizationResult.sanitizedText}
                className="btn-primary flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied Safe Message!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-300" />
                    <span>Copy Safe Message</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
