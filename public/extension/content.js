// PhishGuard Content Script for In-Page Link Auditing

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'HIGHLIGHT_PAGE_LINKS') {
    const count = highlightSuspiciousLinksOnPage();
    sendResponse({ count });
    return true;
  }

  if (message.action === 'SHOW_INSPECT_RESULT') {
    showOverlayModal(message.data);
    sendResponse({ success: true });
    return true;
  }
});

function highlightSuspiciousLinksOnPage() {
  const links = document.querySelectorAll('a[href]');
  let flaggedCount = 0;

  links.forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

    let isFlagged = false;
    let reason = '';

    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(a.hostname)) {
      isFlagged = true;
      reason = 'IP Address Host';
    } else if (href.includes('.zip/') || href.includes('.xyz/') || href.includes('.buzz/')) {
      isFlagged = true;
      reason = 'High Risk TLD';
    } else if (href.includes('@')) {
      isFlagged = true;
      reason = '@ Auth Redirect';
    } else if (a.protocol === 'http:' && (href.includes('login') || href.includes('bank') || href.includes('account'))) {
      isFlagged = true;
      reason = 'Unencrypted Auth';
    }

    if (isFlagged) {
      flaggedCount++;
      a.style.border = '2px dashed #e11d48';
      a.style.backgroundColor = '#ffe4e6';
      a.style.padding = '2px 4px';
      a.style.borderRadius = '4px';

      // Attach warning badge if not already added
      if (!a.querySelector('.phishguard-badge')) {
        const badge = document.createElement('span');
        badge.className = 'phishguard-badge';
        badge.textContent = ` ⚠️ [PhishGuard: ${reason}]`;
        badge.style.color = '#9f1239';
        badge.style.fontSize = '10px';
        badge.style.fontWeight = 'bold';
        badge.style.marginLeft = '4px';
        a.appendChild(badge);
      }
    }
  });

  return flaggedCount;
}

function showOverlayModal(data) {
  // Remove existing overlay if present
  const existing = document.getElementById('phishguard-overlay-card');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'phishguard-overlay-card';
  overlay.style.position = 'fixed';
  overlay.style.bottom = '24px';
  overlay.style.right = '24px';
  overlay.style.width = '340px';
  overlay.style.backgroundColor = '#ffffff';
  overlay.style.border = '1px solid #e2e8f0';
  overlay.style.borderRadius = '16px';
  overlay.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
  overlay.style.padding = '16px';
  overlay.style.zIndex = '999999';
  overlay.style.fontFamily = '-apple-system, BlinkMacSystemFont, sans-serif';

  const isDangerous = data.verdict === 'DANGEROUS';
  const isSuspicious = data.verdict === 'SUSPICIOUS';
  const verdictColor = isDangerous ? '#e11d48' : isSuspicious ? '#d97706' : '#059669';
  const verdictBg = isDangerous ? '#ffe4e6' : isSuspicious ? '#fef3c7' : '#dcfce7';

  overlay.innerHTML = `
    <div style="display:flex; align-items:center; justify-between; margin-bottom: 8px;">
      <div style="display:flex; align-items:center; gap:8px;">
        <div style="width:24px; height:24px; background:#4f46e5; color:white; border-radius:6px; display:flex; align-items:center; justify-center; font-weight:bold; font-size:12px;">PG</div>
        <span style="font-weight:bold; font-size:14px; color:#0f172a;">PhishGuard Inspector</span>
      </div>
      <button id="pg-close-btn" style="background:none; border:none; font-size:16px; cursor:pointer; color:#64748b;">✕</button>
    </div>

    <div style="font-family:monospace; font-size:11px; background:#f1f5f9; padding:6px; border-radius:6px; word-break:break-all; margin-bottom:10px; color:#334155;">
      ${data.url}
    </div>

    <div style="display:flex; align-items:center; justify-between; background:${verdictBg}; padding:8px 12px; border-radius:10px; margin-bottom:10px;">
      <span style="font-weight:800; font-size:12px; color:${verdictColor}; text-transform:uppercase;">${data.verdict}</span>
      <span style="font-weight:800; font-size:14px; color:${verdictColor};">${data.riskScore}/100</span>
    </div>

    <p style="font-size:12px; color:#334155; margin-bottom:10px; line-height:1.4;">
      ${data.headlineSummary || 'Link scanned via context menu inspector.'}
    </p>

    <div style="text-align:right;">
      <button id="pg-close-btn-2" style="background:#f1f5f9; border:1px solid #cbd5e1; color:#334155; padding:6px 12px; border-radius:8px; font-size:11px; font-weight:600; cursor:pointer;">Dismiss</button>
    </div>
  `;

  document.body.appendChild(overlay);

  document.getElementById('pg-close-btn').addEventListener('click', () => overlay.remove());
  document.getElementById('pg-close-btn-2').addEventListener('click', () => overlay.remove());
}
