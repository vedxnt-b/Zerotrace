import React, { useState } from 'react';
import { 
  X, 
  Sliders, 
  Plus, 
  Trash2, 
  Check, 
  ShieldAlert, 
  Sparkles,
  EyeOff
} from 'lucide-react';
import { PII_CATEGORIES } from '../engine/detector';

export default function SettingsDrawer({
  isOpen = false,
  onClose,
  enabledCategories = {},
  onToggleCategory,
  customRules = [],
  onAddRule,
  onDeleteRule,
  onToggleRule,
  whitelist = [],
  onRemoveFromWhitelist,
  onClearWhitelist,
}) {
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState('keyword');
  const [newRulePattern, setNewRulePattern] = useState('');
  const [newRuleCaseSensitive, setNewRuleCaseSensitive] = useState(false);

  if (!isOpen) return null;

  const handleAddCustomRule = (e) => {
    e.preventDefault();
    if (!newRuleName.trim() || !newRulePattern.trim()) return;

    if (newRuleType === 'regex') {
      try {
        new RegExp(newRulePattern);
      } catch (err) {
        alert(`Invalid Regular Expression: ${err.message}`);
        return;
      }
    }

    onAddRule({
      id: `rule-${Date.now()}`,
      name: newRuleName.trim(),
      type: newRuleType,
      pattern: newRulePattern.trim(),
      caseSensitive: newRuleCaseSensitive,
      enabled: true,
    });

    setNewRuleName('');
    setNewRulePattern('');
  };

  const highSeverityCategories = Object.values(PII_CATEGORIES).filter(c => c.severity === 'high' && c.id !== 'custom');
  const mediumSeverityCategories = Object.values(PII_CATEGORIES).filter(c => c.severity === 'medium');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md h-full flex flex-col bg-white border-l border-slate-200 shadow-2xl p-6 overflow-hidden animate-in slide-in-from-right duration-300">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 font-sans">
                Settings & Detection Rules
              </h2>
              <p className="text-xs text-slate-500">
                Configure active detectors and custom privacy filters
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

        <div className="flex-1 overflow-y-auto space-y-6 pt-4 pr-1 text-xs">
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 uppercase tracking-wider font-mono text-[11px]">
                High-Sensitivity Detectors
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-semibold">
                High Priority
              </span>
            </div>

            <div className="space-y-1.5">
              {highSeverityCategories.map((cat) => {
                const isEnabled = enabledCategories[cat.id] !== false;
                return (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/70 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="space-y-0.5">
                      <span className="font-medium text-slate-900 block">
                        {cat.label}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Tag: [{cat.tag}]
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => onToggleCategory(cat.id)}
                      className="w-4 h-4 rounded text-slate-900 focus:ring-0 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 uppercase tracking-wider font-mono text-[11px]">
                Standard & Medium Detectors
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                Standard
              </span>
            </div>

            <div className="space-y-1.5">
              {mediumSeverityCategories.map((cat) => {
                const isEnabled = enabledCategories[cat.id] !== false;
                return (
                  <label
                    key={cat.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/70 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="space-y-0.5">
                      <span className="font-medium text-slate-900 block">
                        {cat.label}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Tag: [{cat.tag}]
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => onToggleCategory(cat.id)}
                      className="w-4 h-4 rounded text-slate-900 focus:ring-0 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 uppercase tracking-wider font-mono text-[11px]">
                Custom Keywords & Regex Rules
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {customRules.length} Defined
              </span>
            </div>

            <form onSubmit={handleAddCustomRule} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Rule Name (e.g. Project Codename)"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none"
                />

                <select
                  value={newRuleType}
                  onChange={(e) => setNewRuleType(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none"
                >
                  <option value="keyword">Keyword String</option>
                  <option value="regex">Regular Expression</option>
                </select>

                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 px-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newRuleCaseSensitive}
                    onChange={(e) => setNewRuleCaseSensitive(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-slate-900 focus:ring-0"
                  />
                  <span>Case Sensitive</span>
                </label>

                <input
                  type="text"
                  placeholder={newRuleType === 'regex' ? 'Regex (e.g. EMP-[0-9]{5})' : 'Exact keyword'}
                  value={newRulePattern}
                  onChange={(e) => setNewRulePattern(e.target.value)}
                  className="col-span-2 px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Rule</span>
                </button>
              </div>
            </form>

            <div className="space-y-1.5">
              {customRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-900 block">
                      {rule.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {rule.pattern} ({rule.type})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() => onToggleRule(rule.id)}
                      className="w-4 h-4 rounded text-slate-900 focus:ring-0 cursor-pointer"
                    />
                    <button
                      onClick={() => onDeleteRule(rule.id)}
                      className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {whitelist.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 uppercase tracking-wider font-mono text-[11px]">
                  Ignored Whitelist Spans ({whitelist.length})
                </span>
                <button
                  onClick={onClearWhitelist}
                  className="text-[11px] text-red-600 hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {whitelist.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 font-mono text-[11px]"
                  >
                    <span>{item}</span>
                    <button
                      onClick={() => onRemoveFromWhitelist(item)}
                      className="text-slate-400 hover:text-slate-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
          >
            Apply & Close
          </button>
        </div>

      </div>
    </div>
  );
}
