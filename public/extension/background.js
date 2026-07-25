// PhishGuard Background Service Worker (Manifest V3)

const API_BASE = 'http://localhost:3000';

// Initialize context menu item on extension installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'phishguard_scan_link',
    title: 'Inspect Link with PhishGuard',
    contexts: ['link']
  });
});

// Context menu item click handler
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'phishguard_scan_link' && info.linkUrl) {
    const targetUrl = info.linkUrl;

    try {
      const response = await fetch(`${API_BASE}/api/analyze-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl })
      });

      let result;
      if (response.ok) {
        result = await response.json();
      } else {
        result = localQuickScan(targetUrl);
      }

      // Execute content script notification on tab
      if (tab && tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'SHOW_INSPECT_RESULT',
          data: result
        });
      }
    } catch (e) {
      const fallback = localQuickScan(targetUrl);
      if (tab && tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'SHOW_INSPECT_RESULT',
          data: fallback
        });
      }
    }
  }
});

function localQuickScan(urlStr) {
  let score = 0;
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(urlStr)) score += 45;
  if (urlStr.startsWith('http:')) score += 20;
  if (urlStr.includes('login') || urlStr.includes('paypal') || urlStr.includes('verify')) score += 30;

  const verdict = score >= 65 ? 'DANGEROUS' : score >= 30 ? 'SUSPICIOUS' : 'SAFE';
  return {
    url: urlStr,
    riskScore: score,
    verdict,
    headlineSummary: `Quick Scan: ${verdict} (${score}/100 Risk Score)`
  };
}
