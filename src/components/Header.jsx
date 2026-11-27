import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  RotateCcw, 
  Sliders, 
  KeyRound, 
  FileCheck2, 
  WifiOff, 
  CheckCircle2, 
  X,
  ArrowLeft
} from 'lucide-react';

export default function Header({
  onNewInput,
  onOpenSettings,
  onOpenVault,
  vaultCount = 0,
  onOpenAudit,
  hasContent = false,
  onBackToLanding,
}) {
  const [showProofModal, setShowProofModal] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
          const currentScroll = window.scrollY;
          const progress = totalScroll > 0 ? (currentScroll / totalScroll) * 100 : 0;
          setScrollProgress(progress);
          setIsScrolled(currentScroll > 20);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div 
        className="fixed top-0 left-0 h-[2.5px] bg-[#1D4ED8] z-50 transition-all duration-75 shadow-xs shadow-blue-500/50"
        style={{ width: `${scrollProgress}%` }}
      />

      <header 
        className={`sticky top-0 z-40 header-glass px-4 lg:px-6 flex items-center justify-between transition-all duration-200 ${
          isScrolled 
            ? 'h-13 bg-white/95 shadow-sm border-slate-200' 
            : 'h-14 bg-white/88 border-slate-200/80'
        }`}
      >
        <div className="flex items-center gap-3">
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer mr-1"
              title="Return to ZeroTrace Overview"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>
          )}

          <div 
            onClick={onBackToLanding}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900 font-display">
                ZeroTrace
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100/90 text-slate-700 border border-slate-200 hidden sm:inline-block">
                Workspace
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setShowProofModal(true)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50/90 border border-emerald-200 hover:bg-emerald-100/80 transition-colors cursor-pointer shadow-2xs"
            title="Inspect zero-server air-gapped local execution details"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
            <span className="text-xs font-semibold text-emerald-800">
              Local Mode • Offline Safe
            </span>
          </button>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {hasContent && (
            <button
              onClick={onNewInput}
              className="btn-secondary flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 shadow-xs cursor-pointer bg-white/85"
              title="Clear input and start a fresh document"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>New Input</span>
            </button>
          )}

          <button
            onClick={onOpenSettings}
            className="btn-secondary flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 shadow-xs cursor-pointer bg-white/85"
            title="Configure detection categories and custom keyword rules"
          >
            <Sliders className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Settings & Rules</span>
          </button>

          <button
            onClick={onOpenVault}
            className="btn-secondary flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 shadow-xs cursor-pointer bg-white/85"
            title="View pseudonym mappings and export keys"
          >
            <KeyRound className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">Mapping Vault</span>
            {vaultCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                {vaultCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenAudit}
            className="btn-secondary flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 shadow-xs cursor-pointer bg-white/85"
            title="Inspect audit report and compliance certificate"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden lg:inline">Audit Certificate</span>
          </button>
        </div>
      </header>

      {showProofModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-xl p-6 bg-white border border-slate-200 shadow-xl space-y-4 animate-depth-enter">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <WifiOff className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Local Zero-Server Execution Proof
                  </h3>
                  <p className="text-xs text-slate-500">
                    Air-Gapped Client-Side Processing Guarantee
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowProofModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-slate-900 block mb-0.5">Air-Gapped Memory Buffer</strong>
                  Text analysis, regular expressions, Luhn checksums, Verhoeff checks, and token transformations execute entirely inside local browser memory.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-slate-900 block mb-0.5">Zero Network Telemetry</strong>
                  No telemetry, analytics, or remote API endpoints are contacted. Inspect the browser Network tab to verify 0 outgoing HTTP or WebSocket requests.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-slate-900 block mb-0.5">Deterministic In-Memory Vault</strong>
                  Reversible pseudonym mappings remain in a transient memory structure and can be exported as a local JSON key without transmitting secrets.
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowProofModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
