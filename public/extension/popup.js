// PhishGuard Chrome Extension Popup Logic

// Default API base endpoint (overridable or fallback to local heuristic engine)
const API_BASE = (typeof window !== 'undefined' && window.location.origin && window.location.origin.startsWith('http'))
  ? window.location.origin
  : 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', async () => {
  const activeUrlEl = document.getElementById('activeUrl');
  const customUrlInput = document.getElementById('customUrlInput');
  const scanBtn = document.getElementById('scanBtn');
  const loadingEl = document.getElementById('loading');
  const resultCard = document.getElementById('resultCard');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const verdictBadge = document.getElementById('verdictBadge');
  const headlineSummary = document.getElementById('headlineSummary');
  const reasonsList = document.getElementById('reasonsList');
  const highlightWebpageBtn = document.getElementById('highlightWebpageBtn');
  const openWebAppBtn = document.getElementById('openWebAppBtn');

  let currentTabUrl = '';

  // 1. Get Active Tab URL
  if (typeof chrome !== 'undefined' && chrome.tabs) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.url && !tab.url.startsWith('chrome://')) {
        currentTabUrl = tab.url;
        activeUrlEl.textContent = currentTabUrl;
        // Auto scan active tab on popup open
        await analyzeUrl(currentTabUrl);
      } else {
        activeUrlEl.textContent = 'Non-scannable internal page';
      }
    } catch (e) {
      activeUrlEl.textContent = 'https://example.com';
      await analyzeUrl('https://example.com');
    }
  } else {
    currentTabUrl = 'https://example.com';
    activeUrlEl.textContent = currentTabUrl;
    await analyzeUrl(currentTabUrl);
  }

  // 2. Handle Scan Button Click
  scanBtn.addEventListener('click', async () => {
    const target = customUrlInput.value.trim() || currentTabUrl;
    if (target) {
      await analyzeUrl(target);
    }
  });

  // 3. Highlight Webpage Links
  highlightWebpageBtn.addEventListener('click', async () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.id) {
        chrome.tabs.sendMessage(tab.id, { action: 'HIGHLIGHT_PAGE_LINKS' }, (res) => {
          if (chrome.runtime.lastError) {
            alert('Please refresh the active tab to enable link highlighting.');
          } else if (res) {
            highlightWebpageBtn.textContent = `Highlighted ${res.count || 0} Links`;
          }
        });
      }
    }
  });

  // 4. Open Main Web App
  openWebAppBtn.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: API_BASE });
    } else {
      window.open(API_BASE, '_blank');
    }
  });

  // Main Analysis Function with Safe Fetch Error Handling & Local Fallback
  async function analyzeUrl(urlToAnalyze) {
    loadingEl.style.display = 'block';
    resultCard.style.display = 'none';

    try {
      const response = await fetch(`${API_BASE}/api/analyze-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToAnalyze })
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      renderResult(data);
    } catch (err) {
      console.warn('Backend API connection failed, switching to local heuristic engine:', err.message);
      // Offline / Unreachable Local Fallback Heuristic
      const fallbackData = performLocalFallbackScan(urlToAnalyze);
      renderResult(fallbackData);
    } finally {
      loadingEl.style.display = 'none';
    }
  }

  function renderResult(data) {
    scoreDisplay.textContent = data.riskScore;
    headlineSummary.textContent = data.headlineSummary;

    // Verdict Badge styling
    verdictBadge.textContent = data.verdict;
    verdictBadge.className = 'verdict-tag ';
    if (data.verdict === 'DANGEROUS') {
      verdictBadge.classList.add('verdict-dangerous');
      scoreDisplay.style.color = '#e11d48';
    } else if (data.verdict === 'SUSPICIOUS') {
      verdictBadge.classList.add('verdict-suspicious');
      scoreDisplay.style.color = '#d97706';
    } else {
      verdictBadge.classList.add('verdict-safe');
      scoreDisplay.style.color = '#059669';
    }

    // Render Reasons
    reasonsList.innerHTML = '';
    if (data.topReasons && data.topReasons.length > 0) {
      data.topReasons.slice(0, 3).forEach(r => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${r.title}:</strong> ${r.reason}`;
        reasonsList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = 'No major threat triggers detected.';
      reasonsList.appendChild(li);
    }

    resultCard.style.display = 'block';
  }

  // Local fallback inspector
  function performLocalFallbackScan(urlStr) {
    let score = 0;
    const reasons = [];

    try {
      const parsed = new URL(urlStr);
      const host = parsed.hostname;

      if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) {
        score += 45;
        reasons.push({ title: 'Raw IP Hostname', reason: 'Direct IPv4 address used instead of domain name.' });
      }

      if (parsed.protocol === 'http:') {
        score += 20;
        reasons.push({ title: 'No Encryption', reason: 'Unencrypted HTTP protocol.' });
      }

      if (host.includes('paypal') || host.includes('bank') || host.includes('login') || host.includes('secure')) {
        score += 35;
        reasons.push({ title: 'Brand Keyword Match', reason: 'Contains financial/auth keywords in hostname.' });
      }

      if (urlStr.length > 70) {
        score += 15;
        reasons.push({ title: 'Excessive Length', reason: 'URL character length exceeds standard limit.' });
      }
    } catch {
      score = 80;
      reasons.push({ title: 'Malformed URL', reason: 'URL failed standard RFC syntax validation.' });
    }

    const verdict = score >= 65 ? 'DANGEROUS' : score >= 30 ? 'SUSPICIOUS' : 'SAFE';
    return {
      url: urlStr,
      riskScore: score,
      verdict,
      headlineSummary: verdict === 'DANGEROUS' ? 'High threat risk detected by heuristic scanner' : verdict === 'SUSPICIOUS' ? 'Unusual indicators flagged for review' : 'Likely safe web address',
      topReasons: reasons
    };
  }
});
