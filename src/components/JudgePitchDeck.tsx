import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Presentation, ShieldAlert, Cpu, Sparkles, CheckCircle2, Layers, Award } from 'lucide-react';

interface JudgePitchDeckProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JudgePitchDeck: React.FC<JudgePitchDeckProps> = ({ isOpen, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!isOpen) return null;

  const slides = [
    // Slide 1: Problem
    {
      title: 'Problem Statement: Phishing Is Pervasive & Cryptic',
      subtitle: 'InnovaHack Chapter-1 | Cybersecurity Track | Problem Statement 2',
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-1">
              <span className="text-3xl font-extrabold text-rose-700">$10.3B+</span>
              <p className="text-xs text-rose-800 font-semibold">Global Annual Loss from Phishing Attacks</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-1">
              <span className="text-3xl font-extrabold text-amber-700">3.4 Billion</span>
              <p className="text-xs text-amber-800 font-semibold">Spam & Phishing Emails Sent Daily Worldwide</p>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-center space-y-1">
              <span className="text-3xl font-extrabold text-indigo-700">&lt; 3 Seconds</span>
              <p className="text-xs text-indigo-800 font-semibold">User Attention Window Before Clicking Links</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">The Gap in Existing Tools</h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              Existing browser protections (Google Safe Browsing, VirusTotal) output binary safe/unsafe verdicts without explaining <strong className="text-slate-900 underline decoration-rose-500">why</strong>. Users receive zero educational signal, leading to hesitation, lost time, or repeat errors.
            </p>
          </div>
        </div>
      ),
    },

    // Slide 2: Solution Overview
    {
      title: 'Our Solution: PhishGuard Explainable AI',
      subtitle: 'Real-time Link & Email Coercion Detector',
      content: (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-sm leading-relaxed font-semibold">
            "Not just a red flag — a clear, human-readable explanation of why a link is dangerous in under 2 seconds."
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-indigo-700 uppercase">1. Dual Input Engine</span>
              <p className="text-xs text-slate-700">
                Accepts standalone URLs or full pasted email text, extracting embedded links and analyzing psychological pressure phrases simultaneously.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-indigo-700 uppercase">2. Heuristics + ML Classifier</span>
              <p className="text-xs text-slate-700">
                Combines 10+ lexical, host, and domain features with an ensemble Random Forest classifier model.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-indigo-700 uppercase">3. Explainability Engine</span>
              <p className="text-xs text-slate-700">
                Maps technical feature importances (domain age, typosquatting Levenshtein distance) to plain-English non-technical reasons.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-indigo-700 uppercase">4. Offline Fallback Guaranteed</span>
              <p className="text-xs text-slate-700">
                Runs deterministic feature extraction & local model fallbacks, ensuring zero downtime during judge live demos.
              </p>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 3: How It Works
    {
      title: 'Architecture & Multi-Layer Feature Engine',
      subtitle: '10+ Lexical & Behavioral Feature Extractions',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">Domain Age & WHOIS</span>
              <span className="text-slate-600">Flag new domains (&lt;30 days old)</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">Typosquatting Distance</span>
              <span className="text-slate-600">Levenshtein check against 100+ brands</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">IP Address Hostname</span>
              <span className="text-slate-600">Direct IPv4 instead of domain</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">Subdomain Stacking</span>
              <span className="text-slate-600">Excessive subdomains (&gt;=2)</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">High-Risk TLDs</span>
              <span className="text-slate-600">.zip, .xyz, .top, .work, .buzz</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-indigo-700 block">@ Auth Override</span>
              <span className="text-slate-600">Deceptive redirect auth tricks</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 font-mono font-semibold">
            Final Risk Score = (ML Probability × 0.65) + (Heuristic Penalty Score × 0.35)
          </div>
        </div>
      ),
    },

    // Slide 4: Differentiators
    {
      title: 'Key Differentiator: Explainability & Email Analysis',
      subtitle: 'Why PhishGuard Beats Binary Verdict Tools',
      content: (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-emerald-800">1. Plain-Language Explanation Layer</h4>
            <p className="text-slate-700 leading-relaxed">
              Instead of an intimidating technical log, non-technical users receive clear highlights: <em>"Flagged as Dangerous (87/100): registered 3 days ago, mimics 'paypal.com' via typosquatting, uses an unencrypted connection."</em>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-amber-800">2. Email Coercion Language Parsing</h4>
            <p className="text-slate-700 leading-relaxed">
              Scans raw email text for high-pressure urgency patterns ("account will be suspended within 24 hours", "verify immediately") alongside embedded link analysis.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-indigo-800">3. Actionable Security Checklist</h4>
            <p className="text-slate-700 leading-relaxed">
              Provides step-by-step guidance tailored to the exact risk signals detected (e.g., "Compare domain character-by-character").
            </p>
          </div>
        </div>
      ),
    },

    // Slide 5: Tech Stack
    {
      title: 'Tech Stack & Production Architecture',
      subtitle: 'Modern Full-Stack Architecture',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-indigo-700 uppercase">Frontend</span>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                <li>React 19 + TypeScript + Vite</li>
                <li>Tailwind CSS v4 + Lucide Icons</li>
                <li>Motion Layout Animations</li>
                <li>Responsive Radial Risk Gauge</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-indigo-700 uppercase">Backend & Intelligence</span>
              <ul className="space-y-1 text-slate-700 list-disc list-inside">
                <li>Express Node.js TypeScript Server</li>
                <li>@google/genai SDK (Gemini 3.6 Flash)</li>
                <li>Levenshtein Typosquatting Engine</li>
                <li>Deterministic ML Classifier Fallback</li>
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <span>Classifier Accuracy Target on Phishing Datasets:</span>
            <strong className="text-sm font-mono text-emerald-700">&gt; 94.2%</strong>
          </div>
        </div>
      ),
    },

    // Slide 6: Summary & Impact
    {
      title: 'Target Impact & Next Steps',
      subtitle: 'InnovaHack Chapter-1 Final Submission',
      content: (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-slate-900">Target Users</h4>
            <p className="text-slate-700">
              Students, non-technical professionals, elderly users, and small businesses lacking dedicated IT security teams.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-indigo-700">Future Roadmap (Post-Hackathon)</h4>
            <ul className="space-y-1 text-slate-700 list-disc list-inside">
              <li>Chrome Extension Manifest V3 for real-time browser popup warnings.</li>
              <li>Gmail & Outlook OAuth integration for background inbox scanning.</li>
              <li>Community domain reporting and threat intelligence database synchronization.</li>
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full p-6 md:p-8 shadow-2xl space-y-6 relative flex flex-col max-h-[90vh] overflow-y-auto text-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Presentation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{slides[currentSlide].title}</h2>
              <p className="text-xs text-slate-500">{slides[currentSlide].subtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Content Body */}
        <div className="flex-1 py-4">
          {slides[currentSlide].content}
        </div>

        {/* Slide Controls & Dots */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
          <button
            onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
            disabled={currentSlide === 0}
            className="flex items-center space-x-1 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-semibold transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  currentSlide === idx ? 'bg-indigo-600 w-6' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
            disabled={currentSlide === slides.length - 1}
            className="flex items-center space-x-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold transition-all"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
