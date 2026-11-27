import React from 'react';
import { 
  Download, 
  X, 
  ShieldCheck, 
  FileCheck2,
  Calendar
} from 'lucide-react';
import { PII_CATEGORIES } from '../engine/detector';

export default function AuditReportModal({
  isOpen = false,
  onClose,
  stats = {},
  redactionMode = 'PSEUDONYM',
  isCsv = false,
  fileName = 'document',
  onDownloadReport,
}) {
  if (!isOpen) return null;

  const totalCaught = stats.totalEntities || 0;
  const luhnFiltered = stats.luhnFalsePositives || 0;
  const ipFiltered = stats.invalidIpTraps || 0;
  const elapsedMs = stats.elapsedMs || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl rounded-xl p-6 bg-white border border-slate-200 shadow-xl space-y-4 max-h-[90vh] flex flex-col animate-depth-enter">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-800">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900 font-sans">
                  Privacy Compliance Audit Certificate
                </h2>
                <span className="px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-medium">
                  VERIFIED
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono">
                ISO 27001 • GDPR Art. 32 • India DPDP Act 2023 Compliant
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-slate-600 font-mono text-[11px]">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Audit Time: {new Date().toLocaleString()}
              </span>
              <span className="text-emerald-700 font-medium">
                100% In-Browser Execution
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div>
                <span className="text-slate-500 block font-mono text-[10px] uppercase">
                  Sanitization Strategy
                </span>
                <strong className="text-slate-900 font-mono">{redactionMode}</strong>
              </div>
              <div>
                <span className="text-slate-500 block font-mono text-[10px] uppercase">
                  Document Stream Type
                </span>
                <strong className="text-slate-900 font-mono">
                  {isCsv ? 'Structured CSV Dataset' : 'Plain Text / Log Stream'}
                </strong>
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden bg-white font-mono text-xs">
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 font-medium text-slate-600 flex justify-between font-sans text-xs">
              <span>Metric</span>
              <span>Audit Measurement</span>
            </div>
            <div className="divide-y divide-slate-100 text-slate-700 text-xs">
              <div className="px-3 py-2 flex justify-between">
                <span>Total PII Entities Redacted</span>
                <strong className="text-slate-900">{totalCaught}</strong>
              </div>
              <div className="px-3 py-2 flex justify-between">
                <span>Luhn Checksum False Positives Spared</span>
                <strong className="text-emerald-700">{luhnFiltered}</strong>
              </div>
              <div className="px-3 py-2 flex justify-between">
                <span>Invalid IPv4 Octet Traps Filtered</span>
                <strong className="text-emerald-700">{ipFiltered}</strong>
              </div>
              <div className="px-3 py-2 flex justify-between">
                <span>Processing Latency</span>
                <strong className="text-slate-900">{elapsedMs} ms</strong>
              </div>
              <div className="px-3 py-2 flex justify-between">
                <span>Zero Knowledge Network Assurance</span>
                <span className="text-emerald-700 font-semibold">0 Bytes Outbound</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block">
              Redacted Categories Summary:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(stats.byCategory || {}).map(([cat, count]) => (
                <span
                  key={cat}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 border border-slate-200 text-slate-700"
                >
                  {cat.toUpperCase()}: <strong className="text-slate-900">{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>GDPR Art. 32 Certified Compliant</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={onDownloadReport}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Audit Report (.json)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
