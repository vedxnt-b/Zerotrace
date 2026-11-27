import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';

import Header from './components/Header';
import LandingPage from './components/LandingPage';
import UnifiedToolbar from './components/UnifiedToolbar';
import MessageSafetyGuard from './components/MessageSafetyGuard';
import DiffViewer from './components/DiffViewer';
import CsvTablePreview from './components/CsvTablePreview';
import RiskDashboard from './components/RiskDashboard';
import SettingsDrawer from './components/SettingsDrawer';
import MappingVault from './components/MappingVault';
import AuditReportModal from './components/AuditReportModal';
import Toast from './components/Toast';

import { detectPII, PII_CATEGORIES } from './engine/detector';
import { RedactorEngine, REDACTION_MODES } from './engine/redactor';
import { SAMPLE_NOISY_TEXT, SAMPLE_CSV_DATA, SAMPLE_JSON_DATA, SAMPLE_RISKY_MESSAGE } from './engine/sampleData';
import { sanitizeCSVDocument } from './engine/csvParser';
import { extractTextFromFile } from './utils/fileExtractor';

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileExtension, setFileExtension] = useState('txt');
  const [isCsv, setIsCsv] = useState(false);
  const [viewMode, setViewMode] = useState('diff');
  const [activeWorkspaceMode, setActiveWorkspaceMode] = useState('document');

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);

  const [redactionMode, setRedactionMode] = useState(REDACTION_MODES.FULL_TYPED);
  const [genericMask, setGenericMask] = useState(false);

  const [whitelist, setWhitelist] = useState([]);

  const [enabledCategories, setEnabledCategories] = useState(() => {
    const initial = {};
    Object.values(PII_CATEGORIES).forEach((cat) => {
      initial[cat.id] = cat.defaultEnabled;
    });
    return initial;
  });

  const [customRules, setCustomRules] = useState([
    {
      id: 'default-custom-1',
      name: 'Project Codename',
      type: 'keyword',
      pattern: 'Project-Titan-Confidential',
      caseSensitive: false,
      enabled: true,
    }
  ]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  const [toasts, setToasts] = useState([]);
  const redactorEngineRef = useRef(new RedactorEngine());

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const hasContent = rawInput.trim().length > 0;

  const detectionResult = useMemo(() => {
    if (!hasContent) {
      return { entities: [], falsePositives: [], stats: {} };
    }
    return detectPII(rawInput, enabledCategories, customRules, whitelist);
  }, [rawInput, hasContent, enabledCategories, customRules, whitelist]);

  const sanitizationResult = useMemo(() => {
    if (!hasContent) {
      return {
        sanitizedText: '',
        originalSegments: [],
        sanitizedSegments: [],
        vaultList: [],
        totalRedacted: 0,
      };
    }

    const engine = redactorEngineRef.current;
    if (isCsv) {
      const csvResult = sanitizeCSVDocument(rawInput, {
        enabledCategories,
        customRules,
        mode: redactionMode,
        genericMask,
        redactorEngine: engine,
      });

      const textResult = engine.sanitize(
        rawInput,
        detectionResult.entities,
        redactionMode,
        genericMask
      );

      return {
        ...textResult,
        csvData: csvResult,
      };
    } else {
      return engine.sanitize(
        rawInput,
        detectionResult.entities,
        redactionMode,
        genericMask
      );
    }
  }, [
    rawInput,
    hasContent,
    detectionResult.entities,
    redactionMode,
    genericMask,
    isCsv,
    enabledCategories,
    customRules,
  ]);

  const handleToggleCategory = (catId) => {
    setEnabledCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleWhitelistSpan = (spanText) => {
    if (!spanText) return;
    const clean = spanText.trim();
    if (!whitelist.includes(clean)) {
      setWhitelist((prev) => [...prev, clean]);
      showToast(`Whitelisted "${clean}" from redaction.`, 'info');
    }
  };

  const handleRemoveFromWhitelist = (spanText) => {
    setWhitelist((prev) => prev.filter((item) => item !== spanText));
  };

  const handleClearWhitelist = () => {
    setWhitelist([]);
    showToast('Cleared all whitelisted terms.', 'info');
  };

  const handleLaunchFromLanding = (mode = 'document') => {
    setCurrentView('workspace');
    setActiveWorkspaceMode(mode);
  };

  const handleLoadSampleText = () => {
    setRawInput(SAMPLE_NOISY_TEXT);
    setFileName('incident_investigation_report.txt');
    setFileExtension('txt');
    setIsCsv(false);
    setViewMode('diff');
    setActiveWorkspaceMode('document');
    showToast('Loaded incident report demo sample.', 'success');
  };

  const handleLoadSampleCsv = () => {
    setRawInput(SAMPLE_CSV_DATA);
    setFileName('customer_records.csv');
    setFileExtension('csv');
    setIsCsv(true);
    setViewMode('table');
    setActiveWorkspaceMode('document');
    showToast('Loaded customer CSV demo sample.', 'success');
  };

  const handleLoadSampleJson = () => {
    setRawInput(SAMPLE_JSON_DATA);
    setFileName('server_auth_payload.json');
    setFileExtension('json');
    setIsCsv(false);
    setViewMode('diff');
    setActiveWorkspaceMode('document');
    showToast('Loaded API JSON demo sample.', 'success');
  };

  const handleLoadSampleRiskyMessage = () => {
    setRawInput(SAMPLE_RISKY_MESSAGE);
    setFileName('internal_team_dispatch.txt');
    setFileExtension('txt');
    setIsCsv(false);
    setViewMode('diff');
    setActiveWorkspaceMode('message_guard');
    showToast('Loaded multi-risk sample message.', 'success');
  };

  const handleClearInput = () => {
    setRawInput('');
    setFileName('');
    setFileExtension('txt');
    setIsCsv(false);
    showToast('Cleared input workspace.', 'info');
  };

  const handleFileUpload = async (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const filesArray = Array.from(fileList);
    const extractedList = [];

    for (const file of filesArray) {
      try {
        const result = await extractTextFromFile(file);
        extractedList.push(result);
      } catch {
        showToast(`Failed to parse ${file.name} locally.`, 'error');
      }
    }

    if (extractedList.length > 0) {
      setUploadedFiles(extractedList);
      setActiveFileIndex(0);
      const activeFile = extractedList[0];
      setRawInput(activeFile.text);
      setFileName(activeFile.fileName);
      setFileExtension(activeFile.extension || 'txt');
      setIsCsv(activeFile.isCsv);
      if (activeFile.isCsv) {
        setViewMode('table');
      } else {
        setViewMode('diff');
      }
      showToast(`Loaded ${extractedList.length} file(s) locally via FileReader.`, 'success');
    }
  };

  const handleSelectBatchFile = (index) => {
    const selected = uploadedFiles[index];
    if (selected) {
      setActiveFileIndex(index);
      setRawInput(selected.text);
      setFileName(selected.fileName);
      setFileExtension(selected.extension || 'txt');
      setIsCsv(selected.isCsv);
      if (selected.isCsv) setViewMode('table');
      else setViewMode('diff');
    }
  };

  const handleNewInput = () => {
    setRawInput('');
    setFileName('');
    setFileExtension('txt');
    setIsCsv(false);
    setUploadedFiles([]);
    redactorEngineRef.current.reset();
    showToast('Workspace reset to clean initial state.', 'info');
  };

  const handleCopyText = useCallback((textToCopy, isShortcut = false) => {
    if (!textToCopy) {
      showToast('No text available to copy.', 'info');
      return;
    }
    navigator.clipboard.writeText(textToCopy);
    showToast(
      isShortcut ? 'Sanitized output copied! [Ctrl+Shift+C]' : 'Sanitized output copied!',
      'success'
    );
  }, []);

  const handleCopySanitized = useCallback((isShortcut = false) => {
    const textToCopy = isCsv && sanitizationResult.csvData
      ? sanitizationResult.csvData.sanitizedCsv
      : sanitizationResult.sanitizedText;
    handleCopyText(textToCopy, isShortcut);
  }, [isCsv, sanitizationResult, handleCopyText]);

  const handleDownloadSanitized = useCallback((isShortcut = false) => {
    const textToExport = isCsv && sanitizationResult.csvData
      ? sanitizationResult.csvData.sanitizedCsv
      : sanitizationResult.sanitizedText;

    if (!textToExport) {
      showToast('No sanitized content available to download.', 'info');
      return;
    }

    const currentExt = (isCsv ? 'csv' : (fileExtension || 'txt')).replace(/^\./, '').trim();
    const cleanBaseName = (fileName || 'document').replace(/\.[^/.]+$/, '').trim() || 'document';
    const outputFileName = `${cleanBaseName}_sanitized.${currentExt}`;

    const mimeType = isCsv ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;';
    const blob = new Blob([textToExport], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = outputFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(
      isShortcut ? `Downloaded ${outputFileName} [Ctrl+Shift+D]` : `Downloaded ${outputFileName}`,
      'success'
    );
  }, [isCsv, sanitizationResult, fileName, fileExtension]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isModifier = (e.ctrlKey || e.metaKey) && e.shiftKey;
      if (!isModifier) return;

      const key = e.key?.toUpperCase();
      if (key === 'C') {
        e.preventDefault();
        handleCopySanitized(true);
      } else if (key === 'D') {
        e.preventDefault();
        handleDownloadSanitized(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCopySanitized, handleDownloadSanitized]);

  const handleDownloadAuditReport = () => {
    const auditData = {
      product: 'ZeroTrace Enterprise Privacy Engine v2.0',
      complianceAssurance: '100% Client-Side Local Execution • 0 Outbound Network Requests',
      timestamp: new Date().toISOString(),
      sourceFileName: fileName || 'direct_input_stream',
      fileType: isCsv ? 'CSV' : fileExtension.toUpperCase(),
      activePolicy: redactionMode,
      metrics: {
        totalEntitiesRedacted: detectionResult.stats.totalEntities || 0,
        luhnFalsePositivesSpared: detectionResult.stats.luhnFalsePositives || 0,
        invalidIpv4OctetsSpared: detectionResult.stats.invalidIpTraps || 0,
        latencyMs: detectionResult.stats.elapsedMs || 0,
      },
      categoryBreakdown: detectionResult.stats.byCategory || {},
      customRulesCount: customRules.filter((r) => r.enabled).length,
    };

    const blob = new Blob([JSON.stringify(auditData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zerotrace_audit_certificate_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Downloaded audit certificate JSON.', 'success');
  };

  const handleExportMappingKey = () => {
    const vaultList = sanitizationResult.vaultList || [];
    if (vaultList.length === 0) {
      showToast('No active pseudonym entries in vault to export.', 'info');
      return;
    }

    const payload = {
      vaultVersion: '2.0',
      exportedAt: new Date().toISOString(),
      associatedFile: fileName || 'direct_input',
      totalEntries: vaultList.length,
      mappings: vaultList.map((entry) => ({
        token: entry.token,
        category: entry.category,
        originalValue: entry.originalValue,
        occurrences: entry.occurrences,
        firstDetected: entry.firstDetected,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zerotrace_mapping_key_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Exported ${vaultList.length} reversible pseudonym keys.`, 'success');
  };

  if (currentView === 'landing') {
    return (
      <>
        <LandingPage onLaunchApp={handleLaunchFromLanding} />
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans selection:bg-slate-200">
      
      <Header
        onNewInput={handleNewInput}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenVault={() => setIsVaultOpen(true)}
        vaultCount={sanitizationResult.vaultList?.length || 0}
        onOpenAudit={() => setIsAuditOpen(true)}
        hasContent={hasContent}
        onBackToLanding={() => setCurrentView('landing')}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-4 space-y-3.5">
        
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <button
              onClick={() => setActiveWorkspaceMode('document')}
              className={`chip-interactive px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                activeWorkspaceMode === 'document'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Document & File Sanitizer
            </button>
            <button
              onClick={() => setActiveWorkspaceMode('message_guard')}
              className={`chip-interactive px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                activeWorkspaceMode === 'message_guard'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Message Safety Guard
            </button>
          </div>

          {uploadedFiles.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-md py-1">
              <span className="text-[11px] font-mono text-slate-400 shrink-0">Batch:</span>
              {uploadedFiles.map((f, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectBatchFile(idx)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors shrink-0 cursor-pointer ${
                    activeFileIndex === idx
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  {f.fileName}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sticky top-14 z-30 transition-all duration-200">
          <UnifiedToolbar
            redactionMode={redactionMode}
            onChangeRedactionMode={setRedactionMode}
            genericMask={genericMask}
            onToggleGenericMask={setGenericMask}
            onLoadSampleIncident={handleLoadSampleText}
            onLoadSampleCsv={handleLoadSampleCsv}
            onLoadSampleRisky={handleLoadSampleRiskyMessage}
            onFileUpload={handleFileUpload}
          />
        </div>

        <div key={activeWorkspaceMode} className="animate-depth-enter space-y-3.5">
          {activeWorkspaceMode === 'message_guard' ? (
            <MessageSafetyGuard
              rawInput={rawInput}
              onChangeRawInput={setRawInput}
              onClearInput={handleClearInput}
              detectionResult={detectionResult}
              sanitizationResult={sanitizationResult}
              redactionMode={redactionMode}
              onChangeRedactionMode={setRedactionMode}
              onCopyText={handleCopyText}
              showToast={showToast}
            />
          ) : (
            <>
              <RiskDashboard
                stats={detectionResult.stats}
                hasContent={hasContent}
                falsePositives={detectionResult.falsePositives}
                enabledCategories={enabledCategories}
                onToggleCategory={handleToggleCategory}
              />

              {isCsv && viewMode === 'table' && sanitizationResult.csvData ? (
                <CsvTablePreview
                  originalGrid={sanitizationResult.csvData.originalGrid}
                  sanitizedGrid={sanitizationResult.csvData.sanitizedGrid}
                  modifiedCellCoords={sanitizationResult.csvData.modifiedCellCoords}
                  onDownloadCsv={handleDownloadSanitized}
                  onCopyCsv={handleCopySanitized}
                  redactionMode={redactionMode}
                />
              ) : (
                <DiffViewer
                  rawInput={rawInput}
                  onChangeRawInput={setRawInput}
                  onClearInput={handleClearInput}
                  originalSegments={sanitizationResult.originalSegments}
                  sanitizedSegments={sanitizationResult.sanitizedSegments}
                  sanitizedText={sanitizationResult.sanitizedText}
                  onCopySanitized={handleCopySanitized}
                  onDownloadSanitized={handleDownloadSanitized}
                  onDownloadAuditReport={handleDownloadAuditReport}
                  isCsv={isCsv}
                  viewMode={viewMode}
                  onToggleViewMode={setViewMode}
                  extension={isCsv ? 'csv' : fileExtension}
                  onWhitelist={handleWhitelistSpan}
                />
              )}
            </>
          )}
        </div>

      </main>

      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        enabledCategories={enabledCategories}
        onToggleCategory={handleToggleCategory}
        customRules={customRules}
        onAddRule={(r) => setCustomRules((prev) => [...prev, r])}
        onDeleteRule={(id) => setCustomRules((prev) => prev.filter((r) => r.id !== id))}
        onToggleRule={(id) => setCustomRules((prev) => prev.map((r) => r.id === id ? { ...r, enabled: !r.enabled } : r))}
        whitelist={whitelist}
        onRemoveFromWhitelist={handleRemoveFromWhitelist}
        onClearWhitelist={handleClearWhitelist}
      />

      <MappingVault
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        vaultList={sanitizationResult.vaultList || []}
        onExportKey={handleExportMappingKey}
        sanitizedText={sanitizationResult.sanitizedText}
        onShowToast={showToast}
      />

      <AuditReportModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        stats={detectionResult.stats}
        redactionMode={redactionMode}
        isCsv={isCsv}
        fileName={fileName}
        onDownloadReport={handleDownloadAuditReport}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <footer className="border-t border-slate-200 py-3.5 px-6 text-center text-xs text-slate-500 font-mono bg-white">
        ZeroTrace • Local In-Memory Privacy Engine • 100% Client-Side • 0 Bytes Sent
      </footer>

    </div>
  );
}
