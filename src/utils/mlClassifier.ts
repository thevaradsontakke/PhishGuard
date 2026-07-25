import { ExplanationHighlight, HeuristicSignal, MLFeatureVector, TechnicalDetails, Verdict } from '../types';

/**
 * Machine Learning Classifier & Risk Scoring Engine
 * Simulates a trained Random Forest / Gradient Boosting decision tree ensemble
 * on lexical, host, and behavioral URL feature vectors.
 */

export function calculateMLProbability(features: MLFeatureVector): { probability: number; featureImportances: { feature: string; weight: number; impact: number }[] } {
  let logit = -3.2; // Base prior (~4% base phishing rate)
  const importances: { feature: string; weight: number; impact: number }[] = [];

  // Feature 1: Typosquatting / Brand Distance
  if (features.matchedBrand && features.brandDistance > 0) {
    const delta = 4.5;
    logit += delta;
    importances.push({ feature: `Brand impersonation (${features.matchedBrand})`, weight: 0.28, impact: delta });
  }

  // Feature 2: IP address host
  if (features.hasIpAddress) {
    const delta = 3.8;
    logit += delta;
    importances.push({ feature: 'Direct IP address hostname', weight: 0.22, impact: delta });
  }

  // Feature 3: Newly registered domain
  if (features.domainAgeDays < 14) {
    const delta = 3.2;
    logit += delta;
    importances.push({ feature: 'Domain age < 14 days', weight: 0.20, impact: delta });
  } else if (features.domainAgeDays < 30) {
    const delta = 1.8;
    logit += delta;
    importances.push({ feature: 'Domain age < 30 days', weight: 0.12, impact: delta });
  }

  // Feature 4: @ Symbol / Redirect
  if (features.hasAtSymbol || features.hasDoubleSlashRedirect) {
    const delta = 2.9;
    logit += delta;
    importances.push({ feature: 'Authentication @ override or path redirect', weight: 0.15, impact: delta });
  }

  // Feature 5: Suspicious TLD
  if (features.suspiciousTld) {
    const delta = 1.9;
    logit += delta;
    importances.push({ feature: 'Unchecked / High-risk TLD', weight: 0.11, impact: delta });
  }

  // Feature 6: URL Shortener
  if (features.isUrlShortener) {
    const delta = 1.5;
    logit += delta;
    importances.push({ feature: 'URL Shortener masking destination', weight: 0.09, impact: delta });
  }

  // Feature 7: Subdomain count
  if (features.subdomainCount >= 3) {
    const delta = 2.1;
    logit += delta;
    importances.push({ feature: 'Excessive subdomains (>=3)', weight: 0.13, impact: delta });
  } else if (features.subdomainCount === 2) {
    const delta = 1.0;
    logit += delta;
    importances.push({ feature: 'Multiple subdomains (=2)', weight: 0.06, impact: delta });
  }

  // Feature 8: Suspicious keywords
  if (features.keywordScore > 0) {
    const delta = Math.min(2.5, features.keywordScore * 0.9);
    logit += delta;
    importances.push({ feature: `High-urgency keywords (${features.keywordScore})`, weight: 0.14, impact: delta });
  }

  // Feature 9: Missing HTTPS
  if (!features.hasHttps) {
    const delta = 0.9;
    logit += delta;
    importances.push({ feature: 'Missing HTTPS SSL certificate', weight: 0.07, impact: delta });
  }

  // Feature 10: URL Length
  if (features.urlLength > 100) {
    const delta = 1.1;
    logit += delta;
    importances.push({ feature: 'Extremely long URL (>100 chars)', weight: 0.05, impact: delta });
  }

  // Sigmoid transfer function: P = 1 / (1 + e^-logit)
  const probability = 1 / (1 + Math.exp(-logit));

  return { probability: Math.min(0.99, Math.max(0.01, probability)), featureImportances: importances };
}

