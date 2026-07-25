export type Verdict = 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';

export interface HeuristicSignal {
  id: string;
  name: string;
  category: 'DOMAINS' | 'LEXICAL' | 'SECURITY' | 'CONTENT' | 'TYPOSQUATTING';
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';
  description: string;
  triggered: boolean;
  scoreContribution: number; // 0 to 100 impact
  details?: string;
}

export interface MLFeatureVector {
  urlLength: number;
  domainAgeDays: number;
  subdomainCount: number;
  hasIpAddress: boolean;
  hasAtSymbol: boolean;
  hasDoubleSlashRedirect: boolean;
  isUrlShortener: boolean;
  hasHttps: boolean;
  brandDistance: number; // 0 = exact match or unrelated, >0 Levenshtein similarity to top brand
  matchedBrand?: string;
  suspiciousTld: boolean;
  keywordScore: number;
  specialCharCount: number;
}

export interface TechnicalDetails {
  scheme: string;
  hostname: string;
  domain: string;
  subdomain: string;
  tld: string;
  port?: string;
  path: string;
  query: string;
  isIp: boolean;
  domainAgeDays?: number;
  registeredDate?: string;
  sslValid: boolean;
  redirectsCount?: number;
  finalDestinationUrl?: string;
}

export interface ExplanationHighlight {
  title: string;
  reason: string;
  impact: 'CRITICAL' | 'WARNING' | 'NOTE';
  suggestion: string;
}

export interface UrlAnalysisResult {
  url: string;
  normalizedUrl: string;
  timestamp: string;
  verdict: Verdict;
  riskScore: number; // 0 to 100
  mlProbability: number; // 0.0 to 1.0 (e.g. 0.94)
  confidence: number; // 0 to 100%
  headlineSummary: string;
  plainEnglishExplanation: string;
  topReasons: ExplanationHighlight[];
  signals: HeuristicSignal[];
  mlFeatures: MLFeatureVector;
  technical: TechnicalDetails;
  actionableAdvice: string[];
  analyzedByAi: boolean;
  aiInsights?: string;
}

export interface EmailUrgencyFlag {
  category: 'PRESSURE_TACTIC' | 'SUSPICIOUS_IDENTITY' | 'SUSPICIOUS_ACTION' | 'FINANCIAL_THREAT';
  phrase: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  explanation: string;
}

export interface EmailAnalysisResult {
  rawText: string;
  timestamp: string;
  overallVerdict: Verdict;
  maxRiskScore: number;
  urgencyScore: number; // 0-100
  urgencyFlags: EmailUrgencyFlag[];
  extractedUrls: string[];
  urlResults: UrlAnalysisResult[];
  plainLanguageSummary: string;
  recommendedAction: string;
}

export interface SampleBenchmark {
  id: string;
  label: string;
  type: 'URL' | 'EMAIL';
  verdict: Verdict;
  category: string;
  urlOrText: string;
  description: string;
}

export interface HistoryItem {
  id: string;
  type: 'URL' | 'EMAIL';
  title: string;
  target: string;
  timestamp: string;
  verdict: Verdict;
  riskScore: number;
  result: UrlAnalysisResult | EmailAnalysisResult;
}
