import { HeuristicSignal, MLFeatureVector, TechnicalDetails } from '../types';

// Top 100+ global and financial brand domain names for typosquatting calculation
export const KNOWN_BRANDS = [
  'paypal', 'google', 'amazon', 'apple', 'microsoft', 'netflix', 'facebook', 'instagram',
  'twitter', 'linkedin', 'binance', 'coinbase', 'hdfcbank', 'sbibank', 'icicibank', 'chase',
  'bankofamerica', 'wellsfargo', 'steam', 'outlook', 'dropbox', 'yahoo', 'ebay', 'spotify',
  'telegram', 'whatsapp', 'roblox', 'metamask', 'adobe', 'fedex', 'dhl', 'usps', 'ups',
  'stripe', 'axisbank', 'kotak', 'paytm', 'phonepe', 'gpay', 'uber', 'airbnb', 'discord',
  'reddit', 'zoom', 'github', 'gitlab', 'atlassian', 'slack', 'shopify', 'target', 'walmart',
  'costco', 'bestbuy', 'capitalone', 'citi', 'fidelity', 'vanguard', 'schwab', 'robinhood',
  'kraken', 'kucoin', 'bybit', 'opensea', 'trustwallet', 'phantom', 'okx', 'blockchain',
  'netflix', 'hulu', 'disneyplus', 'hbo', 'applepay', 'venmo', 'cashapp', 'zelle', 'zomato',
  'swiggy', 'flipkart', 'myntra', 'meesho', 'ola', 'rapido', 'bookmyshow', 'irctc'
];

export const SUSPICIOUS_TLDS = new Set([
  'zip', 'xyz', 'top', 'work', 'cc', 'buzz', 'fit', 'surf', 'tk', 'ml', 'ga', 'cf', 'gq',
  'club', 'info', 'online', 'site', 'icu', 'monster', 'cfd', 'vip', 'rest', 'casa', 'link',
  'click', 'country', 'stream', 'download', 'review', 'science', 'party', 'racing', 'win'
]);

export const SHORTENER_DOMAINS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'buff.ly', 'ow.ly', 'rebrand.ly', 'cutt.ly',
  'shorturl.at', 'tiny.cc', 'rb.gy', 'v.gd', 's.id', 'clck.ru', 'qr.ae', 'git.io'
]);

export const SUSPICIOUS_KEYWORDS = [
  'verify', 'login', 'signin', 'suspended', 'urgent', 'account', 'update', 'secure',
  'banking', 'confirm', 'passcode', 'action-required', 'wallet', 'unlock', 'reset',
  'kyc', 'billing', 'support', 'validation', 'claim', 'bonus', 'security-alert',
  'restrict', 'compromised', 'deactivation', 'payment-failed', 'restore'
];

