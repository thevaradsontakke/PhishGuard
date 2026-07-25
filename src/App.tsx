import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UrlAnalyzer } from './components/UrlAnalyzer';
import { EmailAnalyzer } from './components/EmailAnalyzer';
import { BatchAnalyzer } from './components/BatchAnalyzer';
import { HistoryPanel } from './components/HistoryPanel';
import { ExtensionPanel } from './components/ExtensionPanel';
import { JudgePitchDeck } from './components/JudgePitchDeck';
import { UrlAnalysisResult, EmailAnalysisResult, HistoryItem, SampleBenchmark } from './types';
import { SAMPLE_BENCHMARKS } from './utils/sampleData';
import { ShieldCheck, Lock, ExternalLink, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'URL' | 'EMAIL' | 'BATCH' | 'HISTORY' | 'EXTENSION'>('URL');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isPitchDeckOpen, setIsPitchDeckOpen] = useState<boolean>(false);
  const [samples, setSamples] = useState<SampleBenchmark[]>(SAMPLE_BENCHMARKS);
  const [selectedHistoryResult, setSelectedHistoryResult] = useState<UrlAnalysisResult | EmailAnalysisResult | null>(null);

  useEffect(() => {
    // Fetch benchmarks from server API if available
    fetch('/api/sample-urls')
      .then(res => res.json())
      .then(data => {
        if (data.samples && Array.isArray(data.samples)) {
          setSamples(data.samples);
        }
      })
      .catch(() => {
        // Fallback to imported static samples
      });
  }, []);

  const handleAddUrlHistory = (result: UrlAnalysisResult) => {
    const newItem: HistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'URL',
      title: result.headlineSummary,
      target: result.url,
      timestamp: result.timestamp,
      verdict: result.verdict,
      riskScore: result.riskScore,
      result,
    };
    setHistory(prev => [newItem, ...prev.slice(0, 49)]); // Keep last 50
  };

  const handleAddEmailHistory = (result: EmailAnalysisResult) => {
    const newItem: HistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: 'EMAIL',
      title: result.plainLanguageSummary,
      target: result.rawText.slice(0, 60) + '...',
      timestamp: result.timestamp,
      verdict: result.overallVerdict,
      riskScore: result.maxRiskScore,
      result,
    };
    setHistory(prev => [newItem, ...prev.slice(0, 49)]);
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    if (item.type === 'URL') {
      setActiveTab('URL');
    } else {
      setActiveTab('EMAIL');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white antialiased">
      
      {/* Top Bar Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenPitchDeck={() => setIsPitchDeckOpen(true)}
        onSelectSample={() => {
          setActiveTab('URL');
        }}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'URL' && (
          <UrlAnalyzer onAddHistory={handleAddUrlHistory} samples={samples} />
        )}

        {activeTab === 'EMAIL' && (
          <EmailAnalyzer onAddEmailHistory={handleAddEmailHistory} samples={samples} />
        )}

        {activeTab === 'BATCH' && (
          <BatchAnalyzer onAddHistory={handleAddUrlHistory} />
        )}

        {activeTab === 'HISTORY' && (
          <HistoryPanel
            history={history}
            onClearHistory={() => setHistory([])}
            onSelectItem={handleSelectHistoryItem}
          />
        )}

        {activeTab === 'EXTENSION' && (
          <ExtensionPanel />
        )}
      </main>

      {/* Pitch Deck Slide Presentation Modal */}
      <JudgePitchDeck
        isOpen={isPitchDeckOpen}
        onClose={() => setIsPitchDeckOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          <span className="font-semibold text-slate-700">PhishGuard Detector</span>
          <span>• InnovaHack Chapter-1 Submission</span>
        </div>
        <p>
          Powered by Express Node.js, @google/genai (Gemini 3.6 Flash), Random Forest ML Heuristics, & Explainable AI.
        </p>
      </footer>

    </div>
  );
}
