import React, { useRef, useState, useCallback } from 'react';
import { 
  FileText, 
  ShieldAlert, 
  FileSpreadsheet, 
  Upload, 
  Sparkles,
  Check
} from 'lucide-react';
import { REDACTION_MODES } from '../engine/redactor';

export default function UnifiedToolbar({
  redactionMode,
  onChangeRedactionMode,
  genericMask,
  onToggleGenericMask,
  onLoadSampleIncident,
  onLoadSampleCsv,
  onLoadSampleRisky,
  onFileUpload,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef(null);
  const dropzoneRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onFileUpload(files);
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileUpload(files);
      e.target.value = '';
    }
  };

  const handleMouseMove = useCallback((e) => {
    if (!dropzoneRef.current) return;
    const rect = dropzoneRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    dropzoneRef.current.style.setProperty('--mouse-x', `${x}px`);
    dropzoneRef.current.style.setProperty('--mouse-y', `${y}px`);
    dropzoneRef.current.style.setProperty('--sheen-opacity', '1');
  }, []);

  return (
    <div className="toolbar-glass p-2.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs shadow-xs">
      
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mr-0.5">
          Policy:
        </span>

        <div className="inline-flex p-0.5 rounded-lg bg-slate-100/90 border border-slate-200">
          <button
            onClick={() => onChangeRedactionMode(REDACTION_MODES.FULL_TYPED)}
            className={`chip-interactive px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
              redactionMode === REDACTION_MODES.FULL_TYPED
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Full Redaction
          </button>
          <button
            onClick={() => onChangeRedactionMode(REDACTION_MODES.PARTIAL)}
            className={`chip-interactive px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
              redactionMode === REDACTION_MODES.PARTIAL
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Partial Mask
          </button>
          <button
            onClick={() => onChangeRedactionMode(REDACTION_MODES.PSEUDONYM)}
            className={`chip-interactive px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
              redactionMode === REDACTION_MODES.PSEUDONYM
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consistent Pseudonyms
          </button>
        </div>

        {redactionMode === REDACTION_MODES.FULL_TYPED && (
          <label className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={genericMask}
              onChange={(e) => onToggleGenericMask(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-slate-900 focus:ring-0 cursor-pointer"
            />
            <span className="font-mono">Generic [REDACTED]</span>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mr-0.5">
          1-Click Samples:
        </span>

        <button
          onClick={onLoadSampleIncident}
          className="chip-interactive flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer border border-slate-200/90 shadow-2xs"
          title="Load unstructured incident report with cards, PAN, Aadhaar and traps"
        >
          <FileText className="w-3.5 h-3.5 text-slate-600" />
          <span>Incident Log</span>
        </button>

        <button
          onClick={onLoadSampleCsv}
          className="chip-interactive flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer border border-slate-200/90 shadow-2xs"
          title="Load RFC 4180 customer dataset with table grid inspection"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
          <span>Support CSV</span>
        </button>

        <button
          onClick={onLoadSampleRisky}
          className="chip-interactive flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer border border-amber-200 shadow-2xs"
          title="Load sample message containing OTPs, credentials, and UPI handles"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
          <span>Risky Message</span>
        </button>
      </div>

      <div
        ref={dropzoneRef}
        onMouseMove={handleMouseMove}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragOver(false);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          if (dropzoneRef.current) {
            dropzoneRef.current.style.setProperty('--sheen-opacity', '0');
          }
        }}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          transform: isDragOver || isHovered ? 'translateY(-2px)' : 'translateY(0)',
          transition: 'all 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`perspective-800 transform-style-3d spotlight-card relative flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-dashed transition-all cursor-pointer text-xs select-none ${
          isDragOver
            ? 'border-blue-600 bg-blue-50/90 text-blue-900 shadow-md shadow-blue-500/10'
            : isHovered
            ? 'border-slate-400 bg-white text-slate-900 shadow-xs'
            : 'border-slate-300 bg-slate-50/70 text-slate-700'
        }`}
        title="Drop or browse files (.txt, .csv, .xlsx, .json, .xml, .docx, .pdf, .eml)"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept=".txt,.csv,.xlsx,.json,.xml,.docx,.pdf,.eml,text/plain,text/csv,application/json,application/xml"
          className="hidden"
        />

        {(isDragOver || isHovered) && (
          <div className="absolute -inset-1 rounded-xl bg-blue-500/10 border border-blue-400/25 animate-pulse-ring pointer-events-none" />
        )}

        <div
          style={{
            transform: isDragOver || isHovered ? 'translateZ(24px) scale(1.08)' : 'translateZ(0px) scale(1)',
            transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="flex items-center justify-center transform-style-3d relative z-10"
        >
          <Upload className={`w-3.5 h-3.5 shrink-0 ${isDragOver ? 'text-blue-700' : 'text-slate-500'}`} />
        </div>

        <span className="font-semibold text-slate-800 relative z-10">
          Drop Files or Browse
        </span>
        <span className="text-[10px] text-slate-400 font-mono hidden md:inline relative z-10">
          (.txt, .csv, .xlsx, .json, .docx, .pdf)
        </span>
      </div>

    </div>
  );
}
