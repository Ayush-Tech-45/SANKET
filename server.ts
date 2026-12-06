import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '15mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(getGeminiClient()),
  });
});

interface AnalyzeRequestBody {
  text?: string;
  additionalNotes?: string;
  location?: string;
  category?: string;
  preferredLanguage?: string;
  preferredLanguageName?: string;
  detectedLanguage?: string;
  images?: Array<{ name: string; mimeType: string; base64Data?: string }>;
  audio?: { name: string; mimeType: string; base64Data?: string; durationSec?: number } | null;
  video?: { name: string; durationSec?: number } | null;
}

app.post('/api/analyze', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(200).json({
      mode: 'simulated',
      configured: false,
      reason: 'GEMINI_API_KEY is not configured; returning prototype simulation status.',
    });
    return;
  }

  try {
    const body = (req.body || {}) as AnalyzeRequestBody;
    const preferredLang = body.preferredLanguage || 'en';
    const preferredLangName = body.preferredLanguageName || 'English';
    const location = body.location || 'Unspecified location';
    const category = body.category || 'other';

    const promptText = [
      'You are SANKET, a calm, human-centered multimodal civic and emergency intelligence system.',
      'Analyze the user-submitted incident report carefully.',
      'Rules:',
      '1. Never invent or fabricate independent verification. Separate Direct Evidence, AI Inference, and Official Sources honestly.',
      '2. Return structured JSON matching the schema.',
      `3. Provide userLanguageResult in language "${preferredLangName}" (code: "${preferredLang}"), AND englishResult in English (code: "en").`,
      `Reported Category: ${category}`,
      `Reported Location: ${location}`,
      `User Text: ${body.text || '(none)'}`,
      `Additional Notes: ${body.additionalNotes || '(none)'}`,
      body.audio ? `Voice attachment provided (${body.audio.durationSec || 0}s). Transcribe if audio bytes are attached.` : 'No voice attachment.',
      body.video ? `Video attachment metadata: ${body.video.name} (${body.video.durationSec || 0}s).` : 'No video attachment.',
    ].join('\n');

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: promptText },
    ];

    if (Array.isArray(body.images)) {
      for (const img of body.images.slice(0, 3)) {
        if (img.base64Data && img.mimeType) {
          parts.push({
            inlineData: {
              mimeType: img.mimeType,
              data: img.base64Data,
            },
          });
        }
      }
    }

    if (body.audio?.base64Data && body.audio.mimeType) {
      parts.push({
        inlineData: {
          mimeType: body.audio.mimeType,
          data: body.audio.base64Data,
        },
      });
    }

    const localizedSchema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        incident: { type: Type.STRING },
        location: { type: Type.STRING },
        evidenceSummary: { type: Type.STRING },
        reportedRisk: { type: Type.STRING },
        assessment: { type: Type.STRING },
        urgency: { type: Type.STRING },
        voiceNoteScript: { type: Type.STRING },
        recommendedActions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              priority: { type: Type.STRING },
              title: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
            required: ['priority', 'title', 'detail'],
          },
        },
      },
      required: [
        'summary',
        'incident',
        'location',
        'evidenceSummary',
        'reportedRisk',
        'assessment',
        'urgency',
        'voiceNoteScript',
        'recommendedActions',
      ],
    };

    const runGenerate = async () =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguageCode: { type: Type.STRING },
              detectedLanguageName: { type: Type.STRING },
              title: { type: Type.STRING },
              voiceTranscriptOriginal: { type: Type.STRING },
              voiceTranscriptEnglish: { type: Type.STRING },
              imageObservations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              extractedSignals: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              userLanguageResult: localizedSchema,
              englishResult: localizedSchema,
            },
            required: [
              'detectedLanguageCode',
              'detectedLanguageName',
              'title',
              'extractedSignals',
              'userLanguageResult',
              'englishResult',
            ],
          },
        },
      });

    let response;
    try {
      response = await runGenerate();
    } catch (firstErr) {
      const rawMsg = firstErr instanceof Error ? firstErr.message : '';
      if (rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE') || rawMsg.includes('429')) {
        await new Promise((r) => setTimeout(r, 700));
        response = await runGenerate();
      } else {
        throw firstErr;
      }
    }

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.status(200).json({
      mode: 'gemini',
      configured: true,
      result: parsed,
    });
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'Gemini analysis request failed';
    let friendlyMessage = rawMessage;
    try {
      const parsedErr = JSON.parse(rawMessage);
      if (parsedErr?.error?.message) {
        friendlyMessage = String(parsedErr.error.message);
      }
    } catch {
      if (rawMessage.includes('high demand') || rawMessage.includes('UNAVAILABLE')) {
        friendlyMessage =
          'The live Gemini model is experiencing temporary high demand. You can retry or run Prototype Simulation Mode.';
      }
    }
    res.status(502).json({
      error: friendlyMessage,
      mode: 'error',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SANKET server running on http://localhost:${PORT}`);
  });
}

startServer();
