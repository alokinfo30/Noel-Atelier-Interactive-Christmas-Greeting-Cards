import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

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
  hinglish:
    'warm festive Hindi-English (Hinglish in clean Latin script with natural Hindi warmth like "Dil se Merry Christmas")',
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

const CREATIVE_LENSES = [
  'candlelit winter nostalgia and quiet gratitude',
  'sparkling midnight snowfall and fresh New Year wonder',
  'cozy fireside laughter, cinnamon warmth, and togetherness',
  'shimmering starlight over evergreen pines and bright hopes',
  'joyful sleigh-bell energy and festive celebration',
  'storybook winter enchantment and golden holiday cheer',
  'cherished shared memories and heartfelt blessings ahead',
  'crisp winter magic, warm hugs, and radiant joy',
];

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
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 1.0,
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
      const isRetryable =
        status === 429 || (typeof status === 'number' && status >= 500);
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
    const rawRecipient =
      typeof req.body?.recipientName === 'string'
        ? req.body.recipientName.trim().slice(0, 40)
        : '';
    const rawSender =
      typeof req.body?.senderName === 'string'
        ? req.body.senderName.trim().slice(0, 40)
        : '';
    const relationshipKey =
      typeof req.body?.relationship === 'string'
        ? req.body.relationship
        : 'bestFriend';
    const styleKey =
      typeof req.body?.style === 'string' ? req.body.style : 'heartfelt';
    const langKey =
      typeof req.body?.language === 'string' ? req.body.language : 'en';
    const previousWish =
      typeof req.body?.previousWish === 'string'
        ? req.body.previousWish.trim().slice(0, 220)
        : '';
    const clientSeed =
      typeof req.body?.seed === 'string'
        ? req.body.seed.slice(0, 32)
        : String(Date.now());

    const recipient = rawRecipient || 'a dear loved one';
    const relationshipDesc =
      RELATIONSHIP_LABELS[relationshipKey] ?? RELATIONSHIP_LABELS.bestFriend;
    const styleDesc = STYLE_LABELS[styleKey] ?? STYLE_LABELS.heartfelt;
    const targetLanguage =
      styleKey === 'hinglish'
        ? 'Hindi/Hinglish (natural conversational Hinglish in Roman letters)'
        : LANGUAGE_NAMES[langKey] ?? 'English';

    const randomLens =
      CREATIVE_LENSES[Math.floor(Math.random() * CREATIVE_LENSES.length)];
    const uniqueEntropy = `${clientSeed}-${Math.random().toString(36).slice(2, 8)}`;

    const systemInstruction = [
      'You are an imaginative luxury holiday stationery writer crafting completely original Christmas greeting card messages.',
      'Write ONLY the greeting card body message: 2 concise, vivid sentences totaling 105 to 185 characters maximum.',
      'Every response must feel brand-new with fresh imagery and phrasing—never repeat clichés or prior wording.',
      'Do NOT include quotation marks, opening salutations like "Dear [Name]," or sign-offs like "From [Sender]" because the card renders those separately.',
      'Do NOT use hashtags or markdown formatting.',
    ].join(' ');

    const prompt = [
      `Create a brand-new, original Christmas wish for ${recipient}.`,
      rawSender ? `The sender is ${rawSender}.` : '',
      `Relationship: ${relationshipDesc}.`,
      `Style & Tone: ${styleDesc}.`,
      `Creative imagery focus: ${randomLens}.`,
      `Language: Write strictly in ${targetLanguage}.`,
      previousWish
        ? `Avoid repeating phrasing or structure from this previous message: "${previousWish}".`
        : '',
      `Creative variation token: ${uniqueEntropy}.`,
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

    res.json({ wish: cleanedWish, source: 'gemini' });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to generate Christmas wish right now.';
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

// Server-side URL shortener proxy (is.gd -> TinyURL) to avoid browser CORS blocks
app.post('/api/shorten-url', async (req, res) => {
  const targetUrl =
    typeof req.body?.url === 'string' ? req.body.url.trim() : '';

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl) || targetUrl.length > 2048) {
    res.status(400).json({ error: 'Invalid URL to shorten.' });
    return;
  }

  // 1. Primary: is.gd JSON API
  try {
    const isgdRes = await fetch(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (isgdRes.ok) {
      const data = (await isgdRes.json()) as { shorturl?: string };
      if (data.shorturl && /^https?:\/\//i.test(data.shorturl)) {
        res.json({ shortUrl: data.shorturl, provider: 'is.gd' });
        return;
      }
    }
  } catch {
    // Fall through to TinyURL
  }

  // 2. Fallback: TinyURL API
  try {
    const tinyRes = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (tinyRes.ok) {
      const text = (await tinyRes.text()).trim();
      if (/^https?:\/\/tinyurl\.com\//i.test(text)) {
        res.json({ shortUrl: text, provider: 'tinyurl' });
        return;
      }
    }
  } catch {
    // Fall through
  }

  res.status(502).json({ error: 'URL shortener services are currently unreachable.' });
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
