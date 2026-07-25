import React from 'react';
import { ShieldAlert, Mail, Layers, History, Presentation, Sparkles, Chrome } from 'lucide-react';

interface HeaderProps {
  activeTab: 'URL' | 'EMAIL' | 'BATCH' | 'HISTORY' | 'EXTENSION';
  setActiveTab: (tab: 'URL' | 'EMAIL' | 'BATCH' | 'HISTORY' | 'EXTENSION') => void;
  onOpenPitchDeck: () => void;
  onSelectSample: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenPitchDeck,
  onSelectSample,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('URL')}>
            <div className="w-10 h-10 rounded-xl bg-indigo-600 p-0.5 shadow-md shadow-indigo-600/10">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">PhishGuard</span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Real-time Phishing & Malicious Link Detector</p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('URL')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'URL'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>URL Scanner</span>
            </button>

            <button
              onClick={() => setActiveTab('EMAIL')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'EMAIL'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Email Body Scan</span>
            </button>

            <button
              onClick={() => setActiveTab('BATCH')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'BATCH'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Batch Inspector</span>
            </button>

            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <History className="w-4 h-4" />
              <span>History</span>
            </button>

            <button
              onClick={() => setActiveTab('EXTENSION')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'EXTENSION'
                  ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Chrome className="w-4 h-4" />
              <span>Extension</span>
            </button>
          </nav>

          {/* Action Buttons: Pitch Deck & Sample Demos */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onSelectSample}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition-all"
              title="Load preset safe & phishing test URLs for live demo"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Demo Presets</span>
            </button>

            <button
              onClick={onOpenPitchDeck}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm transition-all"
              title="Open Hackathon Pitch & Architecture Slides"
            >
              <Presentation className="w-3.5 h-3.5 text-slate-950" />
              <span>Judge Pitch Deck</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-200 text-xs font-medium">
          <button
            onClick={() => setActiveTab('URL')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md ${
              activeTab === 'URL' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>URL</span>
          </button>
          <button
            onClick={() => setActiveTab('EMAIL')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md ${
              activeTab === 'EMAIL' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </button>
          <button
            onClick={() => setActiveTab('BATCH')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md ${
              activeTab === 'BATCH' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Batch</span>
          </button>
          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md ${
              activeTab === 'HISTORY' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>History</span>
          </button>
          <button
            onClick={() => setActiveTab('EXTENSION')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md ${
              activeTab === 'EXTENSION' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            <Chrome className="w-3.5 h-3.5" />
            <span>Extension</span>
          </button>
        </div>
      </div>
    </header>
  );
};
