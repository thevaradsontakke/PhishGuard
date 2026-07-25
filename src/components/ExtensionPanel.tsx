import React, { useState } from 'react';
import JSZip from 'jszip';
import { Download, Copy, Check, Chrome, Puzzle, ShieldCheck, Terminal, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';

export const ExtensionPanel: React.FC = () => {
  const [activeCodeFile, setActiveCodeFile] = useState<'manifest' | 'popupHtml' | 'popupJs' | 'backgroundJs' | 'contentJs'>('manifest');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [simulatedUrl, setSimulatedUrl] = useState<string>('http://192.168.1.1/paypal-login-secure.php');
  const [simulatedResult, setSimulatedResult] = useState<{ score: number; verdict: string; summary: string } | null>({
    score: 88,
    verdict: 'DANGEROUS',
    summary: 'High threat risk: Uses raw IPv4 address and financial login keyword deception.'
  });

  const filesContent = {
    manifest: `{
  "manifest_version": 3,
  "name": "PhishGuard - Suspicious Link & Phishing Detector",
  "version": "1.0.0",
  "description": "Real-time AI & Heuristic suspicious link detection, webpage link auditing, and phishing protection.",
  "permissions": [
    "activeTab",
    "scripting",
    "storage",
    "contextMenus"
  ],
  "host_permissions": [
    "<all_urls>"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_title": "Inspect Link with PhishGuard"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}`,
    popupHtml: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>PhishGuard Inspector</title>
  <style>
    body { width: 380px; font-family: system-ui; padding: 16px; background: #f8fafc; color: #0f172a; }
    .card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; margin-bottom: 12px; }
    .btn { background: #4f46e5; color: white; border: none; padding: 8px 12px; border-radius: 8px; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h3>PhishGuard Extension</h3>
    <input id="urlInput" type="text" placeholder="Paste suspicious link..." />
    <button class="btn" id="scanBtn">Scan Link</button>
  </div>
  <script src="popup.js"></script>
</body>
</html>`,
    popupJs: `// PhishGuard Extension Popup
const API_BASE = (typeof window !== 'undefined' && window.location.origin)
  ? window.location.origin
  : 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url) {
    document.getElementById('urlInput').value = tab.url;
    await analyzeUrl(tab.url);
  }
});

async function analyzeUrl(url) {
  try {
    const res = await fetch(\`\${API_BASE}/api/analyze-url\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    if (!res.ok) throw new Error(\`Server returned \${res.status}\`);
    const data = await res.json();
    console.log('Risk Score:', data.riskScore, 'Verdict:', data.verdict);
  } catch (err) {
    console.warn('API connection failed, using local heuristic fallback:', err.message);
    // Local heuristic engine fallback
    const fallback = performLocalScan(url);
    console.log('Fallback Risk Score:', fallback.riskScore, 'Verdict:', fallback.verdict);
  }
}`,
    backgroundJs: `// PhishGuard Service Worker
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'phishguard_scan',
    title: 'Inspect Link with PhishGuard',
    contexts: ['link']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'phishguard_scan' && info.linkUrl) {
    chrome.tabs.sendMessage(tab.id, { action: 'SHOW_INSPECT_RESULT', url: info.linkUrl });
  }
});`,
    contentJs: `// PhishGuard Content Script - In-Page Link Auditor
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'HIGHLIGHT_PAGE_LINKS') {
    const links = document.querySelectorAll('a[href]');
    links.forEach(a => {
      if (/^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$/.test(a.hostname)) {
        a.style.border = '2px dashed #e11d48';
        a.style.backgroundColor = '#ffe4e6';
      }
    });
    sendResponse({ count: links.length });
  }
});`
  };

  const handleCopyCode = (fileKey: keyof typeof filesContent) => {
    navigator.clipboard.writeText(filesContent[fileKey]);
    setCopiedFile(fileKey);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      zip.file('manifest.json', filesContent.manifest);
      zip.file('popup.html', filesContent.popupHtml);
      zip.file('popup.js', filesContent.popupJs);
      zip.file('background.js', filesContent.backgroundJs);
      zip.file('content.js', filesContent.contentJs);
      zip.file('README.md', `# PhishGuard Extension\n\nLoad unpacked folder in chrome://extensions in Developer mode.`);

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'phishguard-chrome-extension.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate extension ZIP', err);
    } finally {
      setIsZipping(false);
    }
  };

  const handleSimulateScan = () => {
    let score = 0;
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(simulatedUrl)) score += 45;
    if (simulatedUrl.startsWith('http:')) score += 20;
    if (simulatedUrl.includes('paypal') || simulatedUrl.includes('login') || simulatedUrl.includes('bank')) score += 35;

    const verdict = score >= 65 ? 'DANGEROUS' : score >= 30 ? 'SUSPICIOUS' : 'SAFE';
    setSimulatedResult({
      score,
      verdict,
      summary: verdict === 'DANGEROUS' ? 'High threat risk: Uses unencrypted HTTP or raw IP hostname with phishing brand keywords.' : verdict === 'SUSPICIOUS' ? 'Unusual indicators detected.' : 'Low risk profile.'
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
              <Chrome className="w-3.5 h-3.5 text-indigo-600" />
              <span>Manifest V3 Browser Extension</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              PhishGuard Chrome Extension
            </h1>
            <p className="text-xs md:text-sm text-slate-600 max-w-2xl">
              Integrate PhishGuard directly into your web browser to scan active tabs in 1 click, highlight dangerous links in real-time, and inspect suspicious URLs via the right-click context menu.
            </p>
          </div>

          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isZipping ? 'Generating Package...' : 'Download Extension (.zip)'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Live Simulator + Installation Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Extension Simulator Preview */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Puzzle className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Live Extension Popup Simulator</h3>
          </div>

          {/* Extension Mock Container */}
          <div className="mx-auto max-w-sm bg-slate-50 border border-slate-300 rounded-2xl p-4 shadow-inner space-y-3">
            
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">PG</div>
                <span className="font-bold text-xs text-slate-900">PhishGuard Extension</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">ACTIVE</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Current Tab URL</label>
              <input
                type="text"
                value={simulatedUrl}
                onChange={e => setSimulatedUrl(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-indigo-600"
              />
              <button
                onClick={handleSimulateScan}
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all"
              >
                Inspect Link
              </button>
            </div>

            {simulatedResult && (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 text-center">
                <div className="text-2xl font-extrabold" style={{ color: simulatedResult.verdict === 'DANGEROUS' ? '#e11d48' : '#059669' }}>
                  {simulatedResult.score} <span className="text-xs text-slate-400 font-normal">/ 100</span>
                </div>
                <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                  simulatedResult.verdict === 'DANGEROUS' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {simulatedResult.verdict}
                </span>
                <p className="text-[11px] text-slate-600 text-left leading-tight">
                  {simulatedResult.summary}
                </p>
              </div>
            )}

            <div className="flex space-x-2 pt-1">
              <button className="flex-1 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[10px] font-bold rounded-lg transition-all">
                Highlight Page Links
              </button>
            </div>
          </div>
        </div>

        {/* Right: Step-by-Step Installation Cards */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Terminal className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">How to Load in Chrome / Edge / Brave</h3>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900">Download & Extract Package</h4>
                <p className="text-xs text-slate-600">Click <strong>Download Extension (.zip)</strong> above or extract the files into a local folder on your computer.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900">Open Extension Developer Mode</h4>
                <p className="text-xs text-slate-600">Open Chrome and navigate to <code className="bg-slate-200 px-1.5 py-0.5 rounded text-[11px] text-indigo-900 font-mono">chrome://extensions</code>. Toggle <strong>Developer mode</strong> in the top-right corner.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900">Load Unpacked Extension</h4>
                <p className="text-xs text-slate-600">Click the <strong>Load unpacked</strong> button and select the extracted extension directory containing <code className="bg-slate-200 px-1.5 py-0.5 rounded text-[11px] text-indigo-900 font-mono">manifest.json</code>.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Code Inspector Tabs */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Extension Source Code Inspector</h3>
          </div>

          {/* Tab Selector */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['manifest', 'popupHtml', 'popupJs', 'backgroundJs', 'contentJs'] as const).map(file => (
              <button
                key={file}
                onClick={() => setActiveCodeFile(file)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeCodeFile === file
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {file === 'manifest' ? 'manifest.json' : file === 'popupHtml' ? 'popup.html' : file === 'popupJs' ? 'popup.js' : file === 'backgroundJs' ? 'background.js' : 'content.js'}
              </button>
            ))}
          </div>
        </div>

        {/* Code Content & Copy Button */}
        <div className="relative">
          <button
            onClick={() => handleCopyCode(activeCodeFile)}
            className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow"
          >
            {copiedFile === activeCodeFile ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy File Code</span>
              </>
            )}
          </button>

          <pre className="bg-slate-900 text-slate-100 p-4 rounded-2xl text-xs font-mono overflow-x-auto max-h-96 leading-relaxed">
            {filesContent[activeCodeFile]}
          </pre>
        </div>
      </div>

    </div>
  );
};
