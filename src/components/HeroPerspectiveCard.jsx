import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Shield, 
  CheckCircle2, 
  Lock, 
  FileText, 
  MessageSquare, 
  SlidersHorizontal,
  Sparkles,
  Layers,
  Cpu
} from 'lucide-react';

export default function HeroPerspectiveCard() {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, normX: 0, normY: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const [activeTab, setActiveTab] = useState('document');
  const [activePolicy, setActivePolicy] = useState('FULL_TYPED');

  const prefersReducedMotion = useRef(false);
  const rafId = useRef(null);

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (prefersReducedMotion.current || !cardRef.current) return;

    if (rafId.current) cancelAnimationFrame(rafId.current);

    rafId.current = requestAnimationFrame(() => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const normX = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
      const normY = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

      const rotateY = normX * 7;
      const rotateX = -normY * 7;

      cardRef.current.style.setProperty('--mouse-x', `${x}px`);
      cardRef.current.style.setProperty('--mouse-y', `${y}px`);
      cardRef.current.style.setProperty('--sheen-opacity', '1');

      setTilt({ rotateX, rotateY, normX, normY });
    });
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--sheen-opacity', '0');
    }
    setTilt({ rotateX: 0, rotateY: 0, normX: 0, normY: 0 });
  };

  const getRedactedDisplay = (category, original, fullTag, partial, pseudonym) => {
    if (activePolicy === 'FULL_TYPED') {
      return (
        <span className="inline-block px-1.5 py-0.2 mx-0.5 rounded font-mono text-[11px] font-semibold bg-red-50 text-red-800 border border-red-200">
          {fullTag}
        </span>
      );
    }
    if (activePolicy === 'PARTIAL') {
      return (
        <span className="inline-block px-1.5 py-0.2 mx-0.5 rounded font-mono text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200">
          {partial}
        </span>
      );
    }
    return (
      <span className="inline-block px-1.5 py-0.2 mx-0.5 rounded font-mono text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
        {pseudonym}
      </span>
    );
  };

  const badgeParallaxX = tilt.normX * -14;
  const badgeParallaxY = tilt.normY * -14;
  const prismTiltX = tilt.normY * 18;
  const prismTiltY = tilt.normX * 18;

  return (
    <div className="perspective-1200 w-full max-w-xl mx-auto lg:max-w-none relative py-4">
      
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-5px)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: isHovered
            ? 'transform 100ms ease-out, box-shadow 250ms ease'
            : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 500ms ease',
        }}
        className="spotlight-card p-5 sm:p-6 transform-style-3d relative shadow-xl hover:shadow-2xl border-slate-200/90"
      >

        <div
          style={{
            transform: `translate3d(${badgeParallaxX}px, ${badgeParallaxY}px, 44px)`,
            transition: isHovered ? 'transform 120ms ease-out' : 'transform 450ms ease-out',
          }}
          className="absolute -top-3.5 right-6 z-30 hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50/95 backdrop-blur-md border border-emerald-200 text-xs font-semibold text-emerald-800 shadow-md shadow-emerald-900/5 select-none"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span>● 0 Bytes Sent • Local Only</span>
        </div>

        <div
          style={{
            transform: `translate3d(${-badgeParallaxX * 0.7}px, ${-badgeParallaxY * 0.7}px, 38px)`,
            transition: isHovered ? 'transform 120ms ease-out' : 'transform 450ms ease-out',
          }}
          className="absolute -bottom-3 left-6 z-30 hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white text-xs font-medium shadow-lg select-none"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Luhn & Verhoeff Verified</span>
        </div>

        <div className="flex items-center justify-between pb-4 border-b border-slate-100 transform-style-3d">
          <div className="flex items-center gap-2.5 translate-z-badge">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-800">
              ZeroTrace Sandbox
            </span>
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              100% In-Memory Buffer
            </span>
          </div>

          <div
            style={{
              transform: `translate3d(0, 0, 48px) rotateX(${12 + prismTiltX}deg) rotateY(${-15 + prismTiltY}deg)`,
              transition: isHovered ? 'transform 120ms ease-out' : 'transform 500ms ease-out',
            }}
            className="w-12 h-12 transform-style-3d relative flex items-center justify-center cursor-pointer select-none"
            title="3D Isometric Data Protection Prism"
          >
            <div className="absolute inset-0 rounded-xl bg-slate-900/10 transform-style-3d" style={{ transform: 'translateZ(-12px)' }} />
            
            <div 
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 shadow-xl border border-slate-700 flex items-center justify-center transform-style-3d"
              style={{ transform: 'translateZ(0px)' }}
            >
              <div 
                className="absolute inset-1 rounded-lg bg-gradient-to-br from-blue-500/20 via-transparent to-emerald-500/20 border border-white/20 transform-style-3d"
                style={{ transform: 'translateZ(14px)' }}
              />

              <div 
                className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-400/40 flex items-center justify-center transform-style-3d shadow-inner shadow-emerald-400/20"
                style={{ transform: 'translateZ(26px)' }}
              >
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 space-y-4 translate-z-content">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1">
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('document')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all cursor-pointer ${
                  activeTab === 'document'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Document Sanitizer</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('message')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all cursor-pointer ${
                  activeTab === 'message'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message Safety Guard</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400">Policy:</span>
              <select
                value={activePolicy}
                onChange={(e) => setActivePolicy(e.target.value)}
                className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-800 focus:outline-none shadow-2xs cursor-pointer"
              >
                <option value="FULL_TYPED">Full Redaction</option>
                <option value="PARTIAL">Partial Mask</option>
                <option value="PSEUDONYM">Consistent Pseudonyms</option>
              </select>
            </div>
          </div>

          {activeTab === 'document' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                <span>FILE: incident_customer_escalation.txt</span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[10px]">
                  4 PII Found • 1 Trap Spared
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 text-xs leading-relaxed font-mono text-slate-700 min-h-[170px] select-none shadow-inner">
                <p>
                  Customer{' '}
                  {getRedactedDisplay('email', 'alex.turner@quantumtech.io', '[REDACTED_EMAIL]', 'al***@quantumtech.io', 'EMAIL_01')}
                  {' '}reported a billing dispute regarding primary Visa payment card:{' '}
                  {getRedactedDisplay('card', '4532 0150 1234 5671', '[REDACTED_CARD]', '•••• •••• •••• 5671', 'CARD_01')}
                  .
                </p>
                <p className="mt-2.5">
                  Contact Mobile:{' '}
                  {getRedactedDisplay('phone', '+91 98765 43210', '[REDACTED_PHONE]', '+91 ••••• ••210', 'PHONE_01')}
                  {' '}| National ID:{' '}
                  {getRedactedDisplay('aadhaar', '2345 6789 0124', '[REDACTED_AADHAAR]', '•••• •••• 0124', 'AADHAAR_01')}
                </p>
                <p className="mt-2.5 pt-2 border-t border-slate-200/80 text-[11px] text-slate-500">
                  Tracking Code:{' '}
                  <span className="bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded font-semibold text-[11px]">
                    9876 5432 1098 7654
                  </span>{' '}
                  <span className="text-emerald-700 font-sans font-medium text-[11px]">
                    (Non-Luhn Order Barcode Safely Preserved)
                  </span>
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500">
                  TARGET: WhatsApp / Slack / AI Prompt
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 font-semibold text-[10px] flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-red-700" />
                  <span>Unsafe to Send</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 text-xs leading-relaxed font-mono text-slate-700 min-h-[170px] select-none shadow-inner">
                <p>
                  "Please confirm transaction using verification code{' '}
                  {getRedactedDisplay('otp', '839201', '[REDACTED_OTP]', '••01', 'OTP_01')}
                  {' '}or transfer directly to merchant account{' '}
                  {getRedactedDisplay('financial', 'merchant@okaxis', '[REDACTED_FINANCIAL]', 'm***@okaxis', 'FINANCIAL_01')}
                  ."
                </p>
                <p className="mt-2.5">
                  Invoice link:{' '}
                  {getRedactedDisplay('suspicious_link', 'bit.ly/invoice-89', '[RISKY_LINK_REDACTED]', '[RISKY_LINK_REDACTED]', 'RISKY_LINK_01')}
                </p>
                <div className="mt-3 p-2 rounded-lg bg-red-50/70 border border-red-200 text-[11px] text-red-900 font-sans leading-tight">
                  <strong className="block mb-0.5">Safety Advisory:</strong>
                  Contains active 6-digit OTP and shortened URL. Clean version prepared for safe sharing.
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span className="flex items-center gap-1 text-emerald-700 font-medium font-sans">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Real-time In-Memory Transformation
            </span>
            <span>Local RAM: 0B Exfiltrated</span>
          </div>
        </div>
      </div>
    </div>
  );
}
