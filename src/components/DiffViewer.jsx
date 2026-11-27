import React, { useRef, useState } from 'react';
import { 
  Copy, 
  Download, 
  Check, 
  Edit3, 
  Eye, 
  FileSpreadsheet, 
  FileText, 
  FileCheck,
  Clipboard, 
  Trash2,
  ShieldCheck,
  Shield,
  EyeOff,
  X,
  Lock,
  ArrowRight,
  Layers,
  Sparkles
} from 'lucide-react';
import { PII_CATEGORIES } from '../engine/detector';

export default function DiffViewer({
  rawInput = '',
  onChangeRawInput,
  onClearInput,
  originalSegments = [],
  sanitizedSegments = [],
  sanitizedText = '',
  onCopySanitized,
  onDownloadSanitized,
  onDownloadAuditReport,
  isCsv = false,
  viewMode = 'diff',
  onToggleViewMode,
  extension = 'txt',
  onWhitelist,
}) {
  const [copied, setCopied] = useState(false);
  const [isEditingRaw, setIsEditingRaw] = useState(true);
  const [inspectPopEntity, setInspectPopEntity] = useState(null);

  const leftScrollRef = useRef(null);
  const rightScrollRef = useRef(null);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);

  const handleLeftScroll = () => {
    if (isSyncingLeft.current) {
      isSyncingLeft.current = false;
      return;
    }
    if (leftScrollRef.current && rightScrollRef.current) {
      isSyncingRight.current = true;
      const percentage =
        leftScrollRef.current.scrollTop /
        (leftScrollRef.current.scrollHeight - leftScrollRef.current.clientHeight || 1);
      rightScrollRef.current.scrollTop =
        percentage * (rightScrollRef.current.scrollHeight - rightScrollRef.current.clientHeight);
    }
  };

  const handleRightScroll = () => {
    if (isSyncingRight.current) {
      isSyncingRight.current = false;
      return;
    }
    if (leftScrollRef.current && rightScrollRef.current) {
      isSyncingLeft.current = true;
      const percentage =
        rightScrollRef.current.scrollTop /
        (rightScrollRef.current.scrollHeight - rightScrollRef.current.clientHeight || 1);
      leftScrollRef.current.scrollTop =
        percentage * (leftScrollRef.current.scrollHeight - leftScrollRef.current.clientHeight);
    }
  };

  const handleCopy = () => {
    if (!sanitizedText) return;
    onCopySanitized();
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

  const rawLines = rawInput ? rawInput.split('\n').length : 0;
  const wordCount = rawInput ? rawInput.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = rawInput.length;

  const cleanExtension = (extension || 'txt').replace(/^\./, '').trim();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
        <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
          <span>{rawLines} lines</span>
          <span className="text-slate-300">•</span>
          <span>{wordCount} words</span>
          <span className="text-slate-300">•</span>
          <span>{charCount} characters</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
            <span>Shortcuts:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px]">
              Ctrl+Shift+C
            </kbd>
            <span>copy</span>
            <span className="text-slate-300">•</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px]">
              Ctrl+Shift+D
            </kbd>
            <span>download</span>
          </div>

          {isCsv && (
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200">
              <button
                onClick={() => onToggleViewMode('diff')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all cursor-pointer ${
                  viewMode === 'diff'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Side-by-Side</span>
              </button>
              <button
                onClick={() => onToggleViewMode('table')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="w-3 h-3" />
                <span>Table Grid</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        <div className="daylight-card flex flex-col h-[calc(100vh-250px)] min-h-[480px] overflow-hidden">
          <div className="h-11 flex items-center justify-between px-4 bg-slate-50/90 border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 font-mono">
                Original Input
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePaste}
                className="flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 transition-colors cursor-pointer shadow-xs"
                title="Paste text from clipboard"
              >
                <Clipboard className="w-3 h-3 text-slate-500" />
                <span>Paste</span>
              </button>

              {rawInput && (
                <button
                  onClick={onClearInput}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-red-50 hover:text-red-700 border border-slate-200 text-xs text-slate-600 transition-colors cursor-pointer shadow-xs"
                  title="Clear current input"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}

              <div className="inline-flex p-0.5 rounded-md bg-slate-200/70 text-xs">
                <button
                  onClick={() => setIsEditingRaw(true)}
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs transition-all cursor-pointer ${
                    isEditingRaw
                      ? 'bg-white text-slate-900 font-medium shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setIsEditingRaw(false)}
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs transition-all cursor-pointer ${
                    !isEditingRaw
                      ? 'bg-white text-slate-900 font-medium shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden bg-white flex flex-col">
            {isEditingRaw ? (
              <textarea
                value={rawInput}
                onChange={(e) => onChangeRawInput(e.target.value)}
                placeholder="Paste text, a message, logs, emails, code, or customer notes here to sanitize locally..."
                className="w-full h-full p-4 bg-transparent text-slate-900 resize-none focus:outline-none code-pane selection:bg-slate-200 placeholder:text-slate-400"
                spellCheck="false"
              />
            ) : (
              <div
                ref={leftScrollRef}
                onScroll={handleLeftScroll}
                className="w-full h-full p-4 overflow-y-auto whitespace-pre-wrap code-pane text-slate-900 select-text"
              >
                {originalSegments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 font-sans text-xs space-y-2">
                    <p className="italic">No input provided to inspect.</p>
                    <p className="text-[11px] text-slate-400">Type or paste text in the editor, or click 1-Click Samples above.</p>
                  </div>
                ) : (
                  originalSegments.map((seg, idx) => {
                    if (seg.type === 'text') {
                      return <span key={idx}>{seg.text}</span>;
                    }

                    const categoryKey = seg.entity?.category?.toUpperCase();
                    const catConfig = PII_CATEGORIES[categoryKey] || {
                      color: '#991B1B',
                      bgLight: '#FEF2F2',
                      border: '#FECACA',
                      text: '#991B1B',
                    };

                    return (
                      <span
                        key={idx}
                        onClick={() => setInspectPopEntity(seg.entity)}
                        className="group relative inline-block rounded px-1.5 py-0 mx-0.5 font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: catConfig.bgLight,
                          border: `1px solid ${catConfig.border}`,
                          color: catConfig.text,
                        }}
                        title="Click to view details or whitelist"
                      >
                        {seg.text}
                      </span>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="h-8 px-4 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0">
            <span>Air-gapped local memory buffer</span>
            <span>{charCount} chars</span>
          </div>
        </div>

        <div className="daylight-card flex flex-col h-[calc(100vh-250px)] min-h-[480px] overflow-hidden">
          <div className="h-11 flex flex-wrap items-center justify-between px-4 bg-slate-50/90 border-b border-slate-200 shrink-0 gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 font-mono">
                Sanitized Output
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {onDownloadAuditReport && (
                <button
                  onClick={onDownloadAuditReport}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 shadow-xs cursor-pointer"
                  title="Export local compliance audit certificate JSON"
                >
                  <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>Audit JSON</span>
                </button>
              )}

              <button
                onClick={handleCopy}
                disabled={!sanitizedText}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 shadow-xs cursor-pointer disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Output</span>
                  </>
                )}
              </button>

              <button
                onClick={onDownloadSanitized}
                disabled={!sanitizedText}
                className="btn-primary flex items-center gap-1.5 px-3 py-1 text-xs cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sanitized (.{cleanExtension})</span>
              </button>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden bg-white flex flex-col">
            {sanitizedSegments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50/40 relative overflow-hidden">
                
                <div className="max-w-md w-full daylight-card p-5 border border-slate-200/90 shadow-md space-y-4 text-left relative z-10 bg-white">
                  
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="perspective-800 transform-style-3d w-10 h-10 relative flex items-center justify-center">
                        <div 
                          className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/80 border border-emerald-300 flex items-center justify-center shadow-md animate-iso-prism transform-style-3d"
                        >
                          <ShieldCheck 
                            className="w-5 h-5 text-emerald-700 transform-style-3d" 
                            style={{ transform: 'translateZ(14px)' }}
                          />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider font-mono">
                          Awaiting Input Stream
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Real-time zero-knowledge local redaction active.
                        </p>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-semibold">
                      Live Engine
                    </span>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                      Transformation Preview:
                    </span>
                    
                    <div className="space-y-2 font-mono text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200/90 shadow-2xs">
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="line-through text-red-600/80">4532 0150 1234 5671</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0 mx-2" />
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold text-[11px] shadow-2xs">
                          [REDACTED_CARD]
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="line-through text-red-600/80">alex.turner@quantumtech.io</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0 mx-2" />
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold text-[11px] shadow-2xs">
                          EMAIL_01
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="line-through text-red-600/80">2345 6789 0124</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0 mx-2" />
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold text-[11px] shadow-2xs">
                          •••• •••• 0124
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Status: Awaiting Input</span>
                    <span>SHA-256: Local In-Memory Buffer</span>
                  </div>
                </div>

              </div>
            ) : (
              <div
                ref={rightScrollRef}
                onScroll={handleRightScroll}
                className="w-full h-full p-4 overflow-y-auto whitespace-pre-wrap code-pane text-slate-900 select-text"
              >
                {sanitizedSegments.map((seg, idx) => {
                  if (seg.type === 'text') {
                    return <span key={idx}>{seg.text}</span>;
                  }

                  return (
                    <span
                      key={idx}
                      className="inline-block rounded px-1.5 py-0 mx-0.5 font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      {seg.text}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="h-8 px-4 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0">
            <span>Zero-server privacy assurance</span>
            <span className="text-emerald-700 font-medium">100% Client-Side • 0 Bytes Sent</span>
          </div>
        </div>

      </div>

      {inspectPopEntity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl p-4 bg-white border border-slate-200 shadow-xl space-y-3">
            <div className="flex items-start justify-between pb-2 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                  Detected Entity Inspector
                </span>
                <h4 className="text-sm font-semibold text-slate-900">
                  {inspectPopEntity.category.toUpperCase()}
                </h4>
              </div>
              <button
                onClick={() => setInspectPopEntity(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div>
                <span className="text-slate-400 block text-[11px]">Matched Value:</span>
                <span className="font-mono text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 block mt-0.5 break-all">
                  {inspectPopEntity.text}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Validation Status:</span>
                <span className="font-medium text-slate-800">
                  {inspectPopEntity.validationStatus}
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <button
                onClick={() => {
                  onWhitelist(inspectPopEntity.text);
                  setInspectPopEntity(null);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                <span>Whitelist / Ignore</span>
              </button>

              <button
                onClick={() => setInspectPopEntity(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
