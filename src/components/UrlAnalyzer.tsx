import React, { useState } from 'react';
import { UrlAnalysisResult, SampleBenchmark } from '../types';
import { RiskGauge } from './RiskGauge';
import { ExplanationCard } from './ExplanationCard';
import { ShieldAlert, Search, RefreshCw, Copy, Check, FileDown, ExternalLink } from 'lucide-react';

interface UrlAnalyzerProps {
  onAddHistory: (item: UrlAnalysisResult) => void;
  samples: SampleBenchmark[];
}

export const UrlAnalyzer: React.FC<UrlAnalyzerProps> = ({ onAddHistory, samples }) => {
  const [urlInput, setUrlInput] = useState<string>('http://paypal-security-update-verify.xyz/login.php?acc=98213');
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleScan = async (targetUrl?: string) => {
    const urlToScan = targetUrl || urlInput;
    if (!urlToScan.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setLoadingStep('Extracting lexical & host heuristic signals...');

    try {
      setTimeout(() => setLoadingStep('Running Random Forest ML Classifier model...'), 400);
      setTimeout(() => setLoadingStep('Generating plain-English AI explainability...'), 900);

      const response = await fetch('/api/analyze-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToScan }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data: UrlAnalysisResult = await response.json();
      setResult(data);
      onAddHistory(data);
    } catch (err: any) {
      console.error('Scan error:', err);
      setErrorMsg(err?.message || 'Failed to analyze URL');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (sample: SampleBenchmark) => {
    setUrlInput(sample.urlOrText);
    handleScan(sample.urlOrText);
  };

  const handleCopyReport = () => {
    if (!result) return;
    const summaryText = `[PhishGuard Assessment Report]
URL: ${result.url}
Verdict: ${result.verdict} (Risk Score: ${result.riskScore}/100)
ML Probability: ${Math.round(result.mlProbability * 100)}%
Headline: ${result.headlineSummary}
Explanation: ${result.plainEnglishExplanation}
Top Signals: ${result.topReasons.map(r => r.title).join(', ')}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Input Box Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Inspect Any Suspicious Link
          </h1>

          {/* Search Bar */}
          <form
            onSubmit={e => {
              e.preventDefault();
              handleScan();
            }}
            className="flex flex-col sm:flex-row gap-3 pt-2"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder="https://example.com/verify-account"
                className="w-full bg-slate-50 border border-slate-300 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !urlInput.trim()}
              className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center space-x-2 shrink-0"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-100" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Analyze URL</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Chips */}
          <div className="pt-3 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Try 1-Click Benchmark Demo Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {samples.filter(s => s.type === 'URL').map(sample => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectPreset(sample)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 ${
                    sample.verdict === 'DANGEROUS'
                      ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                      : sample.verdict === 'SUSPICIOUS'
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{sample.label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Loading Progress Bar */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-3 shadow-sm">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-800">{loadingStep}</p>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden max-w-md mx-auto border border-slate-200">
            <div className="bg-indigo-600 h-full w-2/3 animate-pulse rounded-full" />
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <strong>Analysis Failure:</strong> {errorMsg}
        </div>
      )}

      {/* Results View */}
      {result && !loading && (
        <div className="space-y-6">
          
          {/* Action Header bar */}
          <div className="flex items-center justify-between bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow-sm">
            <div className="flex items-center space-x-2 text-xs text-slate-700 truncate">
              <span className="font-bold text-slate-500 uppercase">Target:</span>
              <span className="font-mono text-indigo-700 font-semibold truncate max-w-xs sm:max-w-md">{result.url}</span>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={handleCopyReport}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                <span>{copied ? 'Copied Report' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>

          {/* Risk Gauge */}
          <RiskGauge
            score={result.riskScore}
            verdict={result.verdict}
            mlProbability={result.mlProbability}
            confidence={result.confidence}
            analyzedByAi={result.analyzedByAi}
          />

          {/* Explanation Card */}
          <ExplanationCard result={result} />

        </div>
      )}

    </div>
  );
};
