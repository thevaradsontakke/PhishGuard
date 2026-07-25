import { SampleBenchmark } from '../types';

export const SAMPLE_BENCHMARKS: SampleBenchmark[] = [
  {
    id: 'phish_1',
    label: 'Fake PayPal Verification',
    type: 'URL',
    verdict: 'DANGEROUS',
    category: 'Typosquatting & Urgent Keyword',
    urlOrText: 'http://paypal-security-update-verify.xyz/login.php?acc=98213',
    description: 'Classic typosquatting mimicking PayPal with a high-risk .xyz TLD and urgent login path.',
  },
  {
    id: 'phish_2',
    label: 'Direct IP Banking Scam',
    type: 'URL',
    verdict: 'DANGEROUS',
    category: 'Raw IP Hostname & Banking Keyword',
    urlOrText: 'http://192.168.0.105/hdfcbank/online-verify-account.html',
    description: 'Direct IPv4 address pretending to be an HDFC Bank login portal without SSL encryption.',
  },
  {
    id: 'phish_3',
    label: 'Masked Shortener Link',
    type: 'URL',
    verdict: 'SUSPICIOUS',
    category: 'URL Shortener & Redirect Mask',
    urlOrText: 'http://bit.ly/3x8KzQ9?redirect=security_check_required',
    description: 'Conceals actual destination behind bit.ly with urgent query parameters.',
  },
  {
    id: 'phish_4',
    label: 'Deceptive @ Symbol Trick',
    type: 'URL',
    verdict: 'DANGEROUS',
    category: 'Authentication Override @ Trick',
    urlOrText: 'https://support.google.com@login-accounts-auth.top/verify',
    description: 'Uses the @ symbol trick so browser connects to login-accounts-auth.top, ignoring support.google.com.',
  },
  {
    id: 'safe_1',
    label: 'Official GitHub Repository',
    type: 'URL',
    verdict: 'SAFE',
    category: 'Known Legitimate Service',
    urlOrText: 'https://github.com/trending?spoken_language_code=en',
    description: 'Established domain with valid SSL certificate, clean path structure, and mature domain age.',
  },
  {
    id: 'safe_2',
    label: 'Official Google Search',
    type: 'URL',
    verdict: 'SAFE',
    category: 'Top Tier Global Brand',
    urlOrText: 'https://www.google.com/search?q=cybersecurity+phishing+detector',
    description: 'Legitimate search query on google.com with proper HTTPS security.',
  },
  {
    id: 'email_phish_1',
    label: 'Urgent Banking Deactivation Email',
    type: 'EMAIL',
    verdict: 'DANGEROUS',
    category: 'Phishing Email Body Scan',
    urlOrText: `URGENT NOTICE: Your Chase Bank Online Access Has Been Suspended!

Dear Customer,
We detected unusual login attempts on your account from an unknown IP address. For your security, your online access will be permanently deactivated within 24 hours unless you verify your identity immediately.

Click here to restore access now:
http://chasebank-account-restore-portal.top/verify-identity?token=847291

Failure to act immediately will result in a permanent lock on your funds.
Security Team, Chase Online Banking`,
    description: 'Classic high-pressure email text with high urgency language ("suspended", "24 hours", "verify immediately") and embedded malicious link.',
  },
  {
    id: 'email_phish_2',
    label: 'Fake HR Policy Update Email',
    type: 'EMAIL',
    verdict: 'SUSPICIOUS',
    category: 'Credential Harvesting Email',
    urlOrText: `Mandatory Action Required: Updated Company Compensation & Bonus Policy

All employees must review and sign the updated 2026 Q3 Bonus Compensation Structure before the end of today.

To access your personalized bonus document, sign in below:
http://198.51.100.22/hr-portal/login.php

Please complete this verification step promptly.
HR Operations Team`,
    description: 'Corporate spear-phishing simulation targeting employee credentials with direct IP link.',
  },
];
