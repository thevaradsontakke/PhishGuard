import React, { useState } from 'react';
import { UrlAnalysisResult } from '../types';
import { AlertCircle, CheckCircle, ShieldCheck, ChevronDown, ChevronUp, Terminal, Lightbulb, FileText } from 'lucide-react';

interface ExplanationCardProps {
  result: UrlAnalysisResult;
}

export const ExplanationCard: React.FC<ExplanationCardProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'EXPLANATION' | 'SIGNALS' | 'TECHNICAL' | 'CHECKLIST'>('EXPLANATION');
  const [showRawFeatures, setShowRawFeatures] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      
      {/* Header Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-50/80 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('EXPLANATION')}
          className={`flex items-center space-x-2 px-5 py-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'EXPLANATION'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          <span>Plain-English Explanation</span>
        </button>

        <button
          onClick={() => setActiveTab('SIGNALS')}
          className={`flex items-center space-x-2 px-5 py-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'SIGNALS'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>Heuristics & ML Vector ({result.signals.filter(s => s.triggered).length} Triggered)</span>
        </button>

        <button
          onClick={() => setActiveTab('TECHNICAL')}
          className={`flex items-center space-x-2 px-5 py-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'TECHNICAL'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Technical URL Structure</span>
        </button>

        <button
          onClick={() => setActiveTab('CHECKLIST')}
          className={`flex items-center space-x-2 px-5 py-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'CHECKLIST'
              ? 'border-indigo-600 text-indigo-600 bg-white'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Safety Checklist</span>
        </button>
      </div>

      {/* Tab 1: Plain English Explanation */}
      {activeTab === 'EXPLANATION' && (
        <div className="p-6 space-y-6">
          
          {/* Main Headline */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600" />
              <span>{result.headlineSummary}</span>
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {result.plainEnglishExplanation}
            </p>

            {result.aiInsights && (
              <div className="mt-3 pt-3 border-t border-slate-200 text-xs text-indigo-800 flex items-start space-x-2 bg-indigo-50/50 p-2.5 rounded-lg">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>AI Threat Analysis:</strong> {result.aiInsights}</span>
              </div>
            )}
          </div>

          {/* Key Triggered Reasons */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Why This Link Was Flagged ({result.topReasons.length} Key Signals)
            </h4>

            {result.topReasons.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>No high-risk security triggers were tripped during inspection.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.topReasons.map((reason, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:border-slate-300 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-900 flex items-center space-x-2">
                        <span className="text-indigo-600 font-mono text-xs">#{idx + 1}</span>
                        <span>{reason.title}</span>
                      </span>

                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          reason.impact === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : reason.impact === 'WARNING'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {reason.impact}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-normal">{reason.reason}</p>

                    <div className="text-[11px] text-indigo-900 bg-indigo-50 p-2 rounded-lg border border-indigo-200 flex items-start space-x-1.5">
                      <span className="font-bold text-indigo-700">Advice:</span>
                      <span>{reason.suggestion}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab 2: Heuristic Signals & ML Features */}
      {activeTab === 'SIGNALS' && (
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900">
              Heuristic Feature Extraction Matrix
            </h4>
            <button
              onClick={() => setShowRawFeatures(!showRawFeatures)}
              className="text-xs text-indigo-600 hover:text-indigo-800 underline font-semibold"
            >
              {showRawFeatures ? 'Hide Raw Feature Vector' : 'View Raw ML Vector JSON'}
            </button>
          </div>

          {showRawFeatures && (
            <pre className="p-4 rounded-xl bg-slate-900 font-mono text-xs text-emerald-400 overflow-x-auto border border-slate-800">
              {JSON.stringify(result.mlFeatures, null, 2)}
            </pre>
          )}

          <div className="space-y-2">
            {result.signals.map(signal => (
              <div
                key={signal.id}
                className={`p-3.5 rounded-xl border flex items-start justify-between gap-4 transition-all ${
                  signal.triggered
                    ? 'bg-rose-50/80 border-rose-200 text-slate-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        signal.triggered ? 'bg-rose-600' : 'bg-slate-400'
                      }`}
                    />
                    <span className="font-bold text-xs text-slate-900">{signal.name}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                      {signal.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{signal.description}</p>
                  {signal.details && (
                    <p className="text-xs text-amber-800 font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block">
                      {signal.details}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      signal.triggered
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {signal.triggered ? `+${signal.scoreContribution} Pts` : 'Clean'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Technical Details */}
      {activeTab === 'TECHNICAL' && (
        <div className="p-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-900">
            Lexical & DNS Technical Breakdown
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Protocol / SSL</span>
              <p className="text-sm font-mono font-bold text-slate-900 flex items-center space-x-2">
                <span>{result.technical.scheme.toUpperCase()}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${result.technical.sslValid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                  {result.technical.sslValid ? 'Valid SSL' : 'No Encryption'}
                </span>
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Hostname</span>
              <p className="text-sm font-mono font-bold text-slate-900 truncate">{result.technical.hostname}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Main Domain</span>
              <p className="text-sm font-mono font-bold text-indigo-700 truncate">{result.technical.domain}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Subdomain</span>
              <p className="text-sm font-mono font-bold text-slate-900 truncate">{result.technical.subdomain || '(None)'}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Top Level Domain (TLD)</span>
              <p className="text-sm font-mono font-bold text-slate-900">.{result.technical.tld}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Domain Age</span>
              <p className="text-sm font-mono font-bold text-amber-700">
                {result.technical.domainAgeDays !== undefined ? `${result.technical.domainAgeDays} days old` : 'Unknown'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Path & Query String</span>
            <p className="text-xs font-mono text-slate-900 break-all bg-white p-2.5 rounded border border-slate-200">
              {result.technical.path}{result.technical.query || ''}
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Safety Checklist */}
      {activeTab === 'CHECKLIST' && (
        <div className="p-6 space-y-4">
          <h4 className="text-sm font-bold text-slate-900">
            Recommended Actionable Safety Rules
          </h4>

          <div className="space-y-2.5">
            {result.actionableAdvice.map((advice, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-3"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-300 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                  {idx + 1}
                </div>
                <p className="text-xs text-slate-800 leading-relaxed font-medium">{advice}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