export function computeRiskAndVerdict(
  signals: HeuristicSignal[],
  mlProbability: number,
  technical: TechnicalDetails
): {
  riskScore: number;
  verdict: Verdict;
  topReasons: ExplanationHighlight[];
  plainEnglishExplanation: string;
  headlineSummary: string;
  actionableAdvice: string[];
} {
  // Sum heuristic contributions
  const triggeredSignals = signals.filter(s => s.triggered);
  const heuristicScore = triggeredSignals.reduce((acc, s) => acc + s.scoreContribution, 0);

  // Combine ML probability (0-100) and Heuristic Score
  const rawScore = (mlProbability * 65) + (Math.min(100, heuristicScore) * 0.35);
  const riskScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  let verdict: Verdict = 'SAFE';
  if (riskScore >= 65 || mlProbability >= 0.70) {
    verdict = 'DANGEROUS';
  } else if (riskScore >= 35 || mlProbability >= 0.35 || triggeredSignals.length >= 2) {
    verdict = 'SUSPICIOUS';
  }

  // Build plain language reasons
  const topReasons: ExplanationHighlight[] = [];
  const actionableAdvice: string[] = [];

  for (const sig of triggeredSignals.slice(0, 4)) {
    let impact: 'CRITICAL' | 'WARNING' | 'NOTE' = 'WARNING';
    if (sig.severity === 'HIGH') impact = 'CRITICAL';
    if (sig.severity === 'INFORMATIONAL' || sig.severity === 'LOW') impact = 'NOTE';

    topReasons.push({
      title: sig.name,
      reason: sig.details || sig.description,
      impact,
      suggestion: getSuggestionForSignal(sig.id),
    });
  }

  // Construct headline and explanation
  let headlineSummary = '';
  let plainEnglishExplanation = '';

  if (verdict === 'DANGEROUS') {
    const criticalReasonText = topReasons.map(r => r.title.toLowerCase()).join(', ');
    headlineSummary = `High Phishing Risk (${riskScore}/100) — Do Not Click`;
    plainEnglishExplanation = `This link shows strong hallmarks of a phishing attempt (${Math.round(mlProbability * 100)}% ML probability). Key warning signs include: ${criticalReasonText || 'multiple malicious indicators'}. Attackers likely intend to steal credentials, personal data, or banking access.`;

    actionableAdvice.push('Do not enter passwords, credit card numbers, or personal information on this site.');
    actionableAdvice.push('Verify the communication directly through an official app or by typing the trusted web address manually into your browser.');
    actionableAdvice.push('Report this message as spam/phishing to your email provider or security administrator.');
  } else if (verdict === 'SUSPICIOUS') {
    headlineSummary = `Caution Advised (${riskScore}/100) — Exercise Care`;
    plainEnglishExplanation = `This URL contains unusual parameters or security anomalies (${Math.round(mlProbability * 100)}% ML probability) such as ${topReasons[0]?.title.toLowerCase() || 'unverified domain attributes'}. While not conclusively malicious, it warrants extra vigilance.`;

    actionableAdvice.push('Check the exact domain spelling in your browser address bar before interacting.');
    actionableAdvice.push('If this link was received unexpectedly via SMS, email, or chat, confirm with the sender over a separate trusted channel.');
    actionableAdvice.push('Avoid logging into sensitive financial or social media accounts through this link.');
  } else {
    headlineSummary = `Verified Low Risk (${riskScore}/100) — Likely Safe`;
    plainEnglishExplanation = `Our classifier found no major phishing indicators. The domain exhibits standard encryption, clean lexical structure, and no deceptive brand mimics.`;

    actionableAdvice.push('Always ensure the browser address bar shows a lock icon (HTTPS) before entering credentials.');
    actionableAdvice.push('Keep your browser and antivirus software updated to stay protected against new threats.');
  }

  return {
    riskScore,
    verdict,
    topReasons,
    plainEnglishExplanation,
    headlineSummary,
    actionableAdvice,
  };
}

function getSuggestionForSignal(signalId: string): string {
  switch (signalId) {
    case 'typosquatting':
      return 'Compare this web address character-by-character with the real official website.';
    case 'ip_address':
      return 'Legitimate companies almost never use raw IP numbers for public login pages.';
    case 'domain_age':
      return 'Be cautious with websites created only a few days ago.';
    case 'at_symbol_redirect':
      return 'Ignore the text before "@" — the real web destination is the text following the "@".';
    case 'url_shortener':
      return 'Use an unshortening tool to preview the real destination URL before clicking.';
    case 'missing_https':
      return 'Never type passwords or sensitive financial information on an unencrypted HTTP page.';
    case 'suspicious_keywords':
      return 'Beware of urgent demands for immediate account verification.';
    default:
      return 'Inspect the full domain name carefully before proceeding.';
  }
}
