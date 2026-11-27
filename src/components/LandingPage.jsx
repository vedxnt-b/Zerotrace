import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Shield, 
  ArrowRight, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  Cpu, 
  Lock, 
  Database, 
  FileCheck2, 
  Upload, 
  Layers, 
  FileSpreadsheet, 
  ExternalLink,
  MessageSquare,
  KeyRound,
  FilterX,
  FileCode,
  Sparkles
} from 'lucide-react';
import HeroPerspectiveCard from './HeroPerspectiveCard';

function TiltCard({ children, className = '', maxTilt = 4, ...props }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const rafId = useRef(null);
  const prefersReduced = useRef(false);

  useEffect(() => {
    prefersReduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (prefersReduced.current || !cardRef.current) return;
    if (rafId.current) cancelAnimationFrame(rafId.current);

    rafId.current = requestAnimationFrame(() => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const normX = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
      const normY = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

      cardRef.current.style.setProperty('--mouse-x', `${x}px`);
      cardRef.current.style.setProperty('--mouse-y', `${y}px`);
      cardRef.current.style.setProperty('--sheen-opacity', '1');

      setTilt({
        rotateX: -normY * maxTilt,
        rotateY: normX * maxTilt,
      });
    });
  }, [maxTilt]);

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--sheen-opacity', '0');
    }
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: isHovered
          ? `perspective(800px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-3px)`
          : 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: isHovered
          ? 'transform 100ms ease-out, box-shadow 200ms ease'
          : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 450ms ease',
      }}
      className={`spotlight-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default function LandingPage({ onLaunchApp }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const pageContainerRef = useRef(null);

  const supportedFormats = [
    { label: '.txt', desc: 'Plain text & logs' },
    { label: '.csv', desc: 'RFC 4180 datasets' },
    { label: '.xlsx', desc: 'Spreadsheets' },
    { label: '.json', desc: 'API payloads' },
    { label: '.xml', desc: 'Structured markup' },
    { label: '.docx', desc: 'Documents' },
    { label: '.pdf', desc: 'Text extracts' },
    { label: '.eml', desc: 'Raw emails' },
    { label: 'Batch .zip', desc: 'Multi-file exports' },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
          const currentScroll = window.scrollY;
          const progress = totalScroll > 0 ? (currentScroll / totalScroll) * 100 : 0;
          setScrollProgress(progress);
          setIsScrolled(currentScroll > 24);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const elements = document.querySelectorAll('.reveal-3d');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageContainerRef} className="min-h-screen text-[#0F172A] flex flex-col font-sans selection:bg-slate-200 relative overflow-x-hidden">
      
      <div 
        className="fixed top-0 left-0 h-[2.5px] bg-[#1D4ED8] z-50 transition-all duration-75 shadow-xs shadow-blue-500/50"
        style={{ width: `${scrollProgress}%` }}
      />

      <header 
        className={`sticky top-0 z-40 header-glass px-4 lg:px-8 flex items-center justify-between transition-all duration-300 ${
          isScrolled 
            ? 'h-14 bg-white/85 shadow-sm border-slate-200/90' 
            : 'h-16 bg-white/75 border-slate-200/60'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Shield className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-base font-extrabold tracking-tight text-slate-900 font-display">
            ZeroTrace
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600">
          <button
            onClick={() => scrollToSection('modes')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Modes
          </button>
          <button
            onClick={() => scrollToSection('architecture')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Architecture
          </button>
          <button
            onClick={() => scrollToSection('security')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Security
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50/90 border border-emerald-200 text-xs font-semibold text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>Local Mode • Offline Safe</span>
          </div>

          <button
            onClick={() => onLaunchApp('document')}
            className="btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer"
          >
            <span>Launch ZeroTrace</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <section className="relative py-12 sm:py-16 lg:py-20 px-4 lg:px-8 max-w-7xl w-full mx-auto overflow-visible">
        
        <div 
          className="absolute inset-x-0 top-12 h-[480px] pointer-events-none perspective-1200 flex items-center justify-center opacity-40 -z-10 overflow-hidden"
          style={{
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 20%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 20%, transparent 80%)',
          }}
        >
          <div 
            className="w-[1200px] h-[640px] grid-perspective-floor-light"
            style={{
              transform: 'rotateX(62deg) translateZ(-40px)',
              transformOrigin: '50% 0%',
            }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
          
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left reveal-3d">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/90 text-xs font-medium text-slate-700 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Enterprise Client-Side Privacy Studio</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15] font-display">
              Sanitize sensitive data without it ever leaving your browser
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              ZeroTrace executes 100% in local memory. Strip PII from support tickets, server logs, and CSV exports with strict checksums—or safeguard outbound messages before sharing to Slack, WhatsApp, or AI models.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={() => onLaunchApp('document')}
                className="w-full sm:w-auto btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm cursor-pointer"
              >
                <span>Launch Document Sanitizer</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onLaunchApp('message_guard')}
                className="w-full sm:w-auto btn-secondary flex items-center justify-center gap-2 px-5 py-3 border border-slate-300 text-slate-700 text-xs sm:text-sm cursor-pointer bg-white/90 backdrop-blur-md"
              >
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Try Message Safety Guard</span>
              </button>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-[11px] font-mono text-slate-500">
              <span className="flex items-center gap-1 text-slate-600 font-sans">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Zero Network Telemetry
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-600 font-sans">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Luhn & Verhoeff Validation
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-600 font-sans">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                GDPR & DPDP Ready
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 w-full reveal-3d" style={{ transitionDelay: '90ms' }}>
            <HeroPerspectiveCard />
          </div>

        </div>
      </section>

      <section className="py-6 border-y border-slate-200/80 bg-white/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="shrink-0 text-center md:text-left">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">
                Supported Local Formats
              </span>
              <p className="text-[11px] text-slate-500 font-sans">
                Air-gapped parsing via browser FileReader API
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
              {supportedFormats.map((fmt, i) => (
                <div
                  key={i}
                  className="chip-interactive flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/80 border border-slate-200 text-xs font-mono text-slate-700 hover:border-slate-300 shadow-2xs"
                >
                  <span className="font-semibold text-slate-900">{fmt.label}</span>
                  <span className="text-[10px] text-slate-400 font-sans">({fmt.desc})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="modes" className="py-16 sm:py-20 px-4 lg:px-8 max-w-7xl w-full mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2 reveal-3d">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-display">
            Two Specialized Operating Modes
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display">
            Engineered for high-volume files and everyday chats
          </h2>
          <p className="text-sm text-slate-600">
            Switch effortlessly between full-scale file processing and live outbound message inspection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <TiltCard 
            maxTilt={4}
            className="p-6 sm:p-8 flex flex-col justify-between hover:border-slate-300 hover:shadow-xl space-y-6 reveal-3d"
            style={{ transitionDelay: '70ms' }}
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 shadow-2xs">
                <FileSpreadsheet className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Document & File Sanitizer
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Bulk sanitization for server access logs, support tickets, HR exports, and tabular CSV files.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Multi-Format Drag & Drop:</strong> .txt, .csv, .xlsx, .json, .xml, .docx, .pdf, and .eml.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Algorithmic Validation:</strong> Luhn Mod-10 card checks, Verhoeff Aadhaar, and strict IPv4 0–255 octets.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Synchronized Diff Workspace:</strong> 1-to-1 row alignment, inspect mode, and custom whitelist terms.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Deterministic Vault:</strong> Consistent token dictionary with local reversible JSON key export.</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onLaunchApp('document')}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-blue-600 transition-colors pt-2 cursor-pointer group"
            >
              <span>Open Document Sanitizer</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </TiltCard>

          <TiltCard 
            maxTilt={4}
            className="p-6 sm:p-8 flex flex-col justify-between hover:border-slate-300 hover:shadow-xl space-y-6 reveal-3d"
            style={{ transitionDelay: '140ms' }}
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
                <ShieldAlert className="w-5 h-5" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Message Safety Guard
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Pre-send protection before pasting messages into Slack, WhatsApp, customer emails, or ChatGPT.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>OTP & PIN Detection:</strong> Contextual scanning for 4–8 digit verification codes and passcodes.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Exposed Credential Scanner:</strong> Catches plaintext passwords, bearer tokens, and high-entropy API keys.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Payment & Phishing Defenses:</strong> Identifies Indian UPI handles, IFSC codes, and shortened bit.ly URLs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>1-Click Safe Copy:</strong> Generates instant sanitized message preview ready for safe dispatch.</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onLaunchApp('message_guard')}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-amber-600 transition-colors pt-2 cursor-pointer group"
            >
              <span>Open Message Safety Guard</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </TiltCard>

        </div>
      </section>

      <section id="architecture" className="py-16 sm:py-20 px-4 lg:px-8 max-w-7xl w-full mx-auto space-y-10 border-t border-slate-200">
        <div className="text-center max-w-2xl mx-auto space-y-2 reveal-3d">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-display">
            Zero-Knowledge Execution Flow
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display">
            How ZeroTrace guarantees 100% in-browser privacy
          </h2>
          <p className="text-sm text-slate-600">
            Every transformation occurs inside local memory closures. Zero network packets leave your device.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="spotlight-card p-6 space-y-3 relative reveal-3d" style={{ transitionDelay: '70ms' }}>
            <span className="text-2xl font-extrabold text-slate-900 font-mono block">
              01
            </span>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Input Locally
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Paste raw text or stream files directly through the browser FileReader API. Files never hit a temporary server folder or remote staging bucket.
            </p>
          </div>

          <div className="spotlight-card p-6 space-y-3 relative reveal-3d" style={{ transitionDelay: '140ms' }}>
            <span className="text-2xl font-extrabold text-slate-900 font-mono block">
              02
            </span>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Validate & Redact
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              The engine executes algorithmic Luhn, Verhoeff, and IPv4 checksums, isolates false positives, and applies chosen redaction policies with overlap safety.
            </p>
          </div>

          <div className="spotlight-card p-6 space-y-3 relative reveal-3d" style={{ transitionDelay: '210ms' }}>
            <span className="text-2xl font-extrabold text-slate-900 font-mono block">
              03
            </span>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Verify & Export
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Review side-by-side synchronized diffs, inspect spared order IDs, export cleaned files (.txt, .csv), and download verifiable compliance audit reports.
            </p>
          </div>

        </div>
      </section>

      <section id="security" className="py-16 sm:py-20 px-4 lg:px-8 max-w-7xl w-full mx-auto space-y-10 border-t border-slate-200">
        <div className="text-center max-w-2xl mx-auto space-y-2 reveal-3d">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-display">
            Security & Compliance Assurances
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display">
            Built for security teams, auditors, and enterprises
          </h2>
          <p className="text-sm text-slate-600">
            Strict algorithmic rigor ensures your sanitized data is clean without damaging production context.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <TiltCard 
            maxTilt={3.5}
            className="p-6 space-y-2.5 reveal-3d"
            style={{ transitionDelay: '70ms' }}
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-2xs">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Air-Gapped Client-Side Execution
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ZeroTrace contains zero tracking cookies, zero analytics beacons, and zero backend relays. You can disconnect your internet entirely and process terabytes locally.
            </p>
          </TiltCard>

          <TiltCard 
            maxTilt={3.5}
            className="p-6 space-y-2.5 reveal-3d"
            style={{ transitionDelay: '140ms' }}
          >
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shadow-2xs">
              <FilterX className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Strict Algorithmic Checksum Validation
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Superficial 16-digit order numbers or malformed IP addresses are validated mathematically. Only genuine credit cards and valid octets are masked.
            </p>
          </TiltCard>

          <TiltCard 
            maxTilt={3.5}
            className="p-6 space-y-2.5 reveal-3d"
            style={{ transitionDelay: '210ms' }}
          >
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shadow-2xs">
              <KeyRound className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Deterministic Pseudonym Dictionary
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Identical entities consistently map to the exact same pseudonym tokens across documents, supporting reversible local re-identification for authorized compliance officers.
            </p>
          </TiltCard>

          <TiltCard 
            maxTilt={3.5}
            className="p-6 space-y-2.5 reveal-3d"
            style={{ transitionDelay: '280ms' }}
          >
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center shadow-2xs">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 font-display">
              Cryptographic Audit Certification
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Generates audit logs featuring local SHA-256 hashes, metrics timestamps, and rule execution records without recording raw PII strings.
            </p>
          </TiltCard>

        </div>
      </section>

      <section className="py-12 sm:py-16 px-4 lg:px-8 max-w-7xl w-full mx-auto">
        <div className="rounded-2xl bg-[#0F172A] text-white p-8 sm:p-12 relative overflow-hidden shadow-2xl grid-perspective-floor flex flex-col md:flex-row items-center justify-between gap-8 reveal-3d">
          
          <div 
            className="absolute inset-x-0 bottom-0 h-48 pointer-events-none opacity-30 flex items-center justify-center overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to top, black, transparent)',
              WebkitMaskImage: 'linear-gradient(to top, black, transparent)',
            }}
          >
            <div 
              className="w-[1000px] h-[300px] grid-perspective-floor"
              style={{
                transform: 'rotateX(60deg)',
                transformOrigin: '50% 100%',
              }}
            />
          </div>

          <div className="space-y-3 max-w-xl text-center md:text-left relative z-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
              Ready to sanitize sensitive data locally?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Launch the clean workspace now. No account required, no cookies stored, and zero data leaves your local browser session.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <button
              onClick={() => onLaunchApp('document')}
              className="btn-primary bg-blue-600 hover:bg-blue-500 flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-xs sm:text-sm shadow-lg cursor-pointer"
            >
              <span>Open ZeroTrace Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 py-6 px-4 lg:px-8 bg-white/70 backdrop-blur-md text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-800" />
            <span className="font-extrabold text-slate-900 font-display">ZeroTrace</span>
            <span className="text-slate-400">•</span>
            <span>100% Client-Side Privacy Studio</span>
          </div>

          <div className="flex items-center gap-5 text-slate-600">
            <button
              onClick={() => onLaunchApp('document')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Document Sanitizer
            </button>
            <button
              onClick={() => onLaunchApp('message_guard')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Message Guard
            </button>
            <button
              onClick={() => scrollToSection('security')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Security Guarantees
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