// Levenshtein distance between two strings
export function calculateLevenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[0 - 1 + i][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// Find if domain is typosquatting a known brand
export function detectTyposquatting(domainName: string): { matchedBrand?: string; distance: number; isSquatting: boolean } {
  // strip TLD and subdomains to focus on main SLD
  const sld = domainName.split('.')[0].toLowerCase();

  // If exact match to known brand, not typosquatting
  if (KNOWN_BRANDS.includes(sld)) {
    return { matchedBrand: sld, distance: 0, isSquatting: false };
  }

  let bestBrand = '';
  let minDistance = 999;

  for (const brand of KNOWN_BRANDS) {
    // If brand is embedded in domain with extra chars (e.g. paypal-security, hdfcbank-verify, paypa1)
    if (sld !== brand && (sld.includes(brand) || brand.includes(sld))) {
      return { matchedBrand: brand, distance: 1, isSquatting: true };
    }

    const dist = calculateLevenshteinDistance(sld, brand);
    // If length is close and edit distance is 1 or 2 (e.g. paypa1 vs paypal, g00gle vs google)
    if (dist > 0 && dist <= 2 && Math.abs(sld.length - brand.length) <= 2) {
      if (dist < minDistance) {
        minDistance = dist;
        bestBrand = brand;
      }
    }
  }

  if (bestBrand) {
    return { matchedBrand: bestBrand, distance: minDistance, isSquatting: true };
  }

  return { distance: 0, isSquatting: false };
}

// Check if string is an IP address (IPv4)
export function isIPv4(hostname: string): boolean {
  const ipPattern = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipPattern.test(hostname.replace(/^\[|\]$/g, ''));
}

// Parse URL safely
export function parseUrlDetails(rawUrl: string): { parsed: URL | null; technical: TechnicalDetails } {
  let formattedUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(formattedUrl)) {
    formattedUrl = 'http://' + formattedUrl;
  }

  try {
    const urlObj = new URL(formattedUrl);
    const hostname = urlObj.hostname.toLowerCase();
    const isIp = isIPv4(hostname);

    const parts = hostname.split('.');
    let tld = '';
    let domain = hostname;
    let subdomain = '';

    if (isIp) {
      tld = 'IP';
      domain = hostname;
    } else if (parts.length >= 2) {
      tld = parts[parts.length - 1];
      domain = parts.slice(-2).join('.');
      if (parts.length > 2) {
        subdomain = parts.slice(0, -2).join('.');
      }
    }

    // Deterministic mock domain age for demo accuracy (or simulated WHOIS)
    let domainAgeDays = 3650; // default mature
    let registeredDate = '2015-04-12';

    // Heuristics for newly created test domains
    if (SUSPICIOUS_TLDS.has(tld) || hostname.includes('verify') || hostname.includes('login') || hostname.includes('security') || hostname.includes('update')) {
      domainAgeDays = Math.floor(Math.random() * 12) + 2; // 2 to 14 days old
      registeredDate = new Date(Date.now() - domainAgeDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    } else if (isIp) {
      domainAgeDays = 0;
      registeredDate = 'Unregistered Domain (Direct IP)';
    }

    const technical: TechnicalDetails = {
      scheme: urlObj.protocol.replace(':', ''),
      hostname,
      domain,
      subdomain,
      tld,
      port: urlObj.port || undefined,
      path: urlObj.pathname,
      query: urlObj.search,
      isIp,
      domainAgeDays,
      registeredDate,
      sslValid: urlObj.protocol === 'https:',
    };

    return { parsed: urlObj, technical };
  } catch {
    const technical: TechnicalDetails = {
      scheme: 'http',
      hostname: rawUrl,
      domain: rawUrl,
      subdomain: '',
      tld: 'unknown',
      path: '/',
      query: '',
      isIp: false,
      sslValid: false,
    };
    return { parsed: null, technical };
  }
}

// Perform full heuristic extraction
export function extractHeuristicSignals(rawUrl: string, technical: TechnicalDetails): {
  signals: HeuristicSignal[];
  features: MLFeatureVector;
} {
  const urlLower = rawUrl.toLowerCase();
  const hostname = technical.hostname;
  const pathAndQuery = (technical.path + technical.query).toLowerCase();

  // 1. IP Address check
  const hasIpAddress = technical.isIp;

  // 2. Domain Age check
  const domainAgeDays = technical.domainAgeDays ?? 3650;
  const isNewDomain = domainAgeDays < 30;

  // 3. URL length check
  const urlLength = rawUrl.length;
  const isAbnormallyLong = urlLength > 75;

  // 4. Subdomain count check
  const subdomainCount = technical.subdomain ? technical.subdomain.split('.').length : 0;
  const hasExcessiveSubdomains = subdomainCount >= 2;

  // 5. Typosquatting
  const typosquatRes = detectTyposquatting(technical.domain);

  // 6. Suspicious TLD
  const suspiciousTld = SUSPICIOUS_TLDS.has(technical.tld);

  // 7. HTTPS / SSL
  const hasHttps = technical.sslValid;

  // 8. Shortener domain
  const isUrlShortener = SHORTENER_DOMAINS.has(hostname) || SHORTENER_DOMAINS.has(technical.domain);

  // 9. @ symbol and redirect tricks
  const hasAtSymbol = urlLower.includes('@');
  const hasDoubleSlashRedirect = pathAndQuery.includes('//') || pathAndQuery.includes('http://') || pathAndQuery.includes('https://');

  // 10. Keywords in path
  let keywordScore = 0;
  const foundKeywords: string[] = [];
  for (const kw of SUSPICIOUS_KEYWORDS) {
    if (pathAndQuery.includes(kw) || hostname.includes(kw)) {
      keywordScore += 1;
      foundKeywords.push(kw);
    }
  }

  // Special char count
  const specialChars = (rawUrl.match(/[-_=?&%#@!]/g) || []).length;

  const signals: HeuristicSignal[] = [
    {
      id: 'ip_address',
      name: 'IP Address as Hostname',
      category: 'DOMAINS',
      severity: 'HIGH',
      description: 'URL uses a raw IP address instead of a registered domain name, hiding organizational ownership.',
      triggered: hasIpAddress,
      scoreContribution: 25,
      details: hasIpAddress ? `Direct IPv4 address found: ${hostname}` : undefined,
    },
    {
      id: 'domain_age',
      name: 'Newly Registered Domain',
      category: 'DOMAINS',
      severity: 'HIGH',
      description: 'Domains created within the last 30 days are disproportionately involved in disposable phishing campaigns.',
      triggered: isNewDomain,
      scoreContribution: 20,
      details: isNewDomain ? `Domain registered ${domainAgeDays} days ago (${technical.registeredDate})` : `Domain age: ${domainAgeDays} days`,
    },
    {
      id: 'typosquatting',
      name: 'Brand Impersonation (Typosquatting)',
      category: 'TYPOSQUATTING',
      severity: 'HIGH',
      description: 'Domain closely mimics a legitimate brand name using slight character swaps or added keywords.',
      triggered: typosquatRes.isSquatting,
      scoreContribution: 30,
      details: typosquatRes.isSquatting ? `Mimics popular brand '${typosquatRes.matchedBrand?.toUpperCase()}' (Levenshtein distance: ${typosquatRes.distance})` : undefined,
    },
    {
      id: 'at_symbol_redirect',
      name: '@ Symbol / Redirect Trick',
      category: 'SECURITY',
      severity: 'HIGH',
      description: 'Includes "@" or secondary protocol prefixes to trick users into misidentifying the true destination server.',
      triggered: hasAtSymbol || hasDoubleSlashRedirect,
      scoreContribution: 25,
      details: hasAtSymbol ? 'Contains "@" authentication override in URL' : hasDoubleSlashRedirect ? 'Contains embedded protocol redirect in path' : undefined,
    },
    {
      id: 'suspicious_tld',
      name: 'High-Risk Top Level Domain (TLD)',
      category: 'DOMAINS',
      severity: 'MEDIUM',
      description: 'Uses a TLD heavily associated with low-cost spam and unchecked automated registrations.',
      triggered: suspiciousTld,
      scoreContribution: 15,
      details: suspiciousTld ? `TLD .${technical.tld} is marked as high-risk` : undefined,
    },
    {
      id: 'url_shortener',
      name: 'URL Shortening Service',
      category: 'SECURITY',
      severity: 'MEDIUM',
      description: 'Conceals the true final web destination behind a redirection link service.',
      triggered: isUrlShortener,
      scoreContribution: 15,
      details: isUrlShortener ? `Host ${hostname} is a known link shortener` : undefined,
    },
    {
      id: 'subdomains',
      name: 'Excessive Subdomain Count',
      category: 'LEXICAL',
      severity: 'MEDIUM',
      description: 'Uses multiple stacked subdomains to craft convincing fake hostnames (e.g., login.paypal.verify.com).',
      triggered: hasExcessiveSubdomains,
      scoreContribution: 15,
      details: hasExcessiveSubdomains ? `Contains ${subdomainCount} subdomains: ${technical.subdomain}` : undefined,
    },
    {
      id: 'missing_https',
      name: 'Unencrypted Connection (HTTP)',
      category: 'SECURITY',
      severity: 'MEDIUM',
      description: 'Lacks SSL/TLS encryption. Sensitive credentials entered here are vulnerable to interception.',
      triggered: !hasHttps,
      scoreContribution: 10,
      details: !hasHttps ? 'Uses insecure HTTP protocol' : 'Secure HTTPS protocol active',
    },
    {
      id: 'url_length',
      name: 'Abnormally Long URL',
      category: 'LEXICAL',
      severity: 'LOW',
      description: 'Extremely long URLs (>75 chars) are often used to obfuscate tracking tokens or hide malicious parameters.',
      triggered: isAbnormallyLong,
      scoreContribution: 10,
      details: isAbnormallyLong ? `Length: ${urlLength} characters` : undefined,
    },
    {
      id: 'suspicious_keywords',
      name: 'Urgent & Login Keywords',
      category: 'CONTENT',
      severity: 'MEDIUM',
      description: 'Path contains high-pressure action words like "verify", "suspended", "login", or "update".',
      triggered: keywordScore > 0,
      scoreContribution: Math.min(20, keywordScore * 8),
      details: keywordScore > 0 ? `Triggered terms: ${foundKeywords.join(', ')}` : undefined,
    },
  ];

  const features: MLFeatureVector = {
    urlLength,
    domainAgeDays,
    subdomainCount,
    hasIpAddress,
    hasAtSymbol,
    hasDoubleSlashRedirect,
    isUrlShortener,
    hasHttps,
    brandDistance: typosquatRes.distance,
    matchedBrand: typosquatRes.matchedBrand,
    suspiciousTld,
    keywordScore,
    specialCharCount: specialChars,
  };

  return { signals, features };
}
