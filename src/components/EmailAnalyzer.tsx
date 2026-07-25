import React, { useState } from 'react';
import { EmailAnalysisResult, SampleBenchmark } from '../types';
import { Mail, AlertTriangle, ShieldAlert, Sparkles, RefreshCw, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { RiskGauge } from './RiskGauge';
import { ExplanationCard } from './ExplanationCard';

interface EmailAnalyzerProps {
  onAddEmailHistory: (item: EmailAnalysisResult) => void;
  samples: SampleBenchmark[];
}

export const EmailAnalyzer: React.FC<EmailAnalyzerProps> = ({ onAddEmailHistory, samples }) => {
  const [emailText, setEmailText] = useState<string>(
    `URGENT NOTICE: Your Chase Bank Online Access Has Been Suspended!

Dear Customer,
We detected unusual login attempts on your account from an unknown IP address. For your security, your online access will be permanently deactivated within 24 hours unless you verify your identity immediately.

Click here to restore access now:
http://chasebank-account-restore-portal.top/verify-identity?token=847291

Failure to act immediately will result in a permanent lock on your funds.
Security Team, Chase Online Banking`
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedUrlIdx, setSelectedUrlIdx] = useState<number>(0);

  const handleScanEmail = async (overrideText?: string) => {
    const textToScan = overrideText || emailText;
    if (!textToScan.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/analyze-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailText: textToScan }),
      });

      if (!response.ok) {
        throw new Error(`Server error: HTTP ${response.status}`);
      }

      const data: EmailAnalysisResult = await response.json();
      setResult(data);
      onAddEmailHistory(data);
    } catch (err: any) {
      console.error('Email scan error:', err);
      setErrorMsg(err?.message || 'Failed to analyze email text');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSample = (sample: SampleBenchmark) => {
    setEmailText(sample.urlOrText);
    handleScanEmail(sample.urlOrText);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Input Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
          <Mail className="w-3.5 h-3.5 text-indigo-600" />
          <span>Email Body & Phishing Coercion Scanner</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Analyze Email Text for Phishing & Urgency Traps
        </h1>

        {/* Text Area */}
        <div className="space-y-3 pt-2">
          <textarea
            rows={7}
            value={emailText}
            onChange={e => setEmailText(e.target.value)}
            placeholder="Paste raw email body or text message here..."
            className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-sm text-slate-900 placeholder-slate-400 font-sans focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Sample Phishing Emails:</span>
              {samples.filter(s => s.type === 'EMAIL').map(sample => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectSample(sample)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-all"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleScanEmail()}
              disabled={loading || !emailText.trim()}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-100" />
                  <span>Scanning Email...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Scan Email Content</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-6">
          
          {/* Email Verdict Gauge */}
          <RiskGauge
            score={result.maxRiskScore}
            verdict={result.overallVerdict}
            mlProbability={result.maxRiskScore / 100}
            confidence={92}
            analyzedByAi={true}
          />

          {/* Email Summary Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Summary & Coercion */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>Email Psychological Pressure Flags ({result.urgencyFlags.length})</span>
              </h3>

              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                {result.plainLanguageSummary}
              </p>

              <div className="space-y-2">
                {result.urgencyFlags.length === 0 ? (
                  <div className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded-lg border border-emerald-200 flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>No aggressive panic triggers or coercive urgency terms detected.</span>
                  </div>
                ) : (
                  result.urgencyFlags.map((flag, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-rose-700 font-mono font-bold">"{flag.phrase}"</span>
                        <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                          {flag.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{flag.explanation}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-slate-200 text-xs text-indigo-900">
                <strong>Recommended Action:</strong> {result.recommendedAction}
              </div>
            </div>

            {/* Extracted URLs List */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-indigo-600" />
                <span>Extracted Embedded Links ({result.extractedUrls.length})</span>
              </h3>

              {result.urlResults.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No embedded URLs were found inside this email body.</p>
              ) : (
                <div className="space-y-3">
                  {result.urlResults.map((uRes, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedUrlIdx(idx)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedUrlIdx === idx
                          ? 'bg-indigo-50/80 border-indigo-500 shadow-sm'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-slate-900 truncate max-w-[200px]">
                          {uRes.url}
                        </span>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            uRes.verdict === 'DANGEROUS'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : uRes.verdict === 'SUSPICIOUS'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {uRes.verdict} ({uRes.riskScore}/100)
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-1 line-clamp-1">{uRes.headlineSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Deep inspection card for selected URL */}
          {result.urlResults[selectedUrlIdx] && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                Detailed Inspection for Selected Email Link #{selectedUrlIdx + 1}
              </h3>
              <ExplanationCard result={result.urlResults[selectedUrlIdx]} />
            </div>
          )}

        </div>
      )}

    </div>
  );
};
