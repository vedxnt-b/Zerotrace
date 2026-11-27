import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  FilterX, 
  Clock, 
  X,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { PII_CATEGORIES } from '../engine/detector';

export default function RiskDashboard({
  stats = {},
  hasContent = false,
  falsePositives = [],
  enabledCategories = {},
  onToggleCategory = () => {},
}) {
  const [showFalsePositivesModal, setShowFalsePositivesModal] = useState(false);

  const totalEntities = stats.totalEntities || 0;
  const luhnTraps = stats.luhnFalsePositives || 0;
  const ipTraps = stats.invalidIpTraps || 0;
  const totalTraps = stats.totalFalsePositives || (luhnTraps + ipTraps);
  const elapsedMs = stats.elapsedMs !== undefined ? stats.elapsedMs : 0;

  const displayCategories = [
    { id: 'card', label: 'Credit Card', shortLabel: 'Credit Card', color: '#991B1B', bgLight: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
    { id: 'pan', label: 'PAN Card', shortLabel: 'PAN', color: '#991B1B', bgLight: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
    { id: 'aadhaar', label: 'Aadhaar (4-4-4)', shortLabel: 'Aadhaar', color: '#991B1B', bgLight: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
    { id: 'otp', label: 'OTP / Secrets', shortLabel: 'OTP / Secrets', color: '#991B1B', bgLight: '#FEF2F2', border: '#FECACA', text: '#991B1B', alsoToggle: 'password' },
    { id: 'email', label: 'Email Address', shortLabel: 'Email', color: '#92400E', bgLight: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
    { id: 'phone', label: 'Phone Number', shortLabel: 'Phone', color: '#92400E', bgLight: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
    { id: 'ip', label: 'IPv4 Address', shortLabel: 'IPv4', color: '#92400E', bgLight: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
    { id: 'financial', label: 'UPI / Links', shortLabel: 'UPI / Links', color: '#92400E', bgLight: '#FFFBEB', border: '#FDE68A', text: '#92400E', alsoToggle: 'suspicious_link' },
  ];

  return (
    <>
      <div className="toolbar-glass px-3.5 py-2.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 transform-style-3d hover:-translate-y-0.5 transition-transform duration-200">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Risk Status:
            </span>
            {!hasContent ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                <span>Ready to Scan</span>
              </span>
            ) : totalEntities > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 text-xs font-semibold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                <span>High Risk Detected</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-700 flex items-center gap-1 font-medium">
                  ZeroTrace Clean
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>ZeroTrace Clean • 0 PII</span>
              </span>
            )}
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-1.5 text-xs font-mono transform-style-3d hover:-translate-y-0.5 transition-transform duration-200">
            <span className="text-slate-400">Redacted:</span>
            <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
              {totalEntities}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <button
            onClick={() => setShowFalsePositivesModal(true)}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs transition-all bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer font-medium shadow-2xs hover:-translate-y-0.5 hover:shadow-xs transform-style-3d"
            title="Inspect safely filtered non-Luhn and non-Verhoeff trap numbers"
          >
            <FilterX className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-slate-900">{totalTraps}</span>
            <span className="hidden sm:inline text-slate-600">Traps Spared (Luhn / Verhoeff)</span>
            <span className="text-[10px] text-blue-600 underline ml-0.5">Inspect</span>
          </button>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hidden sm:flex">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{elapsedMs}ms</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 xl:pt-0 border-t xl:border-t-0 border-slate-100">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
            Detectors:
          </span>

          {displayCategories.map((cat) => {
            const isEnabled = enabledCategories[cat.id] !== false;
            const count = (stats.byCategory?.[cat.id] || 0) + (cat.alsoToggle ? (stats.byCategory?.[cat.alsoToggle] || 0) : 0);

            const handleToggle = () => {
              onToggleCategory(cat.id);
              if (cat.alsoToggle) {
                onToggleCategory(cat.alsoToggle);
              }
            };

            return (
              <button
                key={cat.id}
                onClick={handleToggle}
                className={`chip-interactive flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                  isEnabled
                    ? 'shadow-2xs'
                    : 'opacity-40 bg-slate-50 border-slate-200 text-slate-400 line-through'
                }`}
                style={{
                  backgroundColor: isEnabled ? cat.bgLight : undefined,
                  borderColor: isEnabled ? cat.border : undefined,
                  color: isEnabled ? cat.text : undefined,
                }}
                title={`Click to ${isEnabled ? 'disable' : 'enable'} ${cat.label} detection`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isEnabled ? cat.color : '#94A3B8' }}
                />
                <span>{cat.shortLabel}</span>
                {count > 0 && isEnabled && (
                  <span className="font-mono font-bold text-[10px] opacity-90">
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {showFalsePositivesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-xl p-5 bg-white border border-slate-200 shadow-xl space-y-4 animate-depth-enter">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <FilterX className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Filtered False Positives Log
                  </h3>
                  <p className="text-xs text-slate-500">
                    Luhn Mod-10 Checksum & IPv4 Octet Strict Verification
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFalsePositivesModal(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              ZeroTrace validates candidates with algorithmic checksums. The following items matched superficial regex patterns but were safely ignored and preserved intact:
            </p>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
              {falsePositives.length === 0 ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs font-sans">
                  No false-positive candidate traps triggered in this document.
                </div>
              ) : (
                falsePositives.map((fp, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 break-all">
                        {fp.text}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {fp.reason}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-sans">
                      Preserved unredacted • Algorithmic integrity guaranteed
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowFalsePositivesModal(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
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
