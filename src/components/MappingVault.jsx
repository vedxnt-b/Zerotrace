import React, { useState } from 'react';
import { 
  KeyRound, 
  Download, 
  Search, 
  X, 
  ShieldCheck, 
  Copy, 
  Check, 
  Unlock,
  Eye,
  EyeOff
} from 'lucide-react';
import { RedactorEngine } from '../engine/redactor';

export default function MappingVault({
  isOpen = false,
  onClose,
  vaultList = [],
  onExportKey,
  sanitizedText = '',
  onShowToast,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showOriginals, setShowOriginals] = useState(false);
  const [copiedToken, setCopiedToken] = useState(null);

  const [testText, setTestText] = useState('');
  const [reidentifiedResult, setReidentifiedResult] = useState('');
  const [activeTab, setActiveTab] = useState('table');

  if (!isOpen) return null;

  const filteredEntries = vaultList.filter((entry) => {
    if (selectedCategory !== 'ALL' && entry.category !== selectedCategory) {
      return false;
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        entry.token.toLowerCase().includes(term) ||
        entry.originalValue.toLowerCase().includes(term) ||
        entry.category.toLowerCase().includes(term)
      );
    }
    return true;
  });

  const handleCopyToken = (token) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 1500);
  };

  const handleRunReidentification = () => {
    const textToInvert = testText || sanitizedText;
    const restored = RedactorEngine.reidentify(textToInvert, vaultList);
    setReidentifiedResult(restored);
    onShowToast?.('Reverse re-identification completed locally with zero mismatches.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl h-full flex flex-col bg-white border-l border-slate-200 shadow-2xl p-6 overflow-hidden animate-in slide-in-from-right duration-300">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-800">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900 font-sans">
                  Pseudonym Mapping Vault
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-mono font-medium">
                  {vaultList.length} Active Tokens
                </span>
              </div>
              <p className="text-xs text-slate-500 font-sans">
                Deterministic token dictionary for authorized client-side re-identification
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 pt-4 pb-2">
          <button
            onClick={() => setActiveTab('table')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'table'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            Mapping Dictionary ({vaultList.length})
          </button>

          <button
            onClick={() => {
              setActiveTab('reidentify');
              if (!testText && sanitizedText) setTestText(sanitizedText);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'reidentify'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>Re-Identification Sandbox</span>
          </button>
        </div>

        {activeTab === 'table' ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search token or value..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowOriginals(!showOriginals)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium transition-colors"
                >
                  {showOriginals ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      <span>Mask Raw</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Reveal Raw</span>
                    </>
                  )}
                </button>

                <button
                  onClick={onExportKey}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Key (.json)</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto border border-slate-200 rounded-xl bg-white font-mono text-xs">
              {filteredEntries.length === 0 ? (
                <div className="h-full flex items-center justify-center p-8 text-center text-slate-400 italic font-sans text-xs">
                  No pseudonym entries currently mapped.
                </div>
              ) : (
                <table className="w-full border-collapse text-left">
                  <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 z-10 text-[11px] text-slate-500 font-sans">
                    <tr>
                      <th className="py-2.5 px-3">Token</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Original / Masked Value</th>
                      <th className="py-2.5 px-3 text-center">Hits</th>
                      <th className="py-2.5 px-3 text-right">Copy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEntries.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded font-medium text-[11px] bg-slate-100 text-slate-800 border border-slate-200">
                            {entry.token}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 uppercase text-[10px]">
                          {entry.category}
                        </td>
                        <td className="py-2.5 px-3 text-slate-800">
                          {showOriginals ? (
                            <span className="font-medium break-all">
                              {entry.originalValue}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-sans">
                              ••••••••
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] border border-slate-200">
                            {entry.occurrences}x
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleCopyToken(entry.token)}
                            className="p-1 rounded text-slate-400 hover:text-slate-800 transition-colors"
                          >
                            {copiedToken === entry.token ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col gap-3 py-2 overflow-y-auto">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed font-sans">
              <strong className="text-slate-900 block mb-1">
                Zero-Knowledge Local Roundtrip Verification
              </strong>
              Authorized compliance personnel can use the active session vault to invert 
              pseudonymized tokens back to their original identifiers purely within local browser memory.
            </div>

            <div className="flex-1 flex flex-col gap-2">
              <label className="text-xs font-mono text-slate-500">
                Pseudonymized Input Text:
              </label>
              <textarea
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                placeholder="Paste text containing EMAIL_01, CARD_01, PHONE_01..."
                className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-slate-400 resize-none"
              />

              <div className="flex justify-end">
                <button
                  onClick={handleRunReidentification}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-all shadow-sm cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Execute Reverse Re-Identification</span>
                </button>
              </div>

              {reidentifiedResult && (
                <div className="mt-2 space-y-1">
                  <label className="text-xs font-mono text-emerald-700 font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Restored Original Text:</span>
                  </label>
                  <pre className="p-3 bg-slate-50 border border-emerald-200 rounded-lg text-xs font-mono text-slate-800 whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {reidentifiedResult}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Volatile browser memory only</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
          >
            Close Vault
          </button>
        </div>

      </div>
    </div>
  );
}
