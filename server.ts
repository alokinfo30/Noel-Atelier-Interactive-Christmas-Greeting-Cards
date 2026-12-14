import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '64kb' }));

const RELATIONSHIP_LABELS: Record<string, string> = {
  parents: 'parents (warm, respectful, deeply loving)',
  bestFriend: 'best friend (joyful, personal, celebratory)',
  partner: 'romantic partner (affectionate, poetic, intimate)',
  colleague: 'boss or colleague (gracious, polished, appreciative)',
  kids: 'children (magical, playful, filled with Santa wonder)',
};

const STYLE_LABELS: Record<string, string> = {
  heartfelt: 'warm, poetic, and heartfelt',
  funny: 'lighthearted, witty, and playfully festive',
  hinglish: 'warm festive Hindi-English (Hinglish in clean Latin script with natural Hindi warmth like "Dil se Merry Christmas")',
  formal: 'refined, dignified, and timelessly formal',
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  ar: 'Arabic',
  zh: 'Simplified Chinese',
  ja: 'Japanese',
  ru: 'Russian',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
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

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  retries = 2
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error('Empty response received from Gemini.');
      }
      return text;
    } catch (err) {
      lastError = err;
      const status =
        (err as { status?: number; code?: number })?.status ??
        (err as { status?: number; code?: number })?.code;
      const isRetryable = status === 429 || (typeof status === 'number' && status >= 500);
      if (!isRetryable || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

app.post('/api/generate-wish', async (req, res) => {
  try {
    const rawRecipient = typeof req.body?.recipientName === 'string' ? req.body.recipientName.trim().slice(0, 40) : '';
    const rawSender = typeof req.body?.senderName === 'string' ? req.body.senderName.trim().slice(0, 40) : '';
    const relationshipKey = typeof req.body?.relationship === 'string' ? req.body.relationship : 'bestFriend';
    const styleKey = typeof req.body?.style === 'string' ? req.body.style : 'heartfelt';
    const langKey = typeof req.body?.language === 'string' ? req.body.language : 'en';

    const recipient = rawRecipient || 'a dear loved one';
    const relationshipDesc = RELATIONSHIP_LABELS[relationshipKey] ?? RELATIONSHIP_LABELS.bestFriend;
    const styleDesc = STYLE_LABELS[styleKey] ?? STYLE_LABELS.heartfelt;
    const targetLanguage = styleKey === 'hinglish'
      ? 'Hindi/Hinglish (natural conversational Hinglish in Roman letters)'
      : LANGUAGE_NAMES[langKey] ?? 'English';

    const systemInstruction = [
      'You are an eloquent luxury holiday stationery writer crafting bespoke Christmas greeting card messages.',
      'Write ONLY the greeting card body message itself: 2 concise, luminous sentences totaling 110 to 185 characters maximum.',
      'Do NOT include quotation marks, greetings like "Dear [Name]," or sign-offs like "From [Sender]" because the card already displays those separately.',
      'Do NOT use hashtags or markdown formatting.',
    ].join(' ');

    const prompt = [
      `Write a personalized Christmas wish for ${recipient}.`,
      rawSender ? `The sender is ${rawSender}.` : '',
      `Relationship: ${relationshipDesc}.`,
      `Style & Tone: ${styleDesc}.`,
      `Language: Write strictly in ${targetLanguage}.`,
      'Make it vivid, memorable, and fit naturally in the center of an heirloom Christmas card.',
    ]
      .filter(Boolean)
      .join(' ');

    const ai = getGeminiClient();
    const rawWish = await generateWithRetry(ai, prompt, systemInstruction);
    const cleanedWish = rawWish
      .replace(/^["'“”]+|["'“”]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200);

    res.json({ wish: cleanedWish });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate Christmas wish right now.';
    const status =
      (err as { status?: number })?.status === 403 ||
      (err as { status?: number })?.status === 400
        ? 400
        : (err as { status?: number })?.status === 429
          ? 429
          : 500;
    console.error('[/api/generate-wish] Error:', message);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Noel Atelier server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
