import { EmailAnalysisResult, EmailUrgencyFlag, UrlAnalysisResult, Verdict } from '../types';

export const URGENCY_PATTERNS = [
  {
    regex: /(suspended|deactivated|terminated|locked|restricted|blocked)/i,
    phrase: 'Account suspension / restriction threat',
    category: 'PRESSURE_TACTIC' as const,
    severity: 'HIGH' as const,
    explanation: 'Uses fear of account loss to force rapid, uncritical user action.',
  },
  {
    regex: /(within\s+(24|12|48|2|1|3)\s*hours?|immediately|act\s+now|urgent|right\s+now|expire|deadline)/i,
    phrase: 'Artificial time pressure / countdown',
    category: 'PRESSURE_TACTIC' as const,
    severity: 'HIGH' as const,
    explanation: 'Creates a false sense of urgency so victims skip safety checks.',
  },
  {
    regex: /(verify\s+your\s+(identity|account|login|password|ssn|card)|confirm\s+your\s+passcode|restore\s+access)/i,
    phrase: 'Credential harvesting demand',
    category: 'SUSPICIOUS_ACTION' as const,
    severity: 'HIGH' as const,
    explanation: 'Prompts users to enter credentials or sensitive details on external links.',
  },
  {
    regex: /(unusual\s+(activity|login|attempt)|unauthorized\s+access|security\s+alert|compromised)/i,
    phrase: 'Fake security alert framing',
    category: 'SUSPICIOUS_IDENTITY' as const,
    severity: 'MEDIUM' as const,
    explanation: 'Mimics genuine bank or service alerts to lower the victim\'s guard.',
  },
  {
    regex: /(tax\s+refund|bonus\s+claim|prize|won|lottery|crypto\s+airdrop|payment\s+failed|unpaid\s+invoice)/i,
    phrase: 'Financial lure or bait',
    category: 'FINANCIAL_THREAT' as const,
    severity: 'MEDIUM' as const,
    explanation: 'Appeals to greed or fear of financial penalty to induce link clicks.',
  },
  {
    regex: /(click\s+here|login\s+below|sign\s+in\s+here|access\s+document|view\s+invoice)/i,
    phrase: 'Generic urgent call-to-action link',
    category: 'SUSPICIOUS_ACTION' as const,
    severity: 'LOW' as const,
    explanation: 'Standard phishing call-to-action encouraging quick click-through.',
  },
];

// Extract all URLs from email body text
export function extractUrlsFromText(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s<>"{}|\^~\[\]`]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}\/[^\s<>"{}|\^~\[\]`]*)/gi;
  const matches = text.match(urlRegex) || [];
  const uniqueUrls = new Set<string>();

  for (let match of matches) {
    // Strip trailing punctuation if accidentally matched
    match = match.replace(/[.,;!?)]+$/, '');
    if (match.length > 3) {
      if (!/^https?:\/\//i.test(match)) {
        match = 'http://' + match;
      }
      uniqueUrls.add(match);
    }
  }

  return Array.from(uniqueUrls);
}

// Analyze email text for psychological urgency and link threats
export function parseEmailContent(
  text: string,
  analyzedUrls: UrlAnalysisResult[]
): {
  urgencyScore: number;
  urgencyFlags: EmailUrgencyFlag[];
  overallVerdict: Verdict;
  maxRiskScore: number;
  plainLanguageSummary: string;
  recommendedAction: string;
} {
  const flags: EmailUrgencyFlag[] = [];
  let rawUrgencyScore = 0;

  for (const pattern of URGENCY_PATTERNS) {
    const match = text.match(pattern.regex);
    if (match) {
      let scoreInc = pattern.severity === 'HIGH' ? 25 : pattern.severity === 'MEDIUM' ? 15 : 10;
      rawUrgencyScore += scoreInc;

      flags.push({
        category: pattern.category,
        phrase: match[0],
        severity: pattern.severity,
        explanation: pattern.explanation,
      });
    }
  }

  const urgencyScore = Math.min(100, rawUrgencyScore);

  // Find highest risk URL result among extracted URLs
  let maxRiskScore = 0;
  for (const urlRes of analyzedUrls) {
    if (urlRes.riskScore > maxRiskScore) {
      maxRiskScore = urlRes.riskScore;
    }
  }

  // Combined email risk calculation
  const combinedRisk = Math.max(maxRiskScore, Math.round(maxRiskScore * 0.7 + urgencyScore * 0.3));

  let overallVerdict: Verdict = 'SAFE';
  if (combinedRisk >= 65 || maxRiskScore >= 70) {
    overallVerdict = 'DANGEROUS';
  } else if (combinedRisk >= 35 || maxRiskScore >= 35 || flags.length >= 2) {
    overallVerdict = 'SUSPICIOUS';
  }

  let plainLanguageSummary = '';
  let recommendedAction = '';

  if (overallVerdict === 'DANGEROUS') {
    plainLanguageSummary = `High-Risk Phishing Email Detected. The text uses ${flags.length} coercive urgency tactics (such as "${flags[0]?.phrase || 'suspension threats'}") combined with a dangerous embedded link (Risk Score: ${maxRiskScore}/100).`;
    recommendedAction = 'Do NOT click any links or reply to this email. Mark it as spam/phishing immediately.';
  } else if (overallVerdict === 'SUSPICIOUS') {
    plainLanguageSummary = `Suspicious Email Content. The message contains coercive language patterns or link anomalies that warrant caution.`;
    recommendedAction = 'Inspect any links carefully before clicking. Verify the sender through an official phone number or website.';
  } else {
    plainLanguageSummary = `Low Risk Email. No aggressive coercion patterns or malicious link destinations were found.`;
    recommendedAction = 'Standard caution applies. Ensure sender email address matches official company domain.';
  }

  return {
    urgencyScore,
    urgencyFlags: flags,
    overallVerdict,
    maxRiskScore: combinedRisk,
    plainLanguageSummary,
    recommendedAction,
  };
}
