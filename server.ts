import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { parseUrlDetails, extractHeuristicSignals } from './src/utils/heuristics.js';
import { calculateMLProbability, computeRiskAndVerdict } from './src/utils/mlClassifier.js';
import { extractUrlsFromText, parseEmailContent } from './src/utils/emailParser.js';
import { SAMPLE_BENCHMARKS } from './src/utils/sampleData.js';
import { UrlAnalysisResult, EmailAnalysisResult } from './src/types.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // CORS Middleware for extension & cross-origin requests
  app.use((_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (_req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Initialize Gemini AI Client lazily / server-side
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API 1: Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', serverTime: new Date().toISOString() });
  });

  // API 2: Get sample benchmarks for demo
  app.get('/api/sample-urls', (_req, res) => {
    res.json({ samples: SAMPLE_BENCHMARKS });
  });

  // Helper to run core deterministic analysis on a URL
  const analyzeSingleUrlCore = (rawUrl: string): UrlAnalysisResult => {
    const { technical } = parseUrlDetails(rawUrl);
    const { signals, features } = extractHeuristicSignals(rawUrl, technical);
    const { probability } = calculateMLProbability(features);
    const { riskScore, verdict, topReasons, plainEnglishExplanation, headlineSummary, actionableAdvice } =
      computeRiskAndVerdict(signals, probability, technical);

    return {
      url: rawUrl,
      normalizedUrl: `${technical.scheme}://${technical.hostname}${technical.path}${technical.query}`,
      timestamp: new Date().toISOString(),
      verdict,
      riskScore,
      mlProbability: probability,
      confidence: Math.round(85 + (signals.filter(s => s.triggered).length * 3)),
      headlineSummary,
      plainEnglishExplanation,
      topReasons,
      signals,
      mlFeatures: features,
      technical,
      actionableAdvice,
      analyzedByAi: false,
    };
  };

  // API 3: Analyze single URL
  app.post('/api/analyze-url', async (req, res) => {
    try {
      const { url } = req.body;
      if (!url || typeof url !== 'string' || url.trim().length === 0) {
        res.status(400).json({ error: 'Valid URL is required' });
        return;
      }

      const coreResult = analyzeSingleUrlCore(url.trim());

      // Enrich with Gemini 3.6 Flash server-side AI if key available
      const ai = getGenAI();
      if (ai) {
        try {
          const prompt = `Analyze this URL for phishing and security risk:
URL: ${coreResult.url}
Verdict: ${coreResult.verdict} (Risk Score: ${coreResult.riskScore}/100)
Triggered Signals: ${coreResult.signals.filter(s => s.triggered).map(s => s.name + ': ' + (s.details || s.description)).join('; ')}
ML Feature Importances: Domain Age=${coreResult.mlFeatures.domainAgeDays}d, Typosquatting Brand=${coreResult.mlFeatures.matchedBrand || 'None'}, IsIP=${coreResult.mlFeatures.hasIpAddress}, Shortener=${coreResult.mlFeatures.isUrlShortener}, TLD=.${coreResult.technical.tld}

Provide a concise response in JSON format with fields:
- headlineSummary: A compelling 6-10 word summary (e.g. "High Phishing Threat — Impersonates PayPal on Unsafe TLD")
- plainEnglishExplanation: A 2-3 sentence human-readable breakdown explaining WHY it is safe/suspicious/dangerous for a non-technical user.
- aiInsights: 1-2 sentences highlighting technical nuance (e.g., Levenshtein distance, SSL vulnerability, redirect tactics).`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          });

          if (response.text) {
            const aiData = JSON.parse(response.text.trim());
            if (aiData.headlineSummary) coreResult.headlineSummary = aiData.headlineSummary;
            if (aiData.plainEnglishExplanation) coreResult.plainEnglishExplanation = aiData.plainEnglishExplanation;
            if (aiData.aiInsights) coreResult.aiInsights = aiData.aiInsights;
            coreResult.analyzedByAi = true;
          }
        } catch (aiErr) {
          console.warn('Gemini enrichment skipped or failed:', aiErr);
        }
      }

      res.json(coreResult);
    } catch (err: any) {
      console.error('URL analysis error:', err);
      res.status(500).json({ error: 'Failed to analyze URL', details: err?.message });
    }
  });

  // API 4: Analyze Email Content
  app.post('/api/analyze-email', async (req, res) => {
    try {
      const { emailText } = req.body;
      if (!emailText || typeof emailText !== 'string' || emailText.trim().length === 0) {
        res.status(400).json({ error: 'Email text is required' });
        return;
      }

      const rawText = emailText.trim();
      const extractedUrls = extractUrlsFromText(rawText);

      // Analyze all extracted URLs
      const urlResults: UrlAnalysisResult[] = [];
      for (const u of extractedUrls) {
        urlResults.push(analyzeSingleUrlCore(u));
      }

      // Perform email coercion & urgency parsing
      const emailRes = parseEmailContent(rawText, urlResults);

      const finalResult: EmailAnalysisResult = {
        rawText,
        timestamp: new Date().toISOString(),
        overallVerdict: emailRes.overallVerdict,
        maxRiskScore: emailRes.maxRiskScore,
        urgencyScore: emailRes.urgencyScore,
        urgencyFlags: emailRes.urgencyFlags,
        extractedUrls,
        urlResults,
        plainLanguageSummary: emailRes.plainLanguageSummary,
        recommendedAction: emailRes.recommendedAction,
      };

      // Enrich with Gemini server-side AI if available
      const ai = getGenAI();
      if (ai) {
        try {
          const prompt = `Perform a security analysis on this email body text:
EMAIL CONTENT:
"""
${rawText.slice(0, 1500)}
"""

EXTRACTED URLS ANALYZED: ${urlResults.map(r => r.url + ' -> ' + r.verdict + ' (' + r.riskScore + '/100)').join('; ')}
URGENCY FLAGS: ${emailRes.urgencyFlags.map(f => f.phrase).join(', ')}

Provide a JSON object with:
- plainLanguageSummary: A 2-3 sentence human-readable assessment of the email's authenticity and risk.
- recommendedAction: 1-2 actionable advice sentences for a non-technical employee.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          });

          if (response.text) {
            const aiData = JSON.parse(response.text.trim());
            if (aiData.plainLanguageSummary) finalResult.plainLanguageSummary = aiData.plainLanguageSummary;
            if (aiData.recommendedAction) finalResult.recommendedAction = aiData.recommendedAction;
          }
        } catch (aiErr) {
          console.warn('Gemini email analysis skipped:', aiErr);
        }
      }

      res.json(finalResult);
    } catch (err: any) {
      console.error('Email analysis error:', err);
      res.status(500).json({ error: 'Failed to analyze email', details: err?.message });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
