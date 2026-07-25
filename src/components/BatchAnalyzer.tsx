import React, { useState } from 'react';
import { UrlAnalysisResult } from '../types';
import { Layers, ShieldAlert, RefreshCw, BarChart2, PieChart as PieChartIcon, Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';

interface BatchAnalyzerProps {
  onAddHistory: (item: UrlAnalysisResult) => void;
}

export const BatchAnalyzer: React.FC<BatchAnalyzerProps> = ({ onAddHistory }) => {
  const [batchInput, setBatchInput] = useState<string>(
    `http://paypal-security-update-verify.xyz/login.php
http://192.168.0.105/hdfcbank/online-verify.html
https://github.com/trending
http://bit.ly/3x8KzQ9`
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<UrlAnalysisResult[]>([]);

  const handleBatchScan = async () => {
    const urls = batchInput
      .split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0);

    if (urls.length === 0) return;

    setLoading(true);
    setResults([]);

    const batchRes: UrlAnalysisResult[] = [];

    for (const u of urls) {
      try {
        const response = await fetch('/api/analyze-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: u }),
        });

        if (response.ok) {
          const data: UrlAnalysisResult = await response.json();
          batchRes.push(data);
          onAddHistory(data);
        }
      } catch (err) {
        console.error('Batch item error:', err);
      }
    }

    setResults(batchRes);
    setLoading(false);
  };

  // Chart computations
  const getVerdictColor = (verdict: string) => {
    if (verdict === 'DANGEROUS') return '#E11D48'; // rose-600
    if (verdict === 'SUSPICIOUS') return '#D97706'; // amber-600
    return '#059669'; // emerald-600
  };

  const barChartData = results.map((res, index) => {
    let hostname = res.url;
    try {
      hostname = new URL(res.url).hostname || res.url;
    } catch {
      hostname = res.url;
    }
    return {
      id: index + 1,
      name: hostname.length > 20 ? hostname.slice(0, 18) + '...' : hostname,
      fullUrl: res.url,
      riskScore: res.riskScore,
      verdict: res.verdict,
      color: getVerdictColor(res.verdict),
    };
  });

  const dangerousCount = results.filter(r => r.verdict === 'DANGEROUS').length;
  const suspiciousCount = results.filter(r => r.verdict === 'SUSPICIOUS').length;
  const safeCount = results.filter(r => r.verdict === 'SAFE').length;
  const avgRiskScore = results.length > 0 ? Math.round(results.reduce((acc, r) => acc + r.riskScore, 0) / results.length) : 0;

  const pieChartData = [
    { name: 'Likely Safe', value: safeCount, color: '#059669' },
    { name: 'Suspicious', value: suspiciousCount, color: '#D97706' },
    { name: 'Dangerous', value: dangerousCount, color: '#E11D48' },
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Input Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
          <Layers className="w-3.5 h-3.5 text-indigo-600" />
          <span>Batch Multi-URL Inspector</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Scan Multiple URLs Simultaneously
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          Enter one URL per line to perform bulk heuristic and ML risk assessments. Ideal for reviewing list exports, security logs, or multi-link messages.
        </p>

        <textarea
          rows={6}
          value={batchInput}
          onChange={e => setBatchInput(e.target.value)}
          placeholder="http://link1.com&#10;http://link2.com"
          className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-4 text-xs font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 transition-all leading-relaxed"
        />

        <div className="flex justify-end">
          <button
            onClick={handleBatchScan}
            disabled={loading || !batchInput.trim()}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm transition-all flex items-center space-x-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-100" />
                <span>Processing Batch...</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>Run Batch Inspection</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      {results.length > 0 && (
        <div className="space-y-6">
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center space-x-3">
              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase">Average Risk</span>
                <p className="text-xl font-extrabold text-slate-900">{avgRiskScore} <span className="text-xs font-normal text-slate-500">/ 100</span></p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center space-x-3">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase">Dangerous</span>
                <p className="text-xl font-extrabold text-rose-600">{dangerousCount} <span className="text-xs font-normal text-slate-500">URLs</span></p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center space-x-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase">Suspicious</span>
                <p className="text-xl font-extrabold text-amber-600">{suspiciousCount} <span className="text-xs font-normal text-slate-500">URLs</span></p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center space-x-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                <PieChartIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase">Likely Safe</span>
                <p className="text-xl font-extrabold text-emerald-600">{safeCount} <span className="text-xs font-normal text-slate-500">URLs</span></p>
              </div>
            </div>
          </div>

          {/* Recharts Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Risk Score Bar Chart */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                    <BarChart2 className="w-4 h-4 text-indigo-600" />
                    <span>Risk Score Distribution by Target URL</span>
                  </h3>
                  <p className="text-xs text-slate-500">Visual threat index for each scanned web endpoint</p>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      interval={0}
                      angle={-20}
                      textAnchor="end"
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-3 rounded-xl text-xs space-y-1 shadow-lg border border-slate-800">
                              <p className="font-bold text-slate-200 font-mono break-all">{data.fullUrl}</p>
                              <div className="flex items-center space-x-2">
                                <span>Verdict: <strong style={{ color: data.color }}>{data.verdict}</strong></span>
                                <span>| Score: <strong className="text-white">{data.riskScore}/100</strong></span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="riskScore" radius={[6, 6, 0, 0]}>
                      {barChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verdict Distribution Pie Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <PieChartIcon className="w-4 h-4 text-indigo-600" />
                  <span>Threat Level Breakdown</span>
                </h3>
                <p className="text-xs text-slate-500">Proportion of security verdicts</p>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`pie-cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-lg border border-slate-800">
                              <span className="font-bold" style={{ color: data.color }}>{data.name}</span>: {data.value} URLs
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value, entry) => (
                        <span className="text-xs font-semibold text-slate-700">{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Batch Assessment Matrix ({results.length} URLs Processed)
          </h3>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">Target URL</th>
                  <th className="p-3">Verdict</th>
                  <th className="p-3">Risk Score</th>
                  <th className="p-3">ML Prob.</th>
                  <th className="p-3">Primary Trigger Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                {results.map((res, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 text-slate-900 font-semibold max-w-xs truncate">{res.url}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          res.verdict === 'DANGEROUS'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : res.verdict === 'SUSPICIOUS'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {res.verdict}
                      </span>
                    </td>
                    <td className="p-3 text-slate-900 font-bold">{res.riskScore}/100</td>
                    <td className="p-3 text-slate-700">{Math.round(res.mlProbability * 100)}%</td>
                    <td className="p-3 text-slate-700 font-sans max-w-sm truncate">
                      {res.headlineSummary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

