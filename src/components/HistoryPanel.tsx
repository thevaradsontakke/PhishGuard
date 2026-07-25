import React, { useState } from 'react';
import { HistoryItem } from '../types';
import { History, Search, Trash2, Download, ShieldAlert, FileText, ChevronRight } from 'lucide-react';

interface HistoryPanelProps {
  history: HistoryItem[];
  onClearHistory: () => void;
  onSelectItem: (item: HistoryItem) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onClearHistory,
  onSelectItem,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerdict, setFilterVerdict] = useState<string>('ALL');

  const filteredHistory = history.filter(item => {
    const matchesSearch =
      item.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVerdict =
      filterVerdict === 'ALL' || item.verdict === filterVerdict;

    return matchesSearch && matchesVerdict;
  });

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `phishguard_audit_log_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
              <History className="w-3.5 h-3.5 text-indigo-600" />
              <span>Inspection History & Audit Trail</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Recent Security Checks ({history.length})</h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportJson}
              disabled={history.length === 0}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-semibold border border-slate-200 transition-all flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Log (JSON)</span>
            </button>

            <button
              onClick={onClearHistory}
              disabled={history.length === 0}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-800 text-xs font-semibold border border-rose-200 transition-all flex items-center space-x-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Filter by domain or keyword..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600"
            />
          </div>

          <select
            value={filterVerdict}
            onChange={e => setFilterVerdict(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-indigo-600"
          >
            <option value="ALL">All Verdicts</option>
            <option value="DANGEROUS">Dangerous Only</option>
            <option value="SUSPICIOUS">Suspicious Only</option>
            <option value="SAFE">Safe Only</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl text-slate-500 text-sm space-y-2 shadow-sm">
            <p>No audit log records match your current filter criteria.</p>
          </div>
        ) : (
          filteredHistory.map(item => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow cursor-pointer transition-all flex items-center justify-between gap-4 group"
            >
              <div className="space-y-1 truncate">
                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.verdict === 'DANGEROUS'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : item.verdict === 'SUSPICIOUS'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.verdict} ({item.riskScore}/100)
                  </span>

                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    {item.type} Check
                  </span>

                  <span className="text-[10px] text-slate-500">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h4>

                <p className="text-xs font-mono text-slate-600 truncate max-w-xl">{item.target}</p>
              </div>

              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          ))
        )}
      </div>

    </div>
  );
};
