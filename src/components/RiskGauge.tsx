import React from 'react';
import { Verdict } from '../types';
import { ShieldCheck, ShieldAlert, AlertTriangle, Cpu } from 'lucide-react';

interface RiskGaugeProps {
  score: number; // 0 to 100
  verdict: Verdict;
  mlProbability: number;
  confidence: number;
  analyzedByAi?: boolean;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  score,
  verdict,
  mlProbability,
  confidence,
  analyzedByAi,
}) => {
  // SVG Gauge Math
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  // We use 240 degrees arc for gauge
  const strokeDashoffset = circumference - (score / 100) * (circumference * 0.75);

  let theme = {
    stroke: '#10B981', // emerald-500
    text: 'text-emerald-700',
    bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    title: 'Likely Safe',
    description: 'No major phishing vectors or structural threats detected.',
    icon: ShieldCheck,
  };

  if (verdict === 'DANGEROUS') {
    theme = {
      stroke: '#E11D48', // rose-600
      text: 'text-rose-700',
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      title: 'High Phishing Threat',
      description: 'Extremely dangerous link exhibiting malicious indicators.',
      icon: ShieldAlert,
    };
  } else if (verdict === 'SUSPICIOUS') {
    theme = {
      stroke: '#D97706', // amber-600
      text: 'text-amber-700',
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      title: 'Suspicious Anomalies',
      description: 'Contains unusual parameters or unverified attributes.',
      icon: AlertTriangle,
    };
  }

  const VerdictIcon = theme.icon;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-900 shadow-sm relative overflow-hidden">
      {/* Background glow gradient */}
      <div
        className="absolute -right-12 -top-12 w-48 h-48 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ backgroundColor: theme.stroke }}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        
        {/* Gauge Visual */}
        <div className="relative flex items-center justify-center">
          <svg className="w-44 h-44 transform -rotate-225">
            {/* Background circle track */}
            <circle
              cx="88"
              cy="88"
              r={radius}
              stroke="#E2E8F0"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
              strokeLinecap="round"
            />
            {/* Value progress circle */}
            <circle
              cx="88"
              cy="88"
              r={radius}
              stroke={theme.stroke}
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Center text in Gauge */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-2">
            <span className="text-4xl font-extrabold tracking-tight text-slate-900">{score}</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Risk Score / 100
            </span>
          </div>
        </div>

        {/* Verdict & Details Breakdown */}
        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className={`inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border text-xs font-bold shadow-xs ${theme.bg}`}>
            <VerdictIcon className="w-4 h-4" style={{ color: theme.stroke }} />
            <span className="uppercase tracking-wide">{verdict}</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">{theme.title}</h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-lg">{theme.description}</p>

          <div className="pt-3 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500 border-t border-slate-200">
            <div className="flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-indigo-600" />
              <span>ML Phishing Probability: <strong className="text-slate-900 font-mono">{Math.round(mlProbability * 100)}%</strong></span>
            </div>

            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Model Confidence: <strong className="text-slate-900 font-mono">{confidence}%</strong></span>
            </div>

            {analyzedByAi && (
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold text-[11px]">
                Gemini AI Explainability Active
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
